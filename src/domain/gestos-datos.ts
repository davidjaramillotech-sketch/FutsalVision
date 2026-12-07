import type { Punto } from "./escenas";
import {
  HUESOS, RADIO_BALON, articulaciones, construirPose, punto, type FotogramaPose, type Gesto, type Pose, type PosturaPorPuntos,
  type PuntoCuerpo,
} from "./gestos";
import { GESTOS_TIRO } from "./gestos-tiro";
import { GESTOS_CONTROL_AEREO } from "./gestos-control-aereo";
import { GESTOS_PORTERO } from "./gestos-portero";
import { GESTOS_RECUPERACION } from "./gestos-recuperacion";

/**
 * Ilustraciones del gesto. Las posturas se escriben por puntos (dónde quedan la cadera, los tobillos y
 * las manos) y la cinemática inversa calcula los ángulos; `validarGesto` comprueba rangos articulares,
 * suelo, apoyos y contactos con el balón. Son ilustraciones esquemáticas de práctica de campo [P], sin
 * revisión de un entrenador titulado: muestran la postura y el orden, no sustituyen a una corrección en
 * persona.
 *
 * Vista lateral: la persona mira hacia +x y [0] es la pierna o el brazo cercano a la cámara.
 * Vista frontal: la persona mira a la cámara y [0] es su lado derecho, a la izquierda de la imagen.
 */

const CADERA_DE_PIE = HUESOS.muslo + HUESOS.pierna + HUESOS.tobillo;
const TOBILLO = HUESOS.tobillo;
const AMBOS = ["pie:0", "pie:1"] as NonNullable<FotogramaPose["apoyos"]>;

const dePie = (x = 0, extra: Partial<PosturaPorPuntos> = {}): Pose =>
  construirPose({
    cadera: [x, CADERA_DE_PIE],
    tronco: 0,
    tobillos: [[x, TOBILLO], [x, TOBILLO]],
    manos: [[x + 0.06, 0.88], [x + 0.06, 0.88]],
    ancla: "tobillo:0",
    ...extra,
  });

/** Centro del balón apoyado en un punto del cuerpo, desplazado (dx, dy) desde ese punto. */
const junto = (pose: Pose, p: PuntoCuerpo, dx: number, dy: number, vista: "lateral" | "frontal" = "lateral"): Punto => {
  const q = punto(articulaciones(pose, vista), p);
  return [q[0] + dx, q[1] + dy];
};

// ── Fuerza con peso corporal ──

const sentadillaAbajo = construirPose({
  cadera: [-0.19, 0.47],
  tronco: 40,
  tobillos: [[0, TOBILLO], [0, TOBILLO]],
  manos: [[0.75, 0.88], [0.75, 0.88]],
  ancla: "tobillo:0",
});

const zancadaPaso = construirPose({
  cadera: [-0.1, 0.88],
  tronco: 3,
  tobillos: [[0, TOBILLO], [-0.45, 0.22]],
  pies: [0, 20],
  manos: [[-0.05, 0.8], [-0.05, 0.8]],
  ancla: "tobillo:0",
});

const zancadaAbajo = construirPose({
  cadera: [-0.4, 0.553],
  tronco: 5,
  tobillos: [[0, TOBILLO], [-0.904, 0.18]],
  pies: [0, 60],
  manos: [[-0.3, 0.46], [-0.3, 0.46]],
  ancla: "tobillo:0",
});

/** Plancha sobre antebrazos: el codo, bajo el hombro, se queda quieto en el suelo. */
const hombroPlancha: Punto = [0, 0.04 + HUESOS.brazo];
const plancha = (tronco: number, tobillo: Punto): Pose => {
  const r = (tronco * Math.PI) / 180;
  return construirPose({
    cadera: [hombroPlancha[0] - Math.sin(r) * HUESOS.tronco, hombroPlancha[1] - Math.cos(r) * HUESOS.tronco],
    tronco,
    tobillos: [tobillo, tobillo],
    pies: [80, 80],
    manos: [[HUESOS.antebrazo, 0.04], [HUESOS.antebrazo, 0.04]],
    ancla: "codo:0",
  });
};
const planchaRodillas = plancha(72.5, [-1.33, 0.17]);
const planchaCompleta = plancha(83, [-1.379, 0.171]);

// ── Saltos y aterrizajes ──

const saltoPreparacion = construirPose({
  cadera: [-0.1, 0.7],
  tronco: 30,
  tobillos: [[0.02, TOBILLO], [0.02, TOBILLO]],
  manos: [[-0.3, 0.8], [-0.3, 0.8]],
  ancla: "tobillo:0",
});
const saltoDespegue = construirPose({
  cadera: [0.1, 1.04],
  tronco: 5,
  tobillos: [[0.126, 0.177], [0.126, 0.177]],
  pies: [45, 45],
  manos: [[0.17, 2.07], [0.17, 2.07]],
  ancla: "punta:0",
});
const saltoVuelo = construirPose({
  cadera: [0.1, 1.25],
  tronco: 3,
  tobillos: [[0.11, 0.42], [0.11, 0.42]],
  pies: [35, 35],
  manos: [[0.5, 2.06], [0.5, 2.06]],
});
const saltoContacto = construirPose({
  cadera: [0.08, 1.03],
  tronco: 8,
  tobillos: [[0.126, 0.177], [0.126, 0.177]],
  pies: [45, 45],
  manos: [[0.62, 1.55], [0.62, 1.55]],
  ancla: "punta:0",
});
const saltoAterrizaje = construirPose({
  cadera: [-0.15, 0.68],
  tronco: 32,
  tobillos: [[0.02, TOBILLO], [0.02, TOBILLO]],
  manos: [[0.62, 1.02], [0.62, 1.02]],
  ancla: "tobillo:0",
});

const frontal = (o: Omit<PosturaPorPuntos, "vista">): Pose => construirPose({ ...o, vista: "frontal" });

const lateralDosPies = frontal({
  cadera: [0.3, 0.945],
  tronco: 0,
  tobillos: [[0.18, 0.085], [0.42, 0.085]],
  manos: [[0.0, 0.95], [0.6, 0.95]],
  ancla: "tobillo:0",
});
const lateralImpulso = frontal({
  cadera: [0.3, 0.8],
  tronco: 0,
  tobillos: [[0.18, 0.085], [0.42, 0.085]],
  manos: [[-0.05, 0.95], [0.65, 0.95]],
  ancla: "tobillo:0",
});
const lateralVuelo = frontal({
  cadera: [0.0, 1.0],
  tronco: 0,
  tobillos: [[-0.14, 0.27], [0.12, 0.3]],
  manos: [[-0.45, 1.25], [0.45, 1.25]],
});
const lateralContacto = frontal({
  cadera: [-0.3, 0.9],
  tronco: -2,
  tobillos: [[-0.33, 0.08], [-0.1, 0.35]],
  manos: [[-0.75, 1.15], [0.12, 1.15]],
  ancla: "tobillo:0",
});
const lateralUnaPierna = frontal({
  cadera: [-0.3, 0.76],
  tronco: -3,
  tobillos: [[-0.33, 0.08], [-0.1, 0.33]],
  manos: [[-0.75, 1.15], [0.12, 1.15]],
  ancla: "tobillo:0",
});

// ── Dominio de balón ──

const toquesListo = (apoyo: 0 | 1) =>
  construirPose({
    cadera: [0, 0.93],
    tronco: 5,
    tobillos: [[0.02, TOBILLO], [-0.04, TOBILLO]],
    manos: [[0.22, 0.95], [-0.15, 0.95]],
    ancla: `tobillo:${apoyo}`,
  });
const toque = (pie: 0 | 1) =>
  construirPose({
    cadera: [pie === 0 ? -0.02 : 0, 0.92],
    tronco: 5,
    tobillos: pie === 0 ? [[0.42, 0.22], [-0.04, TOBILLO]] : [[0.02, TOBILLO], [0.44, 0.22]],
    pies: pie === 0 ? [8, 0] : [0, 8],
    manos: [[0.22, 0.95], [-0.15, 0.95]],
    ancla: `tobillo:${pie === 0 ? 1 : 0}`,
  });
const toque0 = toque(0);
const toque1 = toque(1);
const contactoToque0 = junto(toque0, "empeine:0", 0, 0.12);
const contactoToque1 = junto(toque1, "empeine:1", 0, 0.12);

// Suela: el balón quieto delante; la planta se apoya encima (su centro, a 22 cm del suelo).
const BALON_SUELA: Punto = [0.3, RADIO_BALON];
const suela = (tob0: Punto, tob1: Punto, cadera: Punto = [-0.01, 0.92], pies: [number, number] = [0, 0]) =>
  construirPose({ cadera, tronco: 5, tobillos: [tob0, tob1], pies, manos: [[0.18, 0.95], [-0.1, 0.95]] });
const suelaListo = suela([0.04, TOBILLO], [-0.06, TOBILLO]);
// Solo la parte delantera del pie sobre el balón, sin cargar el peso.
const suelaPisa0 = suela([0.22, 0.35], [-0.06, TOBILLO], undefined, [25, 0]);
const suelaPisa1 = suela([0.04, TOBILLO], [0.22, 0.35], undefined, [0, 25]);
const suelaArrastre = suela([-0.01, 0.3], [-0.06, TOBILLO], [-0.06, 0.91], [5, 0]);
const suelaDetras = suela([-0.12, 0.13], [-0.06, TOBILLO], [-0.04, 0.91]);

// ── Portero: blocajes ──

const porteroEspera = construirPose({
  cadera: [0, 0.82],
  tronco: 18,
  tobillos: [[0.12, TOBILLO], [-0.08, TOBILLO]],
  manos: [[0.42, 0.92], [0.38, 0.92]],
  ancla: "tobillo:0",
});
const porteroBajando = construirPose({
  cadera: [-0.03, 0.62],
  tronco: 35,
  tobillos: [[0.12, TOBILLO], [-0.35, 0.3]],
  pies: [0, 70],
  manos: [[0.45, 0.45], [0.42, 0.55]],
  ancla: "tobillo:0",
});
// La rodilla de atrás se apoya junto al talón del pie adelantado: así no queda hueco entre las piernas.
const porteroRodilla = construirPose({
  cadera: [0, 0.48],
  tronco: 55,
  tobillos: [[0.12, 0.105], [-0.37, 0.17]],
  pies: [10, 70],
  manos: [[0.45, 0.14], [0.45, 0.25]],
  ancla: "tobillo:0",
});
const porteroPecho = construirPose({
  cadera: [0, 0.86],
  tronco: 8,
  tobillos: [[0.12, TOBILLO], [-0.08, TOBILLO]],
  manos: [[0.24, 1.22], [0.22, 1.0]],
  ancla: "tobillo:0",
});
const porteroDevuelve = construirPose({
  cadera: [0.02, 0.88],
  tronco: 10,
  tobillos: [[0.12, TOBILLO], [-0.08, TOBILLO]],
  manos: [[0.72, 1.2], [0.2, 1.0]],
  ancla: "tobillo:0",
});
const balonRaso = junto(porteroRodilla, "mano:0", 0.12, -0.03);
const balonPecho = junto(porteroPecho, "mano:0", 0.03, -0.1);

// ── Vuelta a la calma: estiramientos ──

const gemelo = construirPose({
  cadera: [-0.115, 0.86],
  tronco: 12,
  tobillos: [[0.2, TOBILLO], [-0.5, TOBILLO]],
  manos: [[-0.08, 0.92], [-0.12, 0.92]],
  ancla: "tobillo:1",
});
const cuadriceps = construirPose({
  cadera: [0.18, 0.94],
  tronco: 0,
  tobillos: [[0.2, TOBILLO], [-0.035, 0.872]],
  pies: [0, 180],
  manos: [[0.4, 0.95], [-0.03, 0.87]],
  ancla: "tobillo:0",
});
const cuadricepsBaja = construirPose({
  cadera: [0.18, 0.94],
  tronco: 0,
  tobillos: [[0.2, TOBILLO], [0.02, 0.32]],
  pies: [0, 40],
  manos: [[0.36, 0.95], [0.1, 0.9]],
  ancla: "tobillo:0",
});
const isquio = construirPose({
  cadera: [0.08, 0.84],
  tronco: 40,
  tobillos: [[0.525, 0.095], [0.2, TOBILLO]],
  pies: [-20, 0],
  manos: [[0.36, 0.62], [0.36, 0.62]],
  ancla: "tobillo:1",
});

const aductoresCentro = frontal({
  cadera: [0.04, 0.84],
  tronco: 0,
  tobillos: [[-0.42, TOBILLO], [0.5, TOBILLO]],
  manos: [[-0.2, 0.86], [0.28, 0.86]],
  ancla: "tobillo:0",
});
const aductoresDerecha = frontal({
  cadera: [-0.2, 0.68],
  tronco: -4,
  rodillas: [[-0.42, 0.4], undefined],
  tobillos: [[-0.42, TOBILLO], [0.5, TOBILLO]],
  manos: [[-0.42, 0.72], [-0.02, 0.74]],
  ancla: "tobillo:0",
});
const aductoresIzquierda = frontal({
  cadera: [0.28, 0.68],
  tronco: 4,
  rodillas: [undefined, [0.5, 0.4]],
  tobillos: [[-0.42, TOBILLO], [0.5, TOBILLO]],
  manos: [[0.1, 0.74], [0.5, 0.72]],
  ancla: "tobillo:0",
});

// ── Ampliación: núcleo (tumbado boca arriba y a cuatro patas) ──

/** Hombros en el suelo, cabeza hacia −x: el ancla en el hombro evita que el tronco resbale. */
const HOMBRO_SUELO: Punto = [-0.52, 0.08];
const tumbado = (o: Omit<PosturaPorPuntos, "ancla">): Pose => construirPose({ ...o, ancla: "hombro" });

const puenteAbajo = tumbado({
  cadera: [0, 0.08],
  tronco: -90,
  cabeza: 10,
  tobillos: [[0.55, TOBILLO], [0.55, TOBILLO]],
  manos: [[0.14, 0.05], [0.14, 0.05]],
});
const puenteArriba = tumbado({
  cadera: [-0.054, 0.31],
  tronco: -116.2,
  cabeza: 36,
  tobillos: [[0.55, TOBILLO], [0.55, TOBILLO]],
  manos: [[0.14, 0.05], [0.14, 0.05]],
});

const bichoBase = tumbado({
  cadera: [0, 0.08],
  tronco: -90,
  cabeza: 10,
  tobillos: [[0.43, 0.52], [0.43, 0.52]],
  pies: [-90, -90],
  manos: [[HOMBRO_SUELO[0], 0.74], [HOMBRO_SUELO[0], 0.74]],
});
/** Brazo de un lado hacia atrás y pierna del otro lado al frente, sin despegar la zona lumbar. */
const bichoExtension = (brazo: 0 | 1) =>
  tumbado({
    cadera: [0, 0.08],
    tronco: -90,
    cabeza: 10,
    tobillos: brazo === 0 ? [[0.43, 0.52], [0.856, 0.215]] : [[0.856, 0.215], [0.43, 0.52]],
    pies: brazo === 0 ? [-90, -80] : [-80, -90],
    manos: brazo === 0 ? [[-1.14, 0.306], [HOMBRO_SUELO[0], 0.74]] : [[HOMBRO_SUELO[0], 0.74], [-1.14, 0.306]],
  });

const CUADRUPEDIA_CADERA: Punto = [-0.25, 0.49];
const cuadrupedia = (extiende?: 0 | 1) => {
  const base: [Punto, Punto] = [[-0.68, 0.07], [-0.68, 0.07]];
  const tobillos: [Punto, Punto] = [...base];
  const manos: [Punto, Punto] = [[0.229, 0.04], [0.229, 0.04]];
  const pies: [number, number] = [137, 137];
  if (extiende !== undefined) {
    // Brazo de un lado al frente y pierna del otro lado atrás, hasta la horizontal.
    const pierna = (1 - extiende) as 0 | 1;
    tobillos[pierna] = [-1.115, 0.5];
    pies[pierna] = 120;
    manos[extiende] = [0.88, 0.69];
  }
  return construirPose({ cadera: CUADRUPEDIA_CADERA, tronco: 67, tobillos, pies, manos, ancla: `rodilla:${extiende ?? 0}` });
};

// ── Ampliación: nórdico (de rodillas, el cuerpo recto cae hacia delante girando sobre las rodillas) ──

const RODILLA_NORDICO: Punto = [0, 0.05];
const nordico = (inclinacion: number, manos: [Punto, Punto]) => {
  const r = (inclinacion * Math.PI) / 180;
  return construirPose({
    cadera: [RODILLA_NORDICO[0] + Math.sin(r) * HUESOS.muslo, RODILLA_NORDICO[1] + Math.cos(r) * HUESOS.muslo],
    tronco: inclinacion,
    tobillos: [[-0.43, 0.07], [-0.43, 0.07]],
    pies: [130, 130],
    manos,
    ancla: "rodilla:0",
  });
};
const nordicoArriba = nordico(0, [[0.25, 0.98], [0.25, 0.98]]);
const nordicoBajando = nordico(45, [[0.95, 0.62], [0.95, 0.62]]);
const nordicoManos = nordico(66, [[1.0, 0.04], [1.0, 0.04]]);

// ── Ampliación: patinador (vista frontal) ──

const patinadorDerecha = frontal({
  cadera: [-0.45, 0.8],
  tronco: -4,
  tobillos: [[-0.48, 0.08], [-0.3, 0.35]],
  manos: [[-0.85, 1.05], [-0.1, 1.05]],
  ancla: "tobillo:0",
});
const patinadorImpulso = frontal({
  cadera: [-0.45, 0.74],
  tronco: -4,
  tobillos: [[-0.48, 0.08], [-0.3, 0.33]],
  manos: [[-0.85, 1.0], [-0.05, 1.0]],
  ancla: "tobillo:0",
});
const patinadorVuelo = frontal({
  cadera: [0, 0.95],
  tronco: 0,
  tobillos: [[-0.1, 0.3], [0.12, 0.28]],
  manos: [[-0.45, 1.2], [0.45, 1.2]],
});
const patinadorContacto = frontal({
  cadera: [0.42, 0.88],
  tronco: 4,
  tobillos: [[0.25, 0.33], [0.48, 0.08]],
  manos: [[0.05, 1.05], [0.85, 1.05]],
  ancla: "tobillo:1",
});
const patinadorIzquierda = frontal({
  cadera: [0.42, 0.76],
  tronco: 4,
  tobillos: [[0.25, 0.33], [0.48, 0.08]],
  manos: [[0.1, 1.0], [0.85, 1.0]],
  ancla: "tobillo:1",
});

// ── Ampliación: equilibrio a una pierna con alcances (vista lateral) ──

const equilibrio = (cadera: Punto, tronco: number, libre: Punto, pie: number) =>
  construirPose({ cadera, tronco, tobillos: [[0.02, TOBILLO], libre], pies: [0, pie], manos: [[0.06, 0.93], [0.06, 0.93]], ancla: "tobillo:0" });
const equilibrioCentro = equilibrio([0, 0.93], 5, [0.02, 0.36], 25);
const equilibrioDelante = equilibrio([-0.06, 0.8], 10, [0.42, 0.11], -10);
const equilibrioHaciaAtras = equilibrio([0.02, 0.83], 15, [-0.25, 0.32], 50);
const equilibrioDetras = equilibrio([0.04, 0.8], 25, [-0.42, 0.17], 60);

// ── Ampliación: movilidad de tobillo contra la pared y sentadilla profunda ──

const PARED_TOBILLO = 0.35;
const tobilloAtras = construirPose({
  cadera: [-0.1, 0.8],
  tronco: 8,
  tobillos: [[0.06, TOBILLO], [-0.5, 0.18]],
  pies: [0, 60],
  manos: [[PARED_TOBILLO - 0.04, 1.02], [PARED_TOBILLO - 0.04, 1.02]],
  ancla: "tobillo:0",
});
const tobilloPared = construirPose({
  cadera: [-0.02, 0.73],
  tronco: 10,
  tobillos: [[0.06, TOBILLO], [-0.5, 0.18]],
  pies: [0, 60],
  manos: [[PARED_TOBILLO - 0.04, 1.0], [PARED_TOBILLO - 0.04, 1.0]],
  ancla: "tobillo:0",
});
const sentadillaProfunda = construirPose({
  cadera: [-0.2, 0.36],
  tronco: 38,
  tobillos: [[0, TOBILLO], [0, TOBILLO]],
  manos: [[0.62, 0.62], [0.62, 0.62]],
  ancla: "tobillo:0",
});

// ── Ampliación: estiramientos al terminar ──

const PARED_GEMELO = 0.75;
const gemeloPared = construirPose({
  cadera: [0.0, 0.865],
  tronco: 22,
  tobillos: [[0.28, TOBILLO], [-0.38, TOBILLO]],
  manos: [[PARED_GEMELO - 0.04, 1.35], [PARED_GEMELO - 0.04, 1.35]],
  ancla: "tobillo:1",
});
const sentadoErguido = construirPose({
  cadera: [0, 0.09],
  tronco: 10,
  tobillos: [[0.86, 0.06], [0.86, 0.06]],
  pies: [-90, -90],
  manos: [[-0.12, 0.06], [-0.12, 0.06]],
  ancla: "cadera",
});
const sentadoInclinado = construirPose({
  cadera: [0, 0.09],
  tronco: 40,
  tobillos: [[0.86, 0.06], [0.86, 0.06]],
  pies: [-90, -90],
  manos: [[0.72, 0.16], [0.68, 0.2]],
  ancla: "cadera",
});
const mariposa = (abierta: number, altura: number) =>
  frontal({
    cadera: [0, 0.1],
    tronco: 0,
    rodillas: [[-abierta, altura], [abierta, altura]],
    tobillos: [[-0.05, 0.08], [0.05, 0.08]],
    manos: [[-0.04, 0.13], [0.04, 0.13]],
    ancla: "cadera",
  });

// ── Ampliación: semivolea (vista lateral; la portería queda a 6 metros, fuera de la imagen) ──

const voleaListo = construirPose({
  cadera: [0.3, CADERA_DE_PIE - 0.02],
  tronco: 4,
  tobillos: [[0.3, TOBILLO], [0.38, TOBILLO]],
  manos: [[0.52, 1.12], [0.5, 1.1]],
  ancla: "tobillo:1",
});
const voleaLanza = construirPose({
  cadera: [0.3, CADERA_DE_PIE - 0.02],
  tronco: 2,
  tobillos: [[0.3, TOBILLO], [0.38, TOBILLO]],
  manos: [[0.55, 1.5], [0.53, 1.48]],
  ancla: "tobillo:1",
});
const voleaArmado = construirPose({
  cadera: [0.22, 0.9],
  tronco: 8,
  tobillos: [[-0.05, 0.42], [0.38, TOBILLO]],
  pies: [60, 0],
  manos: [[0.5, 1.05], [-0.12, 0.98]],
  ancla: "tobillo:1",
});
const voleaContacto = construirPose({
  cadera: [0.26, 0.9],
  tronco: 12,
  tobillos: [[0.52, 0.3], [0.38, TOBILLO]],
  pies: [50, 0],
  manos: [[0.0, 0.95], [0.62, 1.05]],
  ancla: "tobillo:1",
});
const voleaFinal = construirPose({
  cadera: [0.32, 0.92],
  tronco: 6,
  tobillos: [[0.92, 0.5], [0.38, TOBILLO]],
  pies: [25, 0],
  manos: [[-0.08, 1.0], [0.7, 1.08]],
  ancla: "tobillo:1",
});
const BALON_VOLEA = junto(voleaContacto, "empeine:0", 0.1, 0.04);

const GESTOS_BASE: Gesto[] = [
  {
    id: "sentadilla",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Sentadilla",
    descripcion: "De pie, baja con control llevando la cadera atrás y vuelve a subir, con la espalda recta.",
    ancho: 2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: dePie(), apoyos: AMBOS },
          { t: 1.6, pose: sentadillaAbajo, apoyos: AMBOS },
          { t: 2.1, pose: sentadillaAbajo, curva: "lineal", apoyos: AMBOS },
          { t: 3.3, pose: dePie(), apoyos: AMBOS },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Baja con control, llevando la cadera atrás." },
      { t: 1.6, texto: "Llega solo hasta donde mantengas la espalda recta." },
      { t: 2.1, texto: "Sube con control. Son 10 repeticiones." },
    ],
    duracion: 3.8,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "zancada-atras",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Zancada atrás",
    descripcion: "Un paso largo hacia atrás, bajar hasta que la rodilla de atrás quede cerca del suelo y volver.",
    ancho: 2.4,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: dePie(), apoyos: AMBOS },
          { t: 0.7, pose: zancadaPaso, apoyos: ["pie:0"] },
          { t: 1.6, pose: zancadaAbajo, apoyos: AMBOS },
          { t: 2.1, pose: zancadaAbajo, curva: "lineal", apoyos: AMBOS },
          { t: 2.9, pose: zancadaPaso, apoyos: ["pie:0"] },
          { t: 3.6, pose: dePie(), apoyos: AMBOS },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "De pie, da un paso largo hacia atrás con una pierna." },
      { t: 0.7, texto: "Baja con control hasta que la rodilla de atrás quede cerca del suelo." },
      { t: 2.1, texto: "Vuelve empujando con la pierna de delante. 5 repeticiones con cada pierna." },
    ],
    duracion: 4,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "plancha-antebrazos",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Plancha frontal sobre los antebrazos",
    descripcion: "Antebrazos en el suelo con los codos bajo los hombros y el cuerpo alineado de la cabeza a los talones.",
    ancho: 3.2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: planchaRodillas, apoyos: ["codo:0", "mano:0", "rodilla:0", "pie:0"] },
          { t: 0.6, pose: planchaRodillas, curva: "lineal", apoyos: ["codo:0", "mano:0", "rodilla:0", "pie:0"] },
          { t: 1.6, pose: planchaCompleta, apoyos: ["codo:0", "mano:0", "pie:0"] },
          { t: 3.6, pose: planchaCompleta, curva: "lineal", apoyos: ["codo:0", "mano:0", "pie:0"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Antebrazos en el suelo y codos debajo de los hombros. Si te cuesta, empieza con las rodillas apoyadas." },
      { t: 0.6, texto: "Sube las rodillas: el cuerpo queda alineado de la cabeza a los talones." },
      { t: 1.6, texto: "Mantén de 20 a 30 segundos con el cuerpo alineado." },
    ],
    duracion: 4,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "salto-vertical",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Salto vertical y aterrizaje suave",
    descripcion: "Salto en vertical desde parado y aterrizaje suave con las rodillas flexionadas, manteniendo la posición.",
    ancho: 2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: dePie(0.02), apoyos: AMBOS },
          { t: 0.7, pose: saltoPreparacion, apoyos: AMBOS },
          { t: 1.0, pose: saltoDespegue, apoyos: AMBOS },
          { t: 1.2, pose: saltoVuelo, curva: "sube" },
          { t: 1.4, pose: saltoContacto, curva: "baja", apoyos: AMBOS },
          { t: 1.75, pose: saltoAterrizaje, apoyos: AMBOS },
          { t: 3.75, pose: saltoAterrizaje, curva: "lineal", apoyos: AMBOS },
          { t: 4.5, pose: dePie(0.02), apoyos: AMBOS },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Prepara el salto: flexiona las piernas y lleva los brazos atrás." },
      { t: 0.7, texto: "Salta en vertical, extendiendo cadera, rodillas y tobillos." },
      { t: 1.4, texto: "Aterriza suave, con las rodillas flexionadas." },
      { t: 1.75, texto: "Mantén la posición de aterrizaje 2 segundos antes de repetir." },
    ],
    duracion: 4.8,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "saltos-laterales",
    tipo: "gesto",
    vista: "frontal",
    titulo: "Salto lateral corto con aterrizaje a una pierna",
    descripcion: "Visto de frente: un salto corto hacia un lado y aterrizaje sobre una pierna, aguantando el equilibrio.",
    ancho: 2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: lateralDosPies, apoyos: AMBOS },
          { t: 0.5, pose: lateralImpulso, apoyos: AMBOS },
          { t: 0.75, pose: lateralVuelo, curva: "sube" },
          { t: 1.0, pose: lateralContacto, curva: "baja", apoyos: ["pie:0"] },
          { t: 1.3, pose: lateralUnaPierna, apoyos: ["pie:0"] },
          { t: 3.3, pose: lateralUnaPierna, curva: "lineal", apoyos: ["pie:0"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "De pie, con los dos pies apoyados." },
      { t: 0.5, texto: "Salta corto hacia un lado…" },
      { t: 1.0, texto: "…y aterriza suave sobre una pierna, flexionando la rodilla, alineada con el pie y sin irse hacia dentro." },
      { t: 1.3, texto: "Aguanta el equilibrio 2 segundos y repite hacia el otro lado." },
    ],
    duracion: 3.6,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "toques",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Toques alternando los pies",
    descripcion: "Toques de empeine alternando el pie derecho y el izquierdo, sin que el balón caiga.",
    ancho: 1.8,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: toquesListo(1), apoyos: AMBOS },
          { t: 0.4, pose: toque0, apoyos: ["pie:1"] },
          { t: 0.75, pose: toquesListo(0), apoyos: AMBOS },
          { t: 1.2, pose: toque1, apoyos: ["pie:0"] },
          { t: 1.55, pose: toquesListo(1), apoyos: AMBOS },
          { t: 2.0, pose: toque0, apoyos: ["pie:1"] },
          { t: 2.4, pose: toquesListo(1), apoyos: AMBOS },
        ],
      },
    ],
    objetos: [
      {
        id: "balon",
        tipo: "balon",
        nombre: "Balón",
        inicio: [contactoToque0[0], 1.08],
        fotogramas: [
          { t: 0.4, pos: contactoToque0, curva: "baja", contacto: { figura: "j", punto: "empeine:0" } },
          { t: 0.8, pos: [(contactoToque0[0] + contactoToque1[0]) / 2, 1.08], curva: "sube" },
          { t: 1.2, pos: contactoToque1, curva: "baja", contacto: { figura: "j", punto: "empeine:1" } },
          { t: 1.6, pos: [(contactoToque0[0] + contactoToque1[0]) / 2, 1.08], curva: "sube" },
          { t: 2.0, pos: contactoToque0, curva: "baja", contacto: { figura: "j", punto: "empeine:0" } },
          { t: 2.4, pos: [contactoToque0[0], 1.08], curva: "sube" },
        ],
      },
    ],
    pasos: [
      { t: 0, texto: "Da toques con el empeine alternando el pie derecho y el izquierdo, sin que el balón caiga." },
      { t: 1.2, texto: "Cada toque, con un pie distinto." },
      { t: 2.0, texto: "Si cae, reinicia con la suela y vuelve a empezar la cuenta. Apunta tu mejor serie." },
    ],
    duracion: 2.7,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "suela-pisadas",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Pisadas y arrastre con la suela, vistos de lado",
    descripcion: "Pisar el balón alternando los pies sin desplazarse, arrastrarlo hacia atrás con la suela y salir con el interior.",
    ancho: 1.8,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: suelaListo, apoyos: AMBOS },
          { t: 0.3, pose: suelaPisa0, apoyos: ["pie:1"] },
          { t: 0.6, pose: suelaPisa1, apoyos: ["pie:0"] },
          { t: 0.9, pose: suelaPisa0, apoyos: ["pie:1"] },
          { t: 1.2, pose: suelaPisa1, apoyos: ["pie:0"] },
          { t: 1.5, pose: suelaListo, apoyos: AMBOS },
          { t: 1.8, pose: suelaPisa0, apoyos: ["pie:1"] },
          { t: 2.3, pose: suelaArrastre, apoyos: ["pie:1"] },
          { t: 2.6, pose: suelaDetras, apoyos: ["pie:1"] },
          { t: 3.0, pose: suelaDetras, curva: "lineal", apoyos: ["pie:1"] },
        ],
      },
    ],
    objetos: [
      {
        id: "balon",
        tipo: "balon",
        nombre: "Balón",
        inicio: BALON_SUELA,
        fotogramas: [
          { t: 0.3, pos: BALON_SUELA, contacto: { figura: "j", punto: "punta:0" } },
          { t: 0.6, pos: BALON_SUELA, contacto: { figura: "j", punto: "punta:1" } },
          { t: 1.8, pos: BALON_SUELA, contacto: { figura: "j", punto: "punta:0" } },
          { t: 2.3, pos: [0.05, RADIO_BALON], contacto: { figura: "j", punto: "suela:0" } },
          { t: 2.6, pos: [0.05, RADIO_BALON] },
        ],
      },
    ],
    pasos: [
      { t: 0, texto: "Pisa el balón con la parte delantera del pie, alternando los pies y sin desplazarte ni cargar el peso encima." },
      { t: 1.8, texto: "Arrastra el balón hacia atrás con la suela…" },
      { t: 2.6, texto: "…y sal con el interior del pie hacia un lado (de lado no se aprecia). El giro de suela está en el esquema desde arriba." },
    ],
    duracion: 3.2,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "blocaje",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Blocajes: raso y a media altura",
    descripcion: "El portero bloca un balón raso con la rodilla en el suelo y uno a media altura contra el pecho; el compañero lanza desde 6 metros, fuera de la imagen.",
    ancho: 2.6,
    personasFuera: 1,
    figuras: [
      {
        id: "po",
        nombre: "Portero",
        rol: "portero",
        fotogramas: [
          { t: 0, pose: porteroEspera, apoyos: AMBOS },
          { t: 0.4, pose: porteroEspera, curva: "lineal", apoyos: AMBOS },
          { t: 0.65, pose: porteroBajando, apoyos: ["pie:0"] },
          { t: 0.9, pose: porteroRodilla, apoyos: ["pie:0", "rodilla:1", "pie:1"] },
          { t: 1.4, pose: porteroRodilla, curva: "lineal", apoyos: ["pie:0", "rodilla:1", "pie:1"] },
          { t: 1.75, pose: porteroBajando, apoyos: ["pie:0"] },
          { t: 2.1, pose: porteroPecho, apoyos: AMBOS },
          { t: 2.6, pose: porteroDevuelve, apoyos: AMBOS },
          { t: 3.3, pose: porteroEspera, apoyos: AMBOS },
          { t: 4.1, pose: porteroPecho, apoyos: AMBOS },
          { t: 4.8, pose: porteroPecho, curva: "lineal", apoyos: AMBOS },
        ],
      },
    ],
    objetos: [
      {
        id: "balon",
        tipo: "balon",
        nombre: "Balón",
        inicio: [1.28, RADIO_BALON],
        fotogramas: [
          { t: 0.4, pos: [1.28, RADIO_BALON] },
          { t: 1.0, pos: balonRaso, contacto: { figura: "po", punto: "mano:0" } },
          { t: 1.4, pos: balonRaso, contacto: { figura: "po", punto: "mano:0" } },
          { t: 2.1, pos: balonPecho, contacto: { figura: "po", punto: "mano:0" } },
          { t: 2.6, pos: junto(porteroDevuelve, "mano:0", 0.12, 0) },
          { t: 3.0, pos: [1.28, 1.2] },
          { t: 3.5, pos: [1.28, 1.16] },
          { t: 4.1, pos: balonPecho, contacto: { figura: "po", punto: "mano:0" } },
        ],
      },
    ],
    pasos: [
      { t: 0, texto: "El compañero lanza con la mano o golpea suave desde 6 metros (fuera de la imagen)." },
      { t: 0.4, texto: "Balón raso: colócate antes de que llegue, rodilla al suelo junto al talón de delante y manos por detrás del balón." },
      { t: 1.4, texto: "Llévalo al pecho y levántate." },
      { t: 2.6, texto: "Devuelve con la mano al compañero." },
      { t: 3.3, texto: "Media altura: recoge el balón contra el pecho, envolviéndolo." },
    ],
    duracion: 5.2,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "estiramientos",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Estiramientos de gemelo, cuádriceps e isquiotibiales",
    descripcion: "Tres estiramientos suaves y sin rebotes, vistos de lado: gemelo, cuádriceps e isquiotibiales.",
    ancho: 2.4,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: dePie(-0.5, { ancla: "tobillo:1" }), apoyos: AMBOS },
          { t: 0.8, pose: gemelo, apoyos: AMBOS },
          { t: 2.4, pose: gemelo, curva: "lineal", apoyos: AMBOS },
          { t: 3.3, pose: cuadriceps, apoyos: ["pie:0"] },
          { t: 5.0, pose: cuadriceps, curva: "lineal", apoyos: ["pie:0"] },
          { t: 5.35, pose: cuadricepsBaja, apoyos: ["pie:0"] },
          { t: 5.7, pose: dePie(0.2), apoyos: AMBOS },
          { t: 6.4, pose: isquio, apoyos: AMBOS },
          { t: 8.0, pose: isquio, curva: "lineal", apoyos: AMBOS },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Antes, camina 2 minutos respirando profundo (no se dibuja). Gemelo: pierna de atrás estirada y talón en el suelo." },
      { t: 2.4, texto: "Cuádriceps: de pie sobre una pierna, lleva el talón de la otra hacia el glúteo con la mano." },
      { t: 5.7, texto: "Isquiotibiales: pierna de delante estirada con el talón apoyado; inclínate desde la cadera con la espalda recta." },
      { t: 8.0, texto: "Todos suaves y sin rebotes; repite cada uno con la otra pierna. Los aductores, en la vista de frente." },
    ],
    duracion: 8.4,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "aductores",
    tipo: "gesto",
    vista: "frontal",
    titulo: "Estiramiento de aductores",
    descripcion: "Visto de frente: piernas separadas, se flexiona una rodilla llevando la cadera hacia ese lado con la otra pierna estirada.",
    ancho: 2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: aductoresCentro, apoyos: AMBOS },
          { t: 1.0, pose: aductoresDerecha, apoyos: AMBOS },
          { t: 3.0, pose: aductoresDerecha, curva: "lineal", apoyos: AMBOS },
          { t: 4.0, pose: aductoresCentro, apoyos: AMBOS },
          { t: 5.0, pose: aductoresIzquierda, apoyos: AMBOS },
          { t: 7.0, pose: aductoresIzquierda, curva: "lineal", apoyos: AMBOS },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Piernas separadas, de frente." },
      { t: 1.0, texto: "Flexiona una rodilla y lleva la cadera hacia ese lado, con la otra pierna estirada. Suave y sin rebotes." },
      { t: 4.0, texto: "Vuelve al centro y cambia de lado." },
    ],
    duracion: 7.4,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "puente-gluteo",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Puente de glúteo",
    descripcion: "Tumbado boca arriba con las rodillas flexionadas y los pies apoyados, sube la cadera hasta alinear hombros, cadera y rodillas, y aguanta.",
    ancho: 2.2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: puenteAbajo, apoyos: ["hombro", "cadera", "pie:0", "pie:1"] },
          { t: 1.2, pose: puenteArriba, apoyos: ["hombro", "pie:0", "pie:1"] },
          { t: 3.2, pose: puenteArriba, curva: "lineal", apoyos: ["hombro", "pie:0", "pie:1"] },
          { t: 4.2, pose: puenteAbajo, apoyos: ["hombro", "cadera", "pie:0", "pie:1"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Puente de glúteo: tumbado boca arriba, rodillas flexionadas y pies apoyados." },
      { t: 1.2, texto: "Sube la cadera y aguanta 20 segundos. La plancha lateral del circuito todavía no se dibuja." },
      { t: 3.2, texto: "Baja despacio. Descansa al terminar las cuatro posiciones y repite." },
    ],
    duracion: 4.6,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "bicho-muerto",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Bicho muerto",
    descripcion: "Tumbado boca arriba con los brazos al techo y las rodillas a 90°: se estiran a la vez un brazo hacia atrás y la pierna contraria al frente, sin despegar la zona lumbar.",
    ancho: 2.6,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: bichoBase, apoyos: ["hombro", "cadera"] },
          { t: 1.2, pose: bichoExtension(0), apoyos: ["hombro", "cadera"] },
          { t: 2.1, pose: bichoBase, apoyos: ["hombro", "cadera"] },
          { t: 3.3, pose: bichoExtension(1), apoyos: ["hombro", "cadera"] },
          { t: 4.2, pose: bichoBase, apoyos: ["hombro", "cadera"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Tumbado boca arriba, brazos al techo y rodillas a 90°." },
      { t: 0.2, texto: "Estira a la vez un brazo hacia atrás y la pierna contraria al frente, sin despegar la zona lumbar del suelo." },
      { t: 2.1, texto: "Vuelve y cambia de lado. 8 repeticiones por lado, despacio." },
    ],
    duracion: 4.6,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "cuadrupedia",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Cuadrupedia",
    descripcion: "A cuatro patas, se estiran un brazo y la pierna contraria hasta la horizontal, se aguantan 2 segundos y se cambia.",
    ancho: 2.6,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: cuadrupedia(), apoyos: ["rodilla:0", "mano:0"] },
          { t: 1.0, pose: cuadrupedia(0), apoyos: ["rodilla:0", "mano:1"] },
          { t: 3.0, pose: cuadrupedia(0), curva: "lineal", apoyos: ["rodilla:0", "mano:1"] },
          { t: 4.0, pose: cuadrupedia(), apoyos: ["rodilla:0", "mano:0"] },
          { t: 5.0, pose: cuadrupedia(1), apoyos: ["rodilla:1", "mano:0"] },
          { t: 7.0, pose: cuadrupedia(1), curva: "lineal", apoyos: ["rodilla:1", "mano:0"] },
          { t: 8.0, pose: cuadrupedia(), apoyos: ["rodilla:0", "mano:0"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "A cuatro patas: manos bajo los hombros y rodillas bajo la cadera." },
      { t: 0.2, texto: "Estira un brazo y la pierna contraria hasta la horizontal y aguanta 2 segundos." },
      { t: 4.0, texto: "Cambia de lado. 8 repeticiones por lado, despacio." },
    ],
    duracion: 8.4,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "nordico",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Nórdico (isquiotibiales excéntricos)",
    descripcion: "De rodillas, con los tobillos sujetos (por un compañero o bajo un mueble firme, que no se dibuja), el cuerpo recto cae hacia delante lo más lento posible y las manos frenan al final.",
    ancho: 2.8,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: nordicoArriba, apoyos: ["rodilla:0", "rodilla:1"] },
          { t: 0.4, pose: nordicoArriba, curva: "lineal", apoyos: ["rodilla:0", "rodilla:1"] },
          { t: 2.9, pose: nordicoBajando, curva: "lineal", apoyos: ["rodilla:0", "rodilla:1"] },
          { t: 3.5, pose: nordicoManos, curva: "baja", apoyos: ["rodilla:0", "rodilla:1", "mano:0"] },
          { t: 3.9, pose: nordicoManos, curva: "lineal", apoyos: ["rodilla:0", "rodilla:1", "mano:0"] },
          { t: 5.3, pose: nordicoArriba, apoyos: ["rodilla:0", "rodilla:1"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "De rodillas sobre una esterilla, con los tobillos sujetos por un compañero o bajo un mueble firme." },
      { t: 0.4, texto: "Con el cuerpo recto de las rodillas a la cabeza, déjate caer hacia delante lo más lento que puedas." },
      { t: 2.9, texto: "Cuando no puedas frenar más, para la caída con las manos." },
      { t: 3.9, texto: "Vuelve a la posición inicial ayudándote con las manos. Esa es una repetición." },
    ],
    duracion: 5.6,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "patinador",
    tipo: "gesto",
    vista: "frontal",
    titulo: "Salto lateral de patinador",
    descripcion: "Visto de frente: apoyado en la pierna derecha, salto hacia la izquierda aterrizando solo sobre la pierna izquierda, aguantando un segundo.",
    ancho: 2.2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: patinadorDerecha, apoyos: ["pie:0"] },
          { t: 0.4, pose: patinadorImpulso, apoyos: ["pie:0"] },
          { t: 0.65, pose: patinadorVuelo, curva: "sube" },
          { t: 0.9, pose: patinadorContacto, curva: "baja", apoyos: ["pie:1"] },
          { t: 1.2, pose: patinadorIzquierda, apoyos: ["pie:1"] },
          { t: 2.2, pose: patinadorIzquierda, curva: "lineal", apoyos: ["pie:1"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Apoyado en la pierna derecha (la oscura), salta hacia su izquierda, que en la imagen es la derecha…" },
      { t: 0.9, texto: "…y aterriza solo sobre la pierna izquierda." },
      { t: 1.2, texto: "Aguanta el aterrizaje un segundo, con la rodilla en línea con el pie. Después, salta de vuelta hacia la derecha: cada salto es una repetición." },
    ],
    duracion: 2.5,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "equilibrio-alcances",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Equilibrio a una pierna con alcances",
    descripcion: "Sobre una pierna con la rodilla ligeramente flexionada, la otra pierna toca suave el suelo lejos hacia delante y hacia atrás, sin apoyar el peso.",
    ancho: 2.2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: equilibrioCentro, apoyos: ["pie:0"] },
          { t: 0.9, pose: equilibrioDelante, apoyos: ["pie:0", "pie:1"] },
          { t: 1.6, pose: equilibrioCentro, apoyos: ["pie:0"] },
          { t: 2.05, pose: equilibrioHaciaAtras, apoyos: ["pie:0"] },
          { t: 2.5, pose: equilibrioDetras, apoyos: ["pie:0", "pie:1"] },
          { t: 2.85, pose: equilibrioHaciaAtras, apoyos: ["pie:0"] },
          { t: 3.3, pose: equilibrioCentro, apoyos: ["pie:0"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Ponte sobre una pierna con la rodilla ligeramente flexionada." },
      { t: 0.2, texto: "Con la otra, toca suave el suelo lo más lejos que puedas hacia delante y hacia atrás, sin apoyar el peso. El alcance hacia el lado se ve de frente y aquí no se dibuja." },
      { t: 2.6, texto: "Rodilla de apoyo en línea con el pie y cadera nivelada. 5 alcances en cada dirección y cambia de pierna." },
    ],
    duracion: 3.6,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "tobillo-pared",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Movilidad de tobillo contra la pared",
    descripcion: "Con el pie a unos 10 centímetros de la pared (un puño), la rodilla va a tocarla sin levantar el talón.",
    ancho: 2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: tobilloAtras, apoyos: AMBOS },
          { t: 0.9, pose: tobilloPared, apoyos: AMBOS },
          { t: 1.4, pose: tobilloAtras, apoyos: AMBOS },
          { t: 2.3, pose: tobilloPared, apoyos: AMBOS },
          { t: 2.8, pose: tobilloAtras, apoyos: AMBOS },
        ],
      },
    ],
    objetos: [{ id: "pared", tipo: "pared", nombre: "Pared", inicio: [PARED_TOBILLO, 0] }],
    pasos: [
      { t: 0, texto: "Pie a unos 10 centímetros de la pared (un puño), con las manos apoyadas en ella." },
      { t: 0.2, texto: "Lleva la rodilla a tocar la pared sin levantar el talón y vuelve. 10 veces por pierna." },
      { t: 2.4, texto: "La zancada con giro y las aperturas de cadera no se dibujan; la sentadilla profunda va a continuación." },
    ],
    duracion: 3.2,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "sentadilla-profunda",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Sentadilla profunda",
    descripcion: "Bajar a una sentadilla profunda con los talones apoyados y aguantar.",
    ancho: 2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: dePie(), apoyos: AMBOS },
          { t: 1.6, pose: sentadillaProfunda, apoyos: AMBOS },
          { t: 3.6, pose: sentadillaProfunda, curva: "lineal", apoyos: AMBOS },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Baja despacio a una sentadilla profunda…" },
      { t: 1.6, texto: "…con los talones apoyados, y aguanta 20 segundos." },
    ],
    duracion: 3.9,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "gemelo-pared",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Estiramiento de gemelo en la pared",
    descripcion: "Manos en la pared y pierna de atrás estirada con el talón apoyado.",
    ancho: 2.2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: dePie(-0.38, { ancla: "tobillo:1" }), apoyos: AMBOS },
          { t: 1.0, pose: gemeloPared, apoyos: AMBOS },
          { t: 3.0, pose: gemeloPared, curva: "lineal", apoyos: AMBOS },
        ],
      },
    ],
    objetos: [{ id: "pared", tipo: "pared", nombre: "Pared", inicio: [PARED_GEMELO, 0] }],
    pasos: [
      { t: 0, texto: "Frente a la pared, apoya las manos en ella y lleva una pierna atrás, estirada." },
      { t: 1.0, texto: "Talón de atrás apoyado: aguanta 30 segundos por pierna, respirando lento. El cuádriceps se hace como en la vuelta a la calma." },
    ],
    duracion: 3.3,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "isquios-sentado",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Isquiotibiales sentado",
    descripcion: "Sentado con una pierna estirada, inclinarse desde la cadera con la espalda recta.",
    ancho: 2.2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: sentadoErguido, apoyos: ["cadera", "pie:0"] },
          { t: 1.4, pose: sentadoInclinado, apoyos: ["cadera", "pie:0"] },
          { t: 3.4, pose: sentadoInclinado, curva: "lineal", apoyos: ["cadera", "pie:0"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Sentado con una pierna estirada; la otra, flexionada hacia un lado, queda detrás y desde aquí no se ve." },
      { t: 1.4, texto: "Inclínate desde la cadera, con la espalda recta, y aguanta 30 segundos por pierna respirando lento." },
    ],
    duracion: 3.7,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "mariposa",
    tipo: "gesto",
    vista: "frontal",
    titulo: "Aductores sentado (mariposa)",
    descripcion: "Visto de frente: sentado con las plantas de los pies juntas, se bajan las rodillas suave hacia los lados.",
    ancho: 1.6,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: mariposa(0.4, 0.28), apoyos: ["cadera"] },
          { t: 1.6, pose: mariposa(0.42, 0.14), apoyos: ["cadera"] },
          { t: 3.4, pose: mariposa(0.42, 0.14), curva: "lineal", apoyos: ["cadera"] },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "Sentado con las plantas de los pies juntas." },
      { t: 1.6, texto: "Baja las rodillas suave y aguanta 30 segundos, respirando lento." },
    ],
    duracion: 3.7,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "semivolea",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Semivolea con balón suave",
    descripcion: "El jugador lanza el balón suave hacia arriba, lo deja botar una vez y lo golpea justo cuando sube, con el empeine y la rodilla por encima del balón; la portería queda a 6 metros, fuera de la imagen.",
    ancho: 3,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: voleaListo, apoyos: AMBOS },
          { t: 0.35, pose: voleaLanza, apoyos: AMBOS },
          { t: 1.0, pose: voleaArmado, apoyos: ["pie:1"] },
          { t: 1.42, pose: voleaContacto, apoyos: ["pie:1"] },
          { t: 1.75, pose: voleaFinal, apoyos: ["pie:1"] },
        ],
      },
    ],
    objetos: [
      {
        id: "balon",
        tipo: "balon",
        nombre: "Balón",
        inicio: junto(voleaListo, "mano:0", 0.08, -0.04),
        fotogramas: [
          { t: 0.35, pos: junto(voleaLanza, "mano:0", 0.06, 0.06), contacto: { figura: "j", punto: "mano:0" } },
          { t: 0.78, pos: [BALON_VOLEA[0] + 0.1, 1.95], curva: "sube" },
          { t: 1.36, pos: [BALON_VOLEA[0] - 0.02, RADIO_BALON], curva: "baja" },
          { t: 1.42, pos: BALON_VOLEA, curva: "sube", contacto: { figura: "j", punto: "empeine:0" } },
          { t: 1.8, pos: [1.4, 0.45], curva: "lineal" },
        ],
      },
    ],
    pasos: [
      { t: 0, texto: "A 6 metros de la portería (fuera de la imagen), lanza el balón suave hacia arriba con las manos." },
      { t: 1.0, texto: "Semivolea: deja que bote una vez y golpéalo justo cuando sube…" },
      { t: 1.42, texto: "…con el empeine y la rodilla por encima del balón. La volea se golpea antes de que bote, con el tobillo firme: alterna 4 y 4." },
    ],
    duracion: 2.1,
    fuentes: [],
    nivelEvidencia: "P",
  },
];

export const GESTOS: Gesto[] = [...GESTOS_BASE, ...GESTOS_RECUPERACION, ...GESTOS_PORTERO, ...GESTOS_CONTROL_AEREO, ...GESTOS_TIRO];

const POR_ID = new Map(GESTOS.map((g) => [g.id, g]));

export function gestoPorId(id: string): Gesto | undefined {
  return POR_ID.get(id);
}
