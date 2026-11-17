import { deISO, sumarDias } from "./fechas";
import type { Categoria, Fase, Objetivo, Perfil, Plan, SesionPlan } from "./types";

/**
 * Generador de planes de 4, 8 y 12 semanas.
 *
 * Es determinista: el mismo perfil y la misma fecha producen el mismo plan.
 * La estructura (bloques de 4 semanas con la cuarta de descarga) es práctica
 * habitual de periodización [P], no el resultado de un estudio de futsal.
 * El plan guarda los focos de cada día; los ejercicios concretos se eligen el
 * día de la sesión, porque dependen de cuántas personas y porteros haya.
 */

const FOCOS_POR_OBJETIVO: Record<Objetivo, Categoria[]> = {
  tecnica: ["tecnica"],
  regate: ["regate", "agilidad"],
  velocidad: ["velocidad", "agilidad"],
  resistencia: ["resistencia"],
  fuerza: ["fuerza"],
  finalizacion: ["finalizacion"],
  tactica: ["tactica"],
  porteria: ["portero"],
};

/** Categorías de más carga, que se evitan en las semanas de descarga. */
const EXIGENTES: Categoria[] = ["velocidad", "resistencia", "fuerza"];

export function faseDeSemana(semana: number, total: 4 | 8 | 12): Fase {
  if (semana % 4 === 0) return "descarga";
  if (total === 4) return semana === 1 ? "base" : "desarrollo";
  const bloque = Math.ceil(semana / 4);
  return bloque === 1 ? "base" : bloque === 2 ? "desarrollo" : "consolidacion";
}

/** Lista ordenada y sin repetidos de las categorías que el jugador quiere trabajar. */
export function cicloDeFocos(perfil: Pick<Perfil, "objetivos" | "posicion">): Categoria[] {
  const ciclo: Categoria[] = [];
  for (const objetivo of perfil.objetivos) {
    for (const c of FOCOS_POR_OBJETIVO[objetivo]) if (!ciclo.includes(c)) ciclo.push(c);
  }
  if (ciclo.length === 0) {
    ciclo.push(...(perfil.posicion === "portero" ? (["portero", "tecnica"] as Categoria[]) : (["tecnica", "regate"] as Categoria[])));
  }
  if (ciclo.length === 1) ciclo.push(ciclo[0] === "tecnica" ? "regate" : "tecnica");
  return ciclo;
}

export function generarPlan(perfil: Perfil, semanas: 4 | 8 | 12, inicio: string): Plan {
  if (perfil.dias.length === 0) {
    throw new Error("Elige al menos un día de entrenamiento en tu perfil.");
  }
  const ciclo = cicloDeFocos(perfil);
  const sesiones: SesionPlan[] = [];
  let indice = 0;

  for (let semana = 1; semana <= semanas; semana++) {
    const fase = faseDeSemana(semana, semanas);
    for (let d = 0; d < 7; d++) {
      const fecha = sumarDias(inicio, (semana - 1) * 7 + d);
      if (!perfil.dias.includes(deISO(fecha).getDay() as Perfil["dias"][number])) continue;

      let focos: Categoria[] = [ciclo[indice % ciclo.length], ciclo[(indice + 1) % ciclo.length]];
      if (perfil.posicion === "portero" && !focos.includes("portero")) {
        focos = ["portero", focos[0]];
      }
      if (fase === "descarga") {
        focos = focos.map((c) => (EXIGENTES.includes(c) ? "tecnica" : c));
      }
      sesiones.push({ fecha, semana, fase, focos: [...new Set(focos)] });
      // Avanza de dos en dos para no repetir la misma pareja de focos en sesiones seguidas.
      indice += 2;
    }
  }

  return { id: `plan-${inicio}-${semanas}`, semanas, inicio, creado: inicio, sesiones };
}

export const NOMBRE_FASE: Record<Fase, string> = {
  base: "Base",
  desarrollo: "Desarrollo",
  consolidacion: "Consolidación",
  descarga: "Descarga",
};

export function sesionDelDia(plan: Plan | null, fecha: string): SesionPlan | undefined {
  return plan?.sesiones.find((s) => s.fecha === fecha);
}

export function proximaSesion(plan: Plan | null, desde: string): SesionPlan | undefined {
  return plan?.sesiones.find((s) => s.fecha >= desde);
}
