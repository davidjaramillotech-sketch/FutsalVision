import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { escenasPara } from "@/domain/escenas";
import { describirReparto, encaja, repartoSeguro, resolverReparto } from "@/domain/participantes";
import { ejerciciosDisponibles } from "@/domain/sesion";
import type { Categoria, Perfil } from "@/domain/types";

const TODO_EL_MATERIAL: Perfil["material"] = ["balon", "conos", "pared", "porteria", "escalera", "bandas"];
const perfilCompleto: Pick<Perfil, "nivel" | "material" | "molestias" | "menorDeEdad"> = {
  nivel: "avanzado",
  material: TODO_EL_MATERIAL,
  molestias: [],
  menorDeEdad: false,
};

/** Categorías que exigen jugadores de campo: un portero nunca las recibe si no hay ninguno. */
const CON_BALON_DE_CAMPO: Categoria[] = ["tecnica", "regate", "resistencia", "finalizacion", "tactica"];

/** Los seis casos obligatorios del producto: [personas, porteros, campo esperado]. */
const CASOS: [number, number, number][] = [
  [4, 0, 4],
  [4, 1, 3],
  [4, 2, 2],
  [2, 0, 2],
  [2, 1, 1],
  [1, 1, 0],
];

describe("reparto de participantes", () => {
  it.each(CASOS)("%i personas con %i porteros → %i de campo", (total, porteros, campo) => {
    const r = resolverReparto({ total, porteros });
    expect(r).toEqual({ ok: true, reparto: { total, campo, porteros } });
  });

  it("rechaza repartos imposibles", () => {
    for (const p of [
      { total: 0, porteros: 0 },
      { total: 2, porteros: 3 },
      { total: 3, porteros: -1 },
      { total: 5, porteros: 3 },
      { total: 11, porteros: 0 },
      { total: 2.5, porteros: 0 },
    ]) {
      expect(resolverReparto(p).ok, JSON.stringify(p)).toBe(false);
    }
  });

  it("repartoSeguro corrige la entrada al valor válido más cercano", () => {
    expect(repartoSeguro({ total: 0, porteros: 4 })).toEqual({ total: 1, campo: 0, porteros: 1 });
    expect(repartoSeguro({ total: 99, porteros: 9 })).toEqual({ total: 10, campo: 8, porteros: 2 });
    expect(repartoSeguro({ total: Number.NaN, porteros: Number.NaN })).toEqual({ total: 1, campo: 1, porteros: 0 });
  });

  it("describe el reparto en lenguaje natural", () => {
    expect(describirReparto({ total: 4, campo: 3, porteros: 1 })).toBe("3 jugadores de campo y 1 portero");
    expect(describirReparto({ total: 1, campo: 0, porteros: 1 })).toBe("1 portero");
    expect(describirReparto({ total: 2, campo: 2, porteros: 0 })).toBe("2 jugadores de campo");
  });
});

describe("ejercicios según participantes", () => {
  it.each(CASOS)("con %i personas y %i porteros hay ejercicios y todos son posibles", (total, porteros) => {
    const reparto = repartoSeguro({ total, porteros });
    const { disponibles } = ejerciciosDisponibles(perfilCompleto, reparto);
    const principales = disponibles.filter((e) => e.categoria !== "movilidad");
    expect(principales.length).toBeGreaterThanOrEqual(3);
    for (const e of disponibles) {
      expect(e.participantes.minCampo, e.id).toBeLessThanOrEqual(reparto.campo);
      expect(e.participantes.minPorteros, e.id).toBeLessThanOrEqual(reparto.porteros);
    }
  });

  it("un portero solo recibe portería, movilidad y físico sin balón, nunca ejercicios de jugador de campo", () => {
    const { disponibles } = ejerciciosDisponibles(perfilCompleto, repartoSeguro({ total: 1, porteros: 1 }));
    const categorias = new Set(disponibles.map((e) => e.categoria));
    expect(categorias.has("portero")).toBe(true);
    for (const c of CON_BALON_DE_CAMPO) expect(categorias.has(c), c).toBe(false);
    // Nada que necesite a una segunda persona.
    expect(disponibles.every((e) => (e.participantes.minPersonas ?? 1) <= 1)).toBe(true);
  });

  it("dos porteros sin jugadores de campo pueden hacer blocajes lanzándose el uno al otro", () => {
    const { disponibles } = ejerciciosDisponibles(perfilCompleto, repartoSeguro({ total: 2, porteros: 2 }));
    expect(disponibles.map((e) => e.id)).toContain("por-blocaje");
    for (const c of CON_BALON_DE_CAMPO) expect(disponibles.some((e) => e.categoria === c), c).toBe(false);
  });

  it("sin portero no aparece ningún ejercicio que lo necesite", () => {
    const { disponibles } = ejerciciosDisponibles(perfilCompleto, repartoSeguro({ total: 4, porteros: 0 }));
    expect(disponibles.some((e) => e.participantes.minPorteros > 0)).toBe(false);
  });

  it("ningún ejercicio de jugador de campo admite cero jugadores de campo", () => {
    for (const e of EJERCICIOS) {
      if (!CON_BALON_DE_CAMPO.includes(e.categoria)) continue;
      expect(e.participantes.minCampo, e.id).toBeGreaterThanOrEqual(1);
      expect(encaja(e.participantes, { total: 2, campo: 0, porteros: 2 }), e.id).toBe(false);
    }
  });
});

describe("escenas tácticas según participantes", () => {
  it.each(CASOS)("con %i personas y %i porteros hay una escena que usa exactamente ese reparto", (total, porteros, campo) => {
    const escenas = escenasPara({ total, campo, porteros });
    expect(escenas.length).toBeGreaterThan(0);
    expect(escenas[0].requisito).toEqual({ campo, porteros });
    for (const e of escenas) {
      expect(e.requisito.campo).toBeLessThanOrEqual(campo);
      expect(e.requisito.porteros).toBeLessThanOrEqual(porteros);
    }
  });
});
