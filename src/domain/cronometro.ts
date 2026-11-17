/**
 * Cronómetro de la sesión, sin reloj propio: recibe la hora como argumento para poder
 * probarlo y reconstruirlo tras una recarga.
 *
 * REGLA DE TIEMPO (documentada y probada): solo cuenta el tiempo de trabajo en que la
 * página estuvo abierta y el cronómetro en marcha. Una sesión recuperada tras cerrar o
 * recargar la página vuelve EN PAUSA con el tiempo acumulado hasta el último guardado; el
 * tiempo con la página cerrada no se suma. Quien entrena decide cuándo reanudar.
 */
export interface Cronometro {
  /** Milisegundos de trabajo acumulados hasta `desde` (sin contar el tramo en marcha). */
  acumuladoMs: number;
  /** Marca de tiempo (epoch ms) en que arrancó el tramo actual, o `null` si está en pausa. */
  desde: number | null;
}

/** Límite sensato: una sesión no pasa de diez horas de trabajo. */
export const MAX_MS_SESION = 10 * 60 * 60 * 1000;

export const cronometroNuevo = (ahora: number): Cronometro => ({ acumuladoMs: 0, desde: ahora });

export function transcurridoMs(c: Cronometro, ahora: number): number {
  const tramo = c.desde === null ? 0 : Math.max(0, ahora - c.desde); // un reloj que retrocede no resta
  return Math.min(MAX_MS_SESION, c.acumuladoMs + tramo);
}

export function pausar(c: Cronometro, ahora: number): Cronometro {
  return c.desde === null ? c : { acumuladoMs: transcurridoMs(c, ahora), desde: null };
}

export function reanudar(c: Cronometro, ahora: number): Cronometro {
  return c.desde === null ? { acumuladoMs: c.acumuladoMs, desde: ahora } : c;
}

/** Reconstruye el cronómetro desde lo guardado: siempre en pausa, sin sumar el tiempo cerrado. */
export function restaurar(acumuladoMs: number): Cronometro {
  return { acumuladoMs: Math.min(MAX_MS_SESION, Math.max(0, Math.round(acumuladoMs))), desde: null };
}

export function formatoReloj(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const dos = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}`;
}
