import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { auditarEjercicio, prioridadAudiovisual } from "@/domain/auditoria-audiovisual";
import { EJERCICIOS } from "@/domain/ejercicios";
import { documentoGuiones, guionesPrioritarios } from "@/domain/guion-grabacion";

const orden = prioridadAudiovisual(EJERCICIOS.map(auditarEjercicio)).map((a) => a.id);
const G = guionesPrioritarios(EJERCICIOS, orden);

describe("guion de grabación (lote 102)", () => {
  it("cubre exactamente los ejercicios de vídeo imprescindible, en su orden de prioridad", () => {
    const clase1 = EJERCICIOS.map(auditarEjercicio).filter((a) => a.clase === 1).map((a) => a.id);
    expect(G.map((g) => g.ejercicioId).sort()).toEqual([...clase1].sort());
    expect(G.map((g) => g.ejercicioId)).toEqual(orden.filter((id) => clase1.includes(id)));
  });

  it("cada guion tiene tomas con ángulo, los errores reales de la ficha, progresión, regresión y seguridad", () => {
    for (const g of G) {
      expect(g.tomas.length, g.ejercicioId).toBeGreaterThanOrEqual(2);
      expect(g.tomas.every((t) => /Lateral|Frontal|detrás|Cuerpo entero|velocidad|ritmo|arriba/.test(t)), g.ejercicioId).toBe(true);
      expect(g.errores, g.ejercicioId).toEqual(EJERCICIOS.find((e) => e.id === g.ejercicioId)!.erroresFrecuentes);
      expect(g.progresion.length * g.regresion.length, g.ejercicioId).toBeGreaterThan(0);
      expect(g.seguridad).toMatch(/sin peso/);
    }
  });

  it("el tronco se graba mirando la zona lumbar y la cadera, no la rodilla", () => {
    const g = G.find((x) => x.ejercicioId === "fis-core-bicho-muerto")!;
    expect(g.tomas.join(" ")).toMatch(/lumbar/);
    expect(g.tomas.join(" ")).not.toMatch(/rodilla/);
    // Lote 110: el Copenhague ya tiene vídeo y sale del guion; la antirrotación sigue en él.
    expect(G.find((x) => x.ejercicioId === "fis-estabilidad-antirrotacion-banda")!.tomas.join(" ")).toMatch(/lumbar/);
    expect(G.find((x) => x.ejercicioId === "fue-saltos")!.tomas.join(" ")).toMatch(/rodilla/);
  });

  it("el documento de docs está al día (si falla, regenéralo con REGENERAR_INFORME=1)", () => {
    const esperado = documentoGuiones(G);
    if (process.env.REGENERAR_INFORME === "1") writeFileSync("docs/GUION-GRABACION.md", esperado);
    expect(readFileSync("docs/GUION-GRABACION.md", "utf8").replace(/\r\n/g, "\n")).toBe(esperado);
  });
});
