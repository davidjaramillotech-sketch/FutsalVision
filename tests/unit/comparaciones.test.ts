import { describe, expect, it } from "vitest";
import { COMPARACIONES } from "@/domain/comparaciones";
import { ejercicioPorId } from "@/domain/ejercicios";

const palabras = (s: string) => new Set(s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-zñ]+/).filter((w) => w.length > 4));

describe("comparaciones así sí / así no (lote 103)", () => {
  it("cada una es de un ejercicio que existe, completa y marcada como explicación escrita", () => {
    expect(COMPARACIONES.length).toBeGreaterThanOrEqual(9);
    for (const x of COMPARACIONES) {
      expect(ejercicioPorId(x.ejercicioId), x.ejercicioId).toBeDefined();
      for (const t of [x.aspecto, x.asi, x.asiNo, x.porque, x.corregir]) expect(t.trim().length, x.ejercicioId).toBeGreaterThan(5);
      expect(x.tipo).toBe("explicacion-escrita");
    }
  });

  it("el «así no» es un error que la propia ficha recoge, y el «así sí» sale de sus pasos (no se inventa)", () => {
    for (const x of COMPARACIONES) {
      const e = ejercicioPorId(x.ejercicioId)!;
      const no = palabras(x.asiNo);
      const coincide = e.erroresFrecuentes.some((err) => [...palabras(err)].filter((w) => no.has(w)).length >= 2);
      expect(coincide, `${x.ejercicioId}: «${x.asiNo}»`).toBe(true);
      const si = palabras(x.asi);
      const pasos = palabras(e.explicacion.join(" "));
      expect([...si].filter((w) => pasos.has(w)).length, `${x.ejercicioId}: «${x.asi}»`).toBeGreaterThanOrEqual(2);
    }
  });
});
