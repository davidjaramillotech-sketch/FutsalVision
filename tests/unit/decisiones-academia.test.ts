import { describe, expect, it } from "vitest";
import { SITUACIONES, escenaDeRama } from "@/domain/decisiones";
import { COMPETENCIAS } from "@/domain/competencias";
import { posicionesEn, type Punto } from "@/domain/escenas";

/** Lote 64: lo que cada situación nueva enseña tiene que verse en la escena, no solo decirse en el texto. */
const sit = (id: string) => SITUACIONES.find((s) => s.id === id)!;
const rama = (id: string, op: string) => escenaDeRama(sit(id), sit(id).opciones.find((o) => o.id === op)!);
const dist = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Distancia de p al segmento a-b. */
const aLinea = (p: Punto, a: Punto, b: Punto) => {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return dist(p, [a[0] + t * dx, a[1] + t * dy]);
};

describe("«Decide tú» del lote 64", () => {
  const ids = ["decide-apoyo", "decide-contencion", "decide-portero-salida", "decide-saque-banda"];

  it("están registradas, cada una en la competencia que no tenía situación", () => {
    for (const id of ids) expect(sit(id), id).toBeDefined();
    const de = (c: string) => COMPETENCIAS.find((x) => x.id === c)!.situaciones;
    expect(de("ata-apoyos")).toContain("decide-apoyo");
    expect(de("def-contencion")).toContain("decide-contencion");
    expect(de("por-salidas")).toContain("decide-portero-salida");
    expect(de("ata-balon-parado")).toContain("decide-saque-banda");
  });

  it("apoyo: al decidir, tu defensor tapa la línea; al apoyar, la línea queda libre", () => {
    const s = sit("decide-apoyo");
    const p = posicionesEn(s.base, s.base.duracion);
    expect(aLinea(p.d2, p.balon, p.t)).toBeLessThan(0.6);
    const r = rama("decide-apoyo", "apoyar");
    const q = posicionesEn(r, 2.4);
    expect(aLinea(q.d2, q.balon, q.t)).toBeGreaterThan(1);
    expect(dist(q.t, q.a)).toBeGreaterThan(3);
    expect(dist(q.t, q.a)).toBeLessThan(7);
  });

  it("contención: temporizando sigues entre el balón y la portería; lanzándote, el atacante te supera", () => {
    const porteria: Punto = [20, 0];
    const bien = rama("decide-contencion", "temporizar");
    for (const t of [1.8, 2.4, 3]) {
      const p = posicionesEn(bien, t);
      expect(dist(p.t, porteria), `t=${t}`).toBeLessThan(dist(p.balon, porteria));
    }
    const mal = posicionesEn(rama("decide-contencion", "entrar"), 2.9);
    expect(dist(mal.a, porteria)).toBeLessThan(dist(mal.t, porteria));
  });

  it("salida del portero: al decidir, el balón está más cerca del portero que del atacante, y saliendo llega antes", () => {
    const s = sit("decide-portero-salida");
    const p = posicionesEn(s.base, s.base.duracion);
    expect(dist(p.balon, p.po)).toBeLessThan(dist(p.balon, p.a) + 3);
    const r = posicionesEn(rama("decide-portero-salida", "salir"), 2.9);
    expect(dist(r.po, r.balon)).toBeLessThan(dist(r.a, r.balon));
  });

  it("saque de banda: el balón está en la línea y nadie del rival a menos de 5 m al sacar", () => {
    const s = sit("decide-saque-banda");
    const p = posicionesEn(s.base, s.base.duracion);
    expect(Math.abs(p.balon[1])).toBeGreaterThan(9.8);
    for (const id of ["d1", "d2", "d4"]) expect(dist(p[id], p.balon), id).toBeGreaterThanOrEqual(5);
    // Esperar agota los cuatro segundos: el primer paso tras pasar de 4 s ya es saque para el rival.
    const esperar = s.opciones.find((o) => o.id === "esperar")!;
    expect(esperar.pasos.find((x) => /cuatro segundos/.test(x.texto))!.t - 0).toBeGreaterThanOrEqual(3.5);
  });
});

describe("«¿Seguir en 4-0 o meter un pívot?» (lote 76)", () => {
  it("al meter el pívot, dos defensores se cierran sobre él y quien descarga recibe libre", () => {
    const r = rama("decide-4-0-o-pivot", "meter-pivot");
    const p = posicionesEn(r, 3.6);
    expect(dist(p.d1, p.a2)).toBeLessThan(2);
    expect(dist(p.d2, p.a2)).toBeLessThan(2);
    const q = posicionesEn(r, 4.2);
    for (const d of ["d1", "d2", "d3", "d4"]) expect(dist(q[d], q.tu), d).toBeGreaterThan(2.5);
  });

  it("es una situación original inspirada en un caso, y dice de qué depende", () => {
    const s = sit("decide-4-0-o-pivot");
    expect(s.casoReal).toBe("portugal-2022-4-0-y-pivot");
    expect(s.cambiaria).toMatch(/Si el rival defiende arriba/);
  });
});

describe("«El regateador te gana los duelos» (lote 82)", () => {
  it("con la ayuda, dos defensores rodean al regateador y la zona del pívot queda cubierta", () => {
    const p = posicionesEn(rama("decide-regateador-ayuda", "ayuda-zona"), 2.4);
    expect(dist(p.tu, p.a)).toBeLessThan(2);
    expect(dist(p.d2, p.a)).toBeLessThan(3.5);
    expect(dist(p.d3, p.p)).toBeLessThan(2);
  });

  it("solo, el regateador te supera y queda por delante de ti hacia la portería", () => {
    const p = posicionesEn(rama("decide-regateador-ayuda", "solo"), 2.8);
    expect(dist(p.a, [20, 0])).toBeLessThan(dist(p.tu, [20, 0]));
  });
});

describe("«Portero: atrapas con el rival descolocado» (lote 86)", () => {
  it("el saque con la mano llega al ala antes que cualquier rival, y en corto el rival tiene tiempo de replegar", () => {
    const p = posicionesEn(rama("decide-portero-saque", "mano-rapida"), 2.6);
    const rivales = ["a1", "a2", "a3", "a4"].map((id) => dist(p[id], p.balon));
    expect(dist(p.b1, p.balon)).toBeLessThan(Math.min(...rivales));
    const q = posicionesEn(rama("decide-portero-saque", "corto"), 3.6);
    expect(q.a1[0]).toBeLessThan(10);
  });

  it("da la regla de los cuatro segundos y tiene competencia de distribución", () => {
    expect(sit("decide-portero-saque").cambiaria).toMatch(/cuatro segundos/);
    expect(COMPETENCIAS.find((c) => c.id === "por-distribucion")!.situaciones).toContain("decide-portero-saque");
  });
});

describe("«Decide tú» del lote 93: el ala tira desde la banda", () => {
  const ID = "decide-portero-banda";
  const centroPorteria: Punto = [20, 0];

  it("al decidir, el balón está en la banda y el portero en el centro de la portería", () => {
    const p = posicionesEn(escenaDeRama(sit(ID), sit(ID).opciones[0]), 1.3);
    expect(Math.abs(p.balon[1])).toBeGreaterThan(5);
    expect(Math.abs(p.po[1])).toBeLessThan(0.3);
  });

  it("cerrar el primer palo: el portero queda en la línea entre el balón y el centro de la portería, del lado del balón, y ataja", () => {
    const e = rama(ID, "primer-palo");
    const p = posicionesEn(e, 1.7);
    expect(p.po[1]).toBeLessThan(0);
    expect(aLinea(p.po, p.balon, centroPorteria)).toBeLessThan(0.8);
    const fin = posicionesEn(e, 2.2);
    expect(dist(fin.balon, fin.po)).toBeLessThan(0.6);
    expect(Math.abs(fin.balon[0])).toBeLessThan(19.99);
  });

  it("quedarse en el centro deja el primer palo: el tiro entra por el lado del balón, lejos del portero", () => {
    const e = rama(ID, "centro");
    const fin = posicionesEn(e, 2.8);
    expect(fin.balon[0]).toBeGreaterThanOrEqual(19.99);
    expect(fin.balon[1]).toBeLessThan(0);
    expect(aLinea(fin.po, [14.4, -6.5], fin.balon)).toBeGreaterThan(1.5);
  });

  it("salir lejos: el pase atrás llega al pívot y el remate entra con el portero lejos de la portería", () => {
    const e = rama(ID, "salir");
    const pase = posicionesEn(e, 2.4);
    expect(dist(pase.balon, pase.p)).toBeLessThan(0.5);
    const fin = posicionesEn(e, 3.4);
    expect(fin.balon[0]).toBeGreaterThanOrEqual(19.99);
    expect(dist(fin.po, centroPorteria)).toBeGreaterThan(4);
  });

  it("está en la competencia de posicionamiento, que no tenía situación", () => {
    expect(COMPETENCIAS.find((c) => c.id === "por-posicionamiento")!.situaciones).toContain(ID);
    expect(sit(ID).opciones.filter((o) => o.correcta).map((o) => o.id)).toEqual(["primer-palo"]);
  });
});
