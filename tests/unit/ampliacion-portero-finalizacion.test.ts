import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { PORTERO_FINALIZACION } from "@/domain/ejercicios-portero-finalizacion";
import { FUENTES } from "@/domain/fuentes";

/** Lote 19: portero y finalización. Las pruebas generales cubren fichas y demostraciones. */
describe("lote 19: portero y finalización", () => {
  it("añade 4 ejercicios con demostración propia y las mismas personas que pide la ficha", () => {
    expect(PORTERO_FINALIZACION).toHaveLength(4);
    for (const e of PORTERO_FINALIZACION) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(e.multimedia.demos, e.id).toEqual([e.id]);
      const demo = demoPorId(e.id)!;
      expect(demo.tipo, e.id).toBe("esquema");
      if (demo.tipo !== "esquema") continue;
      expect(demo.requisito, e.id).toEqual({ campo: e.participantes.minCampo, porteros: e.participantes.minPorteros });
    }
  });

  it("no presenta los vídeos como revisados en imagen ni como evidencia", () => {
    for (const id of ["S41", "S42", "S43"]) {
      expect(FUENTES[id].url, id).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=/);
      expect(FUENTES[id].tipo, id).toContain("las imágenes no se vieron");
    }
    for (const e of PORTERO_FINALIZACION) expect(e.nivelEvidencia, e.id).toBe("P");
  });
});
