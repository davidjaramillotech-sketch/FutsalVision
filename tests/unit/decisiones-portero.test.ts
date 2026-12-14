import { describe, expect, it } from "vitest";
import { COMPETENCIAS } from "@/domain/competencias";
import { SITUACIONES, escenaDeRama } from "@/domain/decisiones";
import { EJERCICIOS } from "@/domain/ejercicios";
import { posicionesEn, type Punto } from "@/domain/escenas";

/** Lote 111: «Decide tú» de portero. Lo que enseña cada una tiene que verse en la escena. */
const sit = (id: string) => SITUACIONES.find((s) => s.id === id)!;
const rama = (id: string, op: string) => escenaDeRama(sit(id), sit(id).opciones.find((o) => o.id === op)!);
const dist = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const IDS = ["decide-portero-segundo-palo", "decide-portero-rechace", "decide-portero-cruz"];

describe("«Decide tú» de portero (lote 111)", () => {
  it("existen, con una sola opción correcta, en las competencias de portero que no tenían ninguna", () => {
    for (const id of IDS) {
      expect(sit(id), id).toBeDefined();
      expect(sit(id).opciones.filter((o) => o.correcta).length, id).toBe(1);
      expect(sit(id).base.fuentes, id).toContain("S4");
      expect(sit(id).base.nivelEvidencia, id).toBe("P");
    }
    const de = (c: string) => COMPETENCIAS.find((x) => x.id === c)!.situaciones ?? [];
    expect(de("por-desplazamientos")).toEqual(["decide-portero-segundo-palo"]);
    expect(de("por-blocaje")).toEqual(["decide-portero-rechace", "decide-portero-cruz"]);
  });

  it("no repiten las situaciones de portero que ya había", () => {
    const previas = SITUACIONES.filter((s) => s.id.startsWith("decide-portero") && !IDS.includes(s.id));
    for (const s of SITUACIONES.filter((x) => IDS.includes(x.id))) for (const p of previas) expect(s.pregunta).not.toBe(p.pregunta);
  });

  it("segundo palo: al decidir el balón va hacia el pívot; desplazándote llegas antes del remate, quedándote o saliendo entra", () => {
    const s = sit("decide-portero-segundo-palo");
    const ahora = posicionesEn(s.base, s.base.duracion);
    expect(ahora.po[1]).toBeLessThan(0); // cubría el primer palo
    // El pase ya ha salido del ala y viaja hacia el pívot.
    const alPasar = posicionesEn(s.base, 1.2);
    expect(dist(ahora.balon, ahora.p)).toBeLessThan(dist(alPasar.balon, ahora.p) - 3);
    expect(dist(ahora.balon, ahora.a)).toBeGreaterThan(3);
    const bien = posicionesEn(rama(s.id, "lateral"), 1.85);
    expect(bien.po[1]).toBeGreaterThan(0.5); // ya está en el segundo palo
    expect(bien.po[0]).toBeGreaterThan(18.5); // sin salir de la portería
    for (const op of ["quedarse", "salir"]) {
      const r = rama(s.id, op);
      const fin = posicionesEn(r, r.duracion);
      expect(fin.balon[0], op).toBeGreaterThanOrEqual(20);
      expect(dist(fin.po, fin.balon), op).toBeGreaterThan(1.2);
    }
  });

  it("rechace: desviando, el balón acaba lejos del centro y del segundo atacante; atrapando o despejando al frente, cae en el centro", () => {
    const s = "decide-portero-rechace";
    const banda = rama(s, "banda");
    const fin = posicionesEn(banda, banda.duracion);
    expect(Math.abs(fin.balon[1])).toBeGreaterThan(8);
    expect(dist(fin.balon, fin.p)).toBeGreaterThan(6);
    const suelto = posicionesEn(rama(s, "atrapar"), 1.7);
    expect(Math.abs(suelto.balon[1])).toBeLessThan(3);
    expect(dist(suelto.balon, suelto.p)).toBeLessThan(1);
    const centro = posicionesEn(rama(s, "centro"), 1.75);
    expect(Math.abs(centro.balon[1])).toBeLessThan(3);
    expect(dist(centro.balon, centro.a)).toBeLessThan(1);
  });

  it("cruz: esperando en la portería el remate te da; saliendo te pilla lejos de la línea y pasa a tu lado", () => {
    const s = "decide-portero-cruz";
    const r = rama(s, "cruz");
    const fin = posicionesEn(r, r.duracion);
    expect(fin.po[0]).toBeGreaterThan(18.5);
    expect(dist(fin.balon, fin.po)).toBeLessThan(0.5);
    const salir = rama(s, "salir");
    expect(posicionesEn(salir, 1.45).po[0]).toBeLessThan(18);
    expect(posicionesEn(salir, salir.duracion).balon[0]).toBeGreaterThanOrEqual(20);
    // La distancia del remate es la de la ficha de «La cruz» (4–5 m).
    const golpeo = posicionesEn(sit(s).base, sit(s).base.duracion);
    expect(dist(golpeo.r, golpeo.po)).toBeGreaterThan(3);
    expect(dist(golpeo.r, golpeo.po)).toBeLessThan(5);
  });

  it("cada decisión se apoya en una ficha que existe y la practica", () => {
    for (const id of ["por-segundo-palo-pase", "por-desvio-banda", "por-cruz", "por-apertura-x"]) expect(EJERCICIOS.some((e) => e.id === id), id).toBe(true);
  });
});
