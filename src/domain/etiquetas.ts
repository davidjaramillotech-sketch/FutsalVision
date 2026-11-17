import type { DiaSemana, Intensidad, Material, Nivel, Objetivo, Posicion, Zona } from "./types";

export const NOMBRE_POSICION: Record<Posicion, string> = {
  ala: "Ala",
  cierre: "Cierre",
  pivot: "Pívot",
  portero: "Portero",
};

export const NOMBRE_NIVEL: Record<Nivel, string> = {
  iniciacion: "Iniciación",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

export const NOMBRE_OBJETIVO: Record<Objetivo, string> = {
  tecnica: "Técnica individual",
  regate: "Regate y agilidad",
  velocidad: "Velocidad",
  resistencia: "Resistencia",
  fuerza: "Fuerza y potencia",
  finalizacion: "Finalización",
  tactica: "Táctica",
  porteria: "Portería",
};

export const NOMBRE_MATERIAL: Record<Material, string> = {
  balon: "Balón",
  conos: "Conos",
  pared: "Pared o frontón",
  porteria: "Portería",
  escalera: "Escalera de agilidad",
  bandas: "Bandas elásticas",
};

export const NOMBRE_INTENSIDAD: Record<Intensidad, string> = {
  baja: "Intensidad baja",
  media: "Intensidad media",
  alta: "Intensidad alta",
};

export const ZONAS: Zona[] = ["tobillo", "rodilla", "cadera", "ingle", "espalda", "hombro", "muneca"];

/** Lunes primero, como en el calendario. */
export const ORDEN_DIAS: DiaSemana[] = [1, 2, 3, 4, 5, 6, 0];
