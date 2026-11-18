import { describe, expect, it } from "vitest";
import { HUESOS, articulaciones, construirPose, estadoGesto, validarGesto, type Gesto, type Pose } from "@/domain/gestos";

const de = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** De pie, firme: cadera a la altura que dan muslo + pierna + tobillo sobre el suelo. */
const dePie = (x = 0): Pose => ({
  raiz: [x, HUESOS.muslo + HUESOS.pierna + HUESOS.tobillo],
  tronco: 0,
  piernas: [{ muslo: 0, rodilla: 0 }, { muslo: 0, rodilla: 0 }],
  brazos: [{ brazo: 0, codo: 10 }, { brazo: 0, codo: 10 }],
});

const base = (): Gesto => ({
  id: "prueba",
  tipo: "gesto",
  vista: "lateral",
  titulo: "Prueba",
  descripcion: "Una persona de pie que se agacha.",
  ancho: 3,
  figuras: [
    {
      id: "j",
      nombre: "Jugador",
      fotogramas: [
        { t: 0, pose: dePie(), apoyos: ["pie:0", "pie:1"] },
        {
          t: 1,
          pose: { ...dePie(), ancla: "tobillo:0", raiz: [0.0, HUESOS.tobillo], tronco: 35, piernas: [{ muslo: 75, rodilla: 105 }, { muslo: 75, rodilla: 105 }] },
          apoyos: ["pie:0", "pie:1"],
        },
      ],
    },
  ],
  objetos: [],
  pasos: [{ t: 0, texto: "De pie." }, { t: 0.5, texto: "Baja." }],
  duracion: 1.5,
  fuentes: [],
  nivelEvidencia: "P",
});

describe("gestos: cinemática", () => {
  it("de pie, los pies apoyan en el suelo y la cabeza queda a la altura de una persona adulta", () => {
    const a = articulaciones(dePie());
    for (const i of [0, 1]) {
      expect(a.talon[i][1]).toBeCloseTo(0, 5);
      expect(a.punta[i][1]).toBeCloseTo(0, 5);
    }
    expect(a.cabeza[1]).toBeGreaterThan(1.6);
    expect(a.cabeza[1]).toBeLessThan(1.8);
  });

  it("los huesos nunca cambian de longitud, en ninguna postura ni a mitad de una transición", () => {
    const g = base();
    for (let t = 0; t <= g.duracion; t += 0.05) {
      const a = estadoGesto(g, t).figuras.j;
      expect(de(a.cadera, a.rodilla[0])).toBeCloseTo(HUESOS.muslo, 6);
      expect(de(a.rodilla[0], a.tobillo[0])).toBeCloseTo(HUESOS.pierna, 6);
      expect(de(a.cadera, a.hombro)).toBeCloseTo(HUESOS.tronco, 6);
      expect(de(a.hombro, a.codo[1])).toBeCloseTo(HUESOS.brazo, 6);
      expect(de(a.codo[1], a.mano[1])).toBeCloseTo(HUESOS.antebrazo, 6);
    }
  });

  it("con un ancla, ese punto no se mueve durante la transición (el pie no resbala)", () => {
    const g = base();
    const inicio = estadoGesto(g, 0).figuras.j.tobillo[0];
    for (let t = 0; t <= 1; t += 0.1) {
      const tob = estadoGesto(g, t).figuras.j.tobillo[0];
      expect(de(tob, inicio), `t=${t.toFixed(1)}`).toBeLessThan(1e-6);
    }
  });

  it("la rodilla flexionada lleva la pierna hacia atrás y el codo flexionado lleva el antebrazo hacia delante", () => {
    const a = articulaciones({ ...dePie(), piernas: [{ muslo: 90, rodilla: 90 }, { muslo: 0, rodilla: 0 }], brazos: [{ brazo: 0, codo: 90 }, { brazo: 0, codo: 0 }] });
    expect(a.rodilla[0][0]).toBeGreaterThan(a.cadera[0] + 0.4); // muslo horizontal hacia delante
    expect(a.tobillo[0][1]).toBeLessThan(a.rodilla[0][1] - 0.4); // pierna vertical hacia abajo
    expect(a.mano[0][0]).toBeGreaterThan(a.codo[0][0] + 0.2); // antebrazo hacia delante
  });
});

describe("gestos: posturas a partir de puntos (cinemática inversa)", () => {
  it("lleva el tobillo y la mano exactamente al punto pedido, con la rodilla hacia delante y el codo hacia atrás", () => {
    const pose = construirPose({ cadera: [0, 0.6], tronco: 30, tobillos: [[0.15, 0.08], [0.1, 0.08]], manos: [[0.6, 1.0], [0.5, 0.6]] });
    const a = articulaciones(pose);
    expect(de(a.tobillo[0], [0.15, 0.08])).toBeLessThan(1e-6);
    expect(de(a.mano[0], [0.6, 1.0])).toBeLessThan(1e-6);
    expect(a.rodilla[0][0], "la rodilla queda por delante de la línea cadera-tobillo").toBeGreaterThan(0.15);
    expect(pose.piernas[0].rodilla).toBeGreaterThan(0);
    expect(pose.brazos[1].codo).toBeGreaterThanOrEqual(0);
  });

  it("un punto inalcanzable es un error al escribir la postura, no una figura estirada", () => {
    expect(() => construirPose({ cadera: [0, 1.2], tronco: 0, tobillos: [[0, 0.08], [0, 0.08]], manos: [[0, 0.9], [0, 0.9]] })).toThrow(/inalcanzable/);
  });

  it("con ancla, la raíz es la posición de ese punto y la figura queda donde se pidió", () => {
    const pose = construirPose({ cadera: [0, 0.95], tronco: 0, tobillos: [[0, 0.08], [0, 0.08]], manos: [[0.05, 0.92], [0.05, 0.92]], ancla: "tobillo:0" });
    expect(pose.ancla).toBe("tobillo:0");
    expect(de(pose.raiz, [0, 0.08])).toBeLessThan(1e-6);
    expect(de(articulaciones(pose).cadera, [0, 0.95])).toBeLessThan(1e-6);
  });

  it("en vista frontal las caderas y los hombros se separan y giran con el tronco", () => {
    const pose = construirPose({ cadera: [0, 0.95], tronco: 0, tobillos: [[-0.12, 0.08], [0.12, 0.08]], manos: [[-0.25, 0.9], [0.25, 0.9]], vista: "frontal" });
    const a = articulaciones(pose, "frontal");
    expect(a.rodilla[0][0], "pierna derecha a la izquierda de la imagen").toBeLessThan(0);
    expect(a.rodilla[1][0]).toBeGreaterThan(0);
    const tumbado = articulaciones({ ...pose, tronco: -80 }, "frontal");
    expect(tumbado.rodilla[0][1], "de lado, la cadera derecha queda debajo").toBeLessThan(tumbado.rodilla[1][1]);
  });

  it("una figura en espejo mira hacia −x sin cambiar sus ángulos", () => {
    const g = base();
    const espejo: Gesto = { ...g, figuras: [{ ...g.figuras[0], espejo: 0 }] };
    const normal = estadoGesto(g, 1).figuras.j;
    const reflejada = estadoGesto(espejo, 1).figuras.j;
    expect(reflejada.rodilla[0][0]).toBeCloseTo(-normal.rodilla[0][0], 6);
    expect(reflejada.rodilla[0][1]).toBeCloseTo(normal.rodilla[0][1], 6);
    expect(validarGesto(espejo)).toEqual([]);
  });
});

describe("gestos: validación", () => {
  it("un gesto correcto no tiene errores", () => {
    expect(validarGesto(base())).toEqual([]);
  });

  it("detecta articulaciones fuera de rango, el cuerpo bajo el suelo, apoyos que no tocan y tiempos mal puestos", () => {
    const g = base();
    const conPose = (pose: Pose, apoyos: string[] = []): Gesto => ({
      ...g,
      figuras: [{ ...g.figuras[0], fotogramas: [g.figuras[0].fotogramas[0], { t: 1, pose, apoyos: apoyos as never }] }],
    });
    const casos: [string, Gesto, RegExp][] = [
      ["rodilla al revés", conPose({ ...dePie(), piernas: [{ muslo: 0, rodilla: -20 }, { muslo: 0, rodilla: 0 }] }), /rodilla/],
      ["codo al revés", conPose({ ...dePie(), brazos: [{ brazo: 0, codo: -30 }, { brazo: 0, codo: 0 }] }), /codo/],
      ["cadera imposible", conPose({ ...dePie(), piernas: [{ muslo: -80, rodilla: 0 }, { muslo: 0, rodilla: 0 }] }), /cadera/],
      ["bajo el suelo", conPose({ ...dePie(), raiz: [0, 0.6] }), /suelo/],
      ["apoyo en el aire", conPose({ ...dePie(), raiz: [0, 1.3] }, ["pie:0"]), /apoyo/],
      ["fuera de la vista", conPose(dePie(2)), /fuera de la vista/],
      ["tiempos", { ...g, figuras: [{ ...g.figuras[0], fotogramas: [...g.figuras[0].fotogramas].reverse() }] }, /orden|empezar en 0/],
      ["larga", { ...g, duracion: 12 }, /10 s/],
    ];
    for (const [nombre, gesto, patron] of casos) expect(validarGesto(gesto).join(" | "), nombre).toMatch(patron);
  });

  it("un balón que debe tocar un pie lo toca, y si no, es un error", () => {
    const g = base();
    const toque = (y: number): Gesto => ({
      ...g,
      objetos: [{ id: "balon", tipo: "balon", nombre: "Balón", inicio: [0.3, 0.11], fotogramas: [{ t: 0.5, pos: [0.3, y], contacto: { figura: "j", punto: "punta:0" } }] }],
    });
    // En t=0,5 la figura está a medio agacharse; el balón se coloca junto a la punta del pie.
    const punta = estadoGesto(g, 0.5).figuras.j.punta[0];
    const cerca: Gesto = {
      ...g,
      objetos: [{ id: "balon", tipo: "balon", nombre: "Balón", inicio: [0.4, 0.11], fotogramas: [{ t: 0.5, pos: [punta[0] + 0.11, 0.11], contacto: { figura: "j", punto: "punta:0" } }] }],
    };
    expect(validarGesto(cerca)).toEqual([]);
    expect(validarGesto(toque(1.2)).join(" | ")).toMatch(/contacto/);
  });
});
