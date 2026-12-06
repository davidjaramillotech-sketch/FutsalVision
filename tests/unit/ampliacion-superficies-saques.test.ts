import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { SUPERFICIES_SAQUES } from "@/domain/ejercicios-superficies-saques";
import { FUENTES } from "@/domain/fuentes";

/** Lote 29. Las pruebas generales cubren fichas, geometría y demostraciones. */
describe("lote 29: superficies de golpeo, saques del portero y repliegue", () => {
  it("añade 5 ejercicios con demostración y las mismas personas que pide la ficha", () => {
    expect(SUPERFICIES_SAQUES).toHaveLength(5);
    for (const e of SUPERFICIES_SAQUES) {
      expect(EJERCICIOS, e.id).toContain(e);
      const demo = demoPorId(e.multimedia.demos![0])!;
      expect(demo.tipo, e.id).toBe("esquema");
      if (demo.tipo !== "esquema") continue;
      expect(demo.requisito, e.id).toEqual({ campo: e.participantes.minCampo, porteros: e.participantes.minPorteros });
    }
  });

  it("cada fuente citada existe y las de vídeo dicen que no se vieron las imágenes", () => {
    for (const e of SUPERFICIES_SAQUES) {
      for (const id of e.fuentes) expect(FUENTES[id], `${e.id}: ${id}`).toBeDefined();
    }
    for (const id of ["S44", "S45", "S46", "S47"]) expect(FUENTES[id].tipo).toContain("las imágenes no se vieron");
  });

  it("el saque del portero recuerda los 4 segundos citando el reglamento", () => {
    const saque = SUPERFICIES_SAQUES.find((e) => e.id === "por-saque-segun-distancia")!;
    expect(saque.explicacion.join(" ")).toContain("4 segundos");
    expect(saque.fuentes).toContain("S24");
  });
});
