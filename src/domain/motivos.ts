import { NOMBRE_CATEGORIA } from "./ejercicios";
import { NOMBRE_POSICION } from "./etiquetas";
import { infoFundamento, temaPrincipalEn, fundamentosDe, type IdFundamento } from "./fundamentos";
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
  contexto: { area?: Area | null; fundamento?: IdFundamento | null; focos: readonly Categoria[]; posicion: Posicion; reparto: Reparto },
): string[] {
  if (e.id === "mov-activacion") return ["Calentamiento: prepara el cuerpo antes de empezar."];
  if (e.id === "mov-vuelta-calma") return ["Vuelta a la calma: baja la intensidad al terminar."];

  const motivos: string[] = [];
  const { area, fundamento, focos, posicion, reparto } = contexto;
  if (!area && fundamento && fundamentosDe(e).includes(fundamento)) {
    const nombre = infoFundamento(fundamento).nombre;
    motivos.push(temaPrincipalEn(e, fundamento) ? `Trabaja ${nombre}, el fundamento elegido.` : `También trabaja ${nombre}.`);
  } else if (area) {
    motivos.push(`Es del área que has elegido: ${infoArea(area).nombre}.`);
  } else if (focos.includes(e.categoria)) {
    motivos.push(`Foco de hoy: ${NOMBRE_CATEGORIA[e.categoria]}.`);
  } else {
    motivos.push("Completa la sesión.");
  }
  if (e.posiciones.includes(posicion)) motivos.push(`Útil para tu posición (${NOMBRE_POSICION[posicion].toLowerCase()}).`);
  const minimo = Math.max(e.participantes.minPersonas ?? 0, e.participantes.minCampo + e.participantes.minPorteros);
  if (minimo >= 2) motivos.push(`Encaja con las ${reparto.total} personas de hoy.`);
  return motivos;
}
