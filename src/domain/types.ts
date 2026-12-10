/**
 * Tipos del dominio de Futsal Vision.
 * Este directorio es TypeScript puro: sin React, sin DOM y sin Next.js,
 * para poder reutilizarlo tal cual en una app Expo/React Native.
 */

import type { BibliotecaPersonal } from "./biblioteca-personal";
import type { ProgresoAprendizaje } from "./aprendizaje";
import type { Tema } from "./taxonomia";

export type Posicion = "ala" | "cierre" | "pivot" | "portero";
export type Nivel = "iniciacion" | "intermedio" | "avanzado";

export type Categoria =
  | "movilidad"
  | "tecnica"
  | "regate"
  | "agilidad"
  | "velocidad"
  | "resistencia"
  | "fuerza"
  | "finalizacion"
  | "tactica"
  | "portero";

export type Objetivo =
  | "tecnica"
  | "regate"
  | "velocidad"
  | "resistencia"
  | "fuerza"
  | "finalizacion"
  | "tactica"
  | "porteria";

export type Material = "balon" | "conos" | "pared" | "porteria" | "escalera" | "bandas";

/** Zonas del cuerpo que un ejercicio carga de forma notable. */
export type Zona = "tobillo" | "rodilla" | "cadera" | "ingle" | "espalda" | "hombro" | "muneca";

export type Intensidad = "baja" | "media" | "alta";

/** E = evidencia publicada, P = práctica de campo, H = hipótesis. */
export type NivelEvidencia = "E" | "P" | "H";

/** 0 = domingo … 6 = sábado (igual que Date.getDay()). */
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type Modo = "normal" | "reducido" | "recuperacion";

/** Personas disponibles hoy. `porteros` forma parte de `total`. */
export interface Participantes {
  total: number;
  porteros: number;
}

/** Reparto resuelto: campo = total − porteros. */
export interface Reparto {
  total: number;
  campo: number;
  porteros: number;
}

export interface RequisitoParticipantes {
  /** Jugadores de campo mínimos. 0 solo en ejercicios de portero en solitario. */
  minCampo: number;
  /** Porteros que el ejercicio necesita para tener sentido. */
  minPorteros: number;
  /** Personas de cualquier tipo. Para ejercicios físicos que también puede hacer un portero. */
  minPersonas?: number;
  /** Texto corto de cómo se adapta con más gente o con portero. */
  adaptacion?: string;
  /** Cuántas personas pueden hacerlo a la vez. Con más, se rota. No limita quién lo puede hacer. */
  maxPersonas?: number;
}

export interface Dosis {
  series: number;
  /** Repeticiones por serie, o bien `segundos` de trabajo. */
  reps?: number;
  segundos?: number;
  /** Lo que dura una repetición con su vuelta al inicio. Solo para estimar el tiempo. */
  segundosPorRep?: number;
  descansoSeg: number;
}

export interface Riesgo {
  riesgo: string;
  precaucion: string;
}

export interface Ejercicio {
  id: string;
  titulo: string;
  /** Categoría de planificación (plan, sesiones, estadísticas). Ver `taxonomia.ts`. */
  categoria: Categoria;
  /** Temas que trabaja; el primero es el principal y decide su área. Nunca vacío. */
  temas: Tema[];
  /** Palabras extra para la búsqueda. */
  etiquetas?: string[];
  /** Espacio que necesita, en lenguaje natural ("Una pared y 5 m libres"). */
  espacio?: string;
  /** Cómo hacerlo solo, si la versión principal necesita compañeros (o cómo hacerlo solo en casa). */
  alternativaIndividual?: string;
  /** Cómo aprovecharlo con más compañeros. */
  varianteGrupal?: string;
  /** Posiciones para las que es especialmente útil. Vacío = todas. */
  posiciones: Posicion[];
  nivel: Nivel;
  intensidad: Intensidad;
  objetivo: string;
  explicacion: string[];
  material: Material[];
  participantes: RequisitoParticipantes;
  dosis: Dosis;
  zonasCarga: Zona[];
  erroresFrecuentes: string[];
  progresion: string;
  regresion: string;
  adaptacionFatiga: string;
  riesgos: Riesgo[];
  /**
   * `escenaId`: animación táctica de cancha entera (`escenas.ts`). `demos`: esquemas o ilustraciones
   * del gesto (`esquemas.ts`, `gestos.ts`), en el orden en que se muestran. Son datos del código, no
   * del usuario: no se guardan ni viajan en las copias.
   */
  multimedia: { video?: string; escenaId?: string; demos?: string[] };
  fuentes: string[];
  nivelEvidencia: NivelEvidencia;
}

export interface Evaluacion {
  id: string;
  fecha: string; // ISO yyyy-mm-dd
  /** Sprint de 10 m, en segundos. */
  sprint10m?: number;
  /** Circuito de zigzag con balón, en segundos. */
  zigzagBalon?: number;
  /** Salto vertical, en cm. */
  saltoVertical?: number;
  /** Toques seguidos sin que caiga el balón. */
  toques?: number;
  nota?: string;
}

export interface Perfil {
  nombre: string;
  posicion: Posicion;
  /**
   * Otras posiciones que también juega. Opcional y nunca incluye la principal: los datos anteriores no la
   * tienen y siguen siendo válidos. Solo sirve para dar prioridad a ejercicios útiles para ellas.
   */
  posicionesSecundarias?: Posicion[];
  nivel: Nivel;
  /** Años jugando a fútbol sala. */
  experienciaAnios: number;
  /** El usuario declara ser menor de edad: el plan evita el trabajo de fuerza de intensidad alta. */
  menorDeEdad: boolean;
  objetivos: Objetivo[];
  material: Material[];
  dias: DiaSemana[];
  minutosPorSesion: number;
  molestias: Zona[];
  /** Con quién suele entrenar; se puede cambiar cada día. */
  participantesHabituales: Participantes;
}

export type Fase = "base" | "desarrollo" | "consolidacion" | "descarga";

export interface SesionPlan {
  fecha: string; // ISO yyyy-mm-dd
  semana: number; // 1…N
  fase: Fase;
  focos: Categoria[];
}

export interface Plan {
  id: string;
  semanas: 4 | 8 | 12;
  inicio: string; // ISO
  creado: string; // ISO
  sesiones: SesionPlan[];
}

export interface SerieRegistro {
  hecho: boolean;
  reps?: number;
  segundos?: number;
}

export interface ItemRegistro {
  ejercicioId: string;
  series: SerieRegistro[];
}

export interface RegistroSesion {
  id: string;
  fecha: string; // ISO
  planId?: string;
  modo: Modo;
  participantes: Participantes;
  items: ItemRegistro[];
  /** Esfuerzo percibido de la sesión, 1–10. */
  rpe: number;
  /** Fatiga general al terminar, 1 (fresco) – 5 (agotado). */
  fatiga: number;
  duracionMin: number;
  nota?: string;
}

export interface Ajustes {
  reducirMovimiento: boolean;
}

/** Todo lo que la app guarda. `version` permite migrar datos más adelante. */
export interface DatosApp {
  version: 1;
  perfil: Perfil | null;
  plan: Plan | null;
  registros: RegistroSesion[];
  evaluaciones: Evaluacion[];
  ajustes: Ajustes;
  /**
   * Progreso de las lecciones (ver `aprendizaje.ts`). Opcional a propósito: los datos y las copias
   * anteriores no lo tienen y siguen siendo válidos sin migrar nada.
   */
  aprendizaje?: ProgresoAprendizaje;
  /**
   * Favoritos y ejercicios vistos (lote 101, ver `biblioteca-personal.ts`). Opcional, como `aprendizaje`: sin
   * migración y compatible con datos y copias anteriores.
   */
  biblioteca?: BibliotecaPersonal;
}
