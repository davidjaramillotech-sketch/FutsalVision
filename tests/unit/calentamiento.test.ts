import { describe, expect, it } from "vitest";
import { DURACIONES_CALENTAMIENTO, rutinaCalentamiento, type ContextoCalentamiento } from "@/domain/calentamiento";
import { minutosEstimados } from "@/domain/ejercicios";
import type { Nivel, Posicion, Zona } from "@/domain/types";

const base: ContextoCalentamiento = { minutos: 10, posicion: "ala", nivel: "intermedio", material: ["balon"], molestias: [] };
const ids = (c: Partial<ContextoCalentamiento>) => rutinaCalentamiento({ ...base, ...c }).pasos.map((p) => p.ejercicio.id);

const COMBINACIONES = DURACIONES_CALENTAMIENTO.flatMap((minutos) =>
  (["ala", "portero"] as Posicion[]).flatMap((posicion) =>
    (["iniciacion", "intermedio", "avanzado"] as Nivel[]).map((nivel) => ({ minutos, posicion, nivel })),
  ),
);

describe("rutina de calentamiento", () => {
  it("ofrece 5, 10, 15 y 20 minutos", () => {
    expect([...DURACIONES_CALENTAMIENTO]).toEqual([5, 10, 15, 20]);
  });

  it.each(COMBINACIONES)("con balón y sin molestias llena justo el tiempo ($minutos min, $posicion, $nivel)", (c) => {
    const r = rutinaCalentamiento({ ...base, ...c });
    expect(r.minutos).toBe(c.minutos);
    expect(r.pasos.reduce((t, p) => t + p.minutos, 0)).toBe(c.minutos);
    const usados = r.pasos.map((p) => p.ejercicio.id);
    expect(new Set(usados).size).toBe(usados.length);
    expect(["mov-activacion", "fis-calentamiento-neuromuscular"]).toContain(usados[0]);
    for (const p of r.pasos) {
      expect(p.minutos, p.ejercicio.id).toBeGreaterThanOrEqual(1);
      expect(p.minutos, p.ejercicio.id).toBeLessThanOrEqual(minutosEstimados(p.ejercicio));
      expect(p.ejercicio.intensidad, p.ejercicio.id).not.toBe("alta");
    }
  });

  it("sin balón no propone nada que lo necesite", () => {
    for (const minutos of DURACIONES_CALENTAMIENTO) {
      const r = rutinaCalentamiento({ ...base, minutos, material: [] });
      for (const p of r.pasos) expect(p.ejercicio.material, p.ejercicio.id).toEqual([]);
      expect(r.pasos.length).toBeGreaterThan(0);
    }
  });

  it("el trabajo neuromuscular, con saltos, no se propone en iniciación", () => {
    expect(ids({ minutos: 15, nivel: "intermedio" })).toContain("fis-calentamiento-neuromuscular");
    for (const minutos of DURACIONES_CALENTAMIENTO) expect(ids({ minutos, nivel: "iniciacion" })).not.toContain("fis-calentamiento-neuromuscular");
  });

  it.each(["tobillo", "rodilla", "cadera", "ingle"] as Zona[])("con molestia en %s quita saltos y carreras y lo avisa", (zona) => {
    for (const minutos of DURACIONES_CALENTAMIENTO) {
      const r = rutinaCalentamiento({ ...base, minutos, molestias: [zona] });
      const usados = r.pasos.map((p) => p.ejercicio.id);
      expect(usados).not.toContain("fis-calentamiento-neuromuscular");
      expect(usados).not.toContain("fis-coordinacion-carrera");
      expect(r.avisos.join(" ")).toMatch(/molestias/);
      expect(r.minutos).toBeLessThanOrEqual(minutos);
      if (r.minutos < minutos) expect(r.avisos.join(" ")).toMatch(/más corta/);
    }
  });

  it("el portero suma hombros, salvo que le molesten", () => {
    expect(ids({ posicion: "portero" })).toContain("rec-hombros-espalda-alta");
    expect(ids({ posicion: "portero", molestias: ["hombro"] })).not.toContain("rec-hombros-espalda-alta");
    expect(ids({ posicion: "ala" })).not.toContain("rec-hombros-espalda-alta");
  });
});
