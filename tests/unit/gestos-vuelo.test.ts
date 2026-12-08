import { describe, expect, it } from "vitest";
import {
  GRAVEDAD, HUESOS, RADIO_BALON, articulaciones, construirPose, contactosEn, estadoGesto, tramosBalon, validarGesto,
  type FotogramaObjeto, type Gesto, type Objeto, type Pose,
} from "@/domain/gestos";

/**
 * Ampliación del modelo de gestos (lote B): contactos con el pecho y el muslo, vuelo del balón con
 * gravedad, amortiguación, bote del balón de futsal y marca visible del punto de contacto.
 */

const de = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const CADERA = HUESOS.muslo + HUESOS.pierna + HUESOS.tobillo;

const dePie = (x = 0): Pose =>
  construirPose({ cadera: [x, CADERA], tronco: 0, tobillos: [[x, HUESOS.tobillo], [x, HUESOS.tobillo]], manos: [[x + 0.06, 0.88], [x + 0.06, 0.88]], ancla: "tobillo:0" });

const conBalon = (objeto: Objeto, extra: Partial<Gesto> = {}): Gesto => ({
  id: "prueba",
  tipo: "gesto",
  vista: "lateral",
  titulo: "Prueba",
  descripcion: "Una persona de pie y un balón.",
  ancho: 6,
  figuras: [{ id: "j", nombre: "Jugador", fotogramas: [{ t: 0, pose: dePie(-1.5), apoyos: ["pie:0", "pie:1"] }] }],
  objetos: [objeto],
  pasos: [{ t: 0, texto: "Empieza." }],
  duracion: 2,
  fuentes: [],
  nivelEvidencia: "P",
  ...extra,
});

const balon = (inicio: [number, number], fotogramas: FotogramaObjeto[], extra: Partial<Objeto> = {}): Objeto => ({
  id: "balon", tipo: "balon", nombre: "Balón", inicio, fotogramas, ...extra,
});

/**
 * Tras caer al suelo en `desde` (instante `t`, velocidades de llegada `vx` y `vyLlega`), el balón bota con e = 0,5,
 * conserva el 80 % de la velocidad horizontal y después rueda frenando hasta pararse.
 */
function boteYFrena(desde: [number, number], t: number, vx: number, vyLlega: number): FotogramaObjeto[] {
  const vy = -0.5 * vyLlega;
  const aire = (2 * vy) / GRAVEDAD;
  const vx2 = 0.8 * vx;
  const tras: [number, number] = [desde[0] + vx2 * aire, RADIO_BALON];
  const frena = 0.4;
  return [
    { t: t + aire, pos: tras, vuelo: true },
    { t: t + aire + frena, pos: [tras[0] + ((0.8 * vx2) / 2) * frena, RADIO_BALON], curva: "sube" },
  ];
}

describe("gestos: pecho y muslo como superficies de contacto", () => {
  it("de pie, el pecho queda delante del eje del tronco y a la altura del esternón", () => {
    const a = articulaciones(dePie());
    expect(a.pecho[0] - a.cadera[0]).toBeGreaterThan(0.08);
    expect(a.pecho[1]).toBeGreaterThan(1.2);
    expect(a.pecho[1]).toBeLessThan(1.45);
  });

  it("el pecho gira con el tronco: echado hacia atrás mira hacia arriba, inclinado del todo mira al suelo", () => {
    const atras = articulaciones({ ...dePie(), tronco: -20 });
    const ejeAtras: [number, number] = [atras.cadera[0] + 0.72 * (atras.hombro[0] - atras.cadera[0]), atras.cadera[1] + 0.72 * (atras.hombro[1] - atras.cadera[1])];
    expect(atras.pecho[1], "la superficie del pecho sube respecto al eje").toBeGreaterThan(ejeAtras[1]);
    const plancha = articulaciones({ ...dePie(), tronco: 90 });
    expect(plancha.pecho[1], "boca abajo, el pecho queda debajo del eje del tronco").toBeLessThan(plancha.cadera[1]);
  });

  it("con el muslo horizontal, su superficie de contacto queda por encima del hueso", () => {
    const a = articulaciones({ ...dePie(), piernas: [{ muslo: 90, rodilla: 90 }, { muslo: 0, rodilla: 0 }] });
    expect(a.muslo[0][1]).toBeGreaterThan(a.cadera[1] + 0.04);
    expect(a.muslo[0][0]).toBeGreaterThan(a.cadera[0] + 0.15);
    expect(a.muslo[0][0]).toBeLessThan(a.rodilla[0][0]);
  });

  it("en una figura en espejo el pecho mira hacia −x", () => {
    const g = conBalon(balon([2, RADIO_BALON], []));
    const espejo: Gesto = { ...g, figuras: [{ ...g.figuras[0], espejo: 0 }] };
    const a = estadoGesto(espejo, 0).figuras.j;
    expect(a.pecho[0]).toBeLessThan(a.cadera[0] - 0.08);
  });
});

describe("gestos: vuelo del balón con gravedad", () => {
  const g = conBalon(balon([1.5, 1], [{ t: 0.8, pos: [-0.5, 1.2], vuelo: true }]));

  it("la trayectoria pasa por los dos extremos y su aceleración vertical es la gravedad", () => {
    expect(de(estadoGesto(g, 0).objetos.balon, [1.5, 1])).toBeLessThan(1e-9);
    expect(de(estadoGesto(g, 0.8).objetos.balon, [-0.5, 1.2])).toBeLessThan(1e-9);
    const h = 0.01;
    for (const t of [0.15, 0.4, 0.65]) {
      const [a, b, c] = [t - h, t, t + h].map((k) => estadoGesto(g, k).objetos.balon);
      expect((a[1] - 2 * b[1] + c[1]) / (h * h), `t=${t}`).toBeCloseTo(-GRAVEDAD, 3);
      expect((c[0] - a[0]) / (2 * h), "velocidad horizontal constante").toBeCloseTo(-2.5, 6);
    }
  });

  it("el balón sube por encima de sus extremos (no es una recta)", () => {
    expect(estadoGesto(g, 0.4).objetos.balon[1]).toBeGreaterThan(1.7);
  });

  it("la velocidad de salida y de llegada de cada tramo sale de la parábola", () => {
    const [tr] = tramosBalon(g.objetos[0]);
    expect(tr.vuelo).toBe(true);
    expect(tr.salida[0]).toBeCloseTo(-2.5, 9);
    expect(tr.salida[1]).toBeCloseTo(0.2 / 0.8 + (GRAVEDAD * 0.8) / 2, 9);
    expect(tr.llegada[1]).toBeCloseTo(tr.salida[1] - GRAVEDAD * 0.8, 9);
  });

  it("un balón lanzado a más de 30 m/s es un error", () => {
    const rapido = conBalon(balon([2.5, 0.5], [{ t: 0.05, pos: [0.5, 0.5], vuelo: true }]));
    expect(validarGesto(rapido).join(" | ")).toMatch(/30 m\/s/);
  });
});

describe("gestos: modo de balón físico", () => {
  it("con balón físico, un balón que cruza el aire en línea recta es un error; con vuelo, no", () => {
    const recta = conBalon(balon([1.5, 1], [{ t: 0.8, pos: [-0.5, 1.2] }]), { balonFisico: true });
    expect(validarGesto(recta).join(" | ")).toMatch(/trayectoria física/);
    // Lote 50: el montaje era dos parábolas pegadas en el aire (la velocidad saltaba de 4,4 a 0,5 m/s) y un balón
    // que caía y se quedaba muerto en el suelo; ahora una sola parábola, un bote y una frenada hasta pararse.
    const vuelo = conBalon(balon([-0.5, 1.2], [{ t: 0.8, pos: [1.5, RADIO_BALON], vuelo: true }, ...boteYFrena([1.5, RADIO_BALON], 0.8, 2.5, -5.29)]), { balonFisico: true });
    expect(validarGesto(vuelo)).toEqual([]);
  });

  it("un balón quieto en el aire sin que nadie lo sujete es un error", () => {
    const flota = conBalon(balon([1, 1.2], [{ t: 1, pos: [1, 1.2] }]), { balonFisico: true });
    expect(validarGesto(flota).join(" | ")).toMatch(/trayectoria física/);
  });

  it("un balón que vuela a través del cuerpo, sin tocarlo como contacto, es un error", () => {
    const atraviesa = conBalon(balon([1.5, 1], [{ t: 0.8, pos: [-2.6, 1.1], vuelo: true }]), { balonFisico: true });
    expect(validarGesto(atraviesa).join(" | ")).toMatch(/atraviesa (el tronco|la cabeza|el brazo|el antebrazo) de jugador/);
  });

  it("rodar por el suelo no necesita vuelo", () => {
    // Lote 50: frena hasta pararse («sube»); un balón que rueda no se detiene en seco.
    const rueda = conBalon(balon([2, RADIO_BALON], [{ t: 1, pos: [0, RADIO_BALON], curva: "sube" }]), { balonFisico: true });
    expect(validarGesto(rueda)).toEqual([]);
  });

  it("el bote del balón de futsal es bajo: de 2 m, el primer bote sube entre 50 y 65 cm (Regla 2)", () => {
    // Caída libre desde 2 m: llega al suelo con vy = −√(2 g h).
    const caida = Math.sqrt((2 * (2 - RADIO_BALON)) / GRAVEDAD);
    const bote = (altura: number) => {
      const subida = Math.sqrt((2 * altura) / GRAVEDAD);
      return conBalon(
        balon([2, 2], [
          { t: caida, pos: [2, RADIO_BALON], vuelo: true },
          { t: caida + 2 * subida, pos: [2, RADIO_BALON], vuelo: true },
        ]),
        { balonFisico: true, duracion: 3 },
      );
    };
    expect(validarGesto(bote(0.57))).toEqual([]);
    expect(validarGesto(bote(1.4)).join(" | "), "un balón que rebota como uno de playa").toMatch(/bote/);
  });
});

describe("gestos: amortiguación y marca de contacto", () => {
  // El balón llega por el aire al pecho; la persona está quieta y el pecho, a esta altura.
  const pecho = articulaciones(dePie(-1.5)).pecho;
  const llega: [number, number] = [pecho[0] + RADIO_BALON, pecho[1]];

  // Lote 50: si el balón cae al suelo, sigue rodando un poco y frena hasta pararse (no se queda muerto al caer).
  const control = (salida: [number, number], t = 0.9): Gesto =>
    conBalon(
      balon([1.8, 1.0], [
        { t: 0.7, pos: llega, vuelo: true, contacto: { figura: "j", punto: "pecho", amortigua: true } },
        { t, pos: salida, vuelo: true },
        ...(salida[1] === RADIO_BALON ? [{ t: t + 0.4, pos: [salida[0] + 0.05, RADIO_BALON] as [number, number], curva: "sube" as const }] : []),
      ]),
      { balonFisico: true },
    );

  it("si el pecho amortigua, el balón sale mucho más lento de lo que llegó", () => {
    const cae = Math.sqrt((2 * (llega[1] - RADIO_BALON)) / GRAVEDAD);
    expect(validarGesto(control([llega[0] + 0.15, RADIO_BALON], 0.7 + cae))).toEqual([]);
    expect(validarGesto(control([1.6, 1.0], 1.0)).join(" | "), "rebota fuerte: no amortigua").toMatch(/amortigua/);
  });

  it("la marca de contacto aparece alrededor del momento del toque, con el nombre de la superficie", () => {
    const cae = Math.sqrt((2 * (llega[1] - RADIO_BALON)) / GRAVEDAD);
    const g = control([llega[0] + 0.15, RADIO_BALON], 0.7 + cae);
    const enToque = contactosEn(g, 0.72);
    expect(enToque).toHaveLength(1);
    expect(enToque[0].nombre).toBe("Pecho");
    expect(de(enToque[0].pos, pecho)).toBeLessThan(1e-6);
    expect(contactosEn(g, 0.1)).toEqual([]);
  });
});
