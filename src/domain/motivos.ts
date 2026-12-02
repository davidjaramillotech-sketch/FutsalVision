import { NOMBRE_CATEGORIA } from "./ejercicios";
import { NOMBRE_POSICION } from "./etiquetas";
import { infoFundamento, temaPrincipalEn, fundamentosDe, type IdFundamento } from "./fundamentos";
import type { Leccion } from "./lecciones";
import { infoArea, type Area } from "./taxonomia";
import type { Categoria, Ejercicio, Posicion, Reparto } from "./types";

/**
 * Por qué aparece un ejercicio en la sesión de hoy, en frases cortas. No decide nada: explica lo que
 * `construirSesion` ya ha elegido, con las mismas reglas (foco o enfoque, posición y personas). Las
 * restricciones (material, nivel, molestias, menores y modo) ya las cumplen todos los ejercicios
 * propuestos, así que no se repiten en cada uno.
 */
export function motivosDeEleccion(
  e: Ejercicio,
  contexto: {
    area?: Area | null;
    fundamento?: IdFundamento | null;
    /** Lección elegida para practicar (`/entrenar?leccion=`). */
    leccion?: Leccion | null;
    /** Ejercicios de lecciones estudiadas con la práctica pendiente. */
    practica?: ReadonlyMap<string, Leccion>;
    focos: readonly Categoria[]; posicion: Posicion; reparto: Reparto },
): string[] {
  if (e.id === "mov-activacion") return ["Calentamiento: prepara el cuerpo antes de empezar."];
  if (e.id === "mov-vuelta-calma") return ["Vuelta a la calma: baja la intensidad al terminar."];

  const motivos: string[] = [];
  const { area, fundamento, leccion, practica, focos, posicion, reparto } = contexto;
  if (!area && fundamento && fundamentosDe(e).includes(fundamento)) {
    const nombre = infoFundamento(fundamento).nombre;
    motivos.push(temaPrincipalEn(e, fundamento) ? `Trabaja ${nombre}, el fundamento elegido.` : `También trabaja ${nombre}.`);
  } else if (area) {
    motivos.push(`Es del área que has elegido: ${infoArea(area).nombre}.`);
  } else if (leccion && leccion.ejercicios.includes(e.id)) {
    motivos.push(`Practica la lección «${leccion.titulo}», que has elegido.`);
  } else if (focos.includes(e.categoria)) {
    motivos.push(`Foco de hoy: ${NOMBRE_CATEGORIA[e.categoria]}.`);
  } else if (!practica?.has(e.id)) {
    motivos.push("Completa la sesión.");
  }
  const pendiente = practica?.get(e.id);
  if (pendiente && !leccion) motivos.push(`Refuerza la lección «${pendiente.titulo}», que ya has empezado y aún tiene práctica pendiente.`);
  if (e.posiciones.includes(posicion)) motivos.push(`Útil para tu posición (${NOMBRE_POSICION[posicion].toLowerCase()}).`);
  const minimo = Math.max(e.participantes.minPersonas ?? 0, e.participantes.minCampo + e.participantes.minPorteros);
  if (minimo >= 2) motivos.push(`Encaja con las ${reparto.total} personas de hoy.`);
  return motivos;
}
