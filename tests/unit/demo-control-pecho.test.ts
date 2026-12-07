import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { ALTO_VISTA, GRAVEDAD, RADIO_BALON, contactosEn, estadoGesto, tramosBalon, validarGesto } from "@/domain/gestos";
import { gestoPorId } from "@/domain/gestos-datos";

/** Piloto de demostración corporal: lo que la ilustración dice enseñar tiene que ser verdad en los datos. */
const g = gestoPorId("control-pecho")!;
const balon = g.objetos.find((o) => o.tipo === "balon")!;
const tramos = tramosBalon(balon);
const contactoPecho = balon.fotogramas!.find((f) => f.contacto?.punto === "pecho" && f.contacto.amortigua)!;

describe("demostración piloto: control con el pecho", () => {
  it("es válida en modo de balón físico y declara qué muestra y qué no", () => {
    expect(g.balonFisico).toBe(true);
    expect(validarGesto(g)).toEqual([]);
    expect(g.fidelidad!.muestra.length).toBeGreaterThanOrEqual(3);
    expect(g.fidelidad!.noMuestra.join(" ")).toMatch(/tiro/);
  });

  it("la ficha del ejercicio la usa y deja de estar pendiente", () => {
    const ej = EJERCICIOS.find((e) => e.id === "tiro-control-pecho-y-tiro")!;
    expect(ej.multimedia.demos).toContain("control-pecho");
  });

  it("el lanzamiento es suave y alto: parábola de 5 m que sube hasta casi 2 m sin salir de la vista", () => {
    const vuelo = tramos.find((t) => t.vuelo && t.contactoB?.punto === "pecho")!;
    expect(Math.abs(vuelo.b[0] - vuelo.a[0])).toBeGreaterThan(4);
    let cima = 0;
    for (let t = vuelo.desde; t <= vuelo.hasta; t += 0.01) cima = Math.max(cima, estadoGesto(g, t).objetos.balon[1]);
    expect(cima).toBeGreaterThan(1.7);
    expect(cima + RADIO_BALON).toBeLessThan(ALTO_VISTA);
    const llega = Math.hypot(...vuelo.llegada);
    expect(llega, "un lanzamiento con la mano, no un disparo").toBeLessThan(9);
    expect(vuelo.llegada[1], "baja hacia el pecho").toBeLessThan(0);
  });

  it("al amortiguar, el pecho retrocede y baja con el balón", () => {
    const i = balon.fotogramas!.indexOf(contactoPecho);
    const deja = balon.fotogramas![i + 1];
    const [p0, p1] = [contactoPecho.t, deja.t].map((t) => contactosEn(g, t).find((m) => m.punto === "pecho")!.pos);
    expect(p1[0], "hacia atrás (la persona mira hacia +x)").toBeLessThan(p0[0] - 0.05);
    expect(p1[1], "y hacia abajo").toBeLessThan(p0[1] - 0.04);
  });

  it("el balón cae por delante de las rodillas, bota bajo y lo vuelve a tocar el pie antes de pararse", () => {
    // tramos[k] acaba en fotogramas[k] (el primero sale de la posición inicial): la caída acaba en el
    // fotograma siguiente a «deja», dos después del contacto con el pecho.
    const deja = balon.fotogramas!.indexOf(contactoPecho) + 2;
    const caida = tramos[deja];
    expect(caida.contactoA?.punto, "sale del pecho").toBe("pecho");
    expect(caida.vuelo).toBe(true);
    expect(Math.abs(caida.salida[1]), "cae casi sin impulso vertical").toBeLessThan(0.3);
    const bote = tramos[deja + 1];
    const altura = bote.salida[1] ** 2 / (2 * GRAVEDAD);
    const desde = caida.a[1] - RADIO_BALON;
    // Regla 2: de 2 m, el primer bote sube 50-65 cm (25-32,5 %); se admite el mismo orden de magnitud.
    expect(altura / desde).toBeGreaterThan(0.2);
    expect(altura / desde).toBeLessThan(0.36);
    expect(bote.contactoB?.punto).toBe("empeine:0");
  });

  it("al final el balón rueda por el suelo, por delante de quien lo controló", () => {
    const final = estadoGesto(g, g.duracion);
    expect(final.objetos.balon[1]).toBeCloseTo(RADIO_BALON, 6);
    expect(final.objetos.balon[0]).toBeGreaterThan(final.figuras.j.cadera[0]);
  });

  it("la marca de contacto aparece en el pecho y en el empeine, y nunca para la mano de quien lanza", () => {
    expect(contactosEn(g, contactoPecho.t).map((m) => m.nombre)).toEqual(["Pecho"]);
    const toque = balon.fotogramas!.find((f) => f.contacto?.punto === "empeine:0")!;
    expect(contactosEn(g, toque.t).map((m) => m.nombre)).toEqual(["Empeine"]);
    expect(contactosEn(g, 0.6)).toEqual([]);
  });
});

describe("segundo gesto con balón físico: control con el muslo", () => {
  const m = gestoPorId("control-muslo")!;
  const b = m.objetos.find((o) => o.tipo === "balon")!;

  it("es válido, declara qué no muestra y lo usa la ficha de controles aéreos", () => {
    expect(m.balonFisico).toBe(true);
    expect(validarGesto(m)).toEqual([]);
    expect(m.fidelidad!.noMuestra.join(" ")).toMatch(/interior/);
    expect(m.figuras).toHaveLength(1);
    expect(EJERCICIOS.find((e) => e.id === "hab-control-aereo-pared")!.multimedia.demos).toContain("control-muslo");
  });

  it("el balón sube a unos 2 metros y el muslo amortigua: llega rápido y sale lento", () => {
    let cima = 0;
    for (let t = 0; t <= m.duracion; t += 0.01) cima = Math.max(cima, estadoGesto(m, t).objetos.balon[1]);
    expect(cima).toBeGreaterThan(1.9);
    expect(cima).toBeLessThan(2.05);
    const contacto = b.fotogramas!.find((f) => f.contacto?.punto === "muslo:0" && f.contacto.amortigua)!;
    expect(contactosEn(m, contacto.t).map((x) => x.nombre)).toEqual(["Muslo"]);
    const tr = tramosBalon(b);
    const i = tr.findIndex((x) => x.contactoB === contacto.contacto);
    expect(Math.hypot(...tr[i + 1].salida)).toBeLessThan(Math.hypot(...tr[i].llegada) / 2);
  });

  it("en el vuelo el balón pasa claramente por delante de la cabeza (que mira hacia arriba), sin rozarla a la vista", () => {
    const contacto = b.fotogramas!.find((f) => f.contacto?.punto === "muslo:0")!.t;
    for (let t = 0.35; t < contacto; t += 0.01) {
      const s = estadoGesto(m, t);
      const [bx, by] = s.objetos.balon;
      const [cx, cy] = s.figuras.j.cabeza;
      expect(Math.hypot(bx - cx, by - cy), `t=${t.toFixed(2)}`).toBeGreaterThan(0.3);
    }
  });
});
