import { diasEntre } from "./fechas";
import { NOMBRE_POSICION } from "./etiquetas";
import type { Categoria, Ejercicio, Evaluacion, Objetivo, Perfil, RegistroSesion } from "./types";

/**
 * Motor de personalización de la sesión: decide el ORDEN de los ejercicios candidatos de cada foco, nunca
 * cuáles son posibles (eso lo fijan las restricciones de `sesion.ts`: personas, material, nivel, molestias,
 * edad, modo y tiempo). Es determinista, sin aleatoriedad ni modelos ocultos, y cada punto que suma o resta
 * tiene un texto y una FUENTE, para poder decir por qué se recomienda cada ejercicio:
 *
 *  - `perfil`: lo que la persona declaró (posición, otras posiciones, nivel, objetivos).
 *  - `historial`: sus sesiones registradas (qué hizo y cuándo, cuánta fatiga terminó).
 *  - `evaluaciones`: sus pruebas físicas, comparadas SOLO con sus propias medidas anteriores.
 *  - `general`: criterio de entrenamiento sin datos personales.
 *
 * Lo que NO hace: no compara con baremos ni «niveles normales» (no hay una fuente publicada para ello en la
 * app), no diagnostica y no detecta lesiones. Con pocos datos, usa solo lo que hay y lo dice.
 */

export type FuenteSenal = "perfil" | "historial" | "evaluaciones" | "general";

export const NOMBRE_FUENTE: Record<FuenteSenal, string> = {
  perfil: "Tu perfil",
  historial: "Tu historial",
  evaluaciones: "Tus evaluaciones",
  general: "Criterio general",
};

export interface Senal {
  id: string;
  /** Positivo: sube el ejercicio en su foco; negativo: lo baja. */
  puntos: number;
  texto: string;
  fuente: FuenteSenal;
}

export interface EntradaPersonal {
  perfil: Perfil;
  registros: readonly RegistroSesion[];
  evaluaciones: readonly Evaluacion[];
  /** Hoy, ISO. */
  hoy: string;
}

interface Debilidad {
  nombre: string;
  texto: string;
}

export interface ContextoPersonal {
  perfil: Perfil;
  hoy: string;
  sesiones: number;
  /** Días desde la última vez que se hizo (alguna serie hecha) cada ejercicio. */
  ultimaVez: ReadonlyMap<string, number>;
  /** Categorías con una prueba que no ha mejorado entre las dos últimas evaluaciones. */
  debilidades: ReadonlyMap<Categoria, Debilidad[]>;
  /** Sesión reciente que terminó con mucha carga, si la hay. */
  carga: { fatiga: number; rpe: number; dias: number } | null;
}

/** Días que cuenta una sesión como «reciente» para repetir ejercicios y para la carga. */
export const DIAS_REPETICION = 3;
export const DIAS_CARGA = 2;
/** Fatiga (1–5) y esfuerzo (1–10) a partir de los cuales una sesión reciente pide hoy trabajo más suave. */
export const FATIGA_ALTA = 4;
export const RPE_ALTO = 9;

const OBJETIVO_DE_CATEGORIA: Partial<Record<Categoria, Objetivo>> = {
  tecnica: "tecnica", regate: "regate", velocidad: "velocidad", resistencia: "resistencia", fuerza: "fuerza",
  finalizacion: "finalizacion", tactica: "tactica", portero: "porteria",
};
const NOMBRE_OBJETIVO: Record<Objetivo, string> = {
  tecnica: "técnica", regate: "regate", velocidad: "velocidad", resistencia: "resistencia", fuerza: "fuerza",
  finalizacion: "finalización", tactica: "táctica", porteria: "portería",
};

const METRICAS: readonly {
  campo: "sprint10m" | "zigzagBalon" | "saltoVertical" | "toques";
  nombre: string;
  unidad: string;
  /** Qué valor es mejor. */
  mejor: "menos" | "mas";
  categorias: readonly Categoria[];
}[] = [
  { campo: "zigzagBalon", nombre: "zigzag con balón", unidad: " s", mejor: "menos", categorias: ["regate", "agilidad"] },
  { campo: "sprint10m", nombre: "sprint de 10 m", unidad: " s", mejor: "menos", categorias: ["velocidad", "agilidad"] },
  { campo: "saltoVertical", nombre: "salto vertical", unidad: " cm", mejor: "mas", categorias: ["fuerza"] },
  { campo: "toques", nombre: "toques seguidos", unidad: "", mejor: "mas", categorias: ["tecnica"] },
];

const num = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

/** Pruebas que no han mejorado entre las dos últimas medidas, con sus cifras. Hacen falta dos medidas. */
export function pruebasEstancadas(evaluaciones: readonly Evaluacion[]): { campo: string; nombre: string; antes: number; ahora: number; categorias: readonly Categoria[]; texto: string }[] {
  const salida: ReturnType<typeof pruebasEstancadas> = [];
  const ordenadas = [...evaluaciones].sort((a, b) => a.fecha.localeCompare(b.fecha));
  for (const m of METRICAS) {
    const medidas = ordenadas.filter((e) => typeof e[m.campo] === "number").map((e) => e[m.campo] as number);
    if (medidas.length < 2) continue;
    const antes = medidas.at(-2)!;
    const ahora = medidas.at(-1)!;
    const mejora = m.mejor === "menos" ? ahora < antes : ahora > antes;
    if (mejora) continue;
    salida.push({
      campo: m.campo, nombre: m.nombre, antes, ahora, categorias: m.categorias,
      texto: `Tu ${m.nombre} no ha mejorado entre tus dos últimas medidas (${num(antes)}${m.unidad} → ${num(ahora)}${m.unidad}).`,
    });
  }
  return salida;
}

export function prepararContexto(e: EntradaPersonal): ContextoPersonal {
  const ultimaVez = new Map<string, number>();
  for (const r of e.registros) {
    const dias = Math.max(0, diasEntre(r.fecha, e.hoy));
    for (const i of r.items) {
      if (!i.series.some((s) => s.hecho)) continue;
      const previo = ultimaVez.get(i.ejercicioId);
      if (previo === undefined || dias < previo) ultimaVez.set(i.ejercicioId, dias);
    }
  }
  const debilidades = new Map<Categoria, Debilidad[]>();
  for (const p of pruebasEstancadas(e.evaluaciones)) {
    for (const c of p.categorias) debilidades.set(c, [...(debilidades.get(c) ?? []), { nombre: p.nombre, texto: p.texto }]);
  }
  const reciente = [...e.registros]
    .filter((r) => diasEntre(r.fecha, e.hoy) >= 0 && diasEntre(r.fecha, e.hoy) <= DIAS_CARGA)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .find((r) => r.fatiga >= FATIGA_ALTA || r.rpe >= RPE_ALTO);
  return {
    perfil: e.perfil,
    hoy: e.hoy,
    sesiones: e.registros.length,
    ultimaVez,
    debilidades,
    carga: reciente ? { fatiga: reciente.fatiga, rpe: reciente.rpe, dias: diasEntre(reciente.fecha, e.hoy) } : null,
  };
}

export const hace = (d: number) => (d === 0 ? "hoy" : d === 1 ? "hace 1 día" : `hace ${d} días`);

/** Todo lo que suma o resta a un ejercicio. Es lo único que mueve el orden. */
export function senales(e: Ejercicio, c: ContextoPersonal): Senal[] {
  const s: Senal[] = [];
  const { perfil } = c;

  if (e.posiciones.includes(perfil.posicion)) {
    s.push({ id: "posicion", puntos: 2, fuente: "perfil", texto: `Útil para tu posición (${NOMBRE_POSICION[perfil.posicion].toLowerCase()}).` });
  } else {
    const otra = (perfil.posicionesSecundarias ?? []).find((p) => e.posiciones.includes(p));
    if (otra) s.push({ id: "posicion-secundaria", puntos: 1, fuente: "perfil", texto: `Útil para otra posición que juegas (${NOMBRE_POSICION[otra].toLowerCase()}).` });
  }

  const objetivo = OBJETIVO_DE_CATEGORIA[e.categoria];
  if (objetivo && perfil.objetivos.includes(objetivo)) {
    s.push({ id: "objetivo", puntos: 1, fuente: "perfil", texto: `Es uno de tus objetivos: ${NOMBRE_OBJETIVO[objetivo]}.` });
  }
  if (e.nivel === perfil.nivel) s.push({ id: "nivel", puntos: 0.5, fuente: "perfil", texto: "Es de tu nivel." });

  // Rotación: sin historial no hay información, así que no se premia ni se penaliza nada.
  if (c.sesiones > 0) {
    const dias = c.ultimaVez.get(e.id);
    if (dias === undefined) {
      s.push({ id: "nuevo", puntos: 1.5, fuente: "historial", texto: "Todavía no lo has hecho: te da variedad." });
    } else if (dias <= DIAS_REPETICION) {
      s.push({ id: "repetido", puntos: -3, fuente: "historial", texto: `Lo hiciste ${hace(dias)}.` });
    } else if (dias >= 8) {
      s.push({ id: "pendiente", puntos: 1, fuente: "historial", texto: `Hace ${dias} días que no lo haces.` });
    }
  }

  const debil = c.debilidades.get(e.categoria);
  if (debil && debil.length > 0) s.push({ id: "debilidad", puntos: 2, fuente: "evaluaciones", texto: debil[0].texto });

  if (c.carga) {
    const motivo = `Tu sesión de ${hace(c.carga.dias)} terminó con fatiga ${c.carga.fatiga} de 5 y esfuerzo ${c.carga.rpe} de 10.`;
    if (e.intensidad === "alta") s.push({ id: "carga-alta", puntos: -3, fuente: "historial", texto: `${motivo} Esto es intenso.` });
    else if (e.intensidad === "baja") s.push({ id: "carga-baja", puntos: 1, fuente: "historial", texto: `${motivo} Hoy gana el trabajo suave.` });
    else s.push({ id: "carga-media", puntos: -0.5, fuente: "historial", texto: motivo });
  }
  return s;
}

export function puntuar(e: Ejercicio, c: ContextoPersonal): number {
  return senales(e, c).reduce((t, x) => t + x.puntos, 0);
}

/** Ordena de mayor a menor puntuación sin alterar el orden previo entre empates (la rotación por fecha se conserva). */
export function ordenarPorPuntos<T extends Ejercicio>(lista: readonly T[], c: ContextoPersonal | undefined): T[] {
  if (!c) return [...lista];
  const puntos = new Map(lista.map((e) => [e.id, puntuar(e, c)]));
  return [...lista].sort((a, b) => puntos.get(b.id)! - puntos.get(a.id)!);
}

/** Qué datos se han usado hoy y cuáles faltan para afinar más. Para mostrarlo en la sesión, sin adornos. */
export function resumenDeDatos(c: ContextoPersonal, evaluaciones: readonly Evaluacion[]): { usados: string[]; faltan: string[] } {
  const usados = [`Tu perfil: posición ${NOMBRE_POSICION[c.perfil.posicion].toLowerCase()}${(c.perfil.posicionesSecundarias ?? []).length ? " y otras" : ""}, nivel y objetivos.`];
  const faltan: string[] = [];
  if (c.sesiones > 0) usados.push(`Tu historial: ${c.sesiones} ${c.sesiones === 1 ? "sesión registrada" : "sesiones registradas"} para no repetir ejercicios y vigilar la fatiga.`);
  else faltan.push("Aún no hay sesiones registradas: no puedo rotar ejercicios ni vigilar tu fatiga.");
  const estancadas = pruebasEstancadas(evaluaciones);
  if (estancadas.length > 0) usados.push(`Tus evaluaciones: ${estancadas.map((p) => p.nombre).join(" y ")} no han mejorado en tus dos últimas medidas.`);
  else if (evaluaciones.length < 2) faltan.push("Con dos evaluaciones o más podré señalar en qué pruebas no mejoras (en Progreso).");
  else usados.push("Tus evaluaciones: tus pruebas han mejorado o no hay dos medidas comparables; no detecto estancamientos.");
  if (c.carga) usados.push(`Tu carga reciente: una sesión de ${hace(c.carga.dias)} con fatiga ${c.carga.fatiga} de 5; hoy se priorizan ejercicios suaves.`);
  return { usados, faltan };
}
