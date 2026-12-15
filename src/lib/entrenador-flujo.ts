import type { EventoFlujo, MetricasFlujo } from "@/domain/entrenador-flujo";

/**
 * Cliente de `/api/entrenador/flujo` (lote 116): lee la respuesta línea a línea (NDJSON) y avisa de cada trozo de texto
 * con `alTexto`, para pintarla mientras llega. Mide en el navegador el tiempo hasta el primer texto y el total. Si la
 * ruta nueva no existe (por ejemplo, un servidor antiguo), usa `/api/entrenador` sin streaming. No guarda nada.
 */

export interface EnlaceFlujo {
  n: number;
  texto: string;
  href: string;
  tipo: string;
}

export interface RespuestaFlujo {
  estado: "ok";
  modo: "generativo" | "reglas";
  texto: string;
  enlaces: EnlaceFlujo[];
  relacionados: EnlaceFlujo[];
  modelo?: string;
  simulado?: boolean;
  truncado?: boolean;
  /** Tiempos medidos (lote 116). */
  metricas?: MetricasCliente;
  /**
   * Respuesta a medias: la detuvo la persona, se agotó el plazo o falló la conexión después de empezar. El texto se
   * conserva sin citas (sus enlaces solo se comprueban al terminar) y `motivo` explica qué pasó.
   */
  incompleta?: "detenida" | "tiempo" | "error";
  motivo?: string;
}

export interface MetricasCliente {
  /** Desde que se envía la pregunta hasta que se ve el primer texto, en el navegador. */
  msPrimerTexto: number | null;
  msTotal: number;
  streaming: boolean;
  servidor?: MetricasFlujo;
}

export type ResultadoConsulta = RespuestaFlujo | { estado: "error"; mensaje: string; cancelada?: boolean };

export const RUTA_FLUJO = "/api/entrenador/flujo";

/** Las marcas de cita («[2]») solo tienen sentido con sus enlaces, que llegan al terminar la respuesta. */
export const sinCitas = (t: string) => t.replace(/\s?\[\d+\]/g, "");
const RUTA_CLASICA = "/api/entrenador";

export async function consultarConFlujo(
  cuerpo: unknown,
  o: { senal: AbortSignal; alTexto?: (acumulado: string) => void; fetchFn?: typeof fetch; ahora?: () => number },
): Promise<ResultadoConsulta> {
  const f = o.fetchFn ?? fetch;
  const ahora = o.ahora ?? (() => performance.now());
  const t0 = ahora();
  let primer: number | null = null;
  let acumulado = "";
  let quien: { modelo?: string; simulado?: boolean } = {};
  const parcial = (incompleta: "detenida" | "error", motivo?: string): RespuestaFlujo => ({
    estado: "ok",
    modo: "generativo",
    texto: sinCitas(acumulado),
    enlaces: [],
    relacionados: [],
    ...quien,
    incompleta,
    motivo,
    metricas: { msPrimerTexto: primer, msTotal: ahora() - t0, streaming: true },
  });
  const detenida = (): ResultadoConsulta => (acumulado ? parcial("detenida") : { estado: "error", mensaje: "Has detenido la respuesta.", cancelada: true });
  try {
    const r = await f(RUTA_FLUJO, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo), signal: o.senal });
    if (r.status === 404 || r.status === 405) return await clasica(f, cuerpo, o.senal, t0, ahora);
    // Una respuesta JSON normal (servidor sin streaming o intermediario) se acepta tal cual.
    if (r.ok && !/ndjson/.test(r.headers.get("content-type") ?? "")) {
      const j = (await r.json().catch(() => null)) as RespuestaFlujo | { estado: "error"; mensaje?: string } | null;
      if (j?.estado === "ok") return { ...j, metricas: { msPrimerTexto: ahora() - t0, msTotal: ahora() - t0, streaming: false } };
      return { estado: "error", mensaje: j?.mensaje ?? "Gemini no está disponible ahora." };
    }
    if (!r.ok || !r.body) {
      const j = (await r.json().catch(() => null)) as { mensaje?: string } | null;
      return { estado: "error", mensaje: j?.mensaje ?? "Gemini no está disponible ahora." };
    }
    const lector = r.body.getReader();
    const dec = new TextDecoder();
    let resto = "";
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      resto += dec.decode(value, { stream: true });
      let i: number;
      while ((i = resto.indexOf("\n")) >= 0) {
        const linea = resto.slice(0, i).trim();
        resto = resto.slice(i + 1);
        if (!linea) continue;
        let ev: EventoFlujo;
        try {
          ev = JSON.parse(linea) as EventoFlujo;
        } catch {
          continue;
        }
        if (ev.t === "inicio") {
          quien = { modelo: ev.modelo, simulado: ev.simulado };
        } else if (ev.t === "texto") {
          if (primer === null) primer = ahora() - t0;
          acumulado += ev.d;
          o.alTexto?.(acumulado);
        } else if (ev.t === "fin") {
          await lector.cancel().catch(() => undefined);
          return { ...ev.respuesta, metricas: { msPrimerTexto: primer ?? ahora() - t0, msTotal: ahora() - t0, streaming: true, servidor: ev.metricas } };
        } else {
          await lector.cancel().catch(() => undefined);
          if (ev.codigo === "cancelada") return detenida();
          // Fallo del servicio después de empezar (plazo, corte, saturación): se conserva lo recibido, avisando.
          if (acumulado && ev.codigo === "no-disponible") return parcial("error", ev.mensaje);
          return { estado: "error", mensaje: ev.mensaje };
        }
      }
    }
    if (acumulado) return parcial("error", "La respuesta se cortó antes de terminar.");
    return { estado: "error", mensaje: "La respuesta se cortó antes de terminar." };
  } catch {
    if (o.senal.aborted) return detenida();
    const sinRed = typeof navigator !== "undefined" && !navigator.onLine;
    if (acumulado) return parcial("error", sinRed ? "Te has quedado sin conexión." : "Se ha perdido la conexión con Gemini.");
    // Sin texto recibido, el mismo aviso que la ruta clásica.
    return { estado: "error", mensaje: sinRed ? "Te has quedado sin conexión." : "Gemini no ha respondido a tiempo." };
  }
}

/** Respaldo sin streaming: la ruta de siempre. */
async function clasica(f: typeof fetch, cuerpo: unknown, senal: AbortSignal, t0: number, ahora: () => number): Promise<ResultadoConsulta> {
  const r = await f(RUTA_CLASICA, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo), signal: senal });
  const j = (await r.json().catch(() => null)) as (RespuestaFlujo | { estado: "error"; mensaje?: string }) | null;
  if (j?.estado === "ok") {
    const ms = ahora() - t0;
    return { ...j, metricas: { msPrimerTexto: ms, msTotal: ms, streaming: false } };
  }
  return { estado: "error", mensaje: j?.mensaje ?? "Gemini no está disponible ahora." };
}
