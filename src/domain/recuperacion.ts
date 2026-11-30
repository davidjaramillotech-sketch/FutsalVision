import { ejercicioPorId, minutosEstimados } from "./ejercicios";
import type { Ejercicio, Material, Posicion, Zona } from "./types";

/**
 * Recuperación deportiva: rutinas cortas (5, 10, 15 y 20 minutos) con ejercicios suaves de la
 * biblioteca, según el momento (después de entrenar, después de un partido o al día siguiente), la
 * fatiga, las molestias declaradas y la posición.
 *
 * RECUPERACIÓN GENERAL, NO REHABILITACIÓN. Nada de esto diagnostica ni trata una lesión: con molestias
 * en una zona, la rutina deja fuera los ejercicios que la mueven (prudencia), y ante señales de lesión
 * se recomienda parar y consultar a un profesional sanitario. Los criterios de selección son práctica
 * de campo [P], no una prescripción validada.
 */

export type MomentoRecuperacion = "tras-entreno" | "tras-partido" | "dia-siguiente";

export const MOMENTOS_RECUPERACION: readonly { id: MomentoRecuperacion; nombre: string; descripcion: string }[] = [
  { id: "tras-entreno", nombre: "Al terminar de entrenar", descripcion: "Bajar pulsaciones y mover suave lo que más se ha usado." },
  { id: "tras-partido", nombre: "Al terminar un partido", descripcion: "Lo mismo, sin estiramientos largos ni nada intenso: el cuerpo viene de un esfuerzo alto." },
  { id: "dia-siguiente", nombre: "El día después", descripcion: "Moverse suave, con o sin balón, sin añadir fatiga." },
];

export const DURACIONES_RECUPERACION = [5, 10, 15, 20] as const;
export type DuracionRecuperacion = (typeof DURACIONES_RECUPERACION)[number];

export type Region = "general" | "tobillo-pie" | "cadera" | "columna" | "hombros" | "piernas";

export const REGIONES: readonly { id: Region; nombre: string }[] = [
  { id: "general", nombre: "Recuperación activa y vuelta a la calma" },
  { id: "tobillo-pie", nombre: "Tobillo y pie" },
  { id: "cadera", nombre: "Cadera" },
  { id: "columna", nombre: "Columna y tronco" },
  { id: "hombros", nombre: "Hombros y espalda alta" },
  { id: "piernas", nombre: "Estiramientos suaves de piernas" },
];

/** Ejercicios de la biblioteca de recuperación y la región que mueven sobre todo. Todos existen en la biblioteca. */
export const BIBLIOTECA_RECUPERACION: readonly { id: string; region: Region }[] = [
  { id: "mov-vuelta-calma", region: "general" },
  { id: "fis-recuperacion-trote", region: "general" },
  { id: "rec-activa-balon", region: "general" },
  { id: "rec-tobillo-pie", region: "tobillo-pie" },
  { id: "fis-movilidad-cadera-tobillo", region: "cadera" },
  { id: "rec-cadera-90-90", region: "cadera" },
  { id: "rec-movilidad-columna", region: "columna" },
  { id: "rec-hombros-espalda-alta", region: "hombros" },
  { id: "fis-elongacion-final", region: "piernas" },
];

/**
 * Zonas que MUEVE cada ejercicio de la rutina, aunque su ficha no las marque como carga (`zonasCarga`
 * solo recoge lo que carga de forma notable en una sesión normal: un calentamiento o un estiramiento la
 * tienen vacía). Con una molestia en una zona, la rutina prefiere no moverla. Se suma a `zonasCarga`.
 */
const ZONAS_MOVIDAS: Readonly<Record<string, readonly Zona[]>> = {
  "mov-vuelta-calma": ["tobillo", "rodilla", "ingle"],
  "fis-recuperacion-trote": ["tobillo", "rodilla"],
  "rec-activa-balon": ["tobillo", "rodilla"],
  "fis-movilidad-cadera-tobillo": ["tobillo", "rodilla", "cadera"],
  "rec-movilidad-columna": ["espalda", "muneca", "rodilla"],
  "fis-elongacion-final": ["tobillo", "rodilla", "cadera", "ingle"],
};

/** Práctica de respiración de Mente y Flow con la que acaba cada rutina (no se duplica aquí). */
export const PRACTICA_RESPIRACION = "respiracion-4-6";

/** La respiración no pasa de estos minutos: si faltan ejercicios posibles, la rutina se acorta. */
export const RESPIRACION_MAXIMA = 5;

/**
 * Señales con las que no se hace la rutina y se consulta a un profesional. Son indicaciones generales
 * de prudencia, no una lista diagnóstica completa.
 */
export const SENALES_DE_ALARMA: readonly string[] = [
  "Dolor agudo o punzante, o un dolor que empeora al moverte.",
  "Hinchazón, un hematoma grande o no poder apoyar el pie con normalidad.",
  "Sensación de que la rodilla o el tobillo «se van» o se bloquean.",
  "Tras un golpe en la cabeza: mareo, dolor de cabeza, confusión o visión borrosa.",
  "Dolor en el pecho, falta de aire desproporcionada o desmayo: pide atención urgente.",
];

/** Señales ante las que, además de no hacer la rutina, hay que pedir atención urgente (índices de la lista). */
const SENALES_URGENTES = new Set([SENALES_DE_ALARMA[3], SENALES_DE_ALARMA[4]]);

export interface ConsejoParar {
  titulo: string;
  mensaje: string;
  urgente: boolean;
}

/**
 * Con alguna señal de alarma marcada no se propone rutina: se explica a quién acudir. No diagnostica.
 * Devuelve `null` si no hay ninguna señal reconocida.
 */
export function consejoPorSenales(marcadas: readonly string[]): ConsejoParar | null {
  const reconocidas = marcadas.filter((s) => SENALES_DE_ALARMA.includes(s));
  if (reconocidas.length === 0) return null;
  const urgente = reconocidas.some((s) => SENALES_URGENTES.has(s));
  return {
    titulo: "Hoy no hagas la rutina ni entrenes",
    mensaje: urgente
      ? "Pide atención urgente ahora (emergencias o un servicio médico) y que te valore un profesional sanitario. No te quedes solo."
      : "Para y pide que te valore un profesional sanitario antes de volver a entrenar. Si empeora o aparece dolor en el pecho, mareo o desmayo, pide atención urgente.",
    urgente,
  };
}

export interface ContextoRecuperacion {
  minutos: DuracionRecuperacion;
  momento: MomentoRecuperacion;
  /** 1 (fresco) a 5 (agotado), como en el registro de la sesión. */
  fatiga: number;
  molestias: readonly Zona[];
  posicion: Posicion;
  material: readonly Material[];
}

export type PasoRutina =
  | { tipo: "ejercicio"; ejercicio: Ejercicio; minutos: number }
  | { tipo: "respiracion"; sesionMenteId: string; minutos: number };

export interface RutinaRecuperacion {
  pasos: PasoRutina[];
  minutos: number;
  avisos: string[];
}

/** Orden de la movilidad: el portero empieza por hombros (caídas, blocajes, saques); los de campo, por tobillo y cadera. */
function ordenMovilidad(posicion: Posicion): string[] {
  const campo = ["rec-tobillo-pie", "rec-cadera-90-90", "fis-movilidad-cadera-tobillo", "rec-movilidad-columna", "rec-hombros-espalda-alta"];
  if (posicion !== "portero") return campo;
  return ["rec-hombros-espalda-alta", "rec-movilidad-columna", "rec-cadera-90-90", "rec-tobillo-pie", "fis-movilidad-cadera-tobillo"];
}

export function rutinaRecuperacion(c: ContextoRecuperacion): RutinaRecuperacion {
  const avisos: string[] = [];
  const fatiga = Number.isFinite(c.fatiga) ? Math.min(5, Math.max(1, Math.round(c.fatiga))) : 3;
  let quitados = 0;
  const posible = (id: string): Ejercicio | null => {
    const e = ejercicioPorId(id);
    if (!e) return null;
    if (!e.material.every((m) => c.material.includes(m))) return null;
    if ([...e.zonasCarga, ...(ZONAS_MOVIDAS[id] ?? [])].some((z) => c.molestias.includes(z))) {
      quitados++;
      return null;
    }
    return e;
  };

  // 1. Bajar la intensidad. El día después, con poca fatiga, trote o balón muy suave; si no, caminar.
  const respirar = c.minutos >= 10 ? 2 : 1;
  let restante = c.minutos - respirar;
  const pasos: PasoRutina[] = [];
  const anadir = (e: Ejercicio | null, maximo: number) => {
    if (!e || restante < 1 || pasos.some((p) => p.tipo === "ejercicio" && p.ejercicio.id === e.id)) return;
    const minutos = Math.min(maximo, minutosEstimados(e), restante);
    if (minutos < 1) return;
    pasos.push({ tipo: "ejercicio", ejercicio: e, minutos });
    restante -= minutos;
  };

  if (c.momento === "dia-siguiente" && fatiga <= 3 && c.minutos >= 10) {
    const activa = posible("rec-activa-balon") ?? posible("fis-recuperacion-trote");
    anadir(activa, c.minutos >= 15 ? 8 : 5);
  } else {
    anadir(posible("mov-vuelta-calma"), c.minutos >= 15 ? 3 : 2);
  }

  // 2. Movilidad por regiones, en el orden de la posición.
  const movilidad = ordenMovilidad(c.posicion).map(posible).filter((e): e is Ejercicio => e !== null);
  // 3. Solo al terminar de entrenar y sin mucha fatiga: estiramientos suaves si queda tiempo.
  const estirar = c.momento === "tras-entreno" && fatiga < 4 ? posible("fis-elongacion-final") : null;
  for (const e of movilidad) {
    if (restante <= (estirar && c.minutos >= 15 ? 4 : 1)) break;
    anadir(e, 3);
  }
  if (estirar && restante >= 2) anadir(estirar, Math.min(4, restante));
  for (const e of movilidad) anadir(e, 3);

  const minutosRespiracion = Math.min(RESPIRACION_MAXIMA, respirar + Math.max(0, restante));
  pasos.push({ tipo: "respiracion", sesionMenteId: PRACTICA_RESPIRACION, minutos: minutosRespiracion });

  if (fatiga >= 4) {
    avisos.push(
      "Con la fatiga tan alta, la rutina va sin estiramientos mantenidos: muévete muy suave y haz una sola vuelta a cada ejercicio. Descansar y dormir bien también es recuperar.",
    );
  }
  if (quitados > 0) {
    avisos.push(
      `Has indicado molestias: hoy no aparecen ${quitados === 1 ? "1 ejercicio que mueve" : `${quitados} ejercicios que mueven`} esa zona. Esto no es una valoración médica; si el dolor es agudo o no mejora, consulta a un profesional sanitario.`,
    );
  }
  const minutos = pasos.reduce((t, p) => t + p.minutos, 0);
  if (minutos < c.minutos) {
    avisos.push(
      `Con tus molestias o tu material, hoy la rutina es más corta: unos ${minutos} de los ${c.minutos} minutos elegidos. No hace falta rellenar el resto.`,
    );
  }
  return { pasos, minutos, avisos };
}

/** Ejercicios de la biblioteca de recuperación agrupados por región, en el orden de `REGIONES`. */
export function bibliotecaPorRegion(): { region: (typeof REGIONES)[number]; ejercicios: Ejercicio[] }[] {
  return REGIONES.map((region) => ({
    region,
    ejercicios: BIBLIOTECA_RECUPERACION.filter((x) => x.region === region.id)
      .map((x) => ejercicioPorId(x.id))
      .filter((e): e is Ejercicio => e !== undefined),
  }));
}
