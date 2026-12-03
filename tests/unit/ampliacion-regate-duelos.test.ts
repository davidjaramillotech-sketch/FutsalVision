import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { REGATE_DUELOS } from "@/domain/ejercicios-regate-duelos";
import { FUENTES } from "@/domain/fuentes";

/** Lote 16: regate, duelo de velocidad y juegos con repliegue. Las pruebas generales cubren fichas y demostraciones. */
describe("lote 16: regate y duelos", () => {
  it("añade 5 ejercicios con demostración propia", () => {
    expect(REGATE_DUELOS).toHaveLength(5);
    for (const e of REGATE_DUELOS) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(e.multimedia.demos, e.id).toEqual([e.id]);
      const demo = demoPorId(e.id)!;
      expect(demo, e.id).toBeDefined();
    }
  });

  it("no presenta los vídeos como revisados en imagen ni como evidencia", () => {
    for (const id of ["S33", "S34", "S35"]) {
      expect(FUENTES[id].url, id).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=/);
      expect(FUENTES[id].tipo, id).toContain("las imágenes no se vieron");
      expect(FUENTES[id].lectura, id).toBe("consulta");
    }
    for (const e of REGATE_DUELOS) expect(e.nivelEvidencia, e.id).toBe("P");
  });

  it("la demostración muestra las personas que pide la ficha", () => {
    for (const e of REGATE_DUELOS) {
      const demo = demoPorId(e.id)!;
      expect(demo.tipo, e.id).toBe("esquema");
      if (demo.tipo !== "esquema") continue;
      expect(demo.requisito.campo, e.id).toBeGreaterThanOrEqual(e.participantes.minCampo);
      expect(demo.requisito.porteros, e.id).toBe(e.participantes.minPorteros);
    }
  });
});
