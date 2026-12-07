import { describe, expect, it } from "vitest";
import { SITUACIONES, escenaDeRama, gemelas } from "@/domain/decisiones";
import { SITUACIONES_CONTEXTO } from "@/domain/decisiones-contexto";
import { posicionesEn } from "@/domain/escenas";

/**
 * Situaciones con contexto: gemelas que solo difieren en un dato. Las reglas de física de todas las
 * situaciones (velocidades, separación, trayectorias) ya las comprueban `centro-tactico` y `trayectorias`.
 */

const conContexto = SITUACIONES.filter((s) => s.contexto);
const de = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe("situaciones con contexto: coherencia entre gemelas", () => {
  it("están registradas y cada una tiene al menos una gemela con la misma variable y otro valor", () => {
    for (const s of SITUACIONES_CONTEXTO) expect(SITUACIONES).toContain(s);
    for (const s of conContexto) {
      const otras = gemelas(s);
      expect(otras.length, s.id).toBeGreaterThan(0);
      for (const g of otras) {
        expect(g.contexto!.variable, s.id).toBe(s.contexto!.variable);
        expect(g.contexto!.valor, s.id).not.toBe(s.contexto!.valor);
        expect(g.fase, s.id).toBe(s.fase);
      }
    }
  });

  it("las gemelas ofrecen las mismas opciones, pero el dato cambia cuál es preferible", () => {
    for (const s of conContexto) {
      for (const g of gemelas(s)) {
        expect(g.opciones.map((o) => [o.id, o.texto])).toEqual(s.opciones.map((o) => [o.id, o.texto]));
        const buena = (x: typeof s) => x.opciones.filter((o) => o.correcta).map((o) => o.id);
        expect(buena(s)).toHaveLength(1);
        expect(buena(g), `${s.id} y ${g.id} no pueden tener la misma mejor opción`).not.toEqual(buena(s));
      }
    }
  });

  it("solo cambian las entidades declaradas: el resto de la escena es idéntico al decidir", () => {
    for (const s of conContexto) {
      for (const g of gemelas(s)) {
        expect(g.base.requisito).toEqual(s.base.requisito);
        expect(g.base.duracion).toBe(s.base.duracion);
        const [ps, pg] = [posicionesEn(s.base, s.base.duracion), posicionesEn(g.base, g.base.duracion)];
        expect(Object.keys(pg).sort()).toEqual(Object.keys(ps).sort());
        for (const id of Object.keys(ps)) {
          if (s.contexto!.difiere.includes(id)) continue;
          expect(de(ps[id], pg[id]), `${s.id}: ${id}`).toBeLessThan(1e-9);
        }
        const difieren = s.contexto!.difiere.filter((id) => de(ps[id], pg[id]) > 0.5);
        expect(difieren.length, "el dato tiene que verse en la escena").toBeGreaterThan(0);
      }
    }
  });

  it("cada gemela explica qué información importa, una alternativa razonable, el error a evitar y cuándo cambiaría", () => {
    for (const s of conContexto) {
      const c = s.contexto!;
      for (const t of [c.importa, c.alternativa, c.evitar]) expect(t.length, s.id).toBeGreaterThan(25);
      expect(s.cambiaria, s.id).toMatch(/^Si /);
    }
  });
});

describe("anticipar al pívot con o sin cobertura", () => {
  const [con, sin] = SITUACIONES_CONTEXTO;
  const momento = (s: typeof con) => posicionesEn(s.base, s.base.duracion);

  it("el dato es real en la escena: con cobertura, el 3 está detrás de ti, más cerca de la portería; sin ella, lejos", () => {
    const [pc, ps] = [momento(con), momento(sin)];
    expect(pc.d3[0], "entre el pívot y la portería (x mayor)").toBeGreaterThan(pc.t[0]);
    expect(de(pc.d3, pc.t)).toBeLessThan(3.5);
    expect(de(ps.d3, ps.t)).toBeGreaterThan(6);
  });

  it("anticipar mueve igual al defensor y al pase en las dos: lo único que cambia el desenlace es la cobertura", () => {
    const rama = (s: typeof con) => escenaDeRama(s, s.opciones.find((o) => o.id === "anticipar")!);
    for (const t of [1.6, 2.2, 2.45, 3]) {
      const [a, b] = [posicionesEn(rama(con), t), posicionesEn(rama(sin), t)];
      for (const id of ["t", "a", "pv", "balon"]) expect(de(a[id], b[id]), `${id} en t=${t}`).toBeLessThan(1e-9);
    }
    const fin = (s: typeof con) => posicionesEn(rama(s), rama(s).duracion);
    expect(de(fin(con).balon, fin(con).d3), "con cobertura, el balón acaba en el compañero 3").toBeLessThan(0.6);
    expect(fin(sin).balon[0], "sin cobertura, acaba en la portería").toBeGreaterThanOrEqual(19.9);
  });
});

describe("defender 1 contra 2 con el balón pegado o con un toque largo (lote 47)", () => {
  const pegado = SITUACIONES.find((s) => s.id === "decide-defensa-1v2")!;
  const largo = SITUACIONES.find((s) => s.id === "decide-defensa-1v2-toque-largo")!;
  const momento = (s: typeof pegado) => posicionesEn(s.base, s.base.duracion);

  it("son gemelas: el dato es el balón y cambia la mejor opción (retroceder con el balón pegado, salir con el toque largo)", () => {
    expect(gemelas(pegado)).toEqual([largo]);
    const buena = (s: typeof pegado) => s.opciones.find((o) => o.correcta)!.id;
    expect(buena(pegado)).toBe("retroceder");
    expect(buena(largo)).toBe("salir");
  });

  it("el dato es real: con el toque largo el balón está más cerca de ti que del poseedor; pegado, al revés", () => {
    const [p, l] = [momento(pegado), momento(largo)];
    expect(de(p.balon, p.a)).toBeLessThan(de(p.balon, p.d));
    expect(de(l.balon, l.d)).toBeLessThan(de(l.balon, l.a) - 0.5);
  });

  it("al salir llegas al balón antes que el poseedor y te lo llevas", () => {
    const rama = escenaDeRama(largo, largo.opciones.find((o) => o.id === "salir")!);
    const llega = posicionesEn(rama, 1.95);
    expect(de(llega.d, llega.balon)).toBeLessThan(0.5);
    expect(de(llega.a, llega.balon)).toBeGreaterThan(1.5);
    const fin = posicionesEn(rama, rama.duracion);
    expect(de(fin.d, fin.balon)).toBeLessThan(0.6);
  });
});
