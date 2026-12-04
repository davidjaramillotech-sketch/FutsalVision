import { ejercicioPorId, minutosEstimados } from "./ejercicios";
import type { Ejercicio, Material, Nivel, Posicion, Zona } from "./types";

/**
 * Calentamiento suelto (5, 10, 15 y 20 minutos) para antes de entrenar o jugar, compuesto solo con
 * fichas ya publicadas: de menos a más. El orden y el reparto de minutos son PRÁCTICA DE CAMPO [P],
 * sin revisión de un preparador físico. No promete evitar lesiones.
 */

export const DURACIONES_CALENTAMIENTO = [5, 10, 15, 20] as const;
export type DuracionCalentamiento = (typeof DURACIONES_CALENTAMIENTO)[number];

export interface ContextoCalentamiento {
  minutos: DuracionCalentamiento;
  posicion: Posicion;
  nivel: Nivel;
  material: readonly Material[];
  molestias: readonly Zona[];
}

export interface PasoCalentamiento {
  ejercicio: Ejercicio;
  minutos: number;
}

export interface RutinaCalentamiento {
  pasos: PasoCalentamiento[];
  minutos: number;
  avisos: string[];
}

const PIERNAS: readonly Zona[] = ["tobillo", "rodilla", "cadera", "ingle"];

/**
 * Zonas que mueven de forma notable aunque su ficha no las marque como carga (`zonasCarga`). Con una
 * molestia ahí, el calentamiento prescinde del ejercicio. Se suman a `zonasCarga`.
 */
const ZONAS_MOVIDAS: Readonly<Record<string, readonly Zona[]>> = {
  "fis-calentamiento-neuromuscular": PIERNAS,
  "fis-coordinacion-carrera": PIERNAS,
  "fis-movilidad-cadera-tobillo": PIERNAS,
  "rec-tobillo-pie": ["tobillo"],
};

/** Hueco de la rutina: el primer ejercicio posible y sin repetir de la lista, durante esos minutos. */
type Hueco = readonly [candidatos: readonly string[], minutos: number];

const ACTIVAR = ["mov-activacion"];
const BALON = ["fis-calentamiento-balon", "fis-coordinacion-carrera", "fis-movilidad-cadera-tobillo", "rec-tobillo-pie"];
const MOVILIDAD = ["fis-movilidad-cadera-tobillo", "rec-tobillo-pie"];
const CARRERA = ["fis-coordinacion-carrera", "rec-tobillo-pie"];
const HOMBROS = ["rec-hombros-espalda-alta"];
const NEUROMUSCULAR = ["fis-calentamiento-neuromuscular"];

function huecos(minutos: DuracionCalentamiento, portero: boolean, neuromuscular: boolean): Hueco[] {
  switch (minutos) {
    case 5:
      return [[ACTIVAR, 3], [BALON, 2]];
    case 10:
      return portero
        ? [[ACTIVAR, 4], [HOMBROS, 2], [MOVILIDAD, 2], [BALON, 2]]
        : [[ACTIVAR, 4], [MOVILIDAD, 3], [BALON, 3]];
    case 15:
      if (neuromuscular) return portero ? [[NEUROMUSCULAR, 10], [HOMBROS, 2], [BALON, 3]] : [[NEUROMUSCULAR, 10], [BALON, 5]];
      return portero
        ? [[ACTIVAR, 5], [HOMBROS, 2], [MOVILIDAD, 3], [BALON, 3], [CARRERA, 2]]
        : [[ACTIVAR, 5], [MOVILIDAD, 4], [BALON, 4], [CARRERA, 2]];
    case 20:
      if (neuromuscular) {
        return portero ? [[ACTIVAR, 4], [HOMBROS, 2], [NEUROMUSCULAR, 10], [BALON, 4]] : [[ACTIVAR, 4], [NEUROMUSCULAR, 10], [BALON, 6]];
      }
      return portero
        ? [[ACTIVAR, 7], [HOMBROS, 2], [MOVILIDAD, 3], [BALON, 5], [CARRERA, 3]]
        : [[ACTIVAR, 7], [MOVILIDAD, 4], [BALON, 6], [CARRERA, 3]];
  }
}

export function rutinaCalentamiento(c: ContextoCalentamiento): RutinaCalentamiento {
  const posible = (id: string): Ejercicio | null => {
    const e = ejercicioPorId(id);
    if (!e || !e.material.every((m) => c.material.includes(m))) return null;
    if ([...e.zonasCarga, ...(ZONAS_MOVIDAS[id] ?? [])].some((z) => c.molestias.includes(z))) return null;
    return e;
  };

  // El neuromuscular lleva saltos: no entra en iniciación ni con molestias en las piernas.
  const neuromuscular = c.nivel !== "iniciacion" && posible("fis-calentamiento-neuromuscular") !== null;
  const pasos: PasoCalentamiento[] = [];
  for (const [candidatos, previstos] of huecos(c.minutos, c.posicion === "portero", neuromuscular)) {
    const ejercicio = candidatos.map(posible).find((e) => e !== null && !pasos.some((p) => p.ejercicio.id === e.id));
    if (ejercicio) pasos.push({ ejercicio, minutos: Math.min(previstos, minutosEstimados(ejercicio)) });
  }

  const minutos = pasos.reduce((t, p) => t + p.minutos, 0);
  const avisos: string[] = [];
  if (c.molestias.length > 0) {
    avisos.push(
      "Has indicado molestias: calienta suave y para si algo duele. Esto no es una valoración médica; si el dolor es agudo o no mejora, consulta a un profesional sanitario.",
    );
  }
  if (minutos < c.minutos) {
    avisos.push(
      `Con tus molestias o tu material, hoy la rutina es más corta: unos ${minutos} de los ${c.minutos} minutos elegidos. No hace falta rellenar el resto.`,
    );
  }
  return { pasos, minutos, avisos };
}
