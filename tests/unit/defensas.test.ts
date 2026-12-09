import { describe, expect, it } from "vitest";
import { COMPETENCIAS } from "@/domain/competencias";
import { FICHAS_DEFENSIVAS, defensaPorId, defensasDeJugada } from "@/domain/defensas";
import { ejercicioPorId } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { FUENTES } from "@/domain/fuentes";

/** Lote 78: fichas de las organizaciones defensivas, con la profundidad de las de ataque. */
describe("fichas defensivas", () => {
  it("están las tres organizaciones (individual, zonal y mixta), con ids únicos", () => {
    expect(new Set(FICHAS_DEFENSIVAS.map((f) => f.id)).size).toBe(FICHAS_DEFENSIVAS.length);
    for (const id of ["individual", "zonal", "mixta"]) expect(defensaPorId(id)?.clase, id).toBe("sistema");
  });

  it("las alturas de la defensa son variantes, no sistemas, y la presión alta lo dice", () => {
    for (const id of ["presion-alta", "presion-media", "bloque-bajo"]) expect(defensaPorId(id)?.clase, id).toBe("variante");
    expect(defensaPorId("presion-alta")!.resumen).toMatch(/no un sistema/);
  });

  it.each(FICHAS_DEFENSIVAS.map((f) => [f.id, f] as const))("%s: enseña organización, señales, errores con corrección, cómo atacarla y cómo adaptarse", (_id, f) => {
    expect(f.organizacion.length).toBeGreaterThan(60);
    expect(f.impedir.length).toBeGreaterThan(20);
    for (const lista of [f.responsabilidades, f.claves, f.senales, f.comoAtacarla, f.adaptacion, f.ventajas, f.riesgos]) expect(lista.length).toBeGreaterThanOrEqual(2);
    expect(f.errores.length).toBeGreaterThanOrEqual(2);
    for (const e of f.errores) expect(e.correccion.length, e.error).toBeGreaterThan(15);
    for (const x of f.adaptacion) expect(x).toMatch(/^Si /);
  });

  it("todo lo que enlazan existe: jugadas, ejercicios, competencias y fuentes", () => {
    const comp = new Set(COMPETENCIAS.map((c) => c.id));
    for (const f of FICHAS_DEFENSIVAS) {
      expect(f.jugadas.length, f.id).toBeGreaterThan(0);
      expect(f.ejercicios.length, f.id).toBeGreaterThan(0);
      for (const j of f.jugadas) expect(escenaPorId(j), `${f.id} → ${j}`).toBeDefined();
      for (const e of f.ejercicios) expect(ejercicioPorId(e), `${f.id} → ${e}`).toBeDefined();
      for (const c of f.competencias) expect(comp.has(c), `${f.id} → ${c}`).toBe(true);
      for (const s of f.fuentes) expect(FUENTES[s], `${f.id} → ${s}`).toBeDefined();
      // Lo que se atribuye a una fuente concreta, la ficha la cita.
      const texto = JSON.stringify(f);
      for (const id of texto.match(/\bS\d+\b/g) ?? []) expect(f.fuentes, `${f.id} cita ${id}`).toContain(id);
    }
  });

  it("la cancha encuentra la organización defensiva de una jugada", () => {
    expect(defensasDeJugada("basculacion-bloque").map((f) => f.id)).toContain("zonal");
  });
});
