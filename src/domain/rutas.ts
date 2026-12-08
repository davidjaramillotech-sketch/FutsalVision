import { estadoDeLeccion, type EstadoLeccion, type ProgresoAprendizaje } from "./aprendizaje";
import { leccionPorId, type Leccion } from "./lecciones";
import type { Posicion, RegistroSesion } from "./types";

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
  /** Ruta propia de una posición (lote 56): lo común primero y lo propio de la posición después. */
  posicion?: Posicion;
  /**
   * Rutas por objetivo (lote 68): competencias que la ruta lleva a la pista (un ejercicio) y a decidir (una
   * situación «Decide tú»), igual que las rutas de posición con sus competencias clave.
   */
  competencias?: string[];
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
    descripcion: "Ángulo, desplazamientos, atrapar y desviar, juego con los pies, uno contra uno y portero-jugador.",
    lecciones: ["portero-angulo", "portero-desplazamientos", "portero-pies-y-reloj", "portero-blocar-desviar", "portero-uno-contra-uno", "portero-jugador"],
    posicion: "portero",
  },
  // Lote 56: rutas por posición, hechas con lecciones publicadas. El orden respeta los prerrequisitos.
  {
    id: "ala",
    titulo: "Ala",
    descripcion: "Recibir orientado, encarar, combinar por banda, llegar al segundo palo y volver a defender tras perder.",
    lecciones: [
      "perfil-corporal", "control-orientado", "la-suela", "cuando-regatear", "apoyo-sin-balon", "la-pared", "paralela-y-diagonal",
      "amplitud-y-profundidad", "segundo-palo", "elegir-remate", "entre-balon-y-porteria", "uno-contra-uno-defensivo", "primer-segundo", "repliegue",
    ],
    posicion: "ala",
  },
  {
    id: "cierre",
    titulo: "Cierre",
    descripcion: "El último defensor: proteger el centro, temporizar, cubrir y bascular, y empezar la salida del balón.",
    lecciones: [
      "entre-balon-y-porteria", "pase-a-la-pierna", "temporizar", "uno-contra-uno-defensivo", "presionar-y-cubrir", "basculacion", "apoyo-sin-balon",
      "paralela-y-diagonal", "salida-de-presion", "primer-segundo", "repliegue", "defender-inferioridad", "la-pared", "jugar-con-pivot", "defender-pivot",
    ],
    posicion: "cierre",
  },
  {
    id: "pivot",
    titulo: "Pívot",
    descripcion: "De espaldas a la portería: proteger, descargar o girarse, combinar con el tercer hombre, rematar y ser el primero en presionar.",
    lecciones: [
      "la-suela", "perfil-corporal", "apoyo-sin-balon", "la-pared", "jugar-con-pivot", "pivot-proteger-girar", "tercer-hombre", "control-orientado",
      "elegir-remate", "paralela-y-diagonal", "segundo-palo", "entre-balon-y-porteria", "presionar-y-cubrir", "presion-alta",
    ],
    posicion: "pivot",
  },
  {
    id: "reglas-partido",
    titulo: "Reglas y manejo del partido",
    descripcion: "Saques, faltas acumuladas, balón parado y los últimos minutos.",
    lecciones: ["saques-cuatro-segundos", "faltas-acumuladas", "corner-ensayado", "gestionar-el-final"],
  },
  // Lote 68: rutas por objetivo, con lecciones publicadas. Para defender mejor ya está la ruta «Defender mejor».
  {
    id: "objetivo-primer-toque",
    titulo: "Mejorar el primer toque",
    descripcion: "Perfilarte antes de recibir, dominar la suela y orientar el primer toque hacia donde vas a jugar, también con presión.",
    lecciones: ["perfil-corporal", "la-suela", "control-orientado", "salida-de-presion", "leer-el-juego"],
    competencias: ["tec-control", "tec-recepcion", "ata-salida-presion"],
  },
  {
    id: "objetivo-pase",
    titulo: "Mejorar el pase",
    descripcion: "Pasar a la pierna que toca, ofrecerte después del pase y combinar: pared, paralela, diagonal y tercer hombre.",
    lecciones: ["pase-a-la-pierna", "apoyo-sin-balon", "la-pared", "paralela-y-diagonal", "tercer-hombre", "salida-de-presion"],
    competencias: ["tec-pase", "ata-apoyos", "ata-salida-presion"],
  },
  {
    id: "objetivo-finalizacion",
    titulo: "Mejorar la finalización",
    descripcion: "Controlar para rematar, elegir el remate según el portero, llegar al segundo palo y aprovechar al pívot y las superioridades.",
    lecciones: ["control-orientado", "elegir-remate", "paralela-y-diagonal", "segundo-palo", "jugar-con-pivot", "superioridad"],
    competencias: ["tec-finalizacion", "ata-amplitud-profundidad", "ata-superioridades"],
  },
  {
    id: "objetivo-vision",
    titulo: "Mejorar la visión de juego",
    descripcion: "Mirar antes de recibir, ocupar bien la pista, reconocer las superioridades y leer el juego también defendiendo.",
    lecciones: ["perfil-corporal", "apoyo-sin-balon", "amplitud-y-profundidad", "superioridad", "basculacion", "leer-el-juego"],
    competencias: ["men-decisiones", "ata-apoyos", "def-basculacion"],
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
