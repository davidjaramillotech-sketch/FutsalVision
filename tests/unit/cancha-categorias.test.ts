import { describe, expect, it } from "vitest";
import { ESCENAS } from "@/domain/escenas";
import { agruparPorTipo, FICHAS_TACTICAS, NOMBRE_GRUPO_JUGADA, ORDEN_TIPOS_JUGADA } from "@/domain/fichas-tacticas";

const tipoDe = (id: string) => FICHAS_TACTICAS[id].tipo;

describe("categorías de la cancha táctica", () => {
  it("ofrece ataque, defensa, sistemas, transiciones, balón parado y portero, en ese orden", () => {
    expect(ORDEN_TIPOS_JUGADA.map((t) => NOMBRE_GRUPO_JUGADA[t])).toEqual([
      "Ataque",
      "Defensa",
      "Sistemas",
      "Transiciones",
      "Balón parado",
      "Portero",
    ]);
  });

  it("los sistemas de juego tienen su propia categoría", () => {
    for (const id of ["rotacion-40", "sistema-31", "sistema-22", "portero-jugador-5v4"]) expect(tipoDe(id), id).toBe("sistema");
  });

  it("cada jugada cae exactamente en un grupo y ninguna se pierde", () => {
    const grupos = agruparPorTipo(ESCENAS);
    const ids = grupos.flatMap((g) => g.escenas.map((e) => e.id));
    expect(ids.sort()).toEqual(ESCENAS.map((e) => e.id).sort());
    expect(grupos.map((g) => g.tipo)).toEqual([...ORDEN_TIPOS_JUGADA]);
    for (const g of grupos) for (const e of g.escenas) expect(tipoDe(e.id), e.id).toBe(g.tipo);
  });

  it("no devuelve grupos vacíos y conserva el orden de las jugadas dentro de cada uno", () => {
    const solo = ESCENAS.filter((e) => tipoDe(e.id) === "defensa");
    const grupos = agruparPorTipo(solo);
    expect(grupos).toHaveLength(1);
    expect(grupos[0].escenas.map((e) => e.id)).toEqual(solo.map((e) => e.id));
    expect(agruparPorTipo([])).toEqual([]);
  });
});
