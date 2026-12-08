import { atenderPeticion, claveAnonima, direccionCliente } from "@/domain/entrenador-servicio";
import { limitadorCompartido, proveedorDelEntorno, proveedorUsaLosDatos } from "@/servidor/entrenador-ia";

/**
 * API del entrenador generativo (lote 60). Solo POST: el service worker no toca las peticiones POST, así que nunca se
 * sirve una respuesta guardada. `{ "tipo": "estado" }` dice si hay entrenador generativo; el resto son preguntas.
 * Sin proveedor configurado responde 503 y la app usa el entrenador offline.
 */

const MAX_BYTES = 40_000;
/** Sal por proceso si no se configura `FV_IA_SECRETO`: las claves de uso no se pueden revertir a la dirección. */
const SAL = process.env.FV_IA_SECRETO || crypto.randomUUID();

const mismoOrigen = (origen: string, url: string) => {
  try {
    return new URL(origen).host === new URL(url).host;
  } catch {
    return false;
  }
};

/** Lee el cuerpo como texto contando bytes; `null` si pasa de `max` (y deja de leer). */
async function leerConLimite(request: Request, max: number): Promise<string | null> {
  if (!request.body) return "";
  const lector = request.body.getReader();
  const trozos: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await lector.cancel();
      return null;
    }
    trozos.push(value);
  }
  const todo = new Uint8Array(total);
  let i = 0;
  for (const t of trozos) {
    todo.set(t, i);
    i += t.byteLength;
  }
  return new TextDecoder().decode(todo);
}

const responderJson = (cuerpo: unknown, estado = 200, extra: Record<string, string> = {}) =>
  Response.json(cuerpo, { status: estado, headers: { "Cache-Control": "no-store", ...extra } });

export async function POST(request: Request) {
  // Solo desde la propia app: una web ajena no puede gastar la cuota desde el navegador de otra persona.
  const origen = request.headers.get("origin");
  if (origen && !mismoOrigen(origen, request.url)) return responderJson({ estado: "error", codigo: "origen", mensaje: "Origen no permitido." }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return responderJson({ estado: "error", codigo: "entrada", mensaje: "Pregunta demasiado larga." }, 413);
  // Se lee por trozos y se corta al pasar el máximo: sin Content-Length (o con transferencia por trozos) no se puede
  // confiar en la cabecera, y leerlo todo antes de comprobarlo permitiría agotar la memoria del servidor.
  const texto = await leerConLimite(request, MAX_BYTES);
  if (texto === null) return responderJson({ estado: "error", codigo: "entrada", mensaje: "Pregunta demasiado larga." }, 413);
  let cuerpo: unknown;
  try {
    cuerpo = JSON.parse(texto);
  } catch {
    return responderJson({ estado: "error", codigo: "entrada", mensaje: "Cuerpo no válido." }, 400);
  }

  const proveedor = proveedorDelEntorno();
  if ((cuerpo as { tipo?: unknown })?.tipo === "estado") {
    return responderJson({
      disponible: proveedor !== null,
      simulado: proveedor?.simulado ?? false,
      modelo: proveedor && !proveedor.simulado ? proveedor.nombre : null,
      // El nivel gratuito de Gemini puede usar las preguntas para mejorar sus productos: la app lo avisa.
      usaLosDatos: proveedor !== null && !proveedor.simulado && proveedorUsaLosDatos(),
    });
  }

  // La clave de uso la calcula el servidor; nunca se acepta un identificador del cliente. Las cabeceras reenviadas solo
  // cuentan si se declara cuántos proxies de confianza hay delante (`FV_IA_SALTOS_PROXY`); si no, clave compartida.
  const direccion = direccionCliente(request.headers.get("x-forwarded-for"), Number(process.env.FV_IA_SALTOS_PROXY ?? 0));
  const clave = await claveAnonima(direccion, SAL);
  const r = await atenderPeticion(cuerpo, clave, { proveedor, limitador: limitadorCompartido(), ahora: Date.now });
  if (r.estado === "ok") return responderJson(r);
  const http = { entrada: 400, limite: 429, "no-configurado": 503, "no-disponible": 503, rechazo: 200 }[r.codigo];
  return responderJson(r, http, r.reintentarSeg ? { "Retry-After": String(r.reintentarSeg) } : {});
}
