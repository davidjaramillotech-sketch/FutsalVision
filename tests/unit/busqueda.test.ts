import { describe, expect, it } from "vitest";
import { coincideBusqueda } from "@/domain/busqueda";
import { EJERCICIOS, ejercicioPorId } from "@/domain/ejercicios";

const buscar = (consulta: string) => EJERCICIOS.filter((e) => coincideBusqueda(e, consulta)).map((e) => e.id);
const paredTiro = () => ejercicioPorId("fin-pared-tiro")!;

describe("buscador de la biblioteca", () => {
  it("una consulta vacía no filtra nada", () => {
    expect(buscar("   ")).toHaveLength(EJERCICIOS.length);
  });

  it("las palabras pueden ir en cualquier orden y deben estar todas", () => {
    expect(coincideBusqueda(paredTiro(), "tiro pared")).toBe(true);
    expect(coincideBusqueda(paredTiro(), "pared zzzz")).toBe(false);
  });

  it("ignora acentos y mayúsculas", () => {
    expect(buscar("PIVOT")).toEqual(buscar("pívot"));
  });

  it("un plural encuentra el singular", () => {
    for (const id of buscar("pared")) expect(buscar("paredes"), id).toContain(id);
    for (const id of buscar("finta")) expect(buscar("fintas"), id).toContain(id);
  });

  it("encuentra por categoría aunque el título no la nombre", () => {
    expect(coincideBusqueda(ejercicioPorId("por-pasito-antes-del-tiro")!, "portero")).toBe(true);
  });

  it("no inventa coincidencias", () => {
    expect(buscar("zzzz")).toEqual([]);
  });
});
