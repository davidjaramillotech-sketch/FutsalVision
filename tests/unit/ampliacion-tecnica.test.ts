import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { TECNICA } from "@/domain/ejercicios-tecnica";
import { FUENTES } from "@/domain/fuentes";
import { modalidad } from "@/domain/fundamentos";
import { construirSesion } from "@/domain/sesion";
import type { Perfil } from "@/domain/types";

/** Lote 9: técnica individual y juegos técnicos. Las pruebas generales cubren fichas y demostraciones. */

const perfil: Perfil = {
  nombre: "Dani",
  posicion: "ala",
  nivel: "intermedio",
  experienciaAnios: 2,
  menorDeEdad: false,
  objetivos: ["tecnica", "regate"],
  material: ["balon", "conos", "pared", "porteria"],
  dias: [1, 3, 5],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
};

describe("lote 9: técnica", () => {
  it("añade 9 ejercicios con demostración, con opciones en solitario y en grupo", () => {
    expect(TECNICA).toHaveLength(9);
    for (const e of TECNICA) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(demoPorId(e.multimedia.demos![0]), e.id).toBeDefined();
      for (const f of e.fuentes) expect(FUENTES[f]?.url, `${e.id} ${f}`).toMatch(/^https:\/\//);
    }
    expect(TECNICA.filter((e) => modalidad(e) === "solo").length).toBeGreaterThanOrEqual(3);
    expect(TECNICA.filter((e) => modalidad(e) === "grupo").length).toBeGreaterThanOrEqual(3);
  });

  it("ahora se puede entrenar solo el control orientado y la protección", () => {
    for (const tema of ["hab-control-orientado", "hab-proteccion"] as const) {
      expect(EJERCICIOS.some((e) => e.temas.includes(tema) && modalidad(e) === "solo"), tema).toBe(true);
    }
  });

  it("una sesión de Control en solitario usa las novedades individuales", () => {
    const usados = new Set<string>();
    for (let d = 1; d <= 28; d++) {
      const s = construirSesion({ perfil, focos: [], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha: `2026-03-${String(d).padStart(2, "0")}`, fundamento: "control" });
      for (const x of s.ejercicios) usados.add(x.ejercicio.id);
    }
    expect([...usados]).toEqual(expect.arrayContaining(["tec-mirar-antes", "hab-proteccion-cono"]));
  });
});
