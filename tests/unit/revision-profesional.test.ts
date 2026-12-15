import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { GUIA_TACTICA, entradaGuia, type EntradaGuia } from "@/domain/guia-tactica";

/**
 * Lote 119: cuaderno para que un entrenador titulado revise el contenido táctico pendiente, generado desde los datos
 * publicados (así no se desincroniza). `REGENERAR_INFORME=1` lo reescribe.
 */
const VALORACION = "- [ ] Correcto · [ ] Matizar · [ ] Incorrecto — Comentario: ____________________";

const ficha = (e: EntradaGuia, completa: boolean) =>
  [
    `### ${e.titulo} (\`${e.id}\`, ${e.nivel})`,
    "",
    `**Definición:** ${e.definicion}`,
    "",
    ...(completa
      ? [
          `**Para qué:** ${e.objetivo}`,
          "",
          "**Cómo funciona:**",
          "",
          ...e.comoFunciona.map((x) => `- ${x}`),
          "",
          `**Cuándo:** ${e.cuando}`,
          "",
          `**Ejemplo:** ${e.ejemplo}`,
          "",
          "**Errores y corrección:**",
          "",
          ...e.errores.map((x) => `- ${x.error} → ${x.correccion}`),
          "",
        ]
      : ["**Cómo funciona:**", "", ...e.comoFunciona.map((x) => `- ${x}`), ""]),
    ...(e.evitar ? [`**Cuándo no conviene:** ${e.evitar}`, ""] : []),
    ...(e.siFalla ? [`**Si no sale:** ${e.siFalla}`, ""] : []),
    VALORACION,
    "",
  ].join("\n");

const escenario = (e: EntradaGuia) => {
  const s = e.escenario!;
  return [
    `### ${e.titulo} (\`${e.id}\`)`,
    "",
    `**Situación:** ${s.situacion}`,
    "",
    "**Qué mirar:**",
    "",
    ...s.observar.map((x) => `- ${x}`),
    "",
    "**Opciones:**",
    "",
    ...s.opciones.map((o, i) => `${i + 1}. **${o.opcion}** A favor: ${o.ventaja} Riesgo: ${o.riesgo} El rival puede: ${o.rival}`),
    "",
    `**Si falla:** ${s.siFalla}`,
    "",
    `**Lo que enseña:** ${s.aprendizaje}`,
    "",
    VALORACION,
    "",
  ].join("\n");
};

it("el cuaderno de revisión profesional está al día (si falla, regenéralo con REGENERAR_INFORME=1)", () => {
  const nuevas = ["dm-alturas", "dm-segun-sistema", "lec-leer-rival", "lec-plan-partido"].map((id) => entradaGuia(id)!);
  const sistemas = ["sis-31", "sis-40", "sis-22", "sis-elegir"].map((id) => entradaGuia(id)!);
  const conDecision = GUIA_TACTICA.filter((e) => (e.evitar || e.siFalla) && !nuevas.includes(e) && !sistemas.includes(e));
  const esperado = [
    "# Revisión profesional de la guía táctica",
    "",
    "Generado desde los datos publicados por `tests/unit/revision-profesional.test.ts` (no editar a mano; `REGENERAR_INFORME=1` lo regenera).",
    "",
    "**Para quién:** un entrenador titulado de fútbol sala. Ningún contenido de este cuaderno lo ha revisado todavía un profesional.",
    "",
    "**Qué es:** todo es nivel «P», práctica habitual: criterios de entrenamiento redactados en la app, no reglas universales ni afirmaciones de FIFA o UEFA. Las reglas de juego que se citan coinciden con la ficha de Conceptos ya documentada (S24).",
    "",
    "**Cómo usarlo:** marca cada bloque como correcto, para matizar o incorrecto, y añade un comentario. Lo más útil es señalar:",
    "",
    "- lo que se presenta como general y depende de la escuela o del nivel;",
    "- la terminología que no se usa así en los banquillos;",
    "- las opciones que faltan o sobran.",
    "",
    "## 1. Fichas nuevas (lotes 117 y 118)",
    "",
    ...nuevas.map((e) => ficha(e, true)),
    "## 2. Sistemas",
    "",
    ...sistemas.map((e) => ficha(e, false)),
    "## 3. Situaciones «Piensa la jugada»",
    "",
    ...GUIA_TACTICA.filter((e) => e.escenario).map(escenario),
    "## 4. Textos de decisión del resto de fichas",
    "",
    ...conDecision.flatMap((e) => [
      `### ${e.titulo} (\`${e.id}\`)`,
      "",
      ...(e.evitar ? [`**Cuándo no conviene:** ${e.evitar}`, ""] : []),
      ...(e.siFalla ? [`**Si no sale:** ${e.siFalla}`, ""] : []),
      VALORACION,
      "",
    ]),
  ].join("\n");
  if (process.env.REGENERAR_INFORME === "1") writeFileSync("docs/REVISION-PROFESIONAL-GUIA.md", esperado);
  expect(readFileSync("docs/REVISION-PROFESIONAL-GUIA.md", "utf8").replace(/\r\n/g, "\n")).toBe(esperado);
});
