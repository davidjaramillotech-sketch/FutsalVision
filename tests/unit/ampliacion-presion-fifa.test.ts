import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { PRESION_FIFA } from "@/domain/ejercicios-presion-fifa";
import { FUENTES } from "@/domain/fuentes";

/** Lote 34. Las pruebas generales cubren fichas, temas y demostraciones. */
describe("lote 34: planes de futsal de la FIFA adaptados a presión y salida", () => {
  it("añade 4 ejercicios tácticos, cada uno con su plan oficial como fuente", () => {
    expect(PRESION_FIFA).toHaveLength(4);
    const fuentes = PRESION_FIFA.map((e) => e.fuentes.join());
    expect(new Set(fuentes).size).toBe(4);
    for (const e of PRESION_FIFA) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(e.categoria, e.id).toBe("tactica");
      expect(e.fuentes, e.id).toHaveLength(1);
      const f = FUENTES[e.fuentes[0]];
      expect(f.organizacion, e.id).toBe("FIFA Training Centre");
      expect(f.lectura, e.id).toBe("completa");
      expect(f.url, e.id).toContain("fifatrainingcentre.com/media/native/test/");
      expect(f.tipo, e.id).toContain("futsal");
    }
  });

  it("piden el reparto que dice el plan: 8 de campo y 2 porteros", () => {
    for (const e of PRESION_FIFA) expect(e.participantes, e.id).toEqual({ minCampo: 8, minPorteros: 2 });
  });

  it("cada ejercicio conserva la regla que lo distingue", () => {
    const por = (id: string) => PRESION_FIFA.find((e) => e.id === id)!.explicacion.join(" ");
    expect(por("def-presion-cruce-conduciendo")).toMatch(/solo pueden cruzar la línea de medio campo conduciendo/);
    expect(por("def-presion-bloque-bajo-pase-banda")).toMatch(/pase a banda es la señal/);
    expect(por("def-bloque-medio-franjas")).toMatch(/dos franjas centrales/);
    expect(por("jue-pivot-salida-por-zonas")).toMatch(/Nadie pasa de franja sin pasar por él/);
  });

  it("no repiten el título de otro ejercicio y los ids son únicos", () => {
    const ids = EJERCICIOS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const titulos = EJERCICIOS.map((e) => e.titulo.toLowerCase());
    expect(new Set(titulos).size).toBe(titulos.length);
  });
});
