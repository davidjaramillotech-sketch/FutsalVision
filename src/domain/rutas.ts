import { estadoDeLeccion, type EstadoLeccion, type ProgresoAprendizaje } from "./aprendizaje";
import { leccionPorId, type Leccion } from "./lecciones";
import type { RegistroSesion } from "./types";

/**
 * Rutas de aprendizaje: recorridos ordenados de lecciones ya publicadas, según lo que se quiere mejorar. No
 * guardan nada: el avance se calcula del progreso de cada lección y de las sesiones reales. El orden es una
 * propuesta propia (práctica de campo [P]), no un programa validado; nada se bloquea.
 */

export interface RutaAprendizaje {
  id: string;
  titulo: string;
  descripcion: string;
  /** Ids de `lecciones.ts`, en el orden recomendado. */
  lecciones: string[];
}

export const RUTAS_APRENDIZAJE: readonly RutaAprendizaje[] = [
  {
    id: "desde-cero",
    titulo: "Empiezo desde cero",
    descripcion: "Colocarte, recibir, pasar, moverte y las reglas que más se usan. No hace falta saber nada antes.",
    lecciones: ["perfil-corporal", "pase-a-la-pierna", "la-suela", "control-orientado", "apoyo-sin-balon", "entre-balon-y-porteria", "saques-cuatro-segundos"],
  },
  {
    id: "con-balon",
    titulo: "Con el balón en los pies",
    descripcion: "Controlar, proteger, regatear y elegir cómo rematar.",
    lecciones: ["perfil-corporal", "control-orientado", "la-suela", "cuando-regatear", "elegir-remate", "segundo-palo", "pivot-proteger-girar"],
  },
  {
    id: "jugar-en-equipo",
    titulo: "Atacar en equipo",
    descripcion: "Paredes, diagonales, tercer hombre, sistemas y juego con pívot.",
    lecciones: ["la-pared", "paralela-y-diagonal", "amplitud-y-profundidad", "tercer-hombre", "superioridad", "sistemas-juego", "jugar-con-pivot", "pivot-proteger-girar", "segundo-palo", "salida-de-presion"],
  },
  {
    id: "defender",
    titulo: "Defender mejor",
    descripcion: "Del uno contra uno a las coberturas, la basculación y la presión.",
    lecciones: ["entre-balon-y-porteria", "temporizar", "uno-contra-uno-defensivo", "presionar-y-cubrir", "interceptar", "basculacion", "defender-pivot", "marcaje-al-hombre", "defender-inferioridad", "presion-alta"],
  },
  {
    id: "transiciones",
    titulo: "Perder y recuperar el balón",
    descripcion: "Qué hacer en los primeros segundos de cada cambio de posesión.",
    lecciones: ["primer-segundo", "repliegue", "superioridad", "temporizar", "defender-inferioridad", "leer-el-juego"],
  },
  {
    id: "portero",
    titulo: "Portero",
    descripcion: "Ángulo, juego con los pies, uno contra uno y portero-jugador.",
    lecciones: ["portero-angulo", "portero-pies-y-reloj", "portero-uno-contra-uno", "portero-jugador"],
  },
  {
    id: "reglas-partido",
    titulo: "Reglas y manejo del partido",
    descripcion: "Saques, faltas acumuladas, balón parado y los últimos minutos.",
    lecciones: ["saques-cuatro-segundos", "faltas-acumuladas", "corner-ensayado", "gestionar-el-final"],
  },
];

export function rutaPorId(id: string): RutaAprendizaje | undefined {
  return RUTAS_APRENDIZAJE.find((r) => r.id === id);
}

export function rutasDeLeccion(leccionId: string): RutaAprendizaje[] {
  return RUTAS_APRENDIZAJE.filter((r) => r.lecciones.includes(leccionId));
}

export interface ProgresoRuta {
  total: number;
  /** Lecciones cuya última respuesta fue correcta. */
  respondidas: number;
  /** Respondidas bien y entrenadas después. */
  practicadas: number;
  /** Lo que conviene hacer ahora en esta ruta; `null` si todo está al día. */
  siguiente: { leccion: Leccion; estado: EstadoLeccion } | null;
}

/** Mismo orden de prioridad que el «siguiente paso» de la Academia: fallado, sin practicar, repaso y nueva. */
const PRIORIDAD: readonly EstadoLeccion[] = ["repasar", "por-practicar", "toca-repaso", "nueva"];

export function progresoDeRuta(
  ruta: RutaAprendizaje,
  aprendizaje: ProgresoAprendizaje | undefined,
  registros: readonly RegistroSesion[],
  hoy: string,
): ProgresoRuta {
  const pasos = ruta.lecciones.flatMap((id) => {
    const leccion = leccionPorId(id);
    return leccion ? [{ leccion, estado: estadoDeLeccion(aprendizaje, leccion, registros, hoy) }] : [];
  });
  const siguiente = PRIORIDAD.flatMap((e) => pasos.filter((p) => p.estado === e))[0] ?? null;
  return {
    total: pasos.length,
    respondidas: pasos.filter((p) => p.estado !== "nueva" && p.estado !== "repasar").length,
    practicadas: pasos.filter((p) => p.estado === "al-dia" || p.estado === "toca-repaso").length,
    siguiente,
  };
}
