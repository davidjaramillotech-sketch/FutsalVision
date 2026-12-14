import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NOMBRE_CLASE, auditarEjercicio, informeAudiovisual, prioridadAudiovisual, type ClaseAudiovisual } from "@/domain/auditoria-audiovisual";
import { EJERCICIOS } from "@/domain/ejercicios";
import { VIDEOS, videosDeEjercicio } from "@/domain/videos";

const A = EJERCICIOS.map(auditarEjercicio);
const de = (id: string) => A.find((a) => a.id === id)!;

describe("auditoría audiovisual (lote 97)", () => {
  it("clasifica todos los ejercicios, cada uno con su motivo", () => {
    expect(A).toHaveLength(EJERCICIOS.length);
    for (const a of A) {
      expect([1, 2, 3, 4, 5]).toContain(a.clase);
      expect(a.motivos.length, a.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("ninguno está verificado mientras nadie haya revisado un vídeo exacto", () => {
    expect(A.filter((a) => a.clase === 5)).toEqual([]);
  });

  it("un vídeo relacionado sin revisar no da el ejercicio por resuelto", () => {
    for (const a of A.filter((x) => videosDeEjercicio(x.id).length)) {
      const cubierto = a.necesidad === "suficiente" && (a.recursos.animacionCancha || a.recursos.esquemas > 0);
      expect(a.clase, a.id).toBe(cubierto ? 3 : 4);
    }
  });

  it("criterios: fuerza y movilidad sin vídeo, imprescindible; técnica del portero corporal, imprescindible; táctica con animación, suficiente", () => {
    expect(de("rec-movilidad-columna").clase).toBe(1);
    expect(de("fis-estabilidad-antirrotacion-banda").clase).toBe(1);
    // Lote 110: las caídas del portero, la cadera 90/90 y el Copenhague ya tienen vídeo relacionado y dejan de ser
    // imprescindibles (siguen sin demostración propia).
    for (const id of ["por-caidas", "rec-cadera-90-90", "fis-prevencion-aductores"]) {
      expect(videosDeEjercicio(id).length, id).toBeGreaterThan(0);
      expect(de(id).clase, id).not.toBe(1);
    }
    const tactica = A.filter((a) => a.categoria === "tactica" && a.recursos.animacionCancha && !a.recursos.videosRelacionados);
    expect(tactica.length).toBeGreaterThan(0);
    for (const a of tactica) expect(a.clase, a.id).toBe(3);
  });

  it("la prioridad pone primero lo imprescindible y, dentro, la iniciación", () => {
    const p = prioridadAudiovisual(A);
    expect(p[0].clase).toBe(1);
    expect(p[0].nivel).toBe("iniciacion");
    expect(p.some((a) => a.clase === 3 || a.clase === 5)).toBe(false);
    const clases = p.map((a) => a.clase);
    expect(clases.indexOf(2)).toBeGreaterThan(clases.lastIndexOf(1));
  });

  it("el informe de docs está al día con los datos (si falla, regenéralo con REGENERAR_INFORME=1)", () => {
    const esperado = informeAudiovisual(A, VIDEOS.length);
    if (process.env.REGENERAR_INFORME === "1") writeFileSync("docs/AUDITORIA-AUDIOVISUAL.md", esperado);
    const doc = readFileSync("docs/AUDITORIA-AUDIOVISUAL.md", "utf8").replace(/\r\n/g, "\n");
    expect(doc).toBe(esperado);
    for (const k of [1, 2, 3, 4, 5] as ClaseAudiovisual[]) expect(doc).toContain(`| ${k}. ${NOMBRE_CLASE[k]} | ${A.filter((a) => a.clase === k).length} |`);
    expect(doc).toContain(`sobre ${EJERCICIOS.length} ejercicios`);
  });
});
