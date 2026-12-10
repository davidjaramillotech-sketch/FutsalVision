/**
 * Favoritos y ejercicios vistos (lote 101). Campo OPCIONAL `DatosApp.biblioteca`, como `aprendizaje`: los datos y las
 * copias anteriores no lo tienen y siguen siendo válidos sin migrar nada; solo aparece al marcar o ver un ejercicio.
 *
 * Tres cosas distintas, que no se mezclan:
 * - Favorito: lo marca la persona.
 * - Visto: abrió la ficha (no significa que lo hiciera).
 * - Realizado: sale de las sesiones registradas (`registros[].items` con alguna serie hecha); no se guarda aparte.
 */

import { ejercicioPorId } from "./ejercicios";
import { esISO } from "./fechas";
import type { DatosApp, RegistroSesion } from "./types";

export interface MarcaEjercicio {
  ejercicioId: string;
  /** Día de la marca (aaaa-mm-dd). */
  fecha: string;
}

export interface BibliotecaPersonal {
  favoritos: MarcaEjercicio[];
  /** Del más reciente al más antiguo, uno por ejercicio. */
  vistos: MarcaEjercicio[];
}

export const MAX_FAVORITOS = 300;
export const MAX_VISTOS = 20;

/**
 * Valida lo que viene del almacenamiento o de una copia. Lo que no es un objeto con listas se rechaza (devuelve
 * `null` para que quien llama decida); una marca dañada o de un ejercicio que ya no existe se ignora, y se quitan
 * repetidos (gana la fecha más reciente).
 */
export function leerBiblioteca(x: unknown): BibliotecaPersonal | null {
  if (typeof x !== "object" || x === null || Array.isArray(x)) return null;
  const o = x as Record<string, unknown>;
  const marcas = (v: unknown, max: number): MarcaEjercicio[] | null => {
    if (v === undefined) return [];
    if (!Array.isArray(v) || v.length > max * 2) return null;
    const por = new Map<string, string>();
    for (const m of v) {
      if (typeof m !== "object" || m === null) continue;
      const { ejercicioId, fecha } = m as Record<string, unknown>;
      if (typeof ejercicioId !== "string" || ejercicioId.length > 80 || !ejercicioPorId(ejercicioId) || !esISO(fecha)) continue;
      const previa = por.get(ejercicioId);
      if (!previa || fecha > previa) por.set(ejercicioId, fecha);
    }
    return [...por].map(([ejercicioId, fecha]) => ({ ejercicioId, fecha }));
  };
  const favoritos = marcas(o.favoritos, MAX_FAVORITOS);
  const vistos = marcas(o.vistos, MAX_VISTOS);
  if (!favoritos || !vistos) return null;
  return {
    favoritos: favoritos.sort((a, b) => a.ejercicioId.localeCompare(b.ejercicioId)).slice(0, MAX_FAVORITOS),
    vistos: vistos.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, MAX_VISTOS),
  };
}

const vacia = (): BibliotecaPersonal => ({ favoritos: [], vistos: [] });

export function esFavorito(datos: DatosApp, ejercicioId: string): boolean {
  return Boolean(datos.biblioteca?.favoritos.some((f) => f.ejercicioId === ejercicioId));
}

export function alternarFavorito(datos: DatosApp, ejercicioId: string, hoy: string): DatosApp {
  if (!ejercicioPorId(ejercicioId)) return datos;
  const b = datos.biblioteca ?? vacia();
  const favoritos = esFavorito(datos, ejercicioId)
    ? b.favoritos.filter((f) => f.ejercicioId !== ejercicioId)
    : [...b.favoritos, { ejercicioId, fecha: hoy }].sort((x, y) => x.ejercicioId.localeCompare(y.ejercicioId)).slice(0, MAX_FAVORITOS);
  return { ...datos, biblioteca: { ...b, favoritos } };
}

/**
 * Anota que se abrió una ficha. Si ya es la más reciente de hoy, devuelve EL MISMO objeto: así una recarga o volver a
 * la ficha no escribe nada ni crea registros repetidos.
 */
export function anotarVisto(datos: DatosApp, ejercicioId: string, hoy: string): DatosApp {
  if (!ejercicioPorId(ejercicioId)) return datos;
  const b = datos.biblioteca ?? vacia();
  const primero = b.vistos[0];
  if (primero && primero.ejercicioId === ejercicioId && primero.fecha === hoy) return datos;
  const vistos = [{ ejercicioId, fecha: hoy }, ...b.vistos.filter((v) => v.ejercicioId !== ejercicioId)].slice(0, MAX_VISTOS);
  return { ...datos, biblioteca: { ...b, vistos } };
}

/** Al combinar con una copia: unión de favoritos y de vistos (gana la fecha más reciente). */
export function combinarBiblioteca(a: BibliotecaPersonal | undefined, b: BibliotecaPersonal | undefined): BibliotecaPersonal | undefined {
  if (!a && !b) return undefined;
  return leerBiblioteca({
    favoritos: [...(a?.favoritos ?? []), ...(b?.favoritos ?? [])],
    vistos: [...(a?.vistos ?? []), ...(b?.vistos ?? [])],
  })!;
}

/** Última sesión registrada en la que se hizo al menos una serie del ejercicio (fecha aaaa-mm-dd), o `null`. */
export function ultimaRealizacion(registros: readonly RegistroSesion[], ejercicioId: string): { fecha: string; veces: number } | null {
  const fechas = registros
    .filter((r) => r.items.some((i) => i.ejercicioId === ejercicioId && i.series.some((s) => s.hecho)))
    .map((r) => r.fecha.slice(0, 10))
    .sort();
  return fechas.length ? { fecha: fechas.at(-1)!, veces: fechas.length } : null;
}
