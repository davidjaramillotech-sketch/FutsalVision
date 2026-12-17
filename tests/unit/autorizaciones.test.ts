import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AUTORIZACIONES, autorizacionPorId, faltaParaAlojar, puedeAlojarse } from "@/domain/autorizaciones";
import { VIDEOS, derechosDe } from "@/domain/videos";

/** Lote 126: nada se aloja con una autorización que no lo cubra, documentada y vídeo a vídeo. */
describe("autorizaciones de autores (lote 126)", () => {
  it("una autorización declarada sin alcance no habilita nada", () => {
    for (const a of AUTORIZACIONES.filter((x) => x.estado === "declarada-sin-alcance")) {
      expect(a.material, a.id).toEqual([]);
      expect(a.evidencia, a.id).toBeNull();
      expect(Object.values(a.permisos).every((p) => p === null), a.id).toBe(true);
      expect(puedeAlojarse(a, "cualquier-video"), a.id).toBe(false);
    }
  });

  it("una autorización documentada tiene evidencia que existe en el repositorio", () => {
    for (const a of AUTORIZACIONES.filter((x) => x.estado === "documentada")) {
      expect(a.evidencia, a.id).toMatch(/^docs\/autorizaciones\//);
      expect(existsSync(a.evidencia!), a.id).toBe(true);
      expect(a.material.length, a.id).toBeGreaterThan(0);
    }
  });

  it("solo cubre su material, vídeo a vídeo, y con los cuatro permisos", () => {
    const base = {
      id: "x", titular: "X", fuente: "", estado: "documentada" as const, fecha: "2026-12-17", material: ["abc"], atribucion: null, condiciones: [], evidencia: "docs/autorizaciones/x.md", notas: "",
      permisos: { descargar: true, alojarEnLaApp: true, guardarEnDispositivo: true, verSinConexion: true, recortarOConvertir: null },
    };
    expect(puedeAlojarse(base, "abc")).toBe(true);
    expect(faltaParaAlojar(base, "otro")).toContain("Este vídeo no está entre el material autorizado.");
    expect(puedeAlojarse({ ...base, permisos: { ...base.permisos, verSinConexion: null } }, "abc")).toBe(false);
    expect(puedeAlojarse({ ...base, evidencia: null }, "abc")).toBe(false);
    expect(puedeAlojarse({ ...base, estado: "declarada-sin-alcance" }, "abc")).toBe(false);
  });

  it("todo vídeo alojado por autorización la tiene documentada y le cubre", () => {
    for (const v of VIDEOS.filter((x) => x.autorizacion)) {
      expect(v.modalidad, v.id).toBe("local");
      const clave = v.idPlataforma ?? v.archivo!.ruta.split("/").pop()!;
      expect(faltaParaAlojar(autorizacionPorId(v.autorizacion!), clave), v.id).toEqual([]);
      expect(derechosDe(v).tipo, v.id).toBe("autorizacion-expresa");
    }
  });
});
