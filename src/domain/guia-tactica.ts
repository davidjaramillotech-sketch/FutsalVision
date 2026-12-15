import { DECISIONES_GUIA } from "./guia-decisiones";
import { ESCENARIOS_GUIA, type EscenarioGuia } from "./guia-escenarios";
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
  { id: "lectura", nombre: "Leer el juego y el partido" },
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
  /** Lote 118: una situación para pensar, con varias opciones válidas (`guia-escenarios.ts`). */
  escenario?: EscenarioGuia;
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

export const GUIA_TACTICA: readonly EntradaGuia[] = [...GUIA_POSICIONES, ...GUIA_JUEGO, ...GUIA_ESPECIFICOS].map((e) => ({
  ...e,
  ...DECISIONES_GUIA[e.id],
  ...(ESCENARIOS_GUIA[e.id] ? { escenario: ESCENARIOS_GUIA[e.id] } : {}),
}));

const POR_ID = new Map(GUIA_TACTICA.map((e) => [e.id, e]));
export const entradaGuia = (id: string) => POR_ID.get(id);

/** Texto en el que se busca: título, definición, objetivo, pasos, decisiones y errores. */
export const textoGuia = (e: EntradaGuia) =>
  normalizar(
    [e.titulo, e.definicion, e.objetivo, ...e.comoFunciona, e.cuando, e.evitar ?? "", e.siFalla ?? "", e.escenario?.situacion ?? "", e.escenario?.aprendizaje ?? "", e.ejemplo, ...e.errores.flatMap((x) => [x.error, x.correccion])].join(" "),
  );
/** Lote 117: el texto normalizado se calcula una vez por entrada, no en cada tecla ni en cada pregunta. */
const TEXTOS = new WeakMap<EntradaGuia, { texto: string; titulo: string }>();
const textos = (e: EntradaGuia) => {
  let t = TEXTOS.get(e);
  // Lote 118: con el nombre del bloque («Porteros»), porque las fichas de porteros hablan en segunda persona.
  if (!t) TEXTOS.set(e, (t = { texto: `${textoGuia(e)} ${normalizar(BLOQUES_GUIA.find((b) => b.id === e.bloque)?.nombre ?? "")}`, titulo: normalizar(e.titulo) }));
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
 * Las entradas más relevantes para una pregunta libre (para la consulta Gemini).
 *
 * Lote 118, medido con `tests/evaluacion` (antes: la ficha correcta llegaba en el 65 % de la batería):
 * - cada palabra pesa según lo rara que es en la guía (IDF): «4-0» o «pared» deciden más que «defensa» o «balón»;
 * - raíces sencillas («presionan» → «presion», «sale» → «sali») y sinónimos de juego («ganando» → marcador,
 *   «3 contra 2» → superioridad, «córner» → esquina);
 * - la segunda ficha solo entra si su puntuación se acerca a la de la primera (menos fichas que no vienen al caso).
 */
const VACIAS = new Set(
  "que como cual cuando donde para por con sin una uno unos unas los las del el la de en es y o a al se mi tu su lo le me te hay hace hacer quiero puedo debo mas muy esto eso este esta ese esa sus nos les tengo tiene tienen hago vamos estamos justo ahora siempre nunca bien mal mejor peor algo".split(" "),
);
/** Raíces irregulares frecuentes en las preguntas («defiendo» y «defender», «salgo» y «salida»). */
const raiz = (w: string) =>
  w
    .replace(/^defien[a-z]*/, "defen")
    .replace(/^(salg|sale|sales|salen|salir)[a-z]*$/, "sali")
    .replace(/^juego$/, "jueg")
    .replace(/^juega/, "jueg")
    .replace(/^pivote$/, "pivot")
    .replace(/^atac[a-z]*$/, "atac")
    // Lote 118 (fallos de la batería de control): familias de palabras frecuentes en las preguntas.
    .replace(/^rot(e|o|a|as|an|ar|amos|ando|en)$/, "rota")
    .replace(/^tir(o|a|as|an|ar|amos|en|e)$/, "tiro")
    .replace(/^(saco|saca|sacas|sacan|sacar|sacamos|saque|saques)$/, "saque")
    .replace(/^cort(o|a|as|an|ar|amos|e|es)$/, "corta")
    .replace(/^bascul[a-z]*$/, "bascul")
    .replace(/^desmarc[a-z]*$/, "desmarc")
    .replace(/^intercep[a-z]*$/, "intercep")
    .replace(/^regate[a-z]*$/, "regate");
/** Raíz aproximada: sin las dos últimas letras en palabras largas («presionan» → «presion», «cansados» → «cansad»). */
const tallo = (w: string) => (w.length > 6 && !/\d/.test(w) ? w.slice(0, w.length - 2) : w);

/** Sinónimos de juego: se añaden a la pregunta las palabras con que la guía nombra lo mismo. */
function ampliar(q: string): string {
  const extra: string[] = [];
  for (const [, a, b] of q.matchAll(/\b(\d) contra (\d)\b/g)) extra.push(a > b ? "superioridad" : a < b ? "inferioridad" : "igualdad");
  if (/\b(uno|1) menos\b|\bcon (uno|un jugador) menos\b|expulsad/.test(q)) extra.push("inferioridad");
  if (/\b(ganando|perdiendo|empatando|empate|ventaja|resultado|marcador|ultimo minuto|ultimos minutos|quedan \d|final del partido)\b/.test(q)) extra.push("marcador");
  if (/\bcansad|\bfatiga/.test(q)) extra.push("cansancio");
  if (/\bcontragolpe|\bcontras\b/.test(q)) extra.push("contraataque");
  if (/\bcorner|\besquina/.test(q)) extra.push("esquina");
  if (/\bpower ?play\b|\b5 contra 4\b|\bcinco contra cuatro\b|portero jugador/.test(q)) extra.push("portero-jugador");
  if (/\bal hombre\b|\bindividual\b/.test(q)) extra.push("hombre");
  if (/\bacelerar|\bacelero|\bpausar|\bpauso|\britmo\b/.test(q)) extra.push("ritmo");
  if (/\bsistema (del )?rival|\bque sistema (usa|juega|tiene)/.test(q)) extra.push("rival");
  if (/\b(uno|1) contra (uno|1)\b/.test(q)) extra.push("duelo");
  // «Me presionan arriba» es el equipo presionado (salir de la presión); «presionar arriba», el que presiona.
  if (/\b(me|nos|te) presiona/.test(q)) extra.push("salir", "salida");
  else if (/\bpresion\w* (arriba|alta)|\barriba\b|\bbloque bajo\b|\bmedia pista\b/.test(q)) extra.push("alturas");
  if (/\bdespues de (perder|recuperar|robar)/.test(q)) extra.push("tras");
  if (/\bsin (el )?balon\b|\bespacios?\b/.test(q)) extra.push("desmarques", "vaciar");
  if (/\ba la contra\b|\bcontras\b|\bcontraataques?\b/.test(q)) extra.push("contraataque");
  if (/\bdesde atras\b|\bsacar el balon\b|\bsalida de balon\b/.test(q)) extra.push("salir", "presion");
  if (/\b(desde )?(muy )?cerca\b.*\b(tir|remat)|\b(tir|remat)\w* (desde )?(muy )?cerca/.test(q)) extra.push("cruz", "cercano");
  if (/\brombo\b|\b1-2-1\b/.test(q)) extra.push("rombo");
  if (/\b(saber|se si|reconocer|identificar|como se si)\b/.test(q) && /\b(rival|defienden|defiende|atacan|juegan)\b/.test(q)) extra.push("rival", "leer");
  if (/\b(se encierra|encerrado|atras todo el rato|defensa cerrada)\b/.test(q)) extra.push("cerrada", "bloque");
  // Sin pívot fijo es la definición del 4-0 (y del 4-0 habla también la ficha de elegir sistema).
  if (/\b(sin|no tengo|no tenemos|no hay)( un| el| ningun)? pivot/.test(q)) extra.push("4-0");
  return extra.length ? `${q} ${extra.join(" ")}` : q;
}

let idfCache: Map<string, number> | undefined;
/** Peso de una palabra: más alto cuanto menos fichas la contienen (0 si ninguna). */
function peso(w: string): number {
  idfCache ??= new Map();
  let x = idfCache.get(w);
  if (x === undefined) {
    const df = GUIA_TACTICA.filter((e) => textos(e).texto.includes(w)).length;
    x = df ? Math.log((GUIA_TACTICA.length + 1) / df) : 0;
    idfCache.set(w, x);
  }
  return x;
}

/**
 * Verbos de defender (no el sustantivo: «¿cómo ataco una defensa en zona?» es una pregunta de ataque). «Me defienden»
 * lo dice quien ataca; «el rival tiene el balón» es una pregunta de defensa aunque no diga «defender».
 */
const DEFENSIVA = /\b(defien|defend|defender|defendemos|frenar|frenarlo|parar)|\brival tiene el balon|\bcuando ataca el rival/;
const esDefensiva = (q: string) => DEFENSIVA.test(q.replace(/\b(me|nos|te|le|les) defiende\w*/g, ""));
/** Bloques especializados: solo compiten si la pregunta habla de lo suyo (si no, «banda» trae el saque de banda). */
const PROPIO: Partial<Record<BloqueGuia, RegExp>> = {
  "balon-parado": /saque|sacar|falta|corner|esquina|balon parado|barrera|estrategia|ensayad|sexta|tiro libre/,
  porteros: /porter|arquer|guardamet|parad|blocar|desviar|cruz/,
};
/** Puntuación mínima absoluta y fracción de la mejor que necesita una ficha para acompañarla. */
const MINIMO = 2.5;
const FRACCION = 0.5;

/**
 * Anclas: si la pregunta nombra un sistema, el portero-jugador o el pívot, su ficha entra siempre (la de ataque, o la
 * de defensa si la pregunta es de defender). Así «diferencia entre 3-1 y 4-0» trae las dos fichas de sistema.
 */
const ANCLAS: { re: RegExp; ataque: string; defensa: string }[] = [
  { re: /\b3-1\b/, ataque: "sis-31", defensa: "dm-segun-sistema" },
  { re: /\b4-0\b/, ataque: "sis-40", defensa: "dm-segun-sistema" },
  { re: /\b2-2\b/, ataque: "sis-22", defensa: "dm-segun-sistema" },
  { re: /portero-jugador|portero jugador|power ?play|\b5 contra 4\b/, ataque: "pos-portero-jugador", defensa: "dm-superioridad-inferioridad" },
  { re: /\bpivot\b/, ataque: "pos-pivot", defensa: "dm-pivot" },
  { re: /\brombo\b|\b1-2-1\b/, ataque: "sis-31", defensa: "dm-basculacion" },
];

/** Puntuación de cada ficha para una pregunta, de mayor a menor (también para depurar y evaluar la búsqueda). */
export function puntuacionesGuia(pregunta: string): { e: EntradaGuia; p: number; ancla: boolean }[] {
  const q = ampliar(normalizar(pregunta));
  const palabras = [...new Set(q.split(/[^a-z0-9-]+/).filter((p) => p.length > 2 && !VACIAS.has(p)).map(raiz).map(tallo))];
  if (!palabras.length) return [];
  const defensiva = esDefensiva(q);
  // Un elemento negado («no tengo pívot», «sin pívot») no ancla su ficha.
  const negado = (re: RegExp) => new RegExp(`\\b(sin|no tengo|no tenemos|no hay)( un| el| ningun)? (${re.source})`).test(q);
  // Expresiones de dos palabras («control orientado», «segundo palo», «uno contra uno») valen más que sus palabras.
  const crudas = q.split(/[^a-z0-9-]+/).filter(Boolean);
  const pares = crudas.slice(1).map((w, i) => `${crudas[i]} ${w}`).filter((x) => x.length >= 9 && x.split(" ").every((w) => !VACIAS.has(w) && !/^(el|un|una|ese|esa)$/.test(w)));
  const puntos = GUIA_TACTICA.map((e) => {
    const { titulo, texto } = textos(e);
    let p = palabras.reduce((s, w) => s + peso(w) * ((titulo.includes(w) ? 3 : 0) + (texto.includes(w) ? 1 : 0)), 0);
    // Una expresión exacta pesa el doble que sus dos palabras sueltas.
    p += pares.filter((x) => texto.includes(x)).reduce((n, x) => n + 2 * x.split(" ").reduce((m, w) => m + peso(w), 0), 0);
    // Una pregunta de cómo defender algo prefiere los mecanismos defensivos, y una que no lo es, los demás.
    const esDefensa = e.bloque === "defensa" || /^defen/.test(titulo);
    if (defensiva && esDefensa) p *= 1.4;
    else if (!defensiva && esDefensa) p *= 0.75;
    const propio = PROPIO[e.bloque] ?? (e.id === "pos-portero" || e.id === "pt-colocacion" ? PROPIO.porteros : undefined);
    if (propio && !propio.test(q)) p *= 0.5;
    return { e, p };
  })
    .filter((x) => x.p >= MINIMO)
    .sort((a, b) => b.p - a.p);
  const anclas = new Set(ANCLAS.filter((a) => a.re.test(q) && !negado(a.re)).map((a) => (defensiva ? a.defensa : a.ataque)));
  return puntos.map((x) => ({ ...x, ancla: anclas.has(x.e.id) })).concat(
    [...anclas].filter((id) => !puntos.some((x) => x.e.id === id)).map((id) => ({ e: POR_ID.get(id)!, p: 0, ancla: true })),
  );
}

export function entradasRelevantes(pregunta: string, max = 2): EntradaGuia[] {
  const todas = puntuacionesGuia(pregunta);
  const mejor = Math.max(0, ...todas.filter((x) => !x.ancla).map((x) => x.p));
  const elegidas = [...todas.filter((x) => x.ancla), ...todas.filter((x) => !x.ancla && x.p >= mejor * FRACCION)].map((x) => x.e);
  return [...new Map(elegidas.map((e) => [e.id, e])).values()].slice(0, max);
}
