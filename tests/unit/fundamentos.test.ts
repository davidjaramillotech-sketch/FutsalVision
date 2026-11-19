import { describe, expect, it } from "vitest";
import { CONCEPTOS } from "@/domain/conceptos";
import { EJERCICIOS } from "@/domain/ejercicios";
import {
  CONCEPTOS_RELACIONADOS, FUNDAMENTOS, GRUPOS_FUNDAMENTO, fundamentosDeConcepto, ejerciciosDeFundamento, esFundamento, fundamentosDe, infoFundamento,
  minimoPersonas, modalidad, requierePortero,
} from "@/domain/fundamentos";
import { TEMAS, temasDeArea } from "@/domain/taxonomia";

describe("fundamentos: organización aprobada (9 en 3 grupos)", () => {
  it("hay nueve fundamentos, en el orden aprobado y repartidos en tres grupos", () => {
    expect(FUNDAMENTOS.map((f) => f.id)).toEqual(["control", "pase", "regate", "tiro", "defensa", "tactica", "juego", "portero", "fisico"]);
    expect(GRUPOS_FUNDAMENTO.map((g) => [g.id, g.fundamentos])).toEqual([
      ["balon", ["control", "pase", "regate", "tiro"]],
      ["equipo", ["defensa", "tactica", "juego"]],
      ["especifico", ["portero", "fisico"]],
    ]);
  });

  it("solo usa temas que existen y ejercicios que existen (no inventa contenido)", () => {
    for (const f of FUNDAMENTOS) {
      for (const t of f.temas) expect(TEMAS[t], `${f.id}: ${t}`).toBeDefined();
      for (const id of f.ejercicios ?? []) expect(EJERCICIOS.some((e) => e.id === id), `${f.id}: ${id}`).toBe(true);
    }
  });

  it("todos los ejercicios de la biblioteca aparecen al menos en un fundamento", () => {
    const sinFundamento = EJERCICIOS.filter((e) => fundamentosDe(e).length === 0).map((e) => e.id);
    expect(sinFundamento).toEqual([]);
  });

  it("dentro de un fundamento un ejercicio aparece una sola vez, con los de tema principal primero", () => {
    for (const f of FUNDAMENTOS) {
      const lista = ejerciciosDeFundamento(EJERCICIOS, f.id);
      expect(new Set(lista.map((e) => e.id)).size, f.id).toBe(lista.length);
      const principal = (e: (typeof lista)[number]) => f.temas.includes(e.temas[0]) || (f.ejercicios ?? []).includes(e.id);
      const primerSecundario = lista.findIndex((e) => !principal(e));
      if (primerSecundario >= 0) expect(lista.slice(primerSecundario).every((e) => !principal(e)), f.id).toBe(true);
    }
  });

  it("Pase reúne pase y paredes, y ya no incluye «Llegada al segundo palo» (reclasificada)", () => {
    const ids = ejerciciosDeFundamento(EJERCICIOS, "pase").map((e) => e.id);
    expect(ids).toEqual(expect.arrayContaining(["tec-pared-pases", "hab-paredes-movimiento", "tac-pared", "fin-pared-tiro", "tec-rondo"]));
    expect(ids).not.toContain("tiro-segundo-palo");
  });

  it("Tiro, Portero y Físico cubren sus áreas completas", () => {
    for (const [f, area] of [["tiro", "tiro"], ["portero", "portero"], ["fisico", "fisico"]] as const) {
      expect([...infoFundamento(f).temas].sort()).toEqual([...temasDeArea(area)].sort());
    }
  });

  it("esFundamento valida identificadores", () => {
    expect(esFundamento("pase")).toBe(true);
    expect(esFundamento("habilidad")).toBe(false);
    expect(esFundamento(undefined)).toBe(false);
  });
});

describe("modalidad: con quién se hace un ejercicio", () => {
  const por = (id: string) => EJERCICIOS.find((e) => e.id === id)!;

  it("solo, en pareja o en grupo según el mínimo de personas", () => {
    expect(modalidad(por("tec-pared-pases"))).toBe("solo");
    expect(modalidad(por("tac-pared"))).toBe("pareja");
    expect(modalidad(por("tec-rondo"))).toBe("grupo");
  });

  it("cuenta al portero en el mínimo de personas y dice si lo exige", () => {
    const e = por("fin-pared-tiro"); // 2 de campo + 1 portero
    expect(minimoPersonas(e)).toBe(3);
    expect(requierePortero(e)).toBe(true);
    expect(requierePortero(por("tec-pared-pases"))).toBe(false);
  });

  it("un ejercicio de portero para una persona sola es «solo» y exige portero", () => {
    const e = por("por-desplazamientos");
    expect(modalidad(e)).toBe("solo");
    expect(requierePortero(e)).toBe(true);
  });
});

describe("conceptos relacionados", () => {
  it("solo enlaza conceptos que existen, y la relación funciona en los dos sentidos", () => {
    for (const [f, ids] of Object.entries(CONCEPTOS_RELACIONADOS)) {
      for (const id of ids ?? []) {
        expect(CONCEPTOS.some((c) => c.id === id), `${f}: ${id}`).toBe(true);
        expect(fundamentosDeConcepto(id)).toContain(f);
      }
    }
    expect(fundamentosDeConcepto("pared")).toEqual(["pase", "tactica"]);
  });
});
