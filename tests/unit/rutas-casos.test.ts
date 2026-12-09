import { describe, expect, it } from "vitest";
import { CASOS_TACTICOS, casoPorId } from "@/domain/casos-tacticos";
import { PRERREQUISITOS, leccionPorId } from "@/domain/lecciones";
import { RUTAS_APRENDIZAJE, rutaPorId } from "@/domain/rutas";
import { casosDeRuta } from "@/domain/rutas-practica";

/** Lote 77: los casos reales dentro de las rutas, en su sitio y sin forzarlos. */
describe("casos reales en las rutas", () => {
  it("cada caso aparece en al menos una ruta pertinente: una que contiene una de sus lecciones", () => {
    const vistos = new Set(RUTAS_APRENDIZAJE.flatMap((r) => casosDeRuta(r).map((x) => x.caso.id)));
    for (const c of CASOS_TACTICOS) expect(vistos.has(c.id), c.id).toBe(true);
    for (const r of RUTAS_APRENDIZAJE) for (const x of casosDeRuta(r)) expect(x.caso.lecciones.some((l) => r.lecciones.includes(l)), `${r.id} → ${x.caso.id}`).toBe(true);
  });

  it("sin identificadores rotos ni duplicados, como mucho tres por ruta y en el orden de la ruta", () => {
    for (const r of RUTAS_APRENDIZAJE) {
      const xs = casosDeRuta(r);
      expect(xs.length, r.id).toBeLessThanOrEqual(3);
      expect(new Set(xs.map((x) => x.caso.id)).size, r.id).toBe(xs.length);
      for (const x of xs) expect(casoPorId(x.caso.id), x.caso.id).toBeDefined();
      const indices = xs.map((x) => r.lecciones.findIndex((l) => leccionPorId(l)?.titulo === x.trasLeccion));
      expect(indices.every((i) => i >= 0), r.id).toBe(true);
      expect(indices, r.id).toEqual([...indices].sort((a, b) => a - b));
    }
  });

  it("las rutas conservan sus prerrequisitos: los casos no cambian el orden de las lecciones", () => {
    for (const r of RUTAS_APRENDIZAJE) {
      r.lecciones.forEach((id, i) => {
        for (const previa of PRERREQUISITOS[id] ?? []) {
          const j = r.lecciones.indexOf(previa);
          if (j >= 0) expect(j, `${r.id}: ${previa} antes de ${id}`).toBeLessThan(i);
        }
      });
    }
  });

  it("una ruta sin lecciones relacionadas no muestra casos: «Empiezo desde cero» no se llena de táctica avanzada", () => {
    expect(casosDeRuta(rutaPorId("desde-cero")!)).toEqual([]);
  });
});
