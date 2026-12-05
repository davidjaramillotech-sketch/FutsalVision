import { estadoDeLeccion, type EstadoLeccion, type ProgresoAprendizaje } from "./aprendizaje";
import { LECCIONES, type Leccion } from "./lecciones";
import { senalesDe, type Senal } from "./senales";
import type { RegistroSesion } from "./types";

/** Repaso con tarjetas: se elige qué lecciones tocan y se intercalan sus señales. No guarda nada. */

const ORDEN: readonly EstadoLeccion[] = ["repasar", "toca-repaso", "por-practicar", "al-dia"];
export const MAX_TARJETAS = 12;

/** Las lecciones ya estudiadas, de la que más lo necesita a la que menos. */
export function leccionesParaRepasar(p: ProgresoAprendizaje | undefined, registros: readonly RegistroSesion[], hoy: string): Leccion[] {
  const estados = LECCIONES.map((l) => ({ l, e: estadoDeLeccion(p, l, registros, hoy) }));
  return ORDEN.flatMap((e) => estados.filter((x) => x.e === e).map((x) => x.l));
}

export interface Tarjeta extends Senal {
  leccion: Leccion;
}

export function tarjetasDeRepaso(lecciones: readonly Leccion[]): Tarjeta[] {
  const porRonda = [0, 1, 2].flatMap((ronda) =>
    lecciones.flatMap((leccion) => {
      const senal = senalesDe(leccion.id)[ronda];
      return senal ? [{ ...senal, leccion }] : [];
    }),
  );
  return porRonda.slice(0, MAX_TARJETAS);
}
