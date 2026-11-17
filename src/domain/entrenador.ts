import { diasEntre } from "./fechas";
import { sesionDelDia } from "./plan";
import type { Modo, Perfil, Plan, RegistroSesion } from "./types";

/**
 * Punto de extensión para el entrenador inteligente.
 *
 * Hoy hay un motor de reglas sencillas y explicables. Más adelante un motor con
 * IA puede implementar la misma interfaz: recibe el mismo contexto (solo datos
 * que el usuario ha registrado) y devuelve sugerencias con su explicación.
 * Las sugerencias ajustan carga; nunca diagnostican ni dan consejo médico.
 */

export interface ContextoEntrenador {
  perfil: Perfil | null;
  plan: Plan | null;
  registros: RegistroSesion[];
  hoy: string;
}

export interface Sugerencia {
  id: string;
  titulo: string;
  /** Por qué se sugiere, citando los datos del usuario que lo motivan. */
  motivo: string;
  modoSugerido?: Modo;
}

export interface MotorEntrenador {
  sugerir(contexto: ContextoEntrenador): Sugerencia[];
}

export const motorDeReglas: MotorEntrenador = {
  sugerir({ plan, registros, hoy }) {
    const sugerencias: Sugerencia[] = [];
    const recientes = [...registros].sort((a, b) => b.fecha.localeCompare(a.fecha));
    const ultimo = recientes[0];

    if (ultimo && ultimo.fatiga >= 4 && diasEntre(ultimo.fecha, hoy) <= 2) {
      sugerencias.push({
        id: "fatiga-alta",
        titulo: "Hoy toca sesión de recuperación",
        motivo: `En tu última sesión marcaste una fatiga de ${ultimo.fatiga} sobre 5.`,
        modoSugerido: "recuperacion",
      });
    } else if (recientes.length >= 3) {
      const media = recientes.slice(0, 3).reduce((t, r) => t + r.rpe, 0) / 3;
      if (media >= 8) {
        sugerencias.push({
          id: "esfuerzo-alto",
          titulo: "Baja un punto la carga",
          motivo: `Tus tres últimas sesiones han tenido un esfuerzo medio de ${media.toFixed(1)} sobre 10.`,
          modoSugerido: "reducido",
        });
      }
    }

    if (sugerencias.length === 0 && sesionDelDia(plan, hoy)?.fase === "descarga") {
      sugerencias.push({
        id: "semana-descarga",
        titulo: "Semana de descarga",
        motivo: "Tu plan baja la carga cada cuarta semana para que asimiles el trabajo.",
        modoSugerido: "reducido",
      });
    }

    if (ultimo && diasEntre(ultimo.fecha, hoy) >= 10) {
      sugerencias.push({
        id: "vuelta",
        titulo: "Retoma con una sesión reducida",
        motivo: `Llevas ${diasEntre(ultimo.fecha, hoy)} días sin registrar un entrenamiento.`,
        modoSugerido: "reducido",
      });
    }

    return sugerencias;
  },
};
