import { describe, expect, it } from "vitest";
import { APRENDIZAJE_VACIO, registrarRespuesta } from "@/domain/aprendizaje";
import { competenciaPorId, evaluarCompetencias } from "@/domain/competencias";
import { EJERCICIOS } from "@/domain/ejercicios";
import { porDondeSeguir } from "@/domain/ruta-competencias";
import type { RegistroSesion } from "@/domain/types";

const HOY = "2026-12-07";
const evaluar = (o: { aprendizaje?: typeof APRENDIZAJE_VACIO; registros?: RegistroSesion[] } = {}) =>
  evaluarCompetencias({ aprendizaje: o.aprendizaje, registros: o.registros ?? [], evaluaciones: [], hoy: HOY });

/** Cuatro sesiones en cuatro semanas distintas con un ejercicio cuyo tema principal es `tema`: práctica regular. */
const practicaRegular = (tema: string): RegistroSesion[] => {
  const ej = EJERCICIOS.find((e) => e.temas[0] === tema)!;
  return ["2026-11-10", "2026-11-17", "2026-11-24", "2026-12-01"].map((fecha) => ({
    id: `r-${fecha}`, fecha, modo: "normal", participantes: { total: 1, porteros: 0 },
    items: [{ ejercicioId: ej.id, series: [{ hecho: true }] }], rpe: 5, fatiga: 2, duracionMin: 40,
  }));
};

describe("por dónde seguir: sugerencias explicables a partir del mapa", () => {
  it("sin datos ni perfil, propone tres competencias comunes y dice por qué", () => {
    const r = porDondeSeguir(evaluar(), undefined);
    expect(r.map((x) => x.competencia.id)).toEqual(["tec-pase", "tec-control", "def-contencion"]);
    for (const x of r) {
      expect(x.tipo).toBe("comun");
      expect(x.motivo).toMatch(/cualquier posición/);
    }
  });

  it("una pregunta fallada va primero, como repaso, y solo hay un repaso", () => {
    let a = APRENDIZAJE_VACIO;
    a = registrarRespuesta(a, "cuando-regatear", false, "2026-12-06");
    a = registrarRespuesta(a, "pase-a-la-pierna", false, "2026-12-06");
    const r = porDondeSeguir(evaluar({ aprendizaje: a }), "ala");
    expect(r[0].tipo).toBe("repaso");
    expect(r[0].motivo).toMatch(/Fallaste/);
    expect(r.filter((x) => x.tipo === "repaso")).toHaveLength(1);
  });

  it("para un pívot sin datos empieza por la base: el control antes que la protección y el juego con pívot", () => {
    const r = porDondeSeguir(evaluar(), "pivot");
    expect(r[0]).toMatchObject({ tipo: "base" });
    expect(r[0].competencia.id).toBe("tec-control");
    expect(r[0].motivo).toMatch(/Es la base de juego con pívot, clave para un pívot/);
    // Lo que depende de una base sin datos espera: no aparece hasta que haya datos de ella.
    expect(r.map((x) => x.competencia.id)).not.toContain("tec-proteccion");
    // Lo que se añade para completar la lista se dice como común, no como clave de la posición.
    for (const x of r.filter((y) => /cualquier posición/.test(y.motivo))) expect(x.tipo).toBe("comun");
  });

  it("lo que ya se practica con regularidad no se empuja; lo siguiente es lo que depende de ello", () => {
    const registros = practicaRegular("hab-suela");
    const evs = evaluar({ registros });
    expect(evs.find((e) => e.competencia.id === "tec-control")!.estado).toBe("en-practica");
    const r = porDondeSeguir(evs, "pivot");
    const ids = r.map((x) => x.competencia.id);
    expect(ids).not.toContain("tec-control");
    expect(ids).toContain("tec-proteccion");
  });

  it("con una base practicada, ofrece la progresión que se apoya en ella y lo explica", () => {
    const evs = evaluar({ registros: practicaRegular("hab-suela") });
    const prog = porDondeSeguir(evs, "ala", 6).find((x) => x.tipo === "progresion")!;
    expect(competenciaPorId(prog.competencia.id)!.prerrequisitos).toContain("tec-control");
    expect(prog.motivo).toMatch(/Ya practicas con regularidad control y dominio del balón, su base/);
  });

  it("nunca pasa del máximo, no repite, no propone el bloque del portero a quien no lo es y no habla de dominio", () => {
    for (const pos of ["ala", "cierre", "pivot", "portero", undefined] as const) {
      for (const max of [1, 3, 6]) {
        const r = porDondeSeguir(evaluar({ registros: practicaRegular("hab-suela") }), pos, max);
        expect(r.length).toBeLessThanOrEqual(max);
        expect(new Set(r.map((x) => x.competencia.id)).size).toBe(r.length);
        if (pos !== "portero") expect(r.some((x) => x.competencia.bloque === "portero"), String(pos)).toBe(false);
        for (const x of r) expect(x.motivo).not.toMatch(/domin(as|ada|ado)|certific/i);
      }
    }
  });
});
