import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CIEGA, CIEGA_119, CONTROL, CONVERSACIONES, CONVERSACIONES_119, PREGUNTAS } from "../evaluacion/bateria-gemini";
import { compararBusqueda, evaluarBateria, evaluarCiega, evaluarCiega119, evaluarControl, fallos, matriz, type ResultadoCaso } from "../evaluacion/evaluar-gemini";

/**
 * Lote 118: evaluación simulada de lo que el servidor prepara para Gemini (sin inferencia). Protege contra regresiones
 * de la recuperación y la clasificación, y mantiene al día `docs/EVALUACION-GEMINI.md`.
 */
const tasa = (r: ResultadoCaso[]) => r.filter((x) => x.acierto).length / r.length;

describe("evaluación simulada de Gemini", () => {
  const ajuste = evaluarBateria();
  const control = evaluarControl();
  const ciega = evaluarCiega();
  const ciega119 = evaluarCiega119();

  it("la batería de ajuste recibe la ficha correcta y clasifica bien el tipo de pregunta", () => {
    expect(tasa(ajuste)).toBeGreaterThanOrEqual(0.95);
    expect(ajuste.filter((x) => x.complejidadOk === false)).toEqual([]);
  });

  it("las conversaciones conservan el tema en cada pregunta de seguimiento", () => {
    const seguimiento = ajuste.filter((x) => x.categoria.startsWith("Seguimiento"));
    expect(seguimiento.length).toBe(CONVERSACIONES.reduce((n, c) => n + c.turnos.length, 0));
    expect(seguimiento.every((x) => x.acierto)).toBe(true);
  });

  it("las preguntas sin tema táctico no arrastran fichas", () => {
    expect(ajuste.filter((x) => x.categoria === "Sin tema").every((x) => x.guia.length === 0)).toBe(true);
  });

  it("control y ciega del lote 118 no bajan (90 % y 60 %; en el lote 119 llegan al 100 % tras usarlas para ajustar)", () => {
    expect(tasa(control)).toBeGreaterThanOrEqual(0.9);
    expect(tasa(ciega)).toBeGreaterThanOrEqual(0.6);
  });

  it("la búsqueda actual nunca acierta menos que las de los lotes 117 y 118 sobre el mismo contenido", () => {
    for (const casos of [PREGUNTAS, CONTROL, CIEGA, CIEGA_119]) {
      const c = compararBusqueda(casos);
      expect(c.actual, JSON.stringify(c)).toBeGreaterThanOrEqual(Math.max(c.anterior, c.l118));
    }
  });

  it("la batería ciega del lote 119 no baja de lo medido al cerrarlo (31/38 en el recorrido completo; 25/32 en la búsqueda)", () => {
    expect(tasa(ciega119)).toBeGreaterThanOrEqual(31 / 38);
    expect(compararBusqueda(CIEGA_119).actual).toBeGreaterThanOrEqual(25);
  });

  it("el informe de docs está al día (si falla, regenéralo con REGENERAR_INFORME=1)", () => {
    const fila = (nombre: string, c: { anterior: number; l118: number; actual: number; total: number }) => `| ${nombre} | ${c.total} | ${c.anterior} | ${c.l118} | ${c.actual} |`;
    const esperado = [
      "# Evaluación simulada de Gemini",
      "",
      "Generado por `tests/unit/evaluacion-gemini.test.ts` (no editar a mano; `REGENERAR_INFORME=1` lo regenera).",
      "",
      "**Qué mide:** lo que el servidor prepara para Gemini (fichas, tipo de pregunta, tamaño del contexto) con el mismo código que `atenderFlujo`, hasta justo antes de llamar al modelo.",
      "",
      "**Qué no mide:** la calidad de lo que Gemini redactaría. No hay ninguna llamada real.",
      "",
      "**Columnas de la matriz:**",
      "",
      "- **Ficha correcta recibida:** al menos una de las fichas esperadas está entre los documentos. En las comparaciones tienen que estar todas.",
      "- **Pertinencia:** de las fichas de la guía enviadas, qué parte son las esperadas o fichas relacionadas con ellas.",
      "",
      "## Baterías",
      "",
      "- **Ajuste:** la batería con la que se afinó la búsqueda, con 45 preguntas sueltas y 12 de seguimiento en tres conversaciones.",
      "- **Control:** 20 preguntas escritas después del ajuste. Su primera medición dio un 60 %; después se corrigieron clases de fallos generales que ella mostró, así que ya no es ciega.",
      "- **Ciega (lote 118):** 10 preguntas escritas antes de medir las correcciones del lote 118. En el lote 119 se usó para ajustar el modelo de perspectiva, así que ya no es ciega.",
      "- **Ciega del lote 119:** 32 preguntas sueltas y 2 conversaciones (6 turnos) escritas antes de cambiar la búsqueda en el lote 119 y no usadas para ajustarla. **Es la cifra honesta de este lote.**",
      "",
      "## Ajuste",
      "",
      matriz(ajuste),
      "",
      "## Control",
      "",
      matriz(control),
      "",
      "## Ciega (lote 118; usada para ajustar en el 119)",
      "",
      matriz(ciega),
      "",
      "## Ciega del lote 119",
      "",
      matriz(ciega119),
      "",
      "Fallos de la batería ciega del lote 119 (sin corregir a propósito):",
      "",
      fallos(ciega119) || "(ninguno)",
      "",
      "## Búsqueda en la guía: lotes 117, 118 y actual",
      "",
      "Preguntas sueltas, dos fichas como máximo y el mismo contenido (incluidas las fichas nuevas). Número de preguntas en las que llega una ficha esperada:",
      "",
      "| Batería | Preguntas | Lote 117 | Lote 118 | Actual |",
      "|---|---|---|---|---|",
      fila("Ajuste", compararBusqueda(PREGUNTAS)),
      fila("Control", compararBusqueda(CONTROL)),
      fila("Ciega del lote 118", compararBusqueda(CIEGA)),
      fila("**Ciega del lote 119**", compararBusqueda(CIEGA_119)),
      "",
    ].join("\n");
    if (process.env.REGENERAR_INFORME === "1") writeFileSync("docs/EVALUACION-GEMINI.md", esperado);
    expect(readFileSync("docs/EVALUACION-GEMINI.md", "utf8").replace(/\r\n/g, "\n")).toBe(esperado);
  });

  it("las preguntas para la evaluación real están al día (scripts/evaluar-gemini-real.mjs; REGENERAR_INFORME=1)", () => {
    // Solo la batería ciega del lote 119: la evaluación real no debe usar preguntas con las que se ajustó la búsqueda.
    const esperado =
      JSON.stringify(
        {
          descripcion: "Batería ciega del lote 119 para evaluar respuestas REALES de Gemini con la rúbrica de docs/EVALUACION-GEMINI-REAL.md.",
          sueltas: CIEGA_119.map((c) => ({ pregunta: c.pregunta, fichasEsperadas: c.esperadas ?? c.todas ?? [] })),
          conversaciones: CONVERSACIONES_119.map((c) => ({ nombre: c.nombre, turnos: c.turnos.map((t) => t.pregunta) })),
        },
        null,
        2,
      ) + "\n";
    if (process.env.REGENERAR_INFORME === "1") writeFileSync("tests/evaluacion/preguntas-reales.json", esperado);
    expect(readFileSync("tests/evaluacion/preguntas-reales.json", "utf8").replace(/\r\n/g, "\n")).toBe(esperado);
  });
});
