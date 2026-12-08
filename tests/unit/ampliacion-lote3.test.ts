import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { DEFENSA_COLECTIVA } from "@/domain/ejercicios-defensa-colectiva";
import { esquemaPorId } from "@/domain/esquemas";
import { FUNDAMENTOS, ejerciciosDeFundamento, minimoPersonas } from "@/domain/fundamentos";
import { MAX_PARTICIPANTES, encaja, repartoSeguro } from "@/domain/participantes";
import { construirSesion } from "@/domain/sesion";
import type { Perfil } from "@/domain/types";

/**
 * Ampliación, lote 3 (2026-11): Defensa colectiva. Las fichas pasan además por las pruebas generales
 * (biblioteca, taxonomía y calidad de las demostraciones).
 */

const perfil: Perfil = {
  nombre: "Dani",
  posicion: "cierre",
  nivel: "avanzado",
  experienciaAnios: 4,
  menorDeEdad: false,
  objetivos: ["tactica"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [1, 3, 5],
  minutosPorSesion: 60,
  molestias: [],
  participantesHabituales: { total: 8, porteros: 1 },
};

describe("lote 3: defensa colectiva", () => {
  it("añade 7 ejercicios de grupo, con demostración y posibles con el máximo de la app", () => {
    expect(DEFENSA_COLECTIVA).toHaveLength(7);
    for (const e of DEFENSA_COLECTIVA) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(esquemaPorId(e.multimedia.demos![0]), e.id).toBeDefined();
      expect(minimoPersonas(e), e.id).toBeGreaterThanOrEqual(4);
      expect(minimoPersonas(e), e.id).toBeLessThanOrEqual(MAX_PARTICIPANTES);
      expect(e.alternativaIndividual, e.id).toMatch(/^No se puede hacer solo/);
    }
  });

  it("no son ejercicios físicos: cada uno entrena colocación y decisión, en el área Táctica", () => {
    for (const e of DEFENSA_COLECTIVA) {
      expect(e.categoria, e.id).toBe("tactica");
      expect(e.temas[0].startsWith("def-"), e.id).toBe(true);
    }
  });

  it("el fundamento Defensa cubre basculación, repliegue y presión además de lo individual", () => {
    const temas = FUNDAMENTOS.find((f) => f.id === "defensa")!.temas;
    for (const t of temas) expect(EJERCICIOS.some((e) => e.temas.includes(t)), t).toBe(true);
    const ids = ejerciciosDeFundamento(EJERCICIOS, "defensa").map((e) => e.id);
    for (const e of DEFENSA_COLECTIVA) expect(ids, e.id).toContain(e.id);
  });

  it("con nueve personas y portero, la sesión de Defensa usa ejercicios colectivos que encajan", () => {
    const usados = new Set<string>();
    for (let d = 1; d <= 28; d++) {
      const participantes = { total: 9, porteros: 1 };
      const s = construirSesion({ perfil, focos: [], participantes, modo: "normal", fecha: `2026-03-${String(d).padStart(2, "0")}`, fundamento: "defensa" });
      for (const x of s.ejercicios) {
        expect(encaja(x.ejercicio.participantes, repartoSeguro(participantes)), x.ejercicio.id).toBe(true);
        usados.add(x.ejercicio.id);
      }
    }
    expect(DEFENSA_COLECTIVA.filter((e) => usados.has(e.id)).length).toBeGreaterThanOrEqual(4);
  });

  it("con un grupo grande, los ejercicios que lo aprovechan van antes que los de tres personas (lote 66)", () => {
    for (let d = 1; d <= 28; d++) {
      const s = construirSesion({ perfil, focos: [], participantes: { total: 9, porteros: 1 }, modo: "normal", fecha: `2026-03-${String(d).padStart(2, "0")}`, fundamento: "defensa" });
      const principales = s.ejercicios.filter((x) => x.ejercicio.categoria === "tactica");
      const primerPequeno = principales.findIndex((x) => x.ejercicio.participantes.minCampo < 4);
      const ultimoGrande = principales.map((x) => x.ejercicio.participantes.minCampo >= 4).lastIndexOf(true);
      if (primerPequeno >= 0 && ultimoGrande >= 0) expect(primerPequeno, `día ${d}`).toBeGreaterThan(ultimoGrande);
    }
    // Con poca gente no cambia nada: un ejercicio de tres sigue siendo elegible para tres personas.
    const tres = construirSesion({ perfil, focos: [], participantes: { total: 3, porteros: 0 }, modo: "normal", fecha: "2026-03-02", fundamento: "defensa" });
    expect(tres.ejercicios.length).toBeGreaterThan(0);
  });
});
