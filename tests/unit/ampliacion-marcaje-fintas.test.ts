import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { MARCAJE_FINTAS } from "@/domain/ejercicios-marcaje-fintas";
import { FUENTES } from "@/domain/fuentes";
import { leccionesDeEjercicio } from "@/domain/lecciones";

/** Lote 18: marcaje, coberturas, salto de presión y fintas. Las pruebas generales cubren fichas y demostraciones. */
describe("lote 18: marcaje y fintas", () => {
  it("añade 6 ejercicios con demostración propia y las mismas personas que pide la ficha", () => {
    expect(MARCAJE_FINTAS).toHaveLength(6);
    for (const e of MARCAJE_FINTAS) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(e.multimedia.demos, e.id).toEqual([e.id]);
      const demo = demoPorId(e.id)!;
      expect(demo.tipo, e.id).toBe("esquema");
      if (demo.tipo !== "esquema") continue;
      expect(demo.requisito, e.id).toEqual({ campo: e.participantes.minCampo, porteros: e.participantes.minPorteros });
    }
  });

  it("no presenta los vídeos como revisados en imagen ni como evidencia", () => {
    for (const id of ["S36", "S37", "S38", "S39", "S40"]) {
      expect(FUENTES[id].url, id).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=/);
      expect(FUENTES[id].tipo, id).toContain("las imágenes no se vieron");
      expect(FUENTES[id].lectura, id).toBe("consulta");
    }
    for (const e of MARCAJE_FINTAS) {
      expect(e.nivelEvidencia, e.id).toBe("P");
      for (const f of e.fuentes) expect(FUENTES[f], `${e.id} cita ${f}`).toBeDefined();
    }
  });

  it("varios se practican desde una lección", () => {
    const enlazados = MARCAJE_FINTAS.filter((e) => leccionesDeEjercicio(e.id).length > 0);
    expect(enlazados.length).toBeGreaterThanOrEqual(5);
  });
});
