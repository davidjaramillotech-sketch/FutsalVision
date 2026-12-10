/**
 * Guion de grabación de los ejercicios que necesitan vídeo y no lo tienen (lote 102). Es un encargo de producción,
 * no un vídeo: dice qué grabar, desde dónde, qué errores mostrar y con qué progresión, con los datos de cada ficha.
 * Ningún recurso queda «verificado» por tener guion: sigue pendiente hasta que se grabe y lo revise una persona.
 */

import { auditarEjercicio, type AuditoriaEjercicio } from "./auditoria-audiovisual";
import type { Ejercicio } from "./types";

export interface GuionGrabacion {
  ejercicioId: string;
  titulo: string;
  clase: AuditoriaEjercicio["clase"];
  /** Tomas, en orden, con su ángulo de cámara. */
  tomas: string[];
  /** Errores que conviene mostrar como «así no», siempre sin riesgo. */
  errores: string[];
  progresion: string;
  regresion: string;
  seguridad: string;
}

const PORTERO_FRONTAL = new Set(["por-blocaje", "por-caidas", "por-figuras"]);

/** Ángulos según lo que hay que ver: la línea del cuerpo (lateral), la rodilla y la cadera (frontal) o la colocación. */
export function tomasDe(e: Ejercicio): string[] {
  const tema = e.temas[0];
  if (e.categoria === "portero" && PORTERO_FRONTAL.has(tema))
    return [
      "Frontal, a la altura del lanzador: lo que ve quien tira (manos, cuerpo grande, hueco que queda).",
      "Lateral, a ras de suelo: cómo se apoya y cae de lado sin golpear el codo ni la rodilla.",
      "La misma acción a velocidad normal y repetida despacio.",
    ];
  if (e.categoria === "portero")
    return [
      "Desde detrás de la portería y en alto: la posición del portero respecto al balón y a los dos postes.",
      "Frontal desde el balón: si el portero llega quieto y equilibrado al momento del tiro.",
    ];
  // Tronco (core): tumbado, en plancha o de pie resistiendo la rotación. Lo que importa es la zona lumbar y la cadera.
  if (e.categoria === "fuerza" && (tema === "fis-core" || (tema !== "fis-fuerza" && e.temas.includes("fis-core"))))
    return [
      "Lateral, a la altura del suelo o de la cadera: que la zona lumbar no se arquee ni la cadera caiga.",
      "Desde arriba o de frente: cadera y hombros nivelados, sin girar el tronco.",
      "Una repetición completa lenta, al ritmo que pide la ficha, respirando sin bloquear el aire.",
    ];
  if (e.categoria === "fuerza")
    return [
      "Lateral, cuerpo entero a la altura de la cadera: línea del tronco, profundidad y control al bajar.",
      "Frontal: alineación de la rodilla con el pie y la cadera nivelada.",
      "Una repetición completa a velocidad real y otra lenta, con el ritmo que pide la ficha.",
    ];
  return [
    "Cuerpo entero, de lado: amplitud del movimiento sin compensar con la espalda.",
    "Frontal o desde arriba si el movimiento es de cadera o de columna: simetría entre los dos lados.",
    "Una secuencia completa al ritmo de la ficha, sin cortes.",
  ];
}

export function guionDe(e: Ejercicio): GuionGrabacion {
  const a = auditarEjercicio(e);
  return {
    ejercicioId: e.id,
    titulo: e.titulo,
    clase: a.clase,
    tomas: tomasDe(e),
    errores: e.erroresFrecuentes,
    progresion: e.progresion,
    regresion: e.regresion,
    seguridad:
      "Mostrar cada error despacio, sin peso y sin llegar al final del recorrido; nunca caer ni saltar mal de verdad. Quien aparece da su permiso por escrito y no se usa música ni imágenes de terceros.",
  };
}

/** Guiones de los ejercicios de vídeo imprescindible (clase 1), en el orden de prioridad de la auditoría. */
export function guionesPrioritarios(ejercicios: readonly Ejercicio[], orden: readonly string[]): GuionGrabacion[] {
  const por = new Map(ejercicios.map((e) => [e.id, e]));
  return orden.map((id) => por.get(id)).filter((e) => e !== undefined).map(guionDe).filter((g) => g.clase === 1);
}

/** Documento `docs/GUION-GRABACION.md`. Determinista: la prueba lo compara con el archivo. */
export function documentoGuiones(guiones: readonly GuionGrabacion[]): string {
  let s = `# Guion de grabación de los vídeos imprescindibles\n\nGenerado con \`src/domain/guion-grabacion.ts\` a partir de las fichas. Para regenerarlo: \`REGENERAR_INFORME=1 npx vitest run tests/unit/guion-grabacion.test.ts\`.\n\n`;
  s += `Son los ${guiones.length} ejercicios de la clase 1 de \`AUDITORIA-AUDIOVISUAL.md\`, por prioridad. Ninguno tiene vídeo: este guion es lo que habría que grabar. Un vídeo grabado sigue «pendiente» hasta que lo revise un entrenador.\n\n`;
  s += `**Formato propuesto:** clips de 20 a 45 s, en horizontal y vertical, con buena luz y el cuerpo entero en el plano; MP4 (H.264 y AAC) de menos de 8 MB, con subtítulos \`.vtt\`. Se validan con \`check_media.py\`.\n\n`;
  guiones.forEach((g, i) => {
    s += `## ${i + 1}. ${g.titulo} (\`${g.ejercicioId}\`)\n\n**Tomas**\n\n${g.tomas.map((t) => `- ${t}`).join("\n")}\n\n**Errores que mostrar («así no», sin riesgo)**\n\n${g.errores.map((t) => `- ${t}`).join("\n")}\n\n**Más fácil:** ${g.regresion}\n\n**Más difícil:** ${g.progresion}\n\n**Seguridad:** ${g.seguridad}\n\n`;
  });
  return s;
}
