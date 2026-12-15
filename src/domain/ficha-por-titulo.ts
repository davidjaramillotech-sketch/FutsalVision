import { SITUACIONES } from "./decisiones";
import { EJERCICIOS } from "./ejercicios";
import { NOMBRE_MATERIAL } from "./etiquetas";
import { GUIA_TACTICA, normalizar } from "./guia-tactica";
import { enlaceSituacion } from "./recorrido-competencia";

/**
 * Lote 119 (adaptación selectiva de `consulta-ficha.ts` de la rama D): si la pregunta NOMBRA una ficha por su título
 * («¿qué errores evito en Pases contra la pared?»), esa ficha va al contexto de Gemini con lo que la hace útil:
 * objetivo, material, errores y progresión de un ejercicio; contexto, pregunta y lo que cambiaría la decisión de una
 * situación; o la ficha de la guía. Lee siempre las fichas publicadas (una sola fuente): no copia textos.
 *
 * Solo se usa en la consulta con Gemini (`entrenador-flujo.ts`). La IA propia y su chat no la usan.
 */
export interface FichaNombrada {
  tipo: "ejercicio" | "situacion" | "guia";
  id: string;
  titulo: string;
  href: string;
  resumen: string;
}

const limpiar = (s: string) => normalizar(s).replace(/[^a-z0-9]+/g, " ").trim();
/** Títulos demasiado cortos («Pared», «Rondo») aparecen en preguntas sin nombrar la ficha: no cuentan. */
const MINIMO_TITULO = 12;

interface Candidata {
  titulo: string;
  limpio: string;
  ficha: () => FichaNombrada;
}

let indice: Candidata[] | undefined;
function candidatas(): Candidata[] {
  indice ??= [
    ...EJERCICIOS.map((e) => ({
      titulo: e.titulo,
      limpio: limpiar(e.titulo),
      ficha: (): FichaNombrada => ({
        tipo: "ejercicio",
        id: e.id,
        titulo: e.titulo,
        href: `/biblioteca/${e.id}`,
        resumen: [
          e.objetivo,
          e.material.length ? `Material: ${e.material.map((m) => NOMBRE_MATERIAL[m]).join(", ")}.` : "No necesita material.",
          e.erroresFrecuentes.length ? `Errores frecuentes: ${e.erroresFrecuentes.join(" ")}` : "",
          e.progresion ? `Para hacerlo más difícil: ${e.progresion}` : "",
          e.regresion ? `Para hacerlo más fácil: ${e.regresion}` : "",
        ]
          .filter(Boolean)
          .join(" "),
      }),
    })),
    ...SITUACIONES.map((s) => ({
      titulo: s.titulo,
      limpio: limpiar(s.titulo),
      ficha: (): FichaNombrada => ({
        tipo: "situacion",
        id: s.id,
        titulo: s.titulo,
        href: enlaceSituacion(s.id),
        resumen: [s.base.descripcion, s.pregunta, `Lo que cambiaría la decisión: ${s.cambiaria}`].join(" "),
      }),
    })),
    ...GUIA_TACTICA.map((e) => ({
      titulo: e.titulo,
      limpio: limpiar(e.titulo),
      ficha: (): FichaNombrada => ({ tipo: "guia", id: e.id, titulo: e.titulo, href: `/conceptos#guia-${e.id}`, resumen: e.definicion }),
    })),
  ].filter((c) => c.limpio.length >= MINIMO_TITULO);
  return indice;
}

/**
 * Fichas cuyo título completo aparece en la pregunta (sin acentos ni signos). Si un título está dentro de otro más
 * largo que también aparece, gana el largo. Si un mismo título lo comparten varias fichas, no se elige ninguna
 * (ambiguo). Como mucho dos.
 */
export function fichasNombradas(pregunta: string): FichaNombrada[] {
  const q = ` ${limpiar(pregunta)} `;
  const encontradas = candidatas().filter((c) => q.includes(` ${c.limpio} `));
  const unicas = encontradas.filter((c) => encontradas.filter((x) => x.limpio === c.limpio).length === 1);
  const sinContenidas = unicas.filter((c) => !unicas.some((x) => x !== c && x.limpio.length > c.limpio.length && x.limpio.includes(c.limpio)));
  return sinContenidas
    .sort((a, b) => b.limpio.length - a.limpio.length)
    .slice(0, 2)
    .map((c) => c.ficha());
}
