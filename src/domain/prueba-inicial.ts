import { leccionPorId, type Leccion } from "./lecciones";
import { rutaPorId, type RutaAprendizaje } from "./rutas";
import type { Posicion } from "./types";

/**
 * Prueba inicial: unas pocas preguntas de lecciones ya publicadas para proponer por dónde empezar. Mide solo
 * lo que se responde (no la técnica ni la condición física) y no se guarda: no marca ninguna lección como
 * estudiada. Elección de preguntas y regla de propuesta: criterio propio [P], sin validación.
 */

export const PREGUNTAS_INICIALES: readonly { leccionId: string; rutaId: string }[] = [
  { leccionId: "perfil-corporal", rutaId: "desde-cero" },
  { leccionId: "apoyo-sin-balon", rutaId: "desde-cero" },
  { leccionId: "entre-balon-y-porteria", rutaId: "desde-cero" },
  { leccionId: "saques-cuatro-segundos", rutaId: "reglas-partido" },
  { leccionId: "faltas-acumuladas", rutaId: "reglas-partido" },
  { leccionId: "la-pared", rutaId: "jugar-en-equipo" },
  { leccionId: "superioridad", rutaId: "jugar-en-equipo" },
  { leccionId: "presionar-y-cubrir", rutaId: "defender" },
  { leccionId: "temporizar", rutaId: "defender" },
  { leccionId: "primer-segundo", rutaId: "transiciones" },
];

/** Con este número de fallos en las bases se propone empezar por ellas. */
const FALLOS_DE_BASE = 2;

export interface ResultadoPrueba {
  aciertos: number;
  total: number;
  ruta: RutaAprendizaje;
  /** Por qué esa ruta, citando las respuestas. */
  motivo: string;
  /** Ruta de la posición, aparte de la propuesta. */
  ademas?: RutaAprendizaje;
  /** Lecciones de las preguntas falladas o sin responder. */
  repasar: Leccion[];
}

/** `respuestas`: por id de lección, si se acertó. Lo que falte cuenta como fallado. */
export function evaluarPrueba(respuestas: Readonly<Record<string, boolean>>, posicion: Posicion | undefined): ResultadoPrueba {
  const falladas = PREGUNTAS_INICIALES.filter((q) => respuestas[q.leccionId] !== true);
  const base = falladas.filter((q) => q.rutaId === "desde-cero").length;

  let rutaId = "jugar-en-equipo";
  let motivo = "Has acertado todo: sigue por el juego en equipo y mira las lecciones de nivel avanzado.";
  if (base >= FALLOS_DE_BASE) {
    rutaId = "desde-cero";
    motivo = `Has fallado ${base} preguntas sobre las bases: conviene asentarlas antes de seguir.`;
  } else if (falladas.length > 0) {
    // La ruta con mayor proporción de fallos; en empate, la que se pregunta antes.
    const proporcion = (id: string) => falladas.filter((q) => q.rutaId === id).length / PREGUNTAS_INICIALES.filter((q) => q.rutaId === id).length;
    rutaId = [...new Set(falladas.map((q) => q.rutaId))].reduce((mejor, id) => (proporcion(id) > proporcion(mejor) ? id : mejor));
    motivo = "Es donde más preguntas has fallado.";
  }

  return {
    aciertos: PREGUNTAS_INICIALES.length - falladas.length,
    total: PREGUNTAS_INICIALES.length,
    ruta: rutaPorId(rutaId)!,
    motivo,
    ademas: posicion === "portero" ? rutaPorId("portero") : undefined,
    repasar: falladas.flatMap((q) => leccionPorId(q.leccionId) ?? []),
  };
}
