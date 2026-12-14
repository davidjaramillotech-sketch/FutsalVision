import { describe, expect, it } from "vitest";
import { LECCIONES } from "@/domain/lecciones";
import { PRACTICA_LECCIONES } from "@/domain/lecciones-practica";

/** Lote 111: cada lección dice cómo corregir sus errores y cuándo aparece en un partido. */
describe("correcciones y aplicación en el partido (lote 111)", () => {
  it("todas las lecciones las tienen, una corrección por error y en el mismo orden", () => {
    for (const l of LECCIONES) {
      const p = PRACTICA_LECCIONES[l.id];
      expect(p, l.id).toBeDefined();
      expect(p.correcciones.length, l.id).toBe(l.errores.length);
      for (const c of p.correcciones) expect(c.length, `${l.id}: ${c}`).toBeGreaterThan(25);
      expect(p.enPartido, l.id).toMatch(/La señal/);
    }
  });

  it("no hay entradas de lecciones que no existen", () => {
    const ids = new Set(LECCIONES.map((l) => l.id));
    for (const id of Object.keys(PRACTICA_LECCIONES)) expect(ids.has(id), id).toBe(true);
  });

  it("una corrección no repite su error con otras palabras ni se repite entre lecciones", () => {
    const todas = Object.values(PRACTICA_LECCIONES).flatMap((p) => p.correcciones);
    expect(new Set(todas).size).toBe(todas.length);
    for (const l of LECCIONES) PRACTICA_LECCIONES[l.id].correcciones.forEach((c, i) => expect(c, l.id).not.toBe(l.errores[i]));
  });

  it("no contradice las reglas que usa la app: la sexta falta, cinco metros y cuatro segundos", () => {
    const texto = Object.values(PRACTICA_LECCIONES).map((p) => [...p.correcciones, p.enPartido].join(" ")).join(" ");
    expect(texto).not.toMatch(/quinta falta/);
    expect(PRACTICA_LECCIONES["saques-cuatro-segundos"].correcciones.join(" ")).toMatch(/5 metros/);
    expect(PRACTICA_LECCIONES["faltas-acumuladas"].enPartido).toMatch(/a partir de cinco/);
  });
});
