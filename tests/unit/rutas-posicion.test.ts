import { describe, expect, it } from "vitest";
import { LECCIONES } from "@/domain/lecciones";
import { RUTAS_APRENDIZAJE } from "@/domain/rutas";
import { practicaDeRuta } from "@/domain/rutas-practica";

/** Lote 56: rutas por posición y su paso a la pista. El orden por prerrequisitos ya lo comprueba `rutas.test.ts`. */
describe("rutas por posición", () => {
  it("cada posición tiene exactamente una ruta propia", () => {
    for (const p of ["ala", "cierre", "pivot", "portero"] as const) expect(RUTAS_APRENDIZAJE.filter((r) => r.posicion === p), p).toHaveLength(1);
  });

  it("las rutas de jugador de campo mezclan lo común (de principiante) con lo propio de la posición", () => {
    for (const id of ["ala", "cierre", "pivot"]) {
      const r = RUTAS_APRENDIZAJE.find((x) => x.id === id)!;
      const niveles = r.lecciones.map((l) => LECCIONES.find((x) => x.id === l)!.nivel);
      expect(niveles, id).toContain("principiante");
      expect(new Set(niveles).size, id).toBeGreaterThan(1);
      expect(r.lecciones.length, id).toBeGreaterThanOrEqual(12);
    }
  });

  it("cada ruta de posición lleva a la pista: un ejercicio por competencia clave, del nivel más bajo disponible", () => {
    for (const r of RUTAS_APRENDIZAJE.filter((x) => x.posicion)) {
      const p = practicaDeRuta(r);
      expect(p.length, r.id).toBeGreaterThanOrEqual(4);
      for (const x of p) expect(x.practicar?.href, `${r.id}: ${x.competencia}`).toMatch(/^\/biblioteca\//);
    }
    const pivot = practicaDeRuta(RUTAS_APRENDIZAJE.find((x) => x.id === "pivot")!);
    expect(pivot.find((x) => x.competencia === "Juego con pívot")!.practicar!.href).toBe("/biblioteca/piv-espaldas-descarga");
    expect(practicaDeRuta(RUTAS_APRENDIZAJE.find((x) => x.id === "defender")!)).toEqual([]);
  });
});
