import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { GRAVEDAD, RADIO_BALON, contactosEn, estadoGesto, tramosBalon, validarGesto, visibleEn } from "@/domain/gestos";
import { gestoPorId } from "@/domain/gestos-datos";
import { DISTANCIA_PORTERIA } from "@/domain/gestos-tiro";

/** Lote 45: lo que la ilustración de «Tres alturas» dice enseñar tiene que ser verdad en los datos. */
const g = gestoPorId("tiro-tres-alturas")!;
const balones = g.objetos.filter((o) => o.tipo === "balon");
/** Golpeo de cada balón: instante, contacto marcado y tramo de salida. */
const tiros = balones.map((o) => {
  const golpe = o.fotogramas!.find((f) => f.contacto?.punto === "empeine:0")!;
  const salida = tramosBalon(o).find((tr) => tr.desde === golpe.t)!;
  const marca = contactosEn(g, golpe.t).find((m) => m.objeto === o.id)!;
  return { o, golpe, salida, marca };
});
/** Altura del centro del balón al llegar a la línea de gol, siguiendo el mismo vuelo (o rodando). */
const enPorteria = ({ salida }: (typeof tiros)[number]) => {
  if (!salida.vuelo) return salida.a[1];
  const s = DISTANCIA_PORTERIA / salida.salida[0];
  return salida.a[1] + salida.salida[1] * s - (GRAVEDAD * s * s) / 2;
};
const angulo = ({ salida }: (typeof tiros)[number]) => (Math.atan2(salida.salida[1], salida.salida[0]) * 180) / Math.PI;

describe("demostración: tres alturas de tiro", () => {
  it("es válida con balón físico, tres balones y dice qué no muestra (la portería, a 8 m)", () => {
    expect(validarGesto(g)).toEqual([]);
    expect(g.balonFisico).toBe(true);
    expect(balones.map((o) => o.huella)).toEqual(["Rasa", "Media", "Alta"]);
    expect(g.fidelidad!.noMuestra.join(" ")).toMatch(/portería/);
    expect(EJERCICIOS.find((e) => e.id === "tiro-tres-alturas")!.multimedia.demos).toEqual(["tiro-tres-alturas"]);
  });

  it("cuanto más abajo golpea el empeine, más sube el balón al salir", () => {
    const zonas = tiros.map((x) => x.marca.zona[1]);
    expect(zonas[0]).toBeCloseTo(0, 6);
    expect(zonas[1]).toBeLessThan(zonas[0] - 0.2);
    expect(zonas[2]).toBeLessThan(zonas[1] - 0.1);
    const angulos = tiros.map(angulo);
    expect(angulos[0]).toBeCloseTo(0, 6);
    expect(angulos[1]).toBeGreaterThan(12);
    expect(angulos[2]).toBeGreaterThan(angulos[1] + 8);
  });

  it("a 8 metros, la rasa llega por el suelo, la media a 1 m y la alta por debajo del larguero, como dicen los pasos", () => {
    const [rasa, media, alta] = tiros.map(enPorteria);
    expect(rasa).toBeCloseTo(RADIO_BALON, 6);
    expect(media).toBeGreaterThan(0.75);
    expect(media).toBeLessThan(1.25);
    expect(alta).toBeGreaterThan(1.45);
    expect(alta + RADIO_BALON, "entra por debajo del larguero (2 m)").toBeLessThan(2);
    const texto = g.pasos.map((p) => p.texto).join(" ");
    expect(texto).toContain(`a 8 metros pasaría a ${media.toFixed(1).replace(".", ",")} m`);
    expect(texto).toContain(`a 8 metros pasaría a ${alta.toFixed(1).replace(".", ",")} m`);
  });

  it("son tiros colocados, no disparos: entre 10 y 16 m/s al salir", () => {
    // [H] Orden de magnitud de un tiro colocado a 8 m; no es una medición.
    for (const x of tiros) {
      const v = Math.hypot(...x.salida.salida);
      expect(v, x.o.id).toBeGreaterThan(10);
      expect(v, x.o.id).toBeLessThan(16);
    }
  });

  it("el pie de apoyo está junto al balón en cada golpeo y el cuerpo va más encima del balón en la rasa que en la alta", () => {
    const hombroDelante = tiros.map(({ golpe }) => {
      const a = estadoGesto(g, golpe.t).figuras.j;
      expect(Math.abs(a.tobillo[1][0] - golpe.pos[0]), "pie de apoyo junto al balón").toBeLessThan(0.2);
      return a.hombro[0] - a.cadera[0];
    });
    expect(hombroDelante[0]).toBeGreaterThan(hombroDelante[2] + 0.08);
  });

  it("cada balón se coloca cuando el anterior ya salió y al final se ven las tres huellas, ningún balón", () => {
    for (let i = 1; i < balones.length; i++) expect(balones[i].aparece!).toBeGreaterThanOrEqual(balones[i - 1].desaparece!);
    expect(balones.filter((o) => visibleEn(o, g.duracion))).toHaveLength(0);
    // Mientras está a la vista, solo hay un balón cada vez.
    for (let t = 0; t <= g.duracion; t += 0.05) expect(balones.filter((o) => visibleEn(o, t)).length, `t=${t.toFixed(2)}`).toBeLessThanOrEqual(1);
  });
});

describe("varios balones en una ilustración", () => {
  it("la validación limita a tres balones y no deja mover un balón antes de que aparezca", () => {
    const [b] = balones;
    const cuatro = { ...g, objetos: [0, 1, 2, 3].map((i) => ({ ...b, id: `b${i}` })) };
    expect(validarGesto(cuatro).join(" ")).toMatch(/Como mucho 3 balones/);
    const pronto = { ...g, objetos: [{ ...balones[1], aparece: balones[1].fotogramas![0].t + 0.1 }] };
    expect(validarGesto(pronto).join(" ")).toMatch(/se mueve antes de aparecer/);
  });
});
