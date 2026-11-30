import { construirPose, type FotogramaPose, type Gesto, type Pose } from "./gestos";

/**
 * Ilustraciones de las figuras de bloqueo del portero, vistas de frente: «la cruz» y la apertura en X,
 * según los rasgos que describe el manual de porteros de FIFA (S4, capítulo 9.5): tronco recto, brazos
 * extendidos con las manos abiertas; en la cruz una rodilla cerca del suelo y la otra pierna doblada; en
 * la X una pierna extendida deslizando el talón y la otra flexionada. Figuras esquemáticas de práctica de
 * campo [P], sin revisión de un entrenador de porteros; la vista frontal no enseña la profundidad.
 */

type P = [number, number];
/** Dónde quedan cadera, tobillos, rodillas y manos (vista frontal): así una postura intermedia también apoya bien. */
interface Puntos {
  cadera: P;
  tobillos: [P, P];
  rodillas: [P, P];
  manos: [P, P];
}

const CADERA_ANCHO = 0.1;
/** Rodilla «de pie»: en mitad del segmento cadera–tobillo de ese lado. */
const media = (cadera: P, tobillo: P, i: 0 | 1): P => [(cadera[0] + (i ? CADERA_ANCHO : -CADERA_ANCHO) + tobillo[0]) / 2, (cadera[1] + tobillo[1]) / 2];

const dePie = (): Puntos => {
  const cadera: P = [0, 0.8];
  const tobillos: [P, P] = [[-0.28, 0.085], [0.28, 0.085]];
  return { cadera, tobillos, rodillas: [media(cadera, tobillos[0], 0), media(cadera, tobillos[1], 1)], manos: [[-0.5, 0.98], [0.5, 0.98]] };
};

/** Índice 0 es el lado −x de la imagen y 1 el lado +x: se coloca cada pierna en su lado. */
const porLados = <T>(lado: 1 | -1, delLado: T, contrario: T): [T, T] => (lado === 1 ? [contrario, delLado] : [delLado, contrario]);

/** Cruz: la pierna del lado del balón doblada unos 90° y la otra con la rodilla cerca del suelo. */
const cruz = (lado: 1 | -1): Puntos => ({
  cadera: [0, 0.48],
  tobillos: porLados<P>(lado, [0.42 * lado, 0.085], [-0.28 * lado, 0.085]),
  rodillas: porLados<P>(lado, [0.44 * lado, 0.45], [0.1 * lado, 0.1]),
  manos: [[-0.72, 1.14], [0.72, 1.14]],
});

/** Apertura en X: pierna extendida con el talón por el suelo y la mano de ese lado justo encima. */
const aperturaX = (lado: 1 | -1): Puntos => ({
  cadera: [0, 0.32],
  tobillos: porLados<P>(lado, [0.88 * lado, 0.095], [-0.26 * lado, 0.09]),
  rodillas: porLados<P>(lado, [0.5 * lado, 0.2], [-0.42 * lado, 0.21]),
  manos: porLados<P>(lado, [0.72 * lado, 0.52], [-0.68 * lado, 1]),
});

const entre = (a: number, b: number, k: number) => a + (b - a) * k;
const punto = (a: P, b: P, k: number): P => [entre(a[0], b[0], k), entre(a[1], b[1], k)];
const mezclar = (a: Puntos, b: Puntos, k: number): Puntos => ({
  cadera: punto(a.cadera, b.cadera, k),
  tobillos: [punto(a.tobillos[0], b.tobillos[0], k), punto(a.tobillos[1], b.tobillos[1], k)],
  rodillas: [punto(a.rodillas[0], b.rodillas[0], k), punto(a.rodillas[1], b.rodillas[1], k)],
  manos: [punto(a.manos[0], b.manos[0], k), punto(a.manos[1], b.manos[1], k)],
});
const postura = (p: Puntos): Pose => construirPose({ vista: "frontal", tronco: 0, ...p });

/** Fotogramas de `desde` a `hasta` entre dos instantes, con posturas intermedias. */
function transicion(t0: number, t1: number, desde: Puntos, hasta: Puntos): FotogramaPose[] {
  return [0.25, 0.5, 0.75, 1].map((k) => ({ t: Math.round((t0 + (t1 - t0) * k) * 1000) / 1000, pose: postura(mezclar(desde, hasta, k)), curva: "lineal" as const }));
}

function figura(id: string, titulo: string, descripcion: string, abajo: (lado: 1 | -1) => Puntos, pasos: Gesto["pasos"]): Gesto {
  const base = dePie();
  return {
    id,
    tipo: "gesto",
    vista: "frontal",
    titulo,
    descripcion,
    ancho: 2.4,
    figuras: [
      {
        id: "po",
        nombre: "Portero",
        rol: "portero",
        fotogramas: [
          { t: 0, pose: postura(base) },
          { t: 0.8, pose: postura(base), curva: "lineal" },
          ...transicion(0.8, 1.3, base, abajo(1)),
          { t: 2.5, pose: postura(abajo(1)), curva: "lineal" },
          ...transicion(2.5, 3.5, abajo(1), base),
          { t: 4.3, pose: postura(base), curva: "lineal" },
          ...transicion(4.3, 4.8, base, abajo(-1)),
          { t: 6, pose: postura(abajo(-1)), curva: "lineal" },
          ...transicion(6, 7, abajo(-1), base),
        ],
      },
    ],
    objetos: [],
    personasFuera: 1,
    pasos,
    duracion: 7.4,
    fuentes: ["S4"],
    nivelEvidencia: "P",
  };
}

export const GESTOS_PORTERO: Gesto[] = [
  figura("cruz-portero", "La cruz, vista de frente", "El portero baja de la posición base a la cruz hacia un lado, se levanta y repite hacia el otro. Quien lanza queda fuera de la imagen.", cruz, [
    { t: 0, texto: "Posición base: rodillas flexionadas y manos a media altura. Quien lanza no se dibuja." },
    { t: 0.8, texto: "En el momento del golpeo, baja a la cruz: tronco recto, una rodilla cerca del suelo, brazos abiertos." },
    { t: 2.5, texto: "Levántate enseguida a la posición base." },
    { t: 4.3, texto: "Ahora hacia el otro lado." },
  ]),
  figura("apertura-x-portero", "Apertura en X, vista de frente", "El portero estira una pierna por el suelo con la mano justo encima, vuelve a la posición base y repite al otro lado. Quien lanza queda fuera de la imagen.", aperturaX, [
    { t: 0, texto: "Posición base. Quien lanza no se dibuja." },
    { t: 0.8, texto: "Desliza el talón hacia el lado del balón, tronco recto y la mano justo por encima de la pierna." },
    { t: 2.5, texto: "Recupera la posición base con control." },
    { t: 4.3, texto: "Hacia el otro lado, sin forzar la apertura." },
  ]),
];
