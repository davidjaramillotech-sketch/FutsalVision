import { describe, expect, it } from "vitest";
import { NOMBRE_CORRESPONDENCIA, VIDEOS, derechosDe } from "@/domain/videos";

/** Lote 122: cada recurso declara qué derechos tiene la app sobre él, y ninguno entra con derechos desconocidos. */
describe("derechos y tipo de demostración de cada vídeo (lote 122)", () => {
  it("solo se puede descargar, modificar y redistribuir lo que es de dominio público o tiene licencia libre que lo permite", () => {
    for (const v of VIDEOS) {
      const d = derechosDe(v);
      if (v.modalidad === "local") {
        expect(d.tipo, v.id).toMatch(/^(dominio-publico|creative-commons)$/);
        // Ni NC ni ND: la app los copia, recorta y reparte.
        if (d.tipo === "creative-commons") expect(v.licencia, v.id).toMatch(/^CC BY(-SA)? \d\.\d$/);
        expect(v.licenciaUrl, v.id).toMatch(/^https:\/\//);
        expect(v.modificacion, v.id).toBeTruthy();
      } else {
        expect([d.descargar, d.modificar, d.redistribuir], v.id).toEqual([false, false, false]);
      }
      expect(d.atribucion, v.id).toBe(true);
      expect(v.atribucion, v.id).toBeTruthy();
      expect(v.evidenciaPermiso, v.id).toBeTruthy();
    }
  });

  it("cada tipo de demostración tiene su texto; los ejemplos de partido dicen sus limitaciones", () => {
    for (const v of VIDEOS) {
      expect(NOMBRE_CORRESPONDENCIA[v.correspondencia], v.id).toBeTruthy();
      if (v.correspondencia === "ejemplo") expect(v.limitaciones, v.id).toBeTruthy();
    }
  });

  it("de VTV solo se alojan las pizarras del programa; las imágenes de partido de la Liga FUTVE se ven con el reproductor oficial", () => {
    const vtv = VIDEOS.filter((v) => v.autor === "Venezolana de Televisión");
    expect(vtv.filter((v) => v.modalidad === "local").map((v) => v.id).sort()).toEqual(["local-futsal-pivot-funciones-3-1", "local-futsal-sistema-1-1-2-1-cierre"]);
    for (const v of vtv.filter((x) => x.modalidad !== "local")) {
      expect(v.modalidad, v.id).toBe("insercion");
      expect(v.correspondencia, v.id).toBe("ejemplo");
      expect(v.urlCanal).toBe("https://www.youtube.com/@VTV-canal8");
    }
  });
});
