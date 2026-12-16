/**
 * Auditoría audiovisual de la biblioteca (lote 97). Clasifica CADA ejercicio con criterios explícitos sobre sus datos
 * (categoría, temas, participantes y recursos que tiene). No es una revisión visual hecha por una persona: lo que
 * aporta es que el criterio sea el mismo para todos, comprobable y repetible cuando entren ejercicios nuevos.
 *
 * Clases (excluyentes):
 * 1. Falta vídeo imprescindible: el ejercicio depende del movimiento del cuerpo (fuerza, movilidad, técnica del
 *    portero) y no tiene ningún vídeo. Un esquema o una ilustración no enseñan la carga ni la postura real.
 * 2. Falta vídeo muy recomendable: gesto técnico o de velocidad que se entiende mejor viendo a alguien hacerlo.
 * 3. Animación o ilustración suficiente: ejercicio de colocación y movimiento de varias personas con animación propia.
 * 4. Recurso pendiente de mejorar: tiene un vídeo relacionado SIN revisar visualmente, o necesitaría animación y no la
 *    tiene.
 * 5. Demostración verificada e integrada: vídeo revisado por una persona que muestra la ejecución exacta. Hoy ninguno.
 */

import { demoPorId } from "./catalogo-demos";
import type { Ejercicio } from "./types";
import { videosDeEjercicio } from "./videos";

export type Necesidad = "imprescindible" | "muy-recomendable" | "suficiente";
export type ClaseAudiovisual = 1 | 2 | 3 | 4 | 5;

export const NOMBRE_CLASE: Record<ClaseAudiovisual, string> = {
  1: "Falta vídeo imprescindible",
  2: "Falta vídeo muy recomendable",
  3: "Animación o ilustración suficiente",
  4: "Recurso pendiente de mejorar",
  5: "Demostración verificada e integrada",
};

export interface RecursosEjercicio {
  animacionCancha: boolean;
  esquemas: number;
  ilustracionesGesto: number;
  videosRelacionados: number;
  videosVerificados: number;
}

export interface AuditoriaEjercicio {
  id: string;
  titulo: string;
  categoria: Ejercicio["categoria"];
  nivel: Ejercicio["nivel"];
  necesidad: Necesidad;
  clase: ClaseAudiovisual;
  recursos: RecursosEjercicio;
  /** Por qué esta clase, en frases cortas. */
  motivos: string[];
  /** Qué demostraciones distintas convendría (fases o variantes), si hay más de una. */
  demostracionesQueConvienen: string[];
}

/** Temas del portero en los que la técnica del cuerpo es el contenido (caer, blocar, figuras, desplazarse). */
const PORTERO_CORPORAL = new Set(["por-blocaje", "por-caidas", "por-figuras", "por-posicion"]);

export function recursosDe(e: Ejercicio): RecursosEjercicio {
  const demos = (e.multimedia.demos ?? []).map(demoPorId).filter((d) => d !== undefined);
  const videos = videosDeEjercicio(e.id);
  return {
    animacionCancha: Boolean(e.multimedia.escenaId),
    esquemas: demos.filter((d) => d.tipo === "esquema").length,
    ilustracionesGesto: demos.filter((d) => d.tipo === "gesto").length,
    videosRelacionados: videos.filter((v) => v.correspondencia !== "exacta").length,
    videosVerificados: videos.filter((v) => v.correspondencia === "exacta").length + (e.multimedia.video ? 1 : 0),
  };
}

export function necesidadDe(e: Ejercicio): { necesidad: Necesidad; motivo: string } {
  const tema = e.temas[0];
  if (e.categoria === "fuerza" || e.categoria === "movilidad")
    return { necesidad: "imprescindible", motivo: "La postura y la carga del cuerpo son el contenido: hay que verlas en una persona real." };
  if (e.categoria === "portero" && PORTERO_CORPORAL.has(tema))
    return { necesidad: "imprescindible", motivo: "Técnica corporal del portero (caer, blocar, colocarse): un error de ejecución puede hacer daño." };
  if (["velocidad", "agilidad", "resistencia"].includes(e.categoria))
    return { necesidad: "muy-recomendable", motivo: "Calidad del movimiento (apoyos, frenada, postura) que se entiende mejor viéndolo." };
  if ((e.participantes.minPersonas ?? e.participantes.minCampo + e.participantes.minPorteros) <= 2 && ["tecnica", "regate", "finalizacion", "portero"].includes(e.categoria))
    return { necesidad: "muy-recomendable", motivo: "Gesto técnico individual: la superficie de contacto y el apoyo se ven mejor en vídeo." };
  return { necesidad: "suficiente", motivo: "Colocación y movimientos de varias personas: una animación desde arriba lo explica bien." };
}

export function auditarEjercicio(e: Ejercicio): AuditoriaEjercicio {
  const recursos = recursosDe(e);
  const { necesidad, motivo } = necesidadDe(e);
  const motivos = [motivo];
  const animacion = recursos.animacionCancha || recursos.esquemas > 0;
  let clase: ClaseAudiovisual;
  if (recursos.videosVerificados > 0) {
    clase = 5;
    motivos.push("Tiene un vídeo revisado que muestra la ejecución exacta.");
  } else if (necesidad === "suficiente" && animacion) {
    // Un vídeo complementario no empeora a quien ya se entiende con su animación.
    clase = 3;
    motivos.push("Tiene animación propia de la colocación y los movimientos.");
  } else if (recursos.videosRelacionados > 0) {
    clase = 4;
    motivos.push("Tiene vídeos relacionados, pero nadie del proyecto ha revisado sus imágenes ni muestran exactamente este ejercicio.");
  } else if (necesidad === "suficiente") {
    clase = animacion ? 3 : 4;
    motivos.push(animacion ? "Tiene animación propia de la colocación y los movimientos." : "No tiene ninguna animación: hay que dibujarla.");
  } else {
    clase = necesidad === "imprescindible" ? 1 : 2;
    motivos.push(
      recursos.ilustracionesGesto || animacion
        ? "Tiene esquema o ilustración, pero no muestran la ejecución real del cuerpo."
        : "No tiene ninguna ayuda visual.",
    );
  }
  const demostracionesQueConvienen =
    clase === 3 || clase === 5 ? [] : ["La ejecución completa", e.progresion ? "La progresión (más difícil)" : "", e.regresion ? "La regresión (más fácil)" : ""].filter(Boolean);
  return { id: e.id, titulo: e.titulo, categoria: e.categoria, nivel: e.nivel, necesidad, clase, recursos, motivos, demostracionesQueConvienen };
}

const ORDEN_NIVEL = { iniciacion: 0, intermedio: 1, avanzado: 2 } as const;
/** Prioridad de trabajo del encargo: principiantes, técnica individual, portero, físico, colectivo, recuperación, avanzado. */
const ORDEN_CATEGORIA: Record<string, number> = { tecnica: 0, regate: 0, finalizacion: 1, portero: 2, fuerza: 3, velocidad: 3, agilidad: 3, resistencia: 3, tactica: 4, movilidad: 5 };

/** Lo que falta, de más a menos urgente: clase 1, luego 2, luego 4; dentro, principiantes primero. */
export function prioridadAudiovisual(lista: readonly AuditoriaEjercicio[]): AuditoriaEjercicio[] {
  const peso = { 1: 0, 2: 1, 4: 2, 3: 9, 5: 9 } as const;
  return lista
    .filter((a) => a.clase !== 3 && a.clase !== 5)
    .toSorted(
      (a, b) =>
        peso[a.clase] - peso[b.clase] ||
        ORDEN_NIVEL[a.nivel] - ORDEN_NIVEL[b.nivel] ||
        (ORDEN_CATEGORIA[a.categoria] ?? 9) - (ORDEN_CATEGORIA[b.categoria] ?? 9) ||
        a.id.localeCompare(b.id),
    );
}

/** Recuento por categoría y clase. */
export function coberturaPorCategoria(lista: readonly AuditoriaEjercicio[]): Record<string, Record<ClaseAudiovisual, number>> {
  const r: Record<string, Record<ClaseAudiovisual, number>> = {};
  for (const a of lista) {
    r[a.categoria] ??= { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    r[a.categoria][a.clase]++;
  }
  return r;
}

const NOMBRE_NIVEL_INFORME = { iniciacion: "Iniciación", intermedio: "Intermedio", avanzado: "Avanzado" } as const;

function describirRecursos(x: AuditoriaEjercicio): string {
  const r = x.recursos;
  return (
    [
      r.animacionCancha ? "animación" : "",
      r.esquemas ? `${r.esquemas} esquema` : "",
      r.ilustracionesGesto ? `${r.ilustracionesGesto} ilustración` : "",
      r.videosRelacionados ? `${r.videosRelacionados} ${r.videosRelacionados === 1 ? "vídeo relacionado" : "vídeos relacionados"}` : "",
      r.videosVerificados ? `${r.videosVerificados} vídeo verificado` : "",
    ]
      .filter(Boolean)
      .join(", ") || "ninguno"
  );
}

/** Informe en Markdown de `docs/AUDITORIA-AUDIOVISUAL.md`. Determinista: la prueba lo compara con el archivo. */
export function informeAudiovisual(lista: readonly AuditoriaEjercicio[], videos: number): string {
  const total = (k: ClaseAudiovisual) => lista.filter((x) => x.clase === k).length;
  const clases = [1, 2, 3, 4, 5] as ClaseAudiovisual[];
  let s = `# Auditoría audiovisual de la biblioteca\n\nGenerada con \`src/domain/auditoria-audiovisual.ts\` sobre ${lista.length} ejercicios y ${videos} vídeos del manifiesto. Para regenerarla: \`REGENERAR_INFORME=1 npx vitest run tests/unit/auditoria-audiovisual.test.ts\`.\n\n`;
  s += `**Qué es y qué no es:** cada ejercicio se clasificó con los mismos criterios sobre sus datos (categoría, temas, participantes y recursos). No es una revisión visual de cada vídeo hecha por una persona: por eso ningún ejercicio está en la clase 5.\n\n## Resumen\n\n| Clase | Ejercicios |\n|---|---|\n`;
  for (const k of clases) s += `| ${k}. ${NOMBRE_CLASE[k]} | ${total(k)} |\n`;
  s += `\n## Cobertura por categoría\n\n| Categoría | 1 | 2 | 3 | 4 | 5 |\n|---|---|---|---|---|---|\n`;
  for (const [cat, n] of Object.entries(coberturaPorCategoria(lista)).sort(([a], [b]) => a.localeCompare(b))) s += `| ${cat} | ${clases.map((k) => n[k]).join(" | ")} |\n`;
  s += `\n## Prioridad de trabajo (clases 1, 2 y 4; principiantes primero)\n\n| # | Ejercicio | Categoría | Nivel | Clase | Recursos actuales |\n|---|---|---|---|---|---|\n`;
  prioridadAudiovisual(lista).forEach((x, i) => (s += `| ${i + 1} | ${x.titulo} (\`${x.id}\`) | ${x.categoria} | ${NOMBRE_NIVEL_INFORME[x.nivel]} | ${x.clase} | ${describirRecursos(x)} |\n`));
  s += `\n## Los ${lista.length} ejercicios\n\n| Ejercicio | Clase | Necesidad | Recursos | Motivo | Demostraciones que convienen |\n|---|---|---|---|---|---|\n`;
  for (const x of lista.toSorted((p, q) => p.categoria.localeCompare(q.categoria) || p.id.localeCompare(q.id)))
    s += `| ${x.titulo} (\`${x.id}\`) | ${x.clase} | ${x.necesidad} | ${describirRecursos(x)} | ${x.motivos.join(" ")} | ${x.demostracionesQueConvienen.join("; ") || "—"} |\n`;
  return s;
}
