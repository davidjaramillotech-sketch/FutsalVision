import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { TIRO_SUPERFICIES } from "@/domain/ejercicios-tiro-superficies";
import { FUENTES } from "@/domain/fuentes";

/** Lote 33. Las pruebas generales cubren fichas, geometría y demostraciones. */
describe("lote 33: superficie, altura, pierna menos hábil y control de pecho", () => {
  // Lote 33 dejó dos pendientes por la altura del balón. El lote B (demostraciones corporales) ilustra el
  // control de pecho con un gesto de balón físico; las tres alturas siguen pendientes.
  // Lote 45: «tres alturas», que estaba pendiente, ya tiene ilustración del gesto con balón físico.
  it("añade 4 ejercicios de finalización: dos con esquema y dos (control de pecho y tres alturas) con gesto de balón físico", () => {
    expect(TIRO_SUPERFICIES).toHaveLength(4);
    for (const e of TIRO_SUPERFICIES) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(e.categoria, e.id).toBe("finalizacion");
    }
    const conDemo = TIRO_SUPERFICIES.filter((e) => (e.multimedia.demos ?? []).length > 0).map((e) => e.id);
    expect(conDemo.sort()).toEqual(["tiro-control-pecho-y-tiro", "tiro-empeine-tras-enganche", "tiro-pierna-menos-habil-doble-valor", "tiro-tres-alturas"]);
    const conAltura = ["tiro-control-pecho-y-tiro", "tiro-tres-alturas"];
    for (const id of conAltura) {
      const demo = demoPorId(TIRO_SUPERFICIES.find((x) => x.id === id)!.multimedia.demos![0])!;
      expect(demo.tipo === "gesto" && demo.balonFisico, `${id}: la altura del balón solo se ilustra con altura real`).toBe(true);
    }
    for (const id of conDemo.filter((x) => !conAltura.includes(x))) {
      const e = TIRO_SUPERFICIES.find((x) => x.id === id)!;
      const demo = demoPorId(e.multimedia.demos![0])!;
      expect(demo.tipo, id).toBe("esquema");
      if (demo.tipo !== "esquema") continue;
      expect(demo.requisito, id).toEqual({ campo: e.participantes.minCampo, porteros: e.participantes.minPorteros });
    }
  });

  it("no repite el estímulo de los ejercicios de tiro que ya había", () => {
    const antes = EJERCICIOS.filter((e) => e.categoria === "finalizacion" && !TIRO_SUPERFICIES.includes(e));
    const titulos = new Set(antes.map((e) => e.titulo.toLowerCase()));
    for (const e of TIRO_SUPERFICIES) expect(titulos.has(e.titulo.toLowerCase()), e.id).toBe(false);
    const ids = EJERCICIOS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("la fuente de la FIFA dice que es de fútbol playa y cada fuente citada existe", () => {
    expect(FUENTES.S48.tipo).toContain("fútbol playa");
    expect(FUENTES.S48.url).toContain("fifatrainingcentre.com");
    for (const e of TIRO_SUPERFICIES) for (const id of e.fuentes) expect(FUENTES[id], `${e.id}: ${id}`).toBeDefined();
  });

  it("los tiros altos avisan de no tener a nadie delante de la portería", () => {
    const alturas = TIRO_SUPERFICIES.find((e) => e.id === "tiro-tres-alturas")!;
    expect(alturas.riesgos.map((r) => r.precaucion).join(" ")).toMatch(/Sin portero ni nadie delante/);
  });
});
