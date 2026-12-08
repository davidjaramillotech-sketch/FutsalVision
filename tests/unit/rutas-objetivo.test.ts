import { describe, expect, it } from "vitest";
import { competenciaPorId } from "@/domain/competencias";
import { leccionPorId } from "@/domain/lecciones";
import { RUTAS_APRENDIZAJE, rutaPorId } from "@/domain/rutas";
import { practicaDeRuta } from "@/domain/rutas-practica";

/** Lote 68: rutas por objetivo, hechas con lecciones publicadas y que llevan a la pista y a decidir. */
const OBJETIVOS = ["objetivo-primer-toque", "objetivo-pase", "objetivo-finalizacion", "objetivo-vision"];

describe("rutas por objetivo", () => {
  it("existen las cuatro, sin posición, con lecciones publicadas y competencias reales", () => {
    for (const id of OBJETIVOS) {
      const r = rutaPorId(id);
      expect(r, id).toBeDefined();
      expect(r!.posicion, id).toBeUndefined();
      expect(r!.lecciones.length, id).toBeGreaterThanOrEqual(4);
      for (const l of r!.lecciones) expect(leccionPorId(l), `${id} → ${l}`).toBeDefined();
      expect(r!.competencias!.length, id).toBeGreaterThanOrEqual(2);
      for (const c of r!.competencias!) expect(competenciaPorId(c), `${id} → ${c}`).toBeDefined();
    }
  });

  it("cada una lleva de la lección a la pista y a decidir: un ejercicio por competencia y al menos una situación", () => {
    for (const id of OBJETIVOS) {
      const p = practicaDeRuta(rutaPorId(id)!);
      expect(p.length, id).toBe(rutaPorId(id)!.competencias!.length);
      for (const x of p) expect(x.practicar?.href, `${id}: ${x.competencia}`).toMatch(/^\/biblioteca\//);
      expect(p.some((x) => x.decidir?.href.startsWith("/cancha?situacion=")), id).toBe(true);
    }
  });

  it("las rutas de posición siguen igual y las demás rutas sin competencias no muestran práctica", () => {
    expect(RUTAS_APRENDIZAJE.filter((r) => r.posicion).every((r) => practicaDeRuta(r).length > 0)).toBe(true);
    expect(practicaDeRuta(rutaPorId("desde-cero")!)).toEqual([]);
  });
});
