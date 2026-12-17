import { describe, expect, it } from "vitest";
import { BLOQUEOS_INSERCION, NOMBRE_CORRESPONDENCIA, TEXTO_DISPONIBILIDAD, VIDEOS, derechosDe, disponibilidadDe, urlInsercion, videosDeEjercicio } from "@/domain/videos";

/** Lote 122: cada recurso declara qué derechos tiene la app sobre él, y ninguno entra con derechos desconocidos. */
describe("derechos y tipo de demostración de cada vídeo (lote 122)", () => {
  it("solo se puede descargar, modificar y redistribuir lo que es de dominio público o tiene licencia libre que lo permite", () => {
    for (const v of VIDEOS) {
      const d = derechosDe(v);
      if (v.modalidad === "local") {
        // Lote 126: o con autorización expresa del titular (la valida `autorizaciones.test.ts`, vídeo a vídeo).
        expect(d.tipo, v.id).toMatch(/^(dominio-publico|creative-commons|autorizacion-expresa)$/);
        // Ni NC ni ND: la app los copia, recorta y reparte.
        if (d.tipo === "creative-commons") expect(v.licencia, v.id).toMatch(/^CC BY(-SA)? \d\.\d$/);
        if (d.tipo !== "autorizacion-expresa") expect(v.licenciaUrl, v.id).toMatch(/^https:\/\//);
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
    expect(vtv.filter((v) => v.modalidad === "local").map((v) => v.id).sort()).toEqual(["local-futsal-ala-funciones-3-1", "local-futsal-pivot-funciones-3-1", "local-futsal-sistema-1-1-2-1-cierre"]);
    for (const v of vtv.filter((x) => x.modalidad !== "local")) {
      expect(v.modalidad, v.id).toBe("insercion");
      expect(v.correspondencia, v.id).toBe("ejemplo");
      expect(v.urlCanal).toBe("https://www.youtube.com/@VTV-canal8");
    }
  });
});

describe("disponibilidad sin conexión (lote 123)", () => {
  it("solo los vídeos de la app con licencia libre se pueden ver sin Internet, y solo si están guardados", () => {
    for (const v of VIDEOS) {
      const d = derechosDe(v);
      if (v.modalidad === "local") {
        expect(d.descargar, v.id).toBe(true);
        expect(disponibilidadDe(v, false), v.id).toBe("necesita-descarga");
        expect(disponibilidadDe(v, true), v.id).toBe("sin-conexion");
      } else {
        // Aunque algo dijera que está guardado, un vídeo de YouTube o un enlace nunca se presentan como disponibles sin red.
        expect(disponibilidadDe(v, true), v.id).toBe(v.bloqueoInsercion ? "no-insertable" : v.modalidad === "insercion" ? "necesita-internet" : "solo-enlace");
        expect(d.descargar, v.id).toBe(false);
      }
      expect(TEXTO_DISPONIBILIDAD[disponibilidadDe(v, false)]).toBeTruthy();
    }
  });
});

describe("vídeos bloqueados por su titular (lote 124)", () => {
  it("se conservan como enlace con el motivo, y cada ejercicio afectado tiene otra alternativa que sí se reproduce en la app", () => {
    const bloqueados = VIDEOS.filter((v) => v.bloqueoInsercion);
    expect(bloqueados.map((v) => v.id).sort()).toEqual(Object.keys(BLOQUEOS_INSERCION).sort());
    expect(bloqueados).toHaveLength(13);
    for (const v of bloqueados) {
      expect(v.modalidad, v.id).toBe("enlace");
      expect(urlInsercion(v), v.id).toBeNull();
      for (const e of v.ejercicios) {
        const alternativas = videosDeEjercicio(e).filter((x) => !x.bloqueoInsercion && x.modalidad !== "enlace");
        expect(alternativas.length, `${v.id} → ${e}`).toBeGreaterThan(0);
      }
    }
  });
});
