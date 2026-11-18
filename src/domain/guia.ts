import { cronometroNuevo, pausar, reanudar, restaurar, transcurridoMs, MAX_MS_SESION, type Cronometro } from "./cronometro";
import type { ItemRegistro } from "./types";

/**
 * Entrenamiento guiado: fases de TRABAJO y DESCANSO con su temporizador.
 *
 * REGLAS DE TIEMPO (probadas en tests/unit/guia.test.ts):
 * - El tiempo total de la sesión lo mide SOLO el cronómetro de la sesión (`cronometro.ts`). El reloj de
 *   la guía mide la fase actual y nunca se suma al total: no hay dos relojes que compitan.
 * - El reloj de la fase se pausa y se reanuda en el mismo instante que el de la sesión (mismas marcas
 *   de tiempo), así que no pueden desincronizarse.
 * - Tras cerrar o recargar, la fase vuelve EN PAUSA con el tiempo guardado; el tiempo con la página
 *   cerrada no cuenta.
 * - La posición (ejercicio y serie) no se guarda aparte: sale de las series marcadas, que ya se guardan.
 *   Así una serie marcada a mano y la guía nunca se contradicen.
 */

export type FaseGuia = "trabajo" | "descanso";

export interface Guia {
  fase: FaseGuia;
  reloj: Cronometro;
  /** Duración del descanso en curso. Solo en la fase de descanso. */
  descansoMs?: number;
}

/** Lo que se guarda en el borrador de la sesión. */
export interface GuiaGuardada {
  fase: FaseGuia;
  faseMs: number;
  descansoMs?: number;
}

/** Un descanso nunca pasa de 10 minutos. */
export const MAX_DESCANSO_MS = 10 * 60 * 1000;

export interface Posicion {
  ejercicio: number;
  serie: number;
}

/** La serie que toca: la primera sin hacer del ejercicio actual o, si está completo, de los siguientes (y si no, de los anteriores). */
export function posicionActual(items: ItemRegistro[], actual: number): Posicion | null {
  const orden = [...items.keys()].filter((i) => i >= actual).concat([...items.keys()].filter((i) => i < actual));
  for (const i of orden) {
    const serie = items[i].series.findIndex((s) => !s.hecho);
    if (serie !== -1) return { ejercicio: i, serie };
  }
  return null;
}

/** El primer ejercicio sin terminar desde `desde` (o `desde` si no queda ninguno después). */
export function primeraPendiente(items: ItemRegistro[], desde: number): number {
  const siguiente = items.findIndex((it, i) => i >= desde && !it.series.every((s) => s.hecho));
  return siguiente === -1 ? Math.min(desde, items.length - 1) : siguiente;
}

/**
 * Ejercicio actual después de cambiar a mano una serie del ejercicio `i` (`items` ya cambiados).
 * Teclear repeticiones o segundos (`hecho` sin definir) nunca mueve la posición, y marcar series sueltas
 * de otro ejercicio tampoco: así no se pierde la fase en curso. Solo se avanza al completar el actual, y
 * desmarcar una serie lleva a ella para repetirla.
 */
export function actualTrasCambio(items: ItemRegistro[], actual: number, i: number, hecho: boolean | undefined): number {
  if (hecho === false) return i;
  if (hecho === true && items[actual]?.series.every((s) => s.hecho)) return primeraPendiente(items, actual);
  return actual;
}

export function iniciarGuia(ahora: number, enMarcha: boolean): Guia {
  return { fase: "trabajo", reloj: enMarcha ? cronometroNuevo(ahora) : restaurar(0) };
}

/** Pausa o reanuda la fase a la vez que la sesión. */
export function sincronizar(g: Guia, enMarcha: boolean, ahora: number): Guia {
  return { ...g, reloj: enMarcha ? reanudar(g.reloj, ahora) : pausar(g.reloj, ahora) };
}

/**
 * Tras marcar una serie como hecha: descanso si queda trabajo y la ficha prevé descanso; si no,
 * directamente a trabajar en lo siguiente.
 */
export function trasCompletarSerie(descansoSeg: number, quedaTrabajo: boolean, ahora: number, enMarcha: boolean): Guia {
  const ms = Math.min(MAX_DESCANSO_MS, Math.max(0, Math.round(descansoSeg * 1000)));
  if (!quedaTrabajo || ms === 0) return iniciarGuia(ahora, enMarcha);
  return { fase: "descanso", descansoMs: ms, reloj: enMarcha ? cronometroNuevo(ahora) : restaurar(0) };
}

export interface EstadoGuia {
  fase: FaseGuia;
  /** La serie en la que se trabaja o, en el descanso, la que viene después. `null` si ya no queda nada. */
  posicion: Posicion | null;
  /** Duración de la fase, o `null` si no tiene límite (series por repeticiones). */
  duracionMs: number | null;
  transcurridoMs: number;
  restanteMs: number | null;
}

/**
 * Estado que se muestra. `previstos[i]` son los segundos por serie del ejercicio i (`null` si es por
 * repeticiones): solo las series de tiempo tienen cuenta atrás de trabajo. La cuenta atrás sale de lo
 * previsto y no del valor anotado en la serie: corregir ese valor a mano (lo que de verdad se hizo) no
 * debe acortar ni completar la serie en curso.
 */
export function estadoGuia(g: Guia, items: ItemRegistro[], previstos: (number | null)[], actual: number, ahora: number): EstadoGuia {
  const posicion = posicionActual(items, actual);
  const transcurrido = transcurridoMs(g.reloj, ahora);
  let duracionMs: number | null = null;
  if (g.fase === "descanso") duracionMs = g.descansoMs ?? 0;
  else if (posicion) {
    const segundos = previstos[posicion.ejercicio];
    duracionMs = segundos ? segundos * 1000 : null;
  }
  return {
    fase: g.fase,
    posicion,
    duracionMs,
    transcurridoMs: transcurrido,
    restanteMs: duracionMs === null ? null : Math.max(0, duracionMs - transcurrido),
  };
}

/** Qué hay que hacer cuando la cuenta atrás llega a cero. */
export type Vencimiento = "serie-cumplida" | "descanso-terminado" | null;

export function vencimiento(e: EstadoGuia): Vencimiento {
  if (e.restanteMs === null || e.restanteMs > 0 || !e.posicion) return null;
  return e.fase === "trabajo" ? "serie-cumplida" : "descanso-terminado";
}

/**
 * Retraso máximo con el que un vencimiento se da por bueno. El tic es de 1 s; más retraso significa que
 * la página estuvo congelada (pantalla bloqueada, pestaña en segundo plano o equipo suspendido).
 */
export const MARGEN_RETRASO_MS = 3000;

export type PasoTic =
  | { tipo: "serie-cumplida" | "descanso-terminado"; /** Desde cuándo cuenta la fase siguiente. */ desde: number }
  | { tipo: "cuenta" }
  | { tipo: "esperando" }
  | null;

/**
 * Qué hacer en un tic con la sesión en marcha. Con un vencimiento a tiempo, la fase siguiente empieza en
 * el instante exacto del vencimiento (sin desfase acumulado). Con mucho retraso no se da por hecha una
 * serie que nadie ha visto terminar ni se encadenan fases: la serie espera a «Serie hecha», y un descanso
 * vencido da paso al trabajo desde ahora.
 */
export function pasoDelTic(e: EstadoGuia, ahora: number): PasoTic {
  const fase = vencimiento(e);
  if (fase && e.duracionMs !== null) {
    const retraso = Math.max(0, e.transcurridoMs - e.duracionMs);
    const aTiempo = retraso <= MARGEN_RETRASO_MS;
    if (fase === "serie-cumplida") return aTiempo ? { tipo: fase, desde: ahora - retraso } : { tipo: "esperando" };
    return { tipo: fase, desde: aTiempo ? ahora - retraso : ahora };
  }
  if (e.restanteMs !== null && e.restanteMs > 0 && e.restanteMs <= 3000) return { tipo: "cuenta" };
  return null;
}

/** Milisegundos hasta que el reloj de la fase cumpla el siguiente segundo entero: ahí debe caer el tic. */
export function msHastaSiguienteSegundo(reloj: Cronometro, ahora: number): number {
  return 1000 - (Math.round(transcurridoMs(reloj, ahora)) % 1000);
}

export function aGuardada(g: Guia, ahora: number): GuiaGuardada {
  return {
    fase: g.fase,
    faseMs: Math.round(transcurridoMs(g.reloj, ahora)),
    ...(g.fase === "descanso" ? { descansoMs: g.descansoMs ?? 0 } : {}),
  };
}

/** Siempre en pausa: el tiempo con la página cerrada no cuenta. */
export function deGuardada(g: GuiaGuardada): Guia {
  return { fase: g.fase, reloj: restaurar(g.faseMs), ...(g.fase === "descanso" ? { descansoMs: g.descansoMs ?? 0 } : {}) };
}

/** Valida una guía leída del almacenamiento o de una copia. Una guía dañada se descarta, nunca la sesión entera. */
export function validarGuia(x: unknown): GuiaGuardada | undefined {
  if (typeof x !== "object" || x === null || Array.isArray(x)) return undefined;
  const o = x as Record<string, unknown>;
  const entero = (v: unknown, max: number) => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max;
  if (o.fase !== "trabajo" && o.fase !== "descanso") return undefined;
  if (!entero(o.faseMs, MAX_MS_SESION)) return undefined;
  if (o.fase === "descanso") {
    if (!entero(o.descansoMs, MAX_DESCANSO_MS)) return undefined;
    return { fase: "descanso", faseMs: o.faseMs as number, descansoMs: o.descansoMs as number };
  }
  return { fase: "trabajo", faseMs: o.faseMs as number };
}
