import { describe, expect, it } from "vitest";
import { COMPETENCIAS } from "@/domain/competencias";
import { CONCEPTOS } from "@/domain/conceptos";
import { SITUACIONES, escenaDeRama } from "@/domain/decisiones";
import { posicionesEn, type Punto } from "@/domain/escenas";
import { LECCIONES } from "@/domain/lecciones";

/** Lote 113: «Decide tú» de técnica y reglas. Cada una nace de un error de su lección y se ve en la escena. */
const sit = (id: string) => SITUACIONES.find((s) => s.id === id)!;
const rama = (id: string, op: string) => escenaDeRama(sit(id), sit(id).opciones.find((o) => o.id === op)!);
const fin = (id: string, op: string) => {
  const r = rama(id, op);
  return posicionesEn(r, r.duracion);
};
const en = (id: string, op: string, t: number) => posicionesEn(rama(id, op), t);
const dist = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe("«Decide tú» de técnica y reglas (lote 113)", () => {
  it("cubren las competencias que no tenían ninguna y salen de un error de su lección", () => {
    const pares = [
      ["tec-pase", "decide-pase-pierna", "pase-a-la-pierna", "Pasar al pie más cercano al defensor."],
      ["tec-recepcion", "decide-control-orientado", "perfil-corporal", "Controlar hacia el lado del defensor porque no lo habías visto."],
      ["tec-finalizacion", "decide-remate-angulo", "elegir-remate", "Tirar desde un ángulo muy cerrado con un compañero solo en el segundo palo."],
      ["men-reglas", "decide-cinco-faltas", "faltas-acumuladas", "Cortar un contraataque lejano con una falta cuando ya lleváis cinco."],
    ] as const;
    for (const [comp, s, leccion, error] of pares) {
      expect(COMPETENCIAS.find((c) => c.id === comp)!.situaciones, comp).toContain(s);
      expect(LECCIONES.find((l) => l.id === leccion)!.errores, leccion).toContain(error);
      expect(sit(s).opciones.filter((o) => o.correcta).length, s).toBe(1);
    }
  });

  it("pase: al pie alejado el pívot recibe y remata; al cercano, el defensor corta; flojo, lo intercepta el del centro", () => {
    expect(fin("decide-pase-pierna", "pie-alejado").balon[0]).toBeGreaterThanOrEqual(20);
    const corte = en("decide-pase-pierna", "pie-cercano", 2);
    expect(dist(corte.balon, corte.d1)).toBeLessThan(dist(corte.balon, corte.p));
    const flojo = en("decide-pase-pierna", "flojo", 2.6);
    expect(dist(flojo.balon, flojo.d3)).toBeLessThan(1);
  });

  it("control: orientado hacia delante te alejas del defensor; hacia dentro, el balón va hacia él", () => {
    const bien = en("decide-control-orientado", "adelante", 2.3);
    expect(dist(bien.t, bien.d)).toBeGreaterThan(1.5);
    expect(bien.t[0]).toBeGreaterThan(2);
    const mal = en("decide-control-orientado", "adentro", 1.7);
    expect(dist(mal.balon, mal.d)).toBeLessThan(dist(mal.balon, mal.t));
  });

  it("remate: el pase al segundo palo entra lejos del portero; los dos tiros no entran", () => {
    const pase = fin("decide-remate-angulo", "pase");
    expect(pase.balon[0]).toBeGreaterThanOrEqual(20);
    expect(dist(pase.balon, pase.po)).toBeGreaterThan(1);
    for (const op of ["fuerte", "colocado"]) expect(fin("decide-remate-angulo", op).balon[0], op).toBeLessThan(20);
  });

  it("cinco faltas: la falta lleva el balón al segundo punto penal (10 m) y acaba en gol; acompañar no da tiro", () => {
    const falta = rama("decide-cinco-faltas", "falta");
    const enElPunto = posicionesEn(falta, 3);
    expect(enElPunto.balon[0]).toBeCloseTo(10, 5);
    expect(enElPunto.balon[1]).toBeCloseTo(0, 5);
    expect(posicionesEn(falta, falta.duracion).balon[0]).toBeGreaterThanOrEqual(20);
    expect(CONCEPTOS.find((c) => c.id === "faltas-acumuladas")!.detalle).toMatch(/marca de 10 metros/);
    expect(fin("decide-cinco-faltas", "acompanar").balon[0]).toBeLessThan(10);
  });

  it("regate siendo el último: el pase llega al ala libre; regateando, el rival roba y tira a tu portería", () => {
    expect(LECCIONES.find((l) => l.id === "cuando-regatear")!.errores).toContain("Regatear siendo el último jugador de campo.");
    expect(COMPETENCIAS.find((c) => c.id === "tec-regate")!.situaciones).toContain("decide-regatear-ultimo");
    const pase = en("decide-regatear-ultimo", "pase-ala", 2.6);
    expect(dist(pase.balon, pase.a)).toBeLessThan(1);
    expect(fin("decide-regatear-ultimo", "regatear").balon[0]).toBeLessThanOrEqual(-20);
    const corte = en("decide-regatear-ultimo", "pase-pivot", 2);
    expect(dist(corte.balon, corte.d2)).toBeLessThan(dist(corte.balon, corte.p));
    // Protección: la situación del pívot de espaldas cuenta también para «Protección del balón».
    expect(COMPETENCIAS.find((c) => c.id === "tec-proteccion")!.situaciones).toContain("decide-pivot");
  });

  it("lote 115: el control y la lectura del juego se evalúan con situaciones que ya los trabajan", () => {
    expect(COMPETENCIAS.find((c) => c.id === "tec-control")!.situaciones).toEqual(["decide-control-orientado"]);
    expect(COMPETENCIAS.find((c) => c.id === "men-decisiones")!.situaciones).toEqual(["decide-control-orientado", "decide-regatear-ultimo"]);
    expect(LECCIONES.find((l) => l.id === "leer-el-juego")!.objetivo).toMatch(/compañero libre/);
  });
});
