import { complejidadDe, contextoFlujo, historialCompacto, type Complejidad } from "@/domain/entrenador-flujo";
import type { PeticionEntrenador } from "@/domain/entrenador-servicio";
import { entradaGuia, entradasRelevantes } from "@/domain/guia-tactica";
import { entradasRelevantesAnterior } from "./busqueda-anterior";
import { entradasRelevantes118 } from "./busqueda-118";
import { CIEGA, CIEGA_119, CONTROL, CONVERSACIONES, CONVERSACIONES_119, PREGUNTAS, type CasoBateria, type ConversacionBateria } from "./bateria-gemini";

/**
 * Evalúa la batería con el mismo camino que `atenderFlujo` hasta justo antes de llamar al modelo: historial compacto,
 * complejidad y documentos. No hay inferencia: mide qué conocimiento recibiría Gemini, no cómo lo redacta.
 */
export interface ResultadoCaso {
  categoria: string;
  pregunta: string;
  ids: string[];
  guia: string[];
  acierto: boolean;
  /** Fichas de la guía que son esperadas o relacionadas con las esperadas, sobre las fichas de la guía enviadas. */
  pertinencia: number | null;
  complejidad: Complejidad;
  complejidadOk: boolean | null;
  caracteres: number;
}

const sinPrefijo = (id: string) => id.replace(/^guia-/, "");

function evaluarCaso(c: CasoBateria, p: PeticionEntrenador): ResultadoCaso {
  const preguntas = p.turnos.filter((t) => t.rol === "usuario").map((t) => t.texto);
  const complejidad = complejidadDe(c.pregunta, preguntas.at(-2));
  const docs = contextoFlujo(historialCompacto(p), complejidad);
  const ids = docs.map((d) => sinPrefijo(d.id));
  const guia = docs.filter((d) => d.id.startsWith("guia-")).map((d) => sinPrefijo(d.id));
  const objetivo = [...(c.esperadas ?? []), ...(c.todas ?? [])];
  const acierto = c.ninguna ? guia.length === 0 : c.todas ? c.todas.every((x) => ids.includes(x)) : objetivo.some((x) => ids.includes(x));
  const aceptables = new Set(objetivo.flatMap((x) => [x, ...(entradaGuia(x)?.relacionadas ?? [])]));
  const pertinencia = c.ninguna || !guia.length ? null : guia.filter((x) => aceptables.has(x)).length / guia.length;
  return {
    categoria: c.categoria,
    pregunta: c.pregunta,
    ids,
    guia,
    acierto,
    pertinencia,
    complejidad,
    complejidadOk: c.complejidad ? c.complejidad === complejidad : null,
    caracteres: docs.reduce((n, d) => n + d.titulo.length + d.resumen.length, 0),
  };
}

/** La batería de control, aparte: no se usó para ajustar la búsqueda. */
export const evaluarControl = (): ResultadoCaso[] => CONTROL.map((c) => evaluarCaso(c, { turnos: [{ rol: "usuario", texto: c.pregunta }] }));

/** La batería ciega: escrita antes de medir las últimas correcciones y no usada para ajustar. */
export const evaluarCiega = (): ResultadoCaso[] => CIEGA.map((c) => evaluarCaso(c, { turnos: [{ rol: "usuario", texto: c.pregunta }] }));

/** Lote 119: batería ciega nueva (preguntas sueltas y conversaciones), escrita antes de cambiar la búsqueda. */
export const evaluarCiega119 = (): ResultadoCaso[] => [
  ...CIEGA_119.map((c) => evaluarCaso(c, { turnos: [{ rol: "usuario", texto: c.pregunta }] })),
  ...evaluarConversaciones(CONVERSACIONES_119),
];

function evaluarConversaciones(conversaciones: ConversacionBateria[]): ResultadoCaso[] {
  const r: ResultadoCaso[] = [];
  for (const conv of conversaciones) {
    const turnos: PeticionEntrenador["turnos"] = [];
    for (const c of conv.turnos) {
      turnos.push({ rol: "usuario", texto: c.pregunta });
      r.push({ ...evaluarCaso(c, { turnos: [...turnos] }), categoria: `Seguimiento: ${conv.nombre}` });
      turnos.push({ rol: "entrenador", texto: "Respuesta simulada del entrenador." });
    }
  }
  return r;
}

export function evaluarBateria(): ResultadoCaso[] {
  const r: ResultadoCaso[] = PREGUNTAS.map((c) => evaluarCaso(c, { turnos: [{ rol: "usuario", texto: c.pregunta }] }));
  for (const conv of CONVERSACIONES) {
    const turnos: PeticionEntrenador["turnos"] = [];
    for (const c of conv.turnos) {
      turnos.push({ rol: "usuario", texto: c.pregunta });
      r.push({ ...evaluarCaso(c, { turnos: [...turnos] }), categoria: `Seguimiento: ${conv.nombre}` });
      turnos.push({ rol: "entrenador", texto: "Respuesta simulada del entrenador." });
    }
  }
  return r;
}

const pct = (n: number, d: number) => (d ? `${Math.round((100 * n) / d)} %` : "—");

/** Matriz por categoría en Markdown. */
export function matriz(r: ResultadoCaso[]): string {
  const categorias = [...new Set(r.map((x) => x.categoria.replace(/^Seguimiento: .*/, "Seguimiento (conversaciones)")))];
  const fila = (nombre: string, xs: ResultadoCaso[]) => {
    const pert = xs.filter((x) => x.pertinencia !== null);
    const comp = xs.filter((x) => x.complejidadOk !== null);
    const media = pert.length ? pert.reduce((n, x) => n + x.pertinencia!, 0) / pert.length : 0;
    return `| ${nombre} | ${xs.length} | ${pct(xs.filter((x) => x.acierto).length, xs.length)} | ${pert.length ? `${Math.round(media * 100)} %` : "—"} | ${pct(comp.filter((x) => x.complejidadOk).length, comp.length)} | ${Math.round(xs.reduce((n, x) => n + x.caracteres, 0) / xs.length)} |`;
  };
  const grupo = (c: string) => r.filter((x) => x.categoria.replace(/^Seguimiento: .*/, "Seguimiento (conversaciones)") === c);
  return [
    "| Categoría | Casos | Ficha correcta recibida | Pertinencia de las fichas de la guía | Tipo de pregunta correcto | Caracteres de contexto (media) |",
    "|---|---|---|---|---|---|",
    ...categorias.map((c) => fila(c, grupo(c))),
    fila("**Total**", r),
  ].join("\n");
}

export function fallos(r: ResultadoCaso[]): string {
  return r
    .filter((x) => !x.acierto || x.complejidadOk === false)
    .map((x) => `- ${x.categoria} · «${x.pregunta}» → guía: ${x.guia.join(", ") || "(ninguna)"}${x.complejidadOk === false ? ` · tipo: ${x.complejidad}` : ""}`)
    .join("\n");
}

/**
 * Comparación de solo la búsqueda en la guía (dos fichas como máximo, preguntas sueltas): la del lote 117 contra la
 * actual, sobre el mismo contenido. Cuenta las preguntas en que llega al menos una ficha esperada (o, en `todas`,
 * todas; en `ninguna`, ninguna).
 */
export function compararBusqueda(casos: CasoBateria[]): { anterior: number; l118: number; actual: number; total: number } {
  const acierta = (c: CasoBateria, ids: string[]) =>
    c.ninguna ? ids.length === 0 : c.todas ? c.todas.every((x) => ids.includes(x)) : (c.esperadas ?? []).some((x) => ids.includes(x));
  let anterior = 0;
  let l118 = 0;
  let actual = 0;
  for (const c of casos) {
    if (acierta(c, entradasRelevantesAnterior(c.pregunta, 2).map((e) => e.id))) anterior++;
    if (acierta(c, entradasRelevantes118(c.pregunta, 2).map((e) => e.id))) l118++;
    if (acierta(c, entradasRelevantes(c.pregunta, 2).map((e) => e.id))) actual++;
  }
  return { anterior, l118, actual, total: casos.length };
}
