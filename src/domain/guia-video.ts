/**
 * Guía para aprender con un vídeo (lote 98): que la persona no solo mire. Todo sale de la ficha del ejercicio y de su
 * competencia; si falta un dato, se omite esa parte. No describe lo que sale en el vídeo (nadie lo ha revisado).
 */

import { COMPETENCIAS } from "./competencias";
import type { Ejercicio } from "./types";

export interface GuiaVideo {
  /** Errores frecuentes del ejercicio: búscalos en el vídeo y en ti. */
  errores: string[];
  /** Cómo saber si lo haces bien: lo observable de la competencia del tema principal. */
  comprobar?: string;
  /** Cómo aumentar la dificultad cuando ya sale. */
  progresar?: string;
}

export function guiaDeVideo(e: Ejercicio): GuiaVideo {
  const competencia = COMPETENCIAS.find((c) => c.temas.includes(e.temas[0]));
  return {
    errores: e.erroresFrecuentes.slice(0, 3),
    comprobar: competencia?.observable,
    progresar: e.progresion || undefined,
  };
}
