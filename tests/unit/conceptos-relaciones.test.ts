import { describe, expect, it } from "vitest";
import { CONCEPTOS } from "@/domain/conceptos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { FUENTES } from "@/domain/fuentes";
import { LECCIONES } from "@/domain/lecciones";

/** Lote 111: cada concepto lleva a donde se aprende y se practica; dos conceptos nuevos sin duplicar los que había. */
describe("conceptos conectados (lote 111)", () => {
  const lecciones = new Set(LECCIONES.map((l) => l.id));
  const ejercicios = new Set(EJERCICIOS.map((e) => e.id));

  it("las lecciones y los ejercicios relacionados existen y no se repiten", () => {
    for (const c of CONCEPTOS) {
      for (const id of c.lecciones ?? []) expect(lecciones.has(id), `${c.id} → lección ${id}`).toBe(true);
      for (const id of c.ejercicios ?? []) expect(ejercicios.has(id), `${c.id} → ejercicio ${id}`).toBe(true);
      expect(new Set(c.lecciones ?? []).size, c.id).toBe((c.lecciones ?? []).length);
      expect(new Set(c.ejercicios ?? []).size, c.id).toBe((c.ejercicios ?? []).length);
    }
  });

  it("todos menos las medidas de la cancha, el número de jugadores y la evidencia de lesiones enlazan a una lección", () => {
    const sinLeccion = CONCEPTOS.filter((c) => !(c.lecciones ?? []).length).map((c) => c.id);
    expect(sinLeccion.sort()).toEqual(["cancha", "esfuerzo-intermitente", "jugadores", "lesiones"]);
  });

  it("bloqueo o pantalla y las figuras del portero existen, con su jugada o sus fichas y su evidencia", () => {
    const bloqueo = CONCEPTOS.find((c) => c.id === "bloqueo-pantalla")!;
    expect(bloqueo.detalle).toMatch(/sin empujar ni agarrar/);
    expect(escenaPorId(bloqueo.escenaId!)).toBeDefined();
    expect(bloqueo.nivelEvidencia).toBe("P");
    const figuras = CONCEPTOS.find((c) => c.id === "figuras-portero")!;
    for (const id of ["por-cruz", "por-apertura-x", "por-desvio-banda", "por-caidas"]) expect(figuras.ejercicios, id).toContain(id);
    for (const f of [...bloqueo.fuentes, ...figuras.fuentes]) expect(FUENTES[f], f).toBeDefined();
  });

  it("la permuta no se duplica: la explica «Cobertura»", () => {
    expect(CONCEPTOS.find((c) => c.id === "cobertura")!.detalle).toMatch(/permuta/);
    expect(CONCEPTOS.some((c) => /permuta/i.test(c.titulo))).toBe(false);
    expect(new Set(CONCEPTOS.map((c) => c.id)).size).toBe(CONCEPTOS.length);
  });
});
