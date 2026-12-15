import { atenderFlujo, type EventoFlujo } from "@/domain/entrenador-flujo";
import { claveAnonima, direccionCliente } from "@/domain/entrenador-servicio";
import { leerConLimite, mismoOrigen } from "@/servidor/entrada";
import { cacheCompartida, modeloRapidoDelEntorno, proveedorFlujoDelEntorno } from "@/servidor/entrenador-flujo";
import { limitadorCompartido } from "@/servidor/entrenador-ia";

/**
 * Preguntas a Gemini con respuesta progresiva (lote 116). Devuelve una línea JSON por evento (NDJSON): trozos de texto
 * («texto»), y al final la respuesta procesada con sus enlaces y las métricas («fin»), o un error. El estado del
 * servicio se sigue pidiendo a `/api/entrenador`. Solo POST: el service worker no guarda POST.
 */

const MAX_BYTES = 40_000;
const SAL = process.env.FV_IA_SECRETO || crypto.randomUUID();

const error = (codigo: string, mensaje: string, estado: number) =>
  Response.json({ t: "error", codigo, mensaje }, { status: estado, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const t0 = Date.now();
  const origen = request.headers.get("origin");
  if (origen && !mismoOrigen(origen, request.url)) return error("origen", "Origen no permitido.", 403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return error("entrada", "Pregunta demasiado larga.", 413);
  const texto = await leerConLimite(request, MAX_BYTES);
  if (texto === null) return error("entrada", "Pregunta demasiado larga.", 413);
  let cuerpo: unknown;
  try {
    cuerpo = JSON.parse(texto);
  } catch {
    return error("entrada", "Cuerpo no válido.", 400);
  }

  const direccion = direccionCliente(request.headers.get("x-forwarded-for"), Number(process.env.FV_IA_SALTOS_PROXY ?? 0));
  const clave = await claveAnonima(direccion, SAL);
  const eventos = atenderFlujo(cuerpo, clave, {
    proveedor: proveedorFlujoDelEntorno(),
    limitador: limitadorCompartido(),
    ahora: Date.now,
    cache: cacheCompartida(),
    modeloRapido: modeloRapidoDelEntorno(),
    senal: request.signal,
  });
  // Se espera al primer evento: los errores previos al modelo (entrada, límite, sin configurar) llevan su estado HTTP.
  const primero = await eventos.next();
  const ev0 = primero.value as EventoFlujo | undefined;
  if (ev0?.t === "error" && ev0.codigo !== "cancelada" && ev0.codigo !== "no-disponible" && ev0.codigo !== "rechazo") {
    const estado = ev0.codigo === "entrada" ? 400 : ev0.codigo === "limite" ? 429 : 503;
    console.info("[entrenador/flujo]", JSON.stringify({ error: ev0.codigo, msTotal: Date.now() - t0 }));
    const extra: Record<string, string> = ev0.reintentarSeg ? { "Retry-After": String(ev0.reintentarSeg) } : {};
    return Response.json(ev0, { status: estado, headers: { "Cache-Control": "no-store", ...extra } });
  }
  let pendiente: IteratorResult<EventoFlujo, void> | null = primero as IteratorResult<EventoFlujo, void>;
  const cod = new TextEncoder();
  const flujo = new ReadableStream<Uint8Array>({
    async pull(control) {
      const { value, done } = pendiente ?? (await eventos.next());
      pendiente = null;
      if (done) return control.close();
      const ev = value as EventoFlujo;
      // Métricas en el registro del servidor: tiempos y tokens, nunca la pregunta, la respuesta ni la clave.
      if (ev.t === "fin" && ev.metricas) console.info("[entrenador/flujo]", JSON.stringify(ev.metricas));
      if (ev.t === "error") console.info("[entrenador/flujo]", JSON.stringify({ error: ev.codigo, msTotal: Date.now() - t0 }));
      control.enqueue(cod.encode(JSON.stringify(ev) + "\n"));
    },
    async cancel() {
      await eventos.return(undefined);
    },
  });
  return new Response(flujo, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" },
  });
}
