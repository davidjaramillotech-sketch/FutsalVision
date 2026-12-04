import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { FISICO_SISTEMAS } from "@/domain/ejercicios-fisico-sistemas";
import { FUENTES } from "@/domain/fuentes";
import { modalidad } from "@/domain/fundamentos";
import { construirSesion } from "@/domain/sesion";
import { areaPrincipal } from "@/domain/taxonomia";
import type { Perfil } from "@/domain/types";

/** Lote 12: físico específico, pase con el interior y juegos de sistemas. Las pruebas generales cubren fichas y demostraciones. */

const perfil: Perfil = {
  nombre: "Dani", posicion: "ala", nivel: "avanzado", experienciaAnios: 3, menorDeEdad: false,
  objetivos: ["velocidad", "fuerza"], material: ["balon", "conos", "pared", "porteria", "bandas"], dias: [1, 3, 5],
  minutosPorSesion: 60, molestias: [], participantesHabituales: { total: 1, porteros: 0 },
};

describe("lote 12: físico, pase y sistemas", () => {
  it("añade 8 ejercicios, todos en la biblioteca y con fuentes registradas y comprobables", () => {
    expect(FISICO_SISTEMAS).toHaveLength(8);
    for (const e of FISICO_SISTEMAS) {
      expect(EJERCICIOS, e.id).toContain(e);
      for (const f of e.fuentes) expect(FUENTES[f]?.url, `${e.id} ${f}`).toMatch(/^https:\/\//);
    }
    expect(FUENTES.S29.lectura).toBe("consulta");
    expect(FUENTES.S30.lectura).toBe("completa");
  });

  // El lote 26 dibuja los dos de varios balones: quedan dos pendientes.
  it("los que tienen demostración la tienen real y los otros dos están identificados como pendientes", () => {
    const con = FISICO_SISTEMAS.filter((e) => (e.multimedia.demos ?? []).length > 0);
    const sin = FISICO_SISTEMAS.filter((e) => (e.multimedia.demos ?? []).length === 0).map((e) => e.id).sort();
    expect(con.map((e) => e.id).sort()).toEqual([
      "fis-calentamiento-neuromuscular", "jue-1-3-dos-balones", "pas-interior-diana", "pas-multibalon-contacto-visual",
      "vel-frenada-controlada", "vel-reaccion-color",
    ]);
    for (const e of con) for (const d of e.multimedia.demos!) expect(demoPorId(d), `${e.id} ${d}`).toBeDefined();
    expect(sin).toEqual(["fis-estabilidad-antirrotacion-banda", "fue-sentadilla-bulgara"]);
  });

  it("cubren los huecos: estabilidad, fuerza sin máquinas, nivel avanzado, y se pueden hacer solos o en grupo", () => {
    const temas = (id: string) => FISICO_SISTEMAS.find((e) => e.id === id)!.temas;
    expect(temas("fis-estabilidad-antirrotacion-banda")).toContain("fis-estabilidad");
    expect(areaPrincipal(FISICO_SISTEMAS.find((e) => e.id === "fue-sentadilla-bulgara")!)).toBe("fisico");
    expect(FISICO_SISTEMAS.filter((e) => e.nivel === "avanzado").map((e) => e.id).sort()).toEqual(["fue-sentadilla-bulgara", "jue-1-3-dos-balones"]);
    expect(FISICO_SISTEMAS.filter((e) => modalidad(e) === "solo").length).toBeGreaterThanOrEqual(4);
    expect(FISICO_SISTEMAS.filter((e) => modalidad(e) === "grupo").length).toBeGreaterThanOrEqual(2);
    // Sin material de gimnasio: solo balón, conos, pared, portería, bandas o nada.
    for (const e of FISICO_SISTEMAS) for (const m of e.material) expect(["balon", "conos", "pared", "porteria", "bandas"]).toContain(m);
  });

  it("el juego de dos balones pide seis jugadores de campo y dos porteros: nunca sale con menos", () => {
    const e = EJERCICIOS.find((x) => x.id === "jue-1-3-dos-balones")!;
    expect(e.participantes).toMatchObject({ minCampo: 6, minPorteros: 2 });
    const solo = new Set<string>();
    for (let d = 1; d <= 28; d++) {
      const s = construirSesion({ perfil, focos: ["tactica"], participantes: { total: 7, porteros: 1 }, modo: "normal", fecha: `2026-12-${String(d).padStart(2, "0")}` });
      for (const x of s.ejercicios) solo.add(x.ejercicio.id);
    }
    expect(solo.has("jue-1-3-dos-balones")).toBe(false);
  });

  it("la frenada y la reacción entran en sesiones de velocidad para una persona o una pareja", () => {
    const vistos = new Set<string>();
    for (const total of [1, 2]) {
      for (let d = 1; d <= 28; d++) {
        const s = construirSesion({ perfil, focos: ["velocidad"], participantes: { total, porteros: 0 }, modo: "normal", fecha: `2026-12-${String(d).padStart(2, "0")}`, area: "fisico" });
        for (const x of s.ejercicios) vistos.add(x.ejercicio.id);
      }
    }
    expect(vistos.has("vel-frenada-controlada")).toBe(true);
    expect(vistos.has("vel-reaccion-color")).toBe(true);
  });
});
