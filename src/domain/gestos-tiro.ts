import type { Punto } from "./escenas";
import { GRAVEDAD, HUESOS, RADIO_BALON, articulaciones, construirPose, punto, type FotogramaObjeto, type FotogramaPose, type Gesto, type Objeto, type Pose } from "./gestos";

/**
 * Lote 45: «Tres alturas» con balón físico. Tres tiros desde el mismo sitio a 8 m de la portería: el punto
 * del balón que golpea el empeine (centro, algo por debajo, parte baja) y el final del golpeo deciden el
 * ángulo de salida. Las velocidades se eligen para que, a 8 m, el balón pase raso, a 1 m y a 1,7 m (por
 * debajo del larguero, a 2 m). Técnica de práctica de campo [P], sin revisión de un entrenador.
 *
 * Vista lateral: la persona mira hacia +x y la portería queda fuera de la imagen, a la derecha.
 */

const TOBILLO = HUESOS.tobillo;
const CADERA_DE_PIE = HUESOS.muslo + HUESOS.pierna + HUESOS.tobillo;
const rad = (g: number) => (g * Math.PI) / 180;

/** Medio ancho de la vista y sitio del balón parado. */
const ANCHO = 4.4;
const BX = -1.1;
const SITIO: Punto = [BX, RADIO_BALON];
/** Donde el balón sale de la imagen, entero. */
const BORDE = ANCHO / 2 - RADIO_BALON - 0.01;
/** Distancia del balón a la línea de gol en el ejercicio. */
export const DISTANCIA_PORTERIA = 8;

/** Del tobillo al punto «empeine» con el pie inclinado `pie` grados (positivo, punta hacia abajo). */
const empeineDesdeTobillo = (pie: number): Punto => {
  const a = articulaciones(construirPose({ cadera: [0, 0.9], tronco: 0, tobillos: [[0, 0.3], [0, TOBILLO]], pies: [pie, 0], manos: [[0, 0.9], [0, 0.9]] }));
  const e = punto(a, "empeine:0");
  return [e[0] - a.tobillo[0][0], e[1] - a.tobillo[0][1]];
};

interface Tiro {
  id: "rasa" | "media" | "alta";
  nombre: string;
  /** Dirección desde el centro del balón hacia el punto que golpea el empeine. */
  zona: Punto;
  /** Inclinación del pie en el contacto: estirado en la rasa, menos en la alta. */
  pie: number;
  tronco: number;
  /** Velocidad de salida (m/s). */
  v: number;
  /** Ángulo de salida (grados): sale en sentido contrario al punto golpeado. */
  angulo: number;
  /** Dónde acaba el tobillo del golpeo: más alto cuanto más sube el balón. */
  final: Punto;
}

const TIROS: Tiro[] = [
  { id: "rasa", nombre: "Rasa", zona: [-1, 0], pie: 62, tronco: 14, v: 14, angulo: 0, final: [BX + 0.42, 0.3] },
  { id: "media", nombre: "Media", zona: [-Math.cos(rad(18)), -Math.sin(rad(18))], pie: 36, tronco: 8, v: 14.25, angulo: 18, final: [BX + 0.42, 0.46] },
  { id: "alta", nombre: "Alta", zona: [-Math.cos(rad(26)), -Math.sin(rad(26))], pie: 10, tronco: 2, v: 11.75, angulo: 30, final: [BX + 0.34, 0.7] },
];

/** Altura del centro del balón al llegar a la línea de gol, siguiendo la parábola (m). */
export function alturaEnPorteria(t: Pick<Tiro, "v" | "angulo">): number {
  const [vx, vy] = [t.v * Math.cos(rad(t.angulo)), t.v * Math.sin(rad(t.angulo))];
  const s = DISTANCIA_PORTERIA / vx;
  return t.angulo === 0 ? RADIO_BALON : RADIO_BALON + vy * s - (GRAVEDAD * s * s) / 2;
}
const metros = (m: number) => m.toFixed(1).replace(".", ",");

// ── Posturas ──

const listo = (): Pose =>
  construirPose({
    cadera: [BX - 0.6, CADERA_DE_PIE - 0.02], tronco: 5,
    tobillos: [[BX - 0.56, TOBILLO], [BX - 0.68, TOBILLO]],
    manos: [[BX - 0.5, 0.86], [BX - 0.66, 0.86]], ancla: "tobillo:1",
  });
/** Pie de apoyo junto al balón y la pierna del golpeo atrás, con la rodilla flexionada. */
const armado = (tr: Tiro): Pose =>
  construirPose({
    cadera: [BX - 0.3, 0.9], tronco: tr.tronco,
    tobillos: [[BX - 0.6, 0.62], [BX - 0.12, TOBILLO]], pies: [95, 0],
    manos: [[BX - 0.05, 1.02], [BX - 0.6, 0.95]], ancla: "tobillo:1",
  });
const contacto = (tr: Tiro): Pose => {
  const empeine: Punto = [SITIO[0] + tr.zona[0] * (RADIO_BALON + 0.04), SITIO[1] + tr.zona[1] * (RADIO_BALON + 0.04)];
  const d = empeineDesdeTobillo(tr.pie);
  return construirPose({
    cadera: [BX - 0.2, 0.9], tronco: tr.tronco,
    tobillos: [[empeine[0] - d[0], empeine[1] - d[1]], [BX - 0.12, TOBILLO]], pies: [tr.pie, 0],
    manos: [[BX - 0.36, 0.98], [BX + 0.1, 1.02]], ancla: "tobillo:1",
  });
};
const acaba = (tr: Tiro): Pose =>
  construirPose({
    cadera: [BX - 0.12, 0.92], tronco: tr.tronco - 2,
    tobillos: [tr.final, [BX - 0.12, TOBILLO]], pies: [25, 0],
    manos: [[BX - 0.3, 0.98], [BX + 0.15, 1.05]], ancla: "tobillo:1",
  });

// ── Tiempos: un tiro cada 1,7 s ──

const CADA = 1.7;
const T_ARMA = 0.4;
const T_GOLPE = 0.62;
const T_FINAL = 0.85;
const T_VUELVE = 1.55;
const inicio = (i: number) => i * CADA;

const figura: FotogramaPose[] = [{ t: 0, pose: listo(), apoyos: ["pie:0", "pie:1"] }];
TIROS.forEach((tr, i) => {
  const s = inicio(i);
  figura.push(
    { t: s + T_ARMA, pose: armado(tr), apoyos: ["pie:1"] },
    { t: s + T_GOLPE, pose: contacto(tr), apoyos: ["pie:1"] },
    { t: s + T_FINAL, pose: acaba(tr), apoyos: ["pie:1"] },
    { t: s + T_VUELVE, pose: listo(), apoyos: ["pie:0", "pie:1"] },
  );
});

/** Cada balón: parado en el sitio, golpeado y en vuelo (o rodando) hasta salir de la imagen. */
const balones: Objeto[] = TIROS.map((tr, i) => {
  const golpe = inicio(i) + T_GOLPE;
  const [vx, vy] = [tr.v * Math.cos(rad(tr.angulo)), tr.v * Math.sin(rad(tr.angulo))];
  const T = (BORDE - SITIO[0]) / vx;
  const sale: Punto = [BORDE, tr.angulo === 0 ? RADIO_BALON : SITIO[1] + vy * T - (GRAVEDAD * T * T) / 2];
  const fotogramas: FotogramaObjeto[] = [
    { t: golpe, pos: SITIO, contacto: { figura: "j", punto: "empeine:0" } },
    { t: golpe + T, pos: sale, vuelo: tr.angulo !== 0, curva: "lineal" },
  ];
  return {
    id: i === 0 ? "balon" : `balon-${tr.id}`,
    tipo: "balon",
    nombre: `Balón (${tr.nombre.toLowerCase()})`,
    inicio: SITIO,
    fotogramas,
    ...(i > 0 ? { aparece: inicio(i) } : {}),
    desaparece: golpe + T,
    huella: tr.nombre,
  };
});

const [RASA, MEDIA, ALTA] = TIROS;

export const GESTOS_TIRO: Gesto[] = [
  {
    id: "tiro-tres-alturas",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Tres alturas: dónde golpea el empeine decide hasta dónde sube el balón",
    descripcion:
      "Tres tiros desde el mismo sitio, con el balón parado y la portería a 8 metros a la derecha, fuera de la imagen. Rasa: el empeine golpea el centro del balón con la rodilla encima y el balón sale por el suelo. Media: golpea algo por debajo del centro y sale a unos 18 grados. Alta: golpea la parte baja, con el pie menos estirado y el golpeo terminando hacia arriba, y sale a unos 30 grados. Los tres recorridos se quedan dibujados para compararlos.",
    ancho: ANCHO,
    balonFisico: true,
    fidelidad: {
      muestra: [
        "El ángulo con el que sale cada tiro, con la gravedad real, y las tres trayectorias juntas para compararlas.",
        "El punto del balón que golpea el empeine, con una marca en el balón: centro, algo por debajo y parte baja.",
        "El cuerpo encima del balón en la rasa y más erguido en la alta, y el final del golpeo, más alto cuanto más sube.",
      ],
      noMuestra: [
        "La portería ni dónde entra el balón: está a 8 metros, fuera de la imagen. La altura a la que llegaría se calcula y se dice en los pasos.",
        "La fuerza del golpeo ni el giro del balón: la ilustración supone un balón sin efecto.",
        "El pie de apoyo apuntando a la portería: de perfil queda detrás del balón.",
      ],
    },
    figuras: [{ id: "j", nombre: "Jugador", fotogramas: figura }],
    objetos: balones,
    pasos: [
      { t: 0, texto: "Balón parado a 8 metros de la portería, que queda a la derecha, fuera de la imagen. Llega con un paso y apoya el pie junto al balón." },
      {
        t: inicio(0) + T_GOLPE - 0.02,
        texto: `Rasa: el empeine golpea el centro del balón, con la rodilla encima y el cuerpo sobre el balón. Sale por el suelo y llega raso.`,
      },
      {
        t: inicio(1) + T_GOLPE - 0.02,
        texto: `Media, con otro balón en el mismo sitio: golpea algo por debajo del centro y deja el pie menos estirado. Sale a unos ${MEDIA.angulo} grados: a 8 metros pasaría a ${metros(alturaEnPorteria(MEDIA))} m.`,
      },
      {
        t: inicio(2) + T_GOLPE - 0.02,
        texto: `Alta: golpea la parte baja del balón y termina el golpeo hacia arriba, sin echar el cuerpo atrás. Sale a unos ${ALTA.angulo} grados: a 8 metros pasaría a ${metros(alturaEnPorteria(ALTA))} m, por debajo del larguero (2 m).`,
      },
      { t: inicio(2) + T_VUELVE, texto: `Compara los tres recorridos: lo que cambia es el punto de contacto y el final del golpeo, no la fuerza. La rasa (${RASA.v} m/s) es la más segura al palo.` },
    ],
    duracion: inicio(2) + T_VUELVE + 0.6,
    fuentes: [],
    nivelEvidencia: "P",
  },
];
