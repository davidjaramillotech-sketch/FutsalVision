import { COMPETENCIAS, type Competencia } from "./competencias";
import { EJERCICIOS } from "./ejercicios";
import type { Ejercicio, Nivel } from "./types";

/**
 * Cobertura REAL de cada competencia (lote 51): cuenta solo los ejercicios en los que la competencia es el tema
 * principal (el primero de la ficha), no los que la mencionan de pasada. De ahí salen los huecos que priorizan
 * los lotes siguientes: sin ejercicios, sin progresión entre niveles, poca variedad, sin demostración, sin lección
 * o, en lo táctico, sin situación de «Decide tú». Es un cálculo puro sobre el catálogo; no guarda nada.
 */

export type Hueco = "sin-ejercicios" | "pocos-ejercicios" | "sin-progresion" | "sin-demostracion" | "sin-leccion" | "sin-situacion";

export const NOMBRE_HUECO: Record<Hueco, string> = {
  "sin-ejercicios": "Ningún ejercicio la trabaja como tema principal",
  "pocos-ejercicios": "Menos de tres ejercicios la trabajan como tema principal",
  "sin-progresion": "Sus ejercicios no cubren al menos dos niveles",
  "sin-demostracion": "Ninguno de sus ejercicios tiene demostración",
  "sin-leccion": "No tiene lección",
  "sin-situacion": "No tiene situación de «Decide tú»",
};

export interface CoberturaCompetencia {
  competencia: Competencia;
  principales: Ejercicio[];
  porNivel: Record<Nivel, number>;
  /** Viables con una sola persona y sin portero. */
  solo: number;
  conPortero: number;
  conDemostracion: number;
  huecos: Hueco[];
}

const tieneDemo = (e: Ejercicio) => Boolean(e.multimedia.escenaId || (e.multimedia.demos ?? []).length);

export function coberturaCompetencias(ejercicios: readonly Ejercicio[] = EJERCICIOS): CoberturaCompetencia[] {
  return COMPETENCIAS.map((c) => {
    const temas = new Set<string>(c.temas);
    const principales = ejercicios.filter((e) => temas.has(e.temas[0]));
    const porNivel: Record<Nivel, number> = { iniciacion: 0, intermedio: 0, avanzado: 0 };
    for (const e of principales) porNivel[e.nivel]++;
    const conDemostracion = principales.filter(tieneDemo).length;
    // Las competencias que se practican fuera de los ejercicios (reglas, Mente y Flow, registrar la carga) no
    // se miden por ejercicios.
    const porEjercicios = !c.soloConocimiento && !c.enlace && !c.practicaEsRegistrar;
    const huecos: Hueco[] = [];
    if (porEjercicios) {
      if (principales.length === 0) huecos.push("sin-ejercicios");
      else if (principales.length < 3) huecos.push("pocos-ejercicios");
      if (principales.length && Object.values(porNivel).filter((n) => n > 0).length < 2) huecos.push("sin-progresion");
      if (principales.length && conDemostracion === 0) huecos.push("sin-demostracion");
    }
    if (c.tipo !== "capacidad" && !c.enlace && c.lecciones.length === 0) huecos.push("sin-leccion");
    if (c.tipo === "comprension" && (c.bloque === "ataque" || c.bloque === "defensa") && c.situaciones.length === 0) huecos.push("sin-situacion");
    return {
      competencia: c,
      principales,
      porNivel,
      solo: principales.filter((e) => e.participantes.minCampo <= 1 && e.participantes.minPorteros === 0).length,
      conPortero: principales.filter((e) => e.participantes.minPorteros > 0).length,
      conDemostracion,
      huecos,
    };
  });
}
