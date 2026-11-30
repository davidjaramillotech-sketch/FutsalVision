import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { JUEGO_REAL } from "@/domain/ejercicios-juego-real";
import { esquemaPorId } from "@/domain/esquemas";
import { FUNDAMENTOS, ejerciciosDeFundamento, minimoPersonas } from "@/domain/fundamentos";
import { MAX_PARTICIPANTES, encaja, repartoSeguro } from "@/domain/participantes";
import { construirSesion } from "@/domain/sesion";
import type { Perfil } from "@/domain/types";

/**
 * Ampliación, lote 2 (2026-11): Juego real. Las fichas pasan además por las pruebas generales
 * (biblioteca, taxonomía y calidad de las demostraciones).
 */

const perfil = (cambios: Partial<Perfil> = {}): Perfil => ({
  nombre: "Dani",
  posicion: "ala",
  nivel: "avanzado",
  experienciaAnios: 3,
  menorDeEdad: false,
  objetivos: ["tactica", "finalizacion"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [1, 3, 5],
  minutosPorSesion: 60,
  molestias: [],
  participantesHabituales: { total: 4, porteros: 0 },
  ...cambios,
});

const dias = Array.from({ length: 28 }, (_, d) => `2026-03-${String(d + 1).padStart(2, "0")}`);

function usadosEn(total: number, porteros: number): Set<string> {
  const usados = new Set<string>();
  for (const fecha of dias) {
    const s = construirSesion({ perfil: perfil(), focos: [], participantes: { total, porteros }, modo: "normal", fecha, fundamento: "juego" });
    for (const x of s.ejercicios) {
      expect(encaja(x.ejercicio.participantes, repartoSeguro({ total, porteros })), `${x.ejercicio.id} con ${total}/${porteros}`).toBe(true);
      usados.add(x.ejercicio.id);
    }
  }
  return usados;
}

describe("lote 2: juego real", () => {
  it("añade 11 situaciones de partido, cada una con su demostración y posible con el máximo de la app", () => {
    expect(JUEGO_REAL).toHaveLength(11);
    for (const e of JUEGO_REAL) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(e.multimedia.demos?.length, e.id).toBe(1);
      expect(esquemaPorId(e.multimedia.demos![0]), e.id).toBeDefined();
      expect(minimoPersonas(e), e.id).toBeLessThanOrEqual(MAX_PARTICIPANTES);
    }
  });

  it("no convierte en individual lo que necesita compañeros: lo dice y propone otro trabajo", () => {
    for (const e of JUEGO_REAL) {
      expect(minimoPersonas(e), e.id).toBeGreaterThanOrEqual(2);
      expect(e.alternativaIndividual, e.id).toMatch(/^(No se puede hacer solo|Sin )/);
    }
  });

  it("todas aparecen en el fundamento Juego real, y cada tema nuevo tiene ejercicios", () => {
    const juego = ejerciciosDeFundamento(EJERCICIOS, "juego").map((e) => e.id);
    for (const e of JUEGO_REAL) expect(juego, e.id).toContain(e.id);
    for (const t of FUNDAMENTOS.find((f) => f.id === "juego")!.temas) expect(EJERCICIOS.some((e) => e.temas.includes(t)), t).toBe(true);
  });

  it("la sesión de Juego real se adapta a las personas y porteros de hoy", () => {
    expect([...usadosEn(3, 0)]).toContain("jue-2v1-fijar");
    expect([...usadosEn(6, 0)]).toContain("jue-presion-tras-perdida");
    const grande = usadosEn(10, 2);
    expect([...grande].some((id) => ["jue-4v4-condicionado", "jue-3v3-porteros"].includes(id))).toBe(true);
    // Sin portero no se proponen situaciones que lo exigen.
    for (const id of usadosEn(8, 0)) {
      const e = EJERCICIOS.find((x) => x.id === id)!;
      expect(e.participantes.minPorteros, id).toBe(0);
    }
  });

  it("solo, avisa de que hoy no hay juego real posible y propone la sesión habitual", () => {
    const s = construirSesion({ perfil: perfil(), focos: ["tecnica"], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha: "2026-03-02", fundamento: "juego" });
    expect(s.avisos.some((a) => a.includes("Juego real"))).toBe(true);
    expect(s.ejercicios.length).toBeGreaterThan(0);
  });
});
