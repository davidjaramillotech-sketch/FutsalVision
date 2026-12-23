import { SUGERENCIAS_INICIALES } from "./asistente";
import { FICHAS_SABER, buscarSaber, esFuerte, normalizarSaber, type Intencion } from "./saber";
import { AREAS_SABER, type AreaSaber, type FichaSaber, type NivelSaber } from "./saber-tipos";

/**
 * Biblioteca de preguntas predeterminadas de la IA propia (expansión 2026-12-17). Cada pregunta sale de una ficha de
 * conocimiento real (`saber.ts`): las escritas a mano en la ficha y, además, hasta tres por intención (cómo funciona,
 * errores, cuándo conviene, cómo entrenarlo, un ejemplo, riesgos) solo si la ficha tiene ese contenido. Así ninguna
 * pregunta lleva a una respuesta vacía; lo comprueba `tests/unit/preguntas-propia.test.ts`. TypeScript puro.
 */

export interface PreguntaPredeterminada {
  id: string;
  area: AreaSaber;
  sub: string;
  texto: string;
  /** Qué se aprende con ella. */
  objetivo: string;
  etiquetas: string[];
  /** Ficha de la que sale (la respuesta esperada). */
  ficha: string;
  intencion: Intencion;
  nivel: NivelSaber;
}

type Generador = { intencion: Intencion; texto: (t: string) => string; hay: (f: FichaSaber) => boolean; objetivo: string };

/** Plantillas con el título tal cual («Sistema 4-0: ¿…?»): naturales y sin problemas de concordancia. */
const GENERADORES: Generador[] = [
  { intencion: "como", texto: (t) => `${t}: ¿cómo funciona?`, hay: (f) => Boolean(f.pasos?.length), objetivo: "Entender cómo se ejecuta" },
  { intencion: "errores", texto: (t) => `${t}: ¿qué errores son habituales?`, hay: (f) => Boolean(f.errores?.length), objetivo: "Reconocer y corregir los errores típicos" },
  { intencion: "cuando", texto: (t) => `${t}: ¿cuándo conviene?`, hay: (f) => Boolean(f.cuando) && f.area !== "reglamento", objetivo: "Saber en qué situación usarlo" },
  { intencion: "entrenar", texto: (t) => `${t}: ¿cómo lo entreno?`, hay: (f) => Boolean(f.ejercicios?.length), objetivo: "Practicarlo con ejercicios de la biblioteca" },
  { intencion: "ejemplo", texto: (t) => `${t}: dame un ejemplo`, hay: (f) => Boolean(f.ejemplo), objetivo: "Verlo en una situación de partido" },
  { intencion: "riesgos", texto: (t) => `${t}: ¿qué riesgos tiene?`, hay: (f) => Boolean(f.evitar) && f.area !== "reglamento" && f.area !== "psicologia", objetivo: "Conocer sus riesgos" },
];
/** Dos por ficha como mucho: la biblioteca prioriza las preguntas escritas a mano (2026-12-21). */
const MAX_GENERADAS = 2;

/** El objetivo de cada pregunta cabe en una línea del móvil. */
const corto = (s: string, n = 72) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n))}…`);

function construir(): PreguntaPredeterminada[] {
  const vistas = new Set<string>();
  const r: PreguntaPredeterminada[] = [];
  const meter = (f: FichaSaber, texto: string, intencion: Intencion, objetivo: string) => {
    const clave = normalizarSaber(texto);
    if (vistas.has(clave)) return;
    vistas.add(clave);
    r.push({
      id: `p${r.length + 1}`,
      area: f.area,
      sub: f.sub,
      texto,
      objetivo,
      etiquetas: [...new Set([f.titulo, ...f.claves.slice(0, 3)])],
      ficha: f.id,
      intencion,
      nivel: f.nivel,
    });
  };
  FICHAS_SABER.forEach((f, i) => {
    for (const p of f.preguntas ?? []) meter(f, p, "general", corto(f.directa));
    let n = 0;
    // Se empieza por una plantilla distinta en cada ficha: así la biblioteca no es solo «¿cómo funciona?» y
    // «¿qué errores?», sino también cuándo conviene, cómo entrenarlo, un ejemplo o sus riesgos.
    const orden = [...GENERADORES.slice(i % GENERADORES.length), ...GENERADORES.slice(0, i % GENERADORES.length)];
    for (const g of orden) {
      if (n >= MAX_GENERADAS || !g.hay(f)) continue;
      meter(f, g.texto(f.titulo), g.intencion, g.objetivo);
      n++;
    }
  });
  // Las sugerencias de siempre se conservan, con la ficha que mejor les responde (si la hay).
  // Si ninguna encaja con claridad (por ejemplo «¿Qué debo estudiar después?», que responde el motor de siempre con
  // tu progreso), se queda como sugerencia general de la pantalla y no entra en la biblioteca.
  for (const s of SUGERENCIAS_INICIALES) {
    const c = buscarSaber(s, 1)[0];
    if (c && esFuerte(c)) meter(c.ficha, s, "general", corto(c.ficha.directa));
  }
  return r;
}

export const PREGUNTAS: readonly PreguntaPredeterminada[] = construir();

export function recuentoPorArea(): Record<AreaSaber, number> {
  const r = Object.fromEntries(AREAS_SABER.map((a) => [a.id, 0])) as Record<AreaSaber, number>;
  for (const p of PREGUNTAS) r[p.area]++;
  return r;
}

/** Subcategorías de un área, en orden de aparición, con sus preguntas. */
export function subcategorias(area: AreaSaber): { sub: string; preguntas: PreguntaPredeterminada[] }[] {
  const m = new Map<string, PreguntaPredeterminada[]>();
  for (const p of PREGUNTAS.filter((x) => x.area === area)) m.set(p.sub, [...(m.get(p.sub) ?? []), p]);
  return [...m].map(([sub, preguntas]) => ({ sub, preguntas }));
}

/** Busca en el texto, la subcategoría y las etiquetas, sin acentos; todas las palabras tienen que aparecer. */
export function buscarPreguntas(texto: string, area?: AreaSaber | ""): PreguntaPredeterminada[] {
  const palabras = normalizarSaber(texto).split(" ").filter((p) => p.length > 1);
  return PREGUNTAS.filter((p) => {
    if (area && p.area !== area) return false;
    if (!palabras.length) return true;
    const pajar = normalizarSaber(`${p.texto} ${p.sub} ${p.etiquetas.join(" ")}`);
    return palabras.every((w) => pajar.includes(w));
  });
}

/** Preguntas relacionadas con una ficha: de la misma ficha (otras intenciones) y de su misma subcategoría. */
export function relacionadas(fichaId: string, excluir: string[] = [], max = 4): PreguntaPredeterminada[] {
  const f = FICHAS_SABER.find((x) => x.id === fichaId);
  if (!f) return [];
  const fuera = new Set(excluir.map(normalizarSaber));
  const ok = (p: PreguntaPredeterminada) => !fuera.has(normalizarSaber(p.texto));
  const misma = PREGUNTAS.filter((p) => p.ficha === fichaId && ok(p));
  const vecinas = PREGUNTAS.filter((p) => p.ficha !== fichaId && p.area === f.area && p.sub === f.sub && ok(p));
  const r: PreguntaPredeterminada[] = [];
  for (const p of [...misma, ...vecinas]) if (r.length < max && !r.some((x) => x.ficha === p.ficha && x.intencion === p.intencion)) r.push(p);
  return r;
}

/** Recomendadas para un perfil: de su posición y su nivel; sin perfil, una de cada área. */
export function recomendadas(perfil: { posicion?: string | null; nivel?: string | null } | null, max = 6): PreguntaPredeterminada[] {
  const pos = perfil?.posicion ? normalizarSaber(perfil.posicion) : "";
  const deLaPosicion = pos ? PREGUNTAS.filter((p) => normalizarSaber(`${p.texto} ${p.etiquetas.join(" ")}`).includes(pos)) : [];
  const una = AREAS_SABER.map((a) => PREGUNTAS.find((p) => p.area === a.id && p.intencion === "general")).filter((p): p is PreguntaPredeterminada => Boolean(p));
  return [...new Map([...deLaPosicion.slice(0, 3), ...una].map((p) => [p.id, p])).values()].slice(0, max);
}

/** Pregunta al azar (la función de azar se inyecta: las pruebas la fijan). */
export function alAzar(azar: () => number = Math.random, area?: AreaSaber | ""): PreguntaPredeterminada {
  const lista = area ? PREGUNTAS.filter((p) => p.area === area) : PREGUNTAS;
  return lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
}
