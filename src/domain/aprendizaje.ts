import { diasEntre, esISO } from "./fechas";
import { LECCIONES, leccionPorId, type Leccion, type NivelLeccion } from "./lecciones";
import type { Nivel, RegistroSesion } from "./types";

/**
 * Progreso de aprendizaje: conecta la lección (concepto y pregunta) con el ejercicio que la practica y con
 * lo que de verdad se ha entrenado (los registros de sesión). Es determinista y explicable: no estima
 * habilidad con modelos ocultos, solo cuenta respuestas y sesiones reales.
 *
 * Qué se GUARDA: por lección, cuándo se respondió la primera y la última vez, cuántos intentos y aciertos y
 * la racha de aciertos. Qué se CALCULA (nunca se guarda): si la lección se ha practicado (¿hay una sesión
 * posterior con alguno de sus ejercicios?), si toca repasarla y cuál es el siguiente paso. Así no hay datos
 * duplicados que puedan contradecirse.
 *
 * Se guarda dentro de `DatosApp.aprendizaje` (campo opcional): los datos y las copias anteriores, que no lo
 * tienen, siguen siendo válidos, y viaja en las copias de seguridad sin cambiar su formato.
 */

export interface ProgresoLeccion {
  /** Id estable de `lecciones.ts`. */
  leccionId: string;
  /** Día de la primera respuesta registrada (ISO). */
  primera: string;
  /** Día de la última respuesta registrada (ISO). */
  ultima: string;
  intentos: number;
  aciertos: number;
  /** Aciertos seguidos hasta hoy: un fallo la deja en 0. */
  racha: number;
  ultimaCorrecta: boolean;
}

export interface ProgresoAprendizaje {
  lecciones: ProgresoLeccion[];
}

export const APRENDIZAJE_VACIO: ProgresoAprendizaje = { lecciones: [] };

/** Tope de lecciones guardadas: más que las que existen, para admitir lecciones futuras sin rechazar nada. */
export const MAX_LECCIONES_GUARDADAS = 500;
const MAX_CONTADOR = 9999;

/** Días que han de pasar desde la última respuesta correcta para volver a preguntar, según la racha (3, 7, 21 y 60). */
export const INTERVALOS_REPASO = [3, 7, 21, 60] as const;

export type EstadoLeccion = "nueva" | "repasar" | "por-practicar" | "toca-repaso" | "al-dia";

export const NOMBRE_ESTADO_LECCION: Record<EstadoLeccion, string> = {
  nueva: "Nueva",
  repasar: "Para repasar",
  "por-practicar": "Falta practicarla",
  "toca-repaso": "Toca repasar",
  "al-dia": "Al día",
};

export function progresoDe(p: ProgresoAprendizaje | undefined, leccionId: string): ProgresoLeccion | undefined {
  return p?.lecciones.find((l) => l.leccionId === leccionId);
}

/**
 * Anota una respuesta (la primera de la visita; la pantalla decide cuál cuenta). Una lección que no existe
 * no se guarda. Nunca modifica el progreso recibido.
 */
export function registrarRespuesta(
  p: ProgresoAprendizaje | undefined,
  leccionId: string,
  correcta: boolean,
  fecha: string,
): ProgresoAprendizaje {
  const actual = p ?? APRENDIZAJE_VACIO;
  if (!leccionPorId(leccionId) || !esISO(fecha)) return actual;
  const previo = progresoDe(actual, leccionId);
  const nuevo: ProgresoLeccion = previo
    ? {
        ...previo,
        ultima: fecha > previo.ultima ? fecha : previo.ultima,
        primera: fecha < previo.primera ? fecha : previo.primera,
        intentos: Math.min(MAX_CONTADOR, previo.intentos + 1),
        aciertos: Math.min(MAX_CONTADOR, previo.aciertos + (correcta ? 1 : 0)),
        racha: correcta ? Math.min(MAX_CONTADOR, previo.racha + 1) : 0,
        ultimaCorrecta: correcta,
      }
    : { leccionId, primera: fecha, ultima: fecha, intentos: 1, aciertos: correcta ? 1 : 0, racha: correcta ? 1 : 0, ultimaCorrecta: correcta };
  return { lecciones: [...actual.lecciones.filter((l) => l.leccionId !== leccionId), nuevo].sort((a, b) => a.leccionId.localeCompare(b.leccionId)) };
}

/** Sesiones terminadas, desde un día, con al menos una serie hecha de alguno de los ejercicios de la lección. */
export function sesionesDePractica(leccion: Pick<Leccion, "ejercicios">, registros: readonly RegistroSesion[], desde: string): number {
  return registros.filter(
    (r) => r.fecha >= desde && r.items.some((i) => leccion.ejercicios.includes(i.ejercicioId) && i.series.some((s) => s.hecho)),
  ).length;
}

export function estadoDeLeccion(
  p: ProgresoAprendizaje | undefined,
  leccion: Leccion,
  registros: readonly RegistroSesion[],
  hoy: string,
): EstadoLeccion {
  const prog = progresoDe(p, leccion.id);
  if (!prog) return "nueva";
  if (!prog.ultimaCorrecta) return "repasar";
  if (leccion.ejercicios.length > 0 && sesionesDePractica(leccion, registros, prog.primera) === 0) return "por-practicar";
  const espera = INTERVALOS_REPASO[Math.min(Math.max(prog.racha, 1), INTERVALOS_REPASO.length) - 1];
  return diasEntre(prog.ultima, hoy) >= espera ? "toca-repaso" : "al-dia";
}

export interface PasoAprendizaje {
  tipo: Exclude<EstadoLeccion, "al-dia">;
  leccion: Leccion;
  /** Por qué se propone, citando los datos de la persona. */
  motivo: string;
  /** Dónde ir: la lección, o una sesión centrada en ella. */
  href: string;
  accion: string;
}

const NIVELES_PERMITIDOS: Record<Nivel, readonly NivelLeccion[]> = {
  iniciacion: ["principiante"],
  intermedio: ["principiante", "intermedio"],
  avanzado: ["principiante", "intermedio", "avanzado", "experto"],
};

/**
 * Lo siguiente que conviene hacer, en este orden: repasar lo fallado, practicar lo estudiado, repasar lo que
 * toca por tiempo y, si no hay nada pendiente, la siguiente lección nueva del nivel. Una sola propuesta.
 */
export function siguientePaso(entrada: {
  aprendizaje: ProgresoAprendizaje | undefined;
  registros: readonly RegistroSesion[];
  hoy: string;
  nivel: Nivel;
}): PasoAprendizaje | null {
  const { aprendizaje, registros, hoy, nivel } = entrada;
  const estados = LECCIONES.map((l) => ({ l, e: estadoDeLeccion(aprendizaje, l, registros, hoy) }));
  const primera = (e: EstadoLeccion) => estados.find((x) => x.e === e)?.l;

  const fallada = primera("repasar");
  if (fallada) {
    return { tipo: "repasar", leccion: fallada, motivo: `La última vez fallaste la pregunta de «${fallada.titulo}».`, href: `/lecciones/${fallada.id}`, accion: "Repasar la lección" };
  }
  const sinPractica = primera("por-practicar");
  if (sinPractica) {
    return { tipo: "por-practicar", leccion: sinPractica, motivo: `Estudiaste «${sinPractica.titulo}» y aún no has entrenado ninguno de sus ejercicios.`, href: `/entrenar?leccion=${sinPractica.id}`, accion: "Practicarla ahora" };
  }
  const repaso = primera("toca-repaso");
  if (repaso) {
    const prog = progresoDe(aprendizaje, repaso.id)!;
    return { tipo: "toca-repaso", leccion: repaso, motivo: `Hace ${diasEntre(prog.ultima, hoy)} días que respondiste «${repaso.titulo}»: un repaso corto fija lo aprendido.`, href: `/lecciones/${repaso.id}`, accion: "Hacer el repaso" };
  }
  const permitidos = NIVELES_PERMITIDOS[nivel];
  const nueva = estados.find((x) => x.e === "nueva" && permitidos.includes(x.l.nivel))?.l ?? primera("nueva");
  if (nueva) {
    return { tipo: "nueva", leccion: nueva, motivo: "Es la siguiente lección de tu recorrido.", href: `/lecciones/${nueva.id}`, accion: "Empezar la lección" };
  }
  return null;
}

/**
 * Ejercicios que conviene entrenar ya, por las lecciones estudiadas o falladas, con la lección que los pide.
 * Las lecciones sin respuesta no cuentan: solo se prioriza lo que la persona ha empezado.
 */
export function practicaPendiente(
  p: ProgresoAprendizaje | undefined,
  registros: readonly RegistroSesion[],
  hoy: string,
): Map<string, Leccion> {
  const mapa = new Map<string, Leccion>();
  for (const l of LECCIONES) {
    const e = estadoDeLeccion(p, l, registros, hoy);
    if (e !== "por-practicar" && e !== "repasar") continue;
    for (const id of l.ejercicios) if (!mapa.has(id)) mapa.set(id, l);
  }
  return mapa;
}

export interface ResumenAprendizaje {
  estudiadas: number;
  total: number;
  aciertos: number;
  intentos: number;
  porEstado: Record<EstadoLeccion, number>;
}

export function resumirAprendizaje(p: ProgresoAprendizaje | undefined, registros: readonly RegistroSesion[], hoy: string): ResumenAprendizaje {
  const porEstado: Record<EstadoLeccion, number> = { nueva: 0, repasar: 0, "por-practicar": 0, "toca-repaso": 0, "al-dia": 0 };
  for (const l of LECCIONES) porEstado[estadoDeLeccion(p, l, registros, hoy)]++;
  const validas = (p?.lecciones ?? []).filter((x) => leccionPorId(x.leccionId));
  return {
    estudiadas: validas.length,
    total: LECCIONES.length,
    aciertos: validas.reduce((t, x) => t + x.aciertos, 0),
    intentos: validas.reduce((t, x) => t + x.intentos, 0),
    porEstado,
  };
}

/** Une dos progresos (al combinar una copia): por lección gana la respuesta más reciente y se conservan los contadores mayores. */
export function combinarAprendizaje(a: ProgresoAprendizaje | undefined, b: ProgresoAprendizaje | undefined): ProgresoAprendizaje | undefined {
  if (!a && !b) return undefined;
  const mapa = new Map<string, ProgresoLeccion>();
  for (const l of [...(a?.lecciones ?? []), ...(b?.lecciones ?? [])]) {
    const previo = mapa.get(l.leccionId);
    if (!previo) {
      mapa.set(l.leccionId, l);
      continue;
    }
    const reciente = l.ultima >= previo.ultima ? l : previo;
    mapa.set(l.leccionId, {
      ...reciente,
      primera: l.primera < previo.primera ? l.primera : previo.primera,
      intentos: Math.max(l.intentos, previo.intentos),
      aciertos: Math.max(l.aciertos, previo.aciertos),
    });
  }
  return { lecciones: [...mapa.values()].sort((x, y) => x.leccionId.localeCompare(y.leccionId)) };
}
