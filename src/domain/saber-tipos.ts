/**
 * Base de conocimientos de la IA propia (expansión 2026-12-17). TypeScript puro: sin React ni APIs del navegador.
 *
 * Cada ficha es conocimiento redactado y revisado, no generado: la IA propia lo selecciona y lo compone según la
 * pregunta (qué es, cómo se hace, errores, cuándo, cómo entrenarlo…). Las relaciones (ejercicios, lecciones,
 * conceptos, fichas de la guía) apuntan a contenido que existe: lo vigila `tests/unit/saber.test.ts`.
 */

export type AreaSaber =
  | "tactica"
  | "tecnica"
  | "posiciones"
  | "fisico"
  | "entrenamiento"
  | "porteros"
  | "reglamento"
  | "analisis"
  | "balon-parado"
  | "psicologia"
  | "historia"
  | "entrenadores";

export const AREAS_SABER: readonly { id: AreaSaber; nombre: string; descripcion: string }[] = [
  { id: "tactica", nombre: "Táctica colectiva", descripcion: "Sistemas, ataque, defensa, transiciones y lectura del juego" },
  { id: "tecnica", nombre: "Técnica individual", descripcion: "Control, pase, conducción, regate, protección y tiro" },
  { id: "posiciones", nombre: "Posiciones", descripcion: "Portero, cierre, alas, pívot y portero-jugador" },
  { id: "porteros", nombre: "Porteros", descripcion: "Colocación, paradas, salidas, juego con los pies y comunicación" },
  { id: "fisico", nombre: "Preparación física", descripcion: "Fuerza, velocidad, agilidad, resistencia, prevención y recuperación" },
  { id: "entrenamiento", nombre: "Entrenamiento y planificación", descripcion: "Sesiones, calentamiento, semanas, temporada y entrenar con poco" },
  { id: "balon-parado", nombre: "Balón parado y estrategia", descripcion: "Banda, córner, faltas, sexta falta y final de partido" },
  { id: "reglamento", nombre: "Reglamento", descripcion: "Las reglas oficiales y cómo influyen en el juego" },
  { id: "analisis", nombre: "Análisis de partidos", descripcion: "Cómo observar un partido, un equipo o un jugador" },
  { id: "psicologia", nombre: "Mentalidad", descripcion: "Concentración, confianza, errores, nervios y comunicación" },
  { id: "entrenadores", nombre: "Formación de entrenadores", descripcion: "Dirigir, corregir, enseñar y preparar partidos" },
  { id: "historia", nombre: "Historia y cultura", descripcion: "Orígenes, competiciones y escuelas de juego" },
];

export type NivelSaber = "principiante" | "intermedio" | "avanzado" | "entrenador";

export interface ErrorSaber {
  error: string;
  correccion: string;
}

export interface FichaSaber {
  id: string;
  area: AreaSaber;
  /** Subcategoría visible (por ejemplo «Regate» o «Sistema 4-0»). */
  sub: string;
  titulo: string;
  /** Palabras y expresiones con las que la gente pregunta por esto (sin acentos no hace falta: se normaliza). */
  claves: string[];
  nivel: NivelSaber;
  /** Respuesta directa, en una o dos frases. */
  directa: string;
  /** Explicación: qué es y por qué importa. */
  explicacion: string;
  /** Cómo funciona o cómo se ejecuta, en pasos o claves. */
  pasos?: string[];
  /** Cuándo usarlo o en qué situación aparece en un partido de fútbol sala. */
  cuando?: string;
  ejemplo?: string;
  errores?: ErrorSaber[];
  /** Cómo mejorarlo: progresión o pautas. */
  mejorar?: string[];
  /** Riesgos o cuándo no conviene. */
  evitar?: string;
  /** Ids de ejercicios de la biblioteca. */
  ejercicios?: string[];
  lecciones?: string[];
  /** Ids de `CONCEPTOS`. */
  conceptos?: string[];
  /** Ids de la guía táctica (`guia-*.ts`). */
  guias?: string[];
  /** Otros enlaces internos que existen (rutas de la app). */
  enlaces?: { texto: string; href: string }[];
  /** Preguntas para seguir aprendiendo (se ofrecen al final de la respuesta). */
  profundizar?: string[];
  /** Preguntas predeterminadas propias de esta ficha (además de las que se generan por intención). */
  preguntas?: string[];
  /** Ids de `fuentes.ts`. */
  fuentes?: string[];
  /** Datos que pueden quedar desactualizados (competiciones, palmarés): la respuesta lo advierte. */
  actualizable?: string;
}
