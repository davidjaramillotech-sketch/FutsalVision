import { DECISIONES_GUIA } from "./guia-decisiones";
import { GUIA_ESPECIFICOS } from "./guia-especificos";
import { GUIA_JUEGO } from "./guia-juego";
import { GUIA_POSICIONES } from "./guia-posiciones";
import type { NivelEvidencia } from "./types";

/**
 * Guía táctica (lote 116): el conocimiento de fútbol sala de la app en una estructura común (definición, objetivo,
 * cómo funciona, cuándo, ejemplo, errores con su corrección y qué practicar), conectada con lecciones, ejercicios,
 * jugadas, situaciones de «Decide tú», casos reales y conceptos que YA existen. Se muestra en Conceptos.
 *
 * Módulo aparte a propósito: el Entrenador Futsal Vision (`asistente.ts`) indexa `CONCEPTOS` y no se toca en esta
 * fase, así que la guía no entra en su índice y sus respuestas no cambian. La consulta Gemini (lote 116) sí la usa.
 *
 * Práctica de campo [P] salvo que una entrada cite reglas (S24). Sin revisión de un entrenador titulado. Lo que ya
 * explican a fondo otras partes de la app (las fichas de los sistemas en la Cancha, las organizaciones defensivas en
 * Conceptos, las lecciones) no se repite: la entrada resume y enlaza.
 */

/** Sin acentos y en minúsculas, para buscar. */
export const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export type BloqueGuia = "posiciones" | "sistemas" | "ataque" | "defensa" | "transiciones" | "balon-parado" | "porteros" | "lectura" | "fisico-tecnica";
export type NivelGuia = "principiante" | "intermedio" | "avanzado" | "elite";

export const BLOQUES_GUIA: readonly { id: BloqueGuia; nombre: string }[] = [
  { id: "posiciones", nombre: "Posiciones" },
  { id: "sistemas", nombre: "Sistemas" },
  { id: "ataque", nombre: "Ataque organizado" },
  { id: "defensa", nombre: "Defensa: mecanismos" },
  { id: "transiciones", nombre: "Transiciones" },
  { id: "balon-parado", nombre: "Balón parado" },
  { id: "porteros", nombre: "Porteros" },
  { id: "lectura", nombre: "Leer el juego" },
  { id: "fisico-tecnica", nombre: "Físico y técnica" },
];

export const NOMBRE_NIVEL_GUIA: Record<NivelGuia, string> = {
  principiante: "Principiante",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
  elite: "Alto rendimiento",
};

export interface ErrorGuia {
  error: string;
  correccion: string;
}

export interface EntradaGuia {
  id: string;
  bloque: BloqueGuia;
  titulo: string;
  nivel: NivelGuia;
  definicion: string;
  objetivo: string;
  /** Cómo funciona, en pasos o claves cortas. */
  comoFunciona: string[];
  cuando: string;
  /** Ejemplo práctico de partido (didáctico, no la recreación de un partido real). */
  ejemplo: string;
  errores: ErrorGuia[];
  /** Solo en las posiciones: qué cambia en cada sistema y qué perfil de jugador encaja. */
  porSistema?: { sistema: string; texto: string }[];
  perfil?: string;
  /** Lote 117: cuándo no conviene (riesgos) y qué hacer si la primera opción no sale (`guia-decisiones.ts`). */
  evitar?: string;
  siFalla?: string;
  /** Relaciones con contenido que existe (los ids los vigila `guia-tactica.test.ts`). */
  lecciones: string[];
  ejercicios: string[];
  jugadas: string[];
  situaciones: string[];
  casos?: string[];
  /** Ids de `CONCEPTOS` o `defensa-<id>` de las organizaciones defensivas. */
  conceptos?: string[];
  /** Otras entradas de la guía. */
  relacionadas?: string[];
  fuentes: string[];
  nivelEvidencia: NivelEvidencia;
}

export const GUIA_TACTICA: readonly EntradaGuia[] = [...GUIA_POSICIONES, ...GUIA_JUEGO, ...GUIA_ESPECIFICOS].map((e) =>
  DECISIONES_GUIA[e.id] ? { ...e, ...DECISIONES_GUIA[e.id] } : e,
);

const POR_ID = new Map(GUIA_TACTICA.map((e) => [e.id, e]));
export const entradaGuia = (id: string) => POR_ID.get(id);

/** Texto en el que se busca: título, definición, objetivo, pasos, decisiones y errores. */
export const textoGuia = (e: EntradaGuia) =>
  normalizar(
    [e.titulo, e.definicion, e.objetivo, ...e.comoFunciona, e.cuando, e.evitar ?? "", e.siFalla ?? "", e.ejemplo, ...e.errores.flatMap((x) => [x.error, x.correccion])].join(" "),
  );
/** Lote 117: el texto normalizado se calcula una vez por entrada, no en cada tecla ni en cada pregunta. */
const TEXTOS = new WeakMap<EntradaGuia, { texto: string; titulo: string }>();
const textos = (e: EntradaGuia) => {
  let t = TEXTOS.get(e);
  if (!t) TEXTOS.set(e, (t = { texto: textoGuia(e), titulo: normalizar(e.titulo) }));
  return t;
};

export interface FiltroGuia {
  texto?: string;
  bloque?: BloqueGuia | "";
  nivel?: NivelGuia | "";
}

/** Filtra por bloque, nivel y texto (todas las palabras, sin acentos). Primero las que lo tienen en el título. */
export function filtrarGuia(lista: readonly EntradaGuia[], f: FiltroGuia): EntradaGuia[] {
  const palabras = normalizar(f.texto ?? "").split(/\s+/).filter((p) => p.length > 1);
  const r = lista.filter((e) => (!f.bloque || e.bloque === f.bloque) && (!f.nivel || e.nivel === f.nivel) && palabras.every((p) => textos(e).texto.includes(p)));
  if (!palabras.length) return r;
  const enTitulo = (e: EntradaGuia) => palabras.filter((p) => textos(e).titulo.includes(p)).length;
  return [...r].sort((a, b) => enTitulo(b) - enTitulo(a));
}

/**
 * Las entradas más relevantes para una pregunta libre (para la consulta Gemini). Puntúa por palabras en el título y en
 * el texto; ignora palabras vacías. Devuelve como mucho `max`, y ninguna si nada encaja.
 */
const VACIAS = new Set("que como cual cuando donde para por con sin una uno unos unas los las del el la de en es y o a al se mi tu su lo le me te hay hace hacer quiero puedo debo".split(" "));
/** Raíces irregulares frecuentes en las preguntas («defiendo» y «defender», «salgo» y «salida»). */
const raiz = (w: string) => w.replace(/^defien[a-z]*/, "defen").replace(/^salg/, "sali").replace(/^juego$/, "jueg").replace(/^juega/, "jueg");
const DEFENSIVA = /\b(defien|defend|defensa|frenar|parar)/;
export function entradasRelevantes(pregunta: string, max = 2): EntradaGuia[] {
  const q = normalizar(pregunta);
  const palabras = q.split(/[^a-z0-9-]+/).filter((p) => p.length > 2 && !VACIAS.has(p)).map(raiz);
  if (!palabras.length) return [];
  const defensiva = DEFENSIVA.test(q);
  const puntos = GUIA_TACTICA.map((e) => {
    const { titulo, texto } = textos(e);
    let p = palabras.reduce((s, w) => s + (titulo.includes(w) ? 3 : 0) + (texto.includes(w) ? 1 : 0), 0);
    // Una pregunta de cómo defender algo prefiere los mecanismos defensivos sobre su versión en ataque.
    if (defensiva && p >= 4 && (e.bloque === "defensa" || /defen/.test(titulo))) p += 3;
    return { e, p };
  }).filter((x) => x.p >= 4);
  return puntos.sort((a, b) => b.p - a.p).slice(0, max).map((x) => x.e);
}
