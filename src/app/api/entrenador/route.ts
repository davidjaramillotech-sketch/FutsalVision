import { atenderPeticion, claveAnonima } from "@/domain/entrenador-servicio";
import { limitadorCompartido, proveedorDelEntorno } from "@/servidor/entrenador-ia";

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

const responderJson = (cuerpo: unknown, estado = 200, extra: Record<string, string> = {}) =>
  Response.json(cuerpo, { status: estado, headers: { "Cache-Control": "no-store", ...extra } });

export async function POST(request: Request) {
  // Solo desde la propia app: una web ajena no puede gastar la cuota desde el navegador de otra persona.
  const origen = request.headers.get("origin");
  if (origen && !mismoOrigen(origen, request.url)) return responderJson({ estado: "error", codigo: "origen", mensaje: "Origen no permitido." }, 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return responderJson({ estado: "error", codigo: "entrada", mensaje: "Pregunta demasiado larga." }, 413);
  const texto = await request.text();
  if (texto.length > MAX_BYTES) return responderJson({ estado: "error", codigo: "entrada", mensaje: "Pregunta demasiado larga." }, 413);
  let cuerpo: unknown;
  try {
    cuerpo = JSON.parse(texto);
  } catch {
    return responderJson({ estado: "error", codigo: "entrada", mensaje: "Cuerpo no válido." }, 400);
  }

  const proveedor = proveedorDelEntorno();
  if ((cuerpo as { tipo?: unknown })?.tipo === "estado") {
    return responderJson({ disponible: proveedor !== null, simulado: proveedor?.simulado ?? false, modelo: proveedor && !proveedor.simulado ? proveedor.nombre : null });
  }

  // La clave de uso la calcula el servidor a partir de la conexión; nunca se acepta un identificador del cliente.
  const direccion = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  const clave = await claveAnonima(direccion, SAL);
  const r = await atenderPeticion(cuerpo, clave, { proveedor, limitador: limitadorCompartido(), ahora: Date.now });
  if (r.estado === "ok") return responderJson(r);
  const http = { entrada: 400, limite: 429, "no-configurado": 503, "no-disponible": 503, rechazo: 200 }[r.codigo];
  return responderJson(r, http, r.reintentarSeg ? { "Retry-After": String(r.reintentarSeg) } : {});
}
