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
  /** La persona la detuvo: el texto es parcial. */
  detenida?: boolean;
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
  const detenida = (): ResultadoConsulta =>
    acumulado
      ? { estado: "ok", modo: "generativo", texto: acumulado, enlaces: [], relacionados: [], detenida: true, metricas: { msPrimerTexto: primer, msTotal: ahora() - t0, streaming: true } }
      : { estado: "error", mensaje: "Has detenido la respuesta.", cancelada: true };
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
        if (ev.t === "texto") {
          if (primer === null) primer = ahora() - t0;
          acumulado += ev.d;
          o.alTexto?.(acumulado);
        } else if (ev.t === "fin") {
          await lector.cancel().catch(() => undefined);
          return { ...ev.respuesta, metricas: { msPrimerTexto: primer ?? ahora() - t0, msTotal: ahora() - t0, streaming: true, servidor: ev.metricas } };
        } else {
          await lector.cancel().catch(() => undefined);
          if (ev.codigo === "cancelada") return detenida();
          return { estado: "error", mensaje: ev.mensaje };
        }
      }
    }
    return { estado: "error", mensaje: "La respuesta se cortó antes de terminar." };
  } catch {
    if (o.senal.aborted) return detenida();
    return { estado: "error", mensaje: navigator.onLine ? "Gemini no ha respondido a tiempo." : "Te has quedado sin conexión." };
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
