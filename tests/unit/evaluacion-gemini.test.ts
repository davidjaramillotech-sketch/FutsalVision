import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CIEGA, CONTROL, CONVERSACIONES, PREGUNTAS } from "../evaluacion/bateria-gemini";
import { compararBusqueda, evaluarBateria, evaluarCiega, evaluarControl, fallos, matriz, type ResultadoCaso } from "../evaluacion/evaluar-gemini";

/**
 * Lote 118: evaluación simulada de lo que el servidor prepara para Gemini (sin inferencia). Protege contra regresiones
 * de la recuperación y la clasificación, y mantiene al día `docs/EVALUACION-GEMINI.md`.
 */
const tasa = (r: ResultadoCaso[]) => r.filter((x) => x.acierto).length / r.length;

describe("evaluación simulada de Gemini", () => {
  const ajuste = evaluarBateria();
  const control = evaluarControl();
  const ciega = evaluarCiega();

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

  it("control y ciega no bajan de lo medido en el lote 118 (90 % y 60 %)", () => {
    expect(tasa(control)).toBeGreaterThanOrEqual(0.9);
    expect(tasa(ciega)).toBeGreaterThanOrEqual(0.6);
  });

  it("la búsqueda actual nunca acierta menos que la del lote 117 sobre el mismo contenido", () => {
    for (const casos of [PREGUNTAS, CONTROL, CIEGA]) {
      const c = compararBusqueda(casos);
      expect(c.actual, JSON.stringify(c)).toBeGreaterThanOrEqual(c.anterior);
    }
  });

  it("el informe de docs está al día (si falla, regenéralo con REGENERAR_INFORME=1)", () => {
    const fila = (nombre: string, c: { anterior: number; actual: number; total: number }) => `| ${nombre} | ${c.total} | ${c.anterior} | ${c.actual} |`;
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
      "- **Ciega:** 10 preguntas escritas antes de medir esas correcciones y no usadas para ajustar nada. Es la cifra más honesta.",
      "",
      "## Ajuste",
      "",
      matriz(ajuste),
      "",
      "## Control",
      "",
      matriz(control),
      "",
      "## Ciega",
      "",
      matriz(ciega),
      "",
      "Fallos de la batería ciega (sin corregir a propósito):",
      "",
      fallos(ciega) || "(ninguno)",
      "",
      "## Búsqueda en la guía: lote 117 frente a la actual",
      "",
      "Preguntas sueltas, dos fichas como máximo y el mismo contenido (incluidas las fichas nuevas). Número de preguntas en las que llega una ficha esperada:",
      "",
      "| Batería | Preguntas | Búsqueda del lote 117 | Búsqueda actual |",
      "|---|---|---|---|",
      fila("Ajuste", compararBusqueda(PREGUNTAS)),
      fila("Control", compararBusqueda(CONTROL)),
      fila("Ciega", compararBusqueda(CIEGA)),
      "",
    ].join("\n");
    if (process.env.REGENERAR_INFORME === "1") writeFileSync("docs/EVALUACION-GEMINI.md", esperado);
    expect(readFileSync("docs/EVALUACION-GEMINI.md", "utf8").replace(/\r\n/g, "\n")).toBe(esperado);
  });
});
