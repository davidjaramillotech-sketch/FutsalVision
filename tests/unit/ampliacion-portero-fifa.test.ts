import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { PORTERO_FIFA } from "@/domain/ejercicios-portero-fifa";
import { FUENTES } from "@/domain/fuentes";

/** Lote 35. Las pruebas generales cubren fichas, temas, participantes y demostraciones. */
describe("lote 35: planes de portero de futsal de la FIFA", () => {
  it("añade 3 ejercicios de portero, cada uno con su plan oficial como fuente", () => {
    expect(PORTERO_FIFA).toHaveLength(3);
    expect(new Set(PORTERO_FIFA.map((e) => e.fuentes.join())).size).toBe(3);
    for (const e of PORTERO_FIFA) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(e.categoria, e.id).toBe("portero");
      expect(e.posiciones, e.id).toEqual(["portero"]);
      expect(e.participantes.minPorteros, e.id).toBeGreaterThanOrEqual(1);
      const f = FUENTES[e.fuentes[0]];
      expect(f.organizacion, e.id).toBe("FIFA Training Centre");
      expect(f.lectura, e.id).toBe("completa");
      expect(f.tipo, e.id).toContain("futsal");
    }
  });

  it("se pueden hacer con pocos compañeros: la regla del plan no exige los 4 porteros ni los 6 atacantes", () => {
    for (const e of PORTERO_FIFA) {
      expect(e.participantes.minPorteros, e.id).toBe(1);
      expect(e.participantes.minCampo, e.id).toBeLessThanOrEqual(3);
      expect(e.participantes.adaptacion, e.id).toBeTruthy();
    }
  });

  it("cada ejercicio conserva la regla que lo distingue", () => {
    const por = (id: string) => PORTERO_FIFA.find((e) => e.id === id)!.explicacion.join(" ");
    expect(por("por-borde-area-tres-segundos")).toMatch(/3 segundos/);
    expect(por("por-borde-area-tres-segundos")).toMatch(/solo sale para despejar/);
    expect(por("por-leer-primer-toque-media-distancia")).toMatch(/si el atacante controla.*sale de su línea de meta/);
    expect(por("por-linea-meta-dos-opciones")).toMatch(/entre el balón y la línea de meta/);
  });

  it("los tres avisan del balonazo y del choque en la salida", () => {
    for (const e of PORTERO_FIFA) {
      const riesgos = e.riesgos.map((r) => r.riesgo).join(" ");
      expect(riesgos, e.id).toMatch(/Balonazo/);
      expect(riesgos, e.id).toMatch(/Choque/);
    }
  });
});
