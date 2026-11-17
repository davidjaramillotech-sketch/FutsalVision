import { ejercicioPorId } from "./ejercicios";
import { lunesDe, sumarDias } from "./fechas";
import type { Categoria, Plan, RegistroSesion } from "./types";

export interface Resumen {
  sesiones: number;
  minutos: number;
  rpeMedio: number | null;
  /** Semanas seguidas, hasta la actual o la anterior, con al menos una sesión. */
  rachaSemanas: number;
  seriesPorCategoria: { categoria: Categoria; series: number }[];
  /** Sesiones por semana de las últimas 8 semanas, de la más antigua a la actual. */
  porSemana: { lunes: string; sesiones: number }[];
  /** Sesiones del plan cuya fecha ya ha llegado y cuántas de ellas se registraron. */
  plan: { previstas: number; hechas: number } | null;
}

export function seriesHechas(r: RegistroSesion): number {
  return r.items.reduce((t, i) => t + i.series.filter((s) => s.hecho).length, 0);
}

export function resumir(registros: RegistroSesion[], plan: Plan | null, hoy: string): Resumen {
  const minutos = registros.reduce((t, r) => t + r.duracionMin, 0);
  const rpeMedio = registros.length
    ? Math.round((registros.reduce((t, r) => t + r.rpe, 0) / registros.length) * 10) / 10
    : null;

  const semanasConSesion = new Set(registros.map((r) => lunesDe(r.fecha)));
  let cursor = lunesDe(hoy);
  if (!semanasConSesion.has(cursor)) cursor = sumarDias(cursor, -7);
  let rachaSemanas = 0;
  while (semanasConSesion.has(cursor)) {
    rachaSemanas++;
    cursor = sumarDias(cursor, -7);
  }

  const conteo = new Map<Categoria, number>();
  for (const r of registros) {
    for (const item of r.items) {
      const categoria = ejercicioPorId(item.ejercicioId)?.categoria;
      if (!categoria || categoria === "movilidad") continue;
      conteo.set(categoria, (conteo.get(categoria) ?? 0) + item.series.filter((s) => s.hecho).length);
    }
  }
  const seriesPorCategoria = [...conteo.entries()]
    .map(([categoria, series]) => ({ categoria, series }))
    .filter((x) => x.series > 0)
    .sort((a, b) => b.series - a.series);

  const porSemana = Array.from({ length: 8 }, (_, i) => {
    const lunes = sumarDias(lunesDe(hoy), -7 * (7 - i));
    return { lunes, sesiones: registros.filter((r) => lunesDe(r.fecha) === lunes).length };
  });

  let datosPlan: Resumen["plan"] = null;
  if (plan) {
    const pasadas = plan.sesiones.filter((s) => s.fecha <= hoy);
    const fechas = new Set(registros.map((r) => r.fecha));
    datosPlan = { previstas: pasadas.length, hechas: pasadas.filter((s) => fechas.has(s.fecha)).length };
  }

  return { sesiones: registros.length, minutos, rpeMedio, rachaSemanas, seriesPorCategoria, porSemana, plan: datosPlan };
}
