import { NOMBRE_CATEGORIA } from "./ejercicios";
import { NOMBRE_POSICION } from "./etiquetas";
import { infoFundamento, temaPrincipalEn, fundamentosDe, type IdFundamento } from "./fundamentos";
import type { Leccion } from "./lecciones";
import { NOMBRE_FUENTE, senales, type ContextoPersonal, type FuenteSenal } from "./personalizacion";
import { infoArea, type Area } from "./taxonomia";
import type { Categoria, Ejercicio, Posicion, Reparto } from "./types";

/**
 * Por qué aparece un ejercicio en la sesión de hoy, en frases cortas. No decide nada: explica lo que
 * `construirSesion` ya ha elegido, con las mismas reglas (foco o enfoque, posición y personas). Las
 * restricciones (material, nivel, molestias, menores y modo) ya las cumplen todos los ejercicios
 * propuestos, así que no se repiten en cada uno.
 *
 * Cada motivo dice de dónde sale: de lo que la persona ha elegido hoy (`sesion`), de la Academia (`academia`) o
 * de una fuente de datos de `personalizacion.ts` (perfil, historial, evaluaciones o criterio general). Así se
 * distingue lo que se basa en SUS datos de lo que es una recomendación general.
 */

export type FuenteMotivo = FuenteSenal | "sesion" | "academia";

export const NOMBRE_FUENTE_MOTIVO: Record<FuenteMotivo, string> = {
  ...NOMBRE_FUENTE,
  sesion: "Tu elección de hoy",
  academia: "Tu Academia",
};

export interface Motivo {
  texto: string;
  fuente: FuenteMotivo;
  /** Un aviso sobre el ejercicio (p. ej. lo hiciste hace poco), no una razón a favor. */
  aviso?: boolean;
}

export interface ContextoMotivos {
  area?: Area | null;
  fundamento?: IdFundamento | null;
  /** Lección elegida para practicar (`/entrenar?leccion=`). */
  leccion?: Leccion | null;
  /** Ejercicios de lecciones estudiadas con la práctica pendiente. */
  practica?: ReadonlyMap<string, Leccion>;
  /** Datos de la persona: añade los motivos que salen de su perfil, historial y evaluaciones. */
  personal?: ContextoPersonal;
  focos: readonly Categoria[];
  posicion: Posicion;
  reparto: Reparto;
}

export function explicarEleccion(e: Ejercicio, contexto: ContextoMotivos): Motivo[] {
  if (e.id === "mov-activacion") return [{ texto: "Calentamiento: prepara el cuerpo antes de empezar.", fuente: "general" }];
  if (e.id === "mov-vuelta-calma") return [{ texto: "Vuelta a la calma: baja la intensidad al terminar.", fuente: "general" }];

  const motivos: Motivo[] = [];
  const { area, fundamento, leccion, practica, personal, focos, posicion, reparto } = contexto;
  if (!area && fundamento && fundamentosDe(e).includes(fundamento)) {
    const nombre = infoFundamento(fundamento).nombre;
    motivos.push({ texto: temaPrincipalEn(e, fundamento) ? `Trabaja ${nombre}, el fundamento elegido.` : `También trabaja ${nombre}.`, fuente: "sesion" });
  } else if (area) {
    motivos.push({ texto: `Es del área que has elegido: ${infoArea(area).nombre}.`, fuente: "sesion" });
  } else if (leccion && leccion.ejercicios.includes(e.id)) {
    motivos.push({ texto: `Practica la lección «${leccion.titulo}», que has elegido.`, fuente: "sesion" });
  } else if (focos.includes(e.categoria)) {
    motivos.push({ texto: `Foco de hoy: ${NOMBRE_CATEGORIA[e.categoria]}.`, fuente: "general" });
  } else if (!practica?.has(e.id)) {
    motivos.push({ texto: "Completa la sesión.", fuente: "general" });
  }
  const pendiente = practica?.get(e.id);
  if (pendiente && !leccion) {
    motivos.push({ texto: `Refuerza la lección «${pendiente.titulo}», que ya has empezado y aún tiene práctica pendiente.`, fuente: "academia" });
  }
  if (personal) {
    // Las señales ya incluyen la posición: lo que sube el ejercicio se cuenta como motivo; lo que lo baja, como aviso.
    for (const s of senales(e, personal)) {
      if (s.puntos > 0) motivos.push({ texto: s.texto, fuente: s.fuente });
      else if (s.puntos < 0) motivos.push({ texto: s.texto, fuente: s.fuente, aviso: true });
    }
  } else if (e.posiciones.includes(posicion)) {
    motivos.push({ texto: `Útil para tu posición (${NOMBRE_POSICION[posicion].toLowerCase()}).`, fuente: "perfil" });
  }
  const minimo = Math.max(e.participantes.minPersonas ?? 0, e.participantes.minCampo + e.participantes.minPorteros);
  if (minimo >= 2) motivos.push({ texto: `Encaja con las ${reparto.total} personas de hoy.`, fuente: "sesion" });
  return motivos;
}

/** Los motivos como frases sueltas (sin los avisos). */
export function motivosDeEleccion(e: Ejercicio, contexto: ContextoMotivos): string[] {
  return explicarEleccion(e, contexto).filter((m) => !m.aviso).map((m) => m.texto);
}
