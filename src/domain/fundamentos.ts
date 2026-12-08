import type { Ejercicio } from "./types";
import { temasDeArea, type Area, type Tema } from "./taxonomia";

/**
 * Fundamentos del fútbol sala (organización aprobada el 2026-11-19, ver docs/PROPUESTA-FUNDAMENTOS.md).
 *
 * Es una CAPA DE PRESENTACIÓN sobre la taxonomía existente (áreas → temas): no cambia temas, áreas,
 * categorías, ids ni datos guardados. Un fundamento agrupa temas existentes y, en «Juego real», una
 * lista explícita de ejercicios que ya existen (es una vista transversal de situaciones de partido).
 * Las rutas antiguas (`/entrenar/habilidad`…) siguen funcionando igual.
 */

export type IdFundamento = "control" | "pase" | "regate" | "tiro" | "defensa" | "tactica" | "juego" | "portero" | "fisico";
export type GrupoFundamento = "balon" | "equipo" | "especifico";

export interface Fundamento {
  id: IdFundamento;
  nombre: string;
  /** Nombre corto para fichas y filtros. */
  corto: string;
  grupo: GrupoFundamento;
  descripcion: string;
  /** Temas existentes que forman el fundamento. */
  temas: readonly Tema[];
  /** Ejercicios existentes añadidos de forma explícita (solo «Juego real»). */
  ejercicios?: readonly string[];
  /** Área cuya sesión guiada es la más cercana (la sesión por fundamento todavía no existe). */
  area: Area;
}

export const GRUPOS_FUNDAMENTO: readonly { id: GrupoFundamento; nombre: string; fundamentos: IdFundamento[] }[] = [
  { id: "balon", nombre: "Con balón", fundamentos: ["control", "pase", "regate", "tiro"] },
  { id: "equipo", nombre: "Sin balón y en equipo", fundamentos: ["defensa", "tactica", "juego"] },
  { id: "especifico", nombre: "Específico", fundamentos: ["portero", "fisico"] },
];

export const FUNDAMENTOS: readonly Fundamento[] = [
  {
    id: "control", nombre: "Control y dominio", corto: "Control", grupo: "balon", area: "habilidad",
    descripcion: "Recibir, dominar el balón con la suela, proteger y girar.",
    temas: ["hab-coordinacion-balon", "hab-tecnica", "hab-suela", "hab-control-suelo", "hab-control-aereo", "hab-control-orientado",
      "hab-primer-toque", "hab-recepcion-perfilada", "hab-proteccion", "hab-giros"],
  },
  {
    id: "pase", nombre: "Pase", corto: "Pase", grupo: "balon", area: "habilidad",
    descripcion: "Corto y largo, con interior, exterior y suela, de primera, paredes y precisión, con las dos piernas.",
    temas: ["hab-pase", "pas-corto", "pas-largo", "pas-interior", "pas-exterior", "pas-suela", "pas-primera", "pas-precision", "hab-paredes"],
  },
  {
    id: "regate", nombre: "Regate y conducción", corto: "Regate", grupo: "balon", area: "habilidad",
    descripcion: "Conducir con la cabeza levantada, fintar, cambiar de ritmo y superar al rival.",
    temas: ["hab-conduccion", "hab-regate", "hab-fintas", "hab-cambio-ritmo"],
  },
  {
    id: "tiro", nombre: "Tiro al arco", corto: "Tiro", grupo: "balon", area: "tiro",
    descripcion: "Superficies de golpeo, precisión, remate en movimiento y definición ante el portero.",
    temas: temasDeArea("tiro"),
  },
  {
    id: "defensa", nombre: "Defensa", corto: "Defensa", grupo: "equipo", area: "tactica",
    descripcion: "Individual y colectiva: posición, temporizar, robar, 1 contra 1, basculación, coberturas, repliegue y presión.",
    temas: ["def-posicion", "def-temporizar", "def-robo", "def-1v1", "tac-defensa", "def-basculacion", "def-repliegue", "def-presion", "def-inferioridad", "def-pivot"],
  },
  {
    id: "tactica", nombre: "Táctica", corto: "Táctica", grupo: "equipo", area: "tactica",
    descripcion: "Paredes, desmarques, rotaciones y transiciones con compañeros.",
    temas: ["tac-combinaciones", "tac-rotaciones", "tac-transiciones", "tac-defensa", "tac-pivot", "tac-desmarques"],
  },
  {
    id: "juego", nombre: "Juego real", corto: "Juego real", grupo: "equipo", area: "tactica",
    descripcion: "Situaciones de partido: de 1 contra 1 a 4 contra 4, superioridades, salida de presión y transiciones.",
    temas: ["tac-superioridades", "tac-juego-reducido", "tac-salida-presion", "tac-balon-parado"],
    ejercicios: [
      "reg-1v1", "fin-1v-portero", "tac-1v1-porteros", "por-salida-1v1", "tec-rondo", "res-2v2", "tac-cobertura", "tiro-espacio-reducido",
      "jue-pivot-apoyo", "jue-transicion-oleadas", "jue-presion-tras-perdida", "jue-finalizar-perseguido",
    ],
  },
  {
    id: "portero", nombre: "Portero", corto: "Portero", grupo: "especifico", area: "portero",
    descripcion: "Posición, desplazamientos, blocajes, caídas, salidas y juego con los pies.",
    temas: temasDeArea("portero"),
  },
  {
    id: "fisico", nombre: "Físico", corto: "Físico", grupo: "especifico", area: "fisico",
    descripcion: "Calentamiento, fuerza, velocidad, resistencia, movilidad y prevención.",
    temas: temasDeArea("fisico"),
  },
];

const POR_ID = new Map(FUNDAMENTOS.map((f) => [f.id, f]));

export function esFundamento(x: unknown): x is IdFundamento {
  return typeof x === "string" && POR_ID.has(x as IdFundamento);
}

export function infoFundamento(id: IdFundamento): Fundamento {
  return POR_ID.get(id)!;
}

function enFundamento(e: Pick<Ejercicio, "id" | "temas">, f: Fundamento) {
  return (f.ejercicios ?? []).includes(e.id) || e.temas.some((t) => f.temas.includes(t));
}

function principalEn(e: Pick<Ejercicio, "id" | "temas">, f: Fundamento) {
  return (f.ejercicios ?? []).includes(e.id) || f.temas.includes(e.temas[0]);
}

/** Ejercicios del fundamento, sin repetir: primero los que lo tienen como tema principal. */
export function ejerciciosDeFundamento<E extends Pick<Ejercicio, "id" | "temas">>(lista: readonly E[], id: IdFundamento): E[] {
  const f = infoFundamento(id);
  const dentro = lista.filter((e) => enFundamento(e, f));
  return [...dentro.filter((e) => principalEn(e, f)), ...dentro.filter((e) => !principalEn(e, f))];
}

/** Fundamentos en los que aparece un ejercicio. */
export function fundamentosDe(e: Pick<Ejercicio, "id" | "temas">): IdFundamento[] {
  return FUNDAMENTOS.filter((f) => enFundamento(e, f)).map((f) => f.id);
}

export type Modalidad = "solo" | "pareja" | "grupo";

export const NOMBRE_MODALIDAD: Record<Modalidad, string> = { solo: "Solo", pareja: "En pareja", grupo: "En grupo" };

/** Personas mínimas, contando al portero si el ejercicio lo exige. */
export function minimoPersonas(e: Pick<Ejercicio, "participantes">): number {
  const p = e.participantes;
  return Math.max(p.minPersonas ?? 0, p.minCampo + p.minPorteros, 1);
}

export function modalidad(e: Pick<Ejercicio, "participantes">): Modalidad {
  const n = minimoPersonas(e);
  return n <= 1 ? "solo" : n === 2 ? "pareja" : "grupo";
}

export function requierePortero(e: Pick<Ejercicio, "participantes">): boolean {
  return e.participantes.minPorteros > 0;
}

/** Conceptos existentes (`conceptos.ts`) relacionados con cada fundamento. Se usan en los dos sentidos. */
export const CONCEPTOS_RELACIONADOS: Partial<Record<IdFundamento, readonly string[]>> = {
  control: ["suela"],
  pase: ["pared", "paralela-diagonal"],
  defensa: ["cobertura", "faltas-acumuladas"],
  tactica: ["sistemas", "pared", "paralela-diagonal", "cobertura", "portero-jugador"],
  juego: ["cuatro-segundos", "faltas-acumuladas"],
  portero: ["portero-jugador", "cuatro-segundos"],
  fisico: ["esfuerzo-intermitente", "lesiones"],
};

/** Fundamentos con los que se relaciona un concepto. */
export function fundamentosDeConcepto(idConcepto: string): IdFundamento[] {
  return FUNDAMENTOS.filter((f) => (CONCEPTOS_RELACIONADOS[f.id] ?? []).includes(idConcepto)).map((f) => f.id);
}

/** El fundamento es el tema principal del ejercicio (o el ejercicio está en su lista explícita). */
export function temaPrincipalEn(e: Pick<Ejercicio, "id" | "temas">, id: IdFundamento): boolean {
  return principalEn(e, infoFundamento(id));
}
