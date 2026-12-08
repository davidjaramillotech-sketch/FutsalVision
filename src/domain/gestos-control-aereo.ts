import type { Punto } from "./escenas";
import { GRAVEDAD, HUESOS, RADIO_BALON, articulaciones, construirPose, punto, type Gesto, type Pose, type PuntoCuerpo } from "./gestos";

/**
 * Lote B (demostraciones corporales): primer gesto con balón físico. El balón vuela en parábola con la
 * gravedad real, el pecho amortigua (el balón sale a menos de la mitad de su velocidad), bota como un balón
 * de futsal (Regla 2: de 2 m, primer bote de 50 a 65 cm, S1) y no atraviesa a nadie. La técnica es práctica
 * de campo [P] (plan de la FIFA del lote 33, S48): ilustración esquemática, sin revisión de un entrenador.
 *
 * Vista lateral: quien recibe (j) mira hacia +x; quien lanza (c) está a 5 m y mira hacia −x (espejo).
 */

const TOBILLO = HUESOS.tobillo;
const CADERA_DE_PIE = HUESOS.muslo + HUESOS.pierna + HUESOS.tobillo;
const rad = (g: number) => (g * Math.PI) / 180;

/** Quien lanza se escribe mirando a +x en x ≈ 0 y se refleja en x = ESPEJO: queda en x ≈ 2,7. */
const ESPEJO = 1.35;
const reflejar = ([x, y]: Punto): Punto => [2 * ESPEJO - x, y];

const pto = (pose: Pose, p: PuntoCuerpo): Punto => punto(articulaciones(pose), p);
/** Centro del balón pegado al pecho: a un radio de la superficie, en la dirección hacia la que mira el pecho. */
const enPecho = (pose: Pose): Punto => {
  const q = pto(pose, "pecho");
  return [q[0] + Math.cos(rad(pose.tronco)) * RADIO_BALON, q[1] - Math.sin(rad(pose.tronco)) * RADIO_BALON];
};
/** Centro del balón sujeto con las manos (desplazado desde la mano cercana) en quien lanza, ya reflejado. */
const enManos = (pose: Pose): Punto => {
  const m = pto(pose, "mano:0");
  return reflejar([m[0] + 0.09, m[1] + 0.06]);
};

// ── Quien lanza: lanzamiento suave por abajo, con las dos manos ──

const lanzaSujeta = construirPose({
  cadera: [0, CADERA_DE_PIE - 0.02], tronco: 5,
  tobillos: [[0.05, TOBILLO], [-0.12, TOBILLO]],
  manos: [[0.28, 0.9], [0.26, 0.9]], ancla: "tobillo:0",
});
const lanzaAtras = construirPose({
  cadera: [-0.03, 0.88], tronco: 20,
  tobillos: [[0.05, TOBILLO], [-0.12, TOBILLO]],
  manos: [[0.22, 0.75], [0.2, 0.75]], ancla: "tobillo:0",
});
const lanzaSuelta = construirPose({
  cadera: [0.04, 0.92], tronco: 0,
  tobillos: [[0.05, TOBILLO], [-0.12, TOBILLO]],
  manos: [[0.42, 1.0], [0.4, 1.0]], ancla: "tobillo:0",
});
const lanzaFinal = construirPose({
  cadera: [0.04, 0.93], tronco: -2,
  tobillos: [[0.05, TOBILLO], [-0.12, TOBILLO]],
  manos: [[0.42, 1.25], [0.4, 1.25]], ancla: "tobillo:0",
});
const lanzaReposo = construirPose({
  cadera: [0, CADERA_DE_PIE - 0.01], tronco: 0,
  tobillos: [[0.05, TOBILLO], [-0.12, TOBILLO]],
  manos: [[0.08, 0.86], [0.06, 0.86]], ancla: "tobillo:0",
});

// ── Quien recibe: pecho fuera, amortigua, deja caer y primer toque para conducir ──

const X = -2.3;
/** Brazos abiertos hacia los lados: de perfil se ven algo por detrás del tronco, fuera del camino del balón. */
const recibeEspera = construirPose({
  cadera: [X - 0.02, 0.92], tronco: 0,
  tobillos: [[X + 0.05, TOBILLO], [X - 0.12, TOBILLO]],
  manos: [[X - 0.12, 1.0], [X - 0.14, 1.0]], ancla: "tobillo:0",
});
const recibePecho = construirPose({
  cadera: [X + 0.02, 0.9], tronco: -12, cabeza: 15,
  tobillos: [[X + 0.05, TOBILLO], [X - 0.12, TOBILLO]],
  manos: [[X - 0.04, 1.0], [X - 0.06, 1.0]], ancla: "tobillo:0",
});
const recibeAmortigua = construirPose({
  cadera: [X - 0.1, 0.83], tronco: -6, cabeza: 20,
  tobillos: [[X + 0.05, TOBILLO], [X - 0.12, TOBILLO]],
  manos: [[X - 0.14, 0.96], [X - 0.16, 0.96]], ancla: "tobillo:0",
});
const recibeMira = construirPose({
  cadera: [X - 0.06, 0.86], tronco: 8, cabeza: 15,
  tobillos: [[X + 0.05, TOBILLO], [X - 0.12, TOBILLO]],
  manos: [[X - 0.12, 0.92], [X - 0.14, 0.92]], ancla: "tobillo:0",
});

// Recorrido del balón.
const T_SUELTA = 0.6;
const T_PECHO = 1.35;
const T_DEJA = 1.47;
const SALE = enManos(lanzaSuelta);
const PECHO = enPecho(recibePecho);
const DEJA = enPecho(recibeAmortigua);
/** Cae casi sin velocidad vertical (vy₀ ≈ 0): el tiempo de caída libre desde el pecho. */
const CAIDA = Math.sqrt((2 * (DEJA[1] - RADIO_BALON)) / GRAVEDAD);
const BOTA: Punto = [DEJA[0] + 0.38, RADIO_BALON];
const T_BOTA = T_DEJA + CAIDA;
/**
 * Bote de futsal: devuelve el 52 % de la velocidad vertical; el roce frena el avance, pero un balón sin efecto
 * conserva al menos 3/5 de la horizontal (lote 50): llega a 0,8 m/s y sale a 0,52.
 */
const VY_BOTE = 0.52 * GRAVEDAD * CAIDA;
const VX_BOTE = 0.52;
const T_TOQUE = T_BOTA + 0.4;
const TOQUE: Punto = [BOTA[0] + VX_BOTE * 0.4, RADIO_BALON + VY_BOTE * 0.4 - (GRAVEDAD * 0.4 * 0.4) / 2];

/** Primer toque: el empeine queda detrás y debajo del balón, con la punta un poco hacia abajo. */
const PIE_TOQUE = 30;
const empeineDesdeTobillo = (() => {
  const p = construirPose({ cadera: [0, 0.9], tronco: 0, tobillos: [[0, 0.3], [0, TOBILLO]], pies: [PIE_TOQUE, 0], manos: [[0, 0.9], [0, 0.9]] });
  const a = articulaciones(p);
  const e = punto(a, "empeine:0");
  return [e[0] - a.tobillo[0][0], e[1] - a.tobillo[0][1]] as Punto;
})();
const EMPEINE: Punto = [TOQUE[0] - 0.8 * RADIO_BALON, TOQUE[1] - 0.6 * RADIO_BALON];
const TOBILLO_TOQUE: Punto = [EMPEINE[0] - empeineDesdeTobillo[0], EMPEINE[1] - empeineDesdeTobillo[1]];

const recibeToca = construirPose({
  cadera: [X - 0.02, 0.9], tronco: 6, cabeza: 25,
  tobillos: [TOBILLO_TOQUE, [X - 0.12, TOBILLO]], pies: [PIE_TOQUE, 0],
  manos: [[X - 0.12, 0.98], [X + 0.1, 0.95]], ancla: "tobillo:1",
});
const recibeSigue = construirPose({
  cadera: [X + 0.35, 0.9], tronco: 10,
  tobillos: [[X + 0.55, TOBILLO], [X, 0.2]], pies: [0, 35],
  manos: [[X + 0.05, 0.95], [X + 0.4, 0.95]], ancla: "tobillo:0",
});

const SALE_TOQUE: Punto = [TOQUE[0] + 0.6, RADIO_BALON];


// ── Control con el muslo (una persona): se lanza el balón a unos 2 m y se amortigua con el muslo ──

/** Centro del balón sobre la cara del muslo cercano (a un radio, en la dirección que mira el muslo). */
const enMuslo = (pose: Pose): Punto => {
  const q = pto(pose, "muslo:0");
  const m = pose.piernas[0].muslo;
  return [q[0] + Math.cos(rad(m)) * RADIO_BALON, q[1] + Math.sin(rad(m)) * RADIO_BALON];
};
/** Centro del balón sujeto delante, sin reflejar (la persona mira a +x). */
const enManosPropias = (pose: Pose, dx = 0.09, dy = 0.06): Punto => {
  const m = pto(pose, "mano:0");
  return [m[0] + dx, m[1] + dy];
};

const musloSujeta = construirPose({
  cadera: [0, CADERA_DE_PIE - 0.02], tronco: 3,
  tobillos: [[0.05, TOBILLO], [-0.08, TOBILLO]],
  manos: [[0.3, 1.0], [0.28, 1.0]], ancla: "tobillo:0",
});
const musloLanza = construirPose({
  cadera: [0, CADERA_DE_PIE], tronco: 0,
  tobillos: [[0.05, TOBILLO], [-0.08, TOBILLO]],
  manos: [[0.4, 1.32], [0.38, 1.32]], ancla: "tobillo:0",
});
/** Mira el balón que cae desde arriba: la cabeza se inclina hacia atrás, lejos de su trayectoria. */
const musloEspera = construirPose({
  cadera: [-0.02, 0.92], tronco: -5, cabeza: -15,
  tobillos: [[0.05, TOBILLO], [-0.08, TOBILLO]],
  manos: [[-0.1, 0.95], [-0.14, 0.95]], ancla: "tobillo:1",
});
const musloArriba = construirPose({
  cadera: [0, 0.93], tronco: -5, cabeza: 30,
  tobillos: [[0.4, 0.52], [-0.08, TOBILLO]], pies: [20, 0],
  manos: [[-0.12, 0.98], [-0.16, 0.98]], ancla: "tobillo:1",
});
const musloAmortigua = construirPose({
  cadera: [-0.01, 0.92], tronco: 0, cabeza: 30,
  tobillos: [[0.33, 0.4], [-0.08, TOBILLO]], pies: [25, 0],
  manos: [[-0.12, 0.98], [-0.16, 0.98]], ancla: "tobillo:1",
});
const musloBaja = construirPose({
  cadera: [0, 0.92], tronco: 4, cabeza: 25,
  tobillos: [[0.12, TOBILLO], [-0.08, TOBILLO]],
  manos: [[-0.08, 0.95], [-0.12, 0.95]], ancla: "tobillo:1",
});

const M_SUELTA = 0.3;
const M_SALE = enManosPropias(musloLanza, 0.06, 0.09);
const M_CONTACTO = enMuslo(musloArriba);
/** Vuelo hasta el muslo con cima a unos 2 m: vy₀ para subir hasta 2 m y el tiempo hasta caer al muslo. */
const M_VY0 = Math.sqrt(2 * GRAVEDAD * (2 - M_SALE[1]));
const M_VUELO = (M_VY0 + Math.sqrt(M_VY0 * M_VY0 - 2 * GRAVEDAD * (M_CONTACTO[1] - M_SALE[1]))) / GRAVEDAD;
const M_T_CONTACTO = M_SUELTA + M_VUELO;
const M_T_DEJA = M_T_CONTACTO + 0.12;
const M_DEJA = enMuslo(musloAmortigua);
/** Cae casi sin impulso, rodando un poco hacia delante por el muslo inclinado. */
const M_CAIDA = Math.sqrt((2 * (M_DEJA[1] - RADIO_BALON)) / GRAVEDAD);
const M_BOTA: Punto = [M_DEJA[0] + 0.42, RADIO_BALON];
const M_T_BOTA = M_T_DEJA + M_CAIDA;
/** Bote de futsal: devuelve la mitad de la velocidad vertical. */
const M_SUBE = (0.5 * GRAVEDAD * M_CAIDA * 2) / GRAVEDAD;
const M_T_BOTA2 = M_T_BOTA + M_SUBE;
/** Tras el bote conserva unos 2/3 de la velocidad horizontal (sin efecto, al menos 3/5; lote 50). */
const M_BOTA2: Punto = [M_BOTA[0] + 0.27, RADIO_BALON];

export const GESTOS_CONTROL_AEREO: Gesto[] = [
  {
    id: "control-pecho",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Control con el pecho: amortiguar y dejar el balón a los pies",
    descripcion:
      "Un compañero, a 5 metros, lanza el balón suave con las manos. El balón sube en parábola hasta casi 2 metros y baja al pecho de quien recibe, que lo saca hacia fuera, lo retira en el contacto para amortiguar y deja caer el balón delante de sus pies; bota bajo y lo empuja con el empeine para empezar a conducir. El portero, a la derecha, queda fuera de la imagen.",
    ancho: 6.4,
    personasFuera: 1,
    balonFisico: true,
    // En el móvil, seguir la acción: primero quien lanza y, con el balón en el aire, quien recibe.
    camara: { ancho: 3.4, puntos: [{ t: 0.45, x: 1.5 }, { t: 1.3, x: -1.2 }] },
    fidelidad: {
      muestra: [
        "La altura real del balón: una parábola con gravedad, que sube hasta unos 2 metros.",
        "El contacto con el pecho, marcado con un anillo, y el pecho que retrocede y baja para amortiguar.",
        "El balón que cae delante de los pies, sin chocar con las rodillas, y su bote bajo de balón de futsal.",
        "El primer toque con el empeine para salir conduciendo.",
      ],
      noMuestra: [
        "La apertura de los brazos hacia los lados: de perfil solo se ven un poco por detrás del cuerpo.",
        "Cómo se redondean los hombros: el tronco del dibujo es rígido.",
        "Los dos pasos de conducción, el tiro y el portero: están en la explicación del ejercicio.",
      ],
    },
    figuras: [
      {
        id: "c",
        nombre: "Quien lanza",
        rol: "companero",
        etiqueta: "Lanza",
        espejo: ESPEJO,
        fotogramas: [
          { t: 0, pose: lanzaSujeta, apoyos: ["pie:0", "pie:1"] },
          { t: 0.35, pose: lanzaAtras, apoyos: ["pie:0", "pie:1"] },
          { t: T_SUELTA, pose: lanzaSuelta, apoyos: ["pie:0", "pie:1"] },
          { t: 0.9, pose: lanzaFinal, apoyos: ["pie:0", "pie:1"] },
          { t: 1.8, pose: lanzaReposo, apoyos: ["pie:0", "pie:1"] },
        ],
      },
      {
        id: "j",
        nombre: "Quien recibe",
        etiqueta: "Tú",
        fotogramas: [
          { t: 0, pose: recibeEspera, apoyos: ["pie:0", "pie:1"] },
          { t: 0.85, pose: recibeEspera, apoyos: ["pie:0", "pie:1"] },
          { t: T_PECHO, pose: recibePecho, apoyos: ["pie:0", "pie:1"] },
          { t: T_DEJA, pose: recibeAmortigua, apoyos: ["pie:0", "pie:1"] },
          { t: T_BOTA, pose: recibeMira, apoyos: ["pie:0", "pie:1"] },
          { t: T_TOQUE, pose: recibeToca, apoyos: ["pie:1"] },
          { t: 3.1, pose: recibeSigue, apoyos: ["pie:0"] },
        ],
      },
    ],
    objetos: [
      {
        id: "balon",
        tipo: "balon",
        nombre: "Balón",
        inicio: enManos(lanzaSujeta),
        contactoInicial: { figura: "c", punto: "mano:0" },
        fotogramas: [
          { t: 0.35, pos: enManos(lanzaAtras), contacto: { figura: "c", punto: "mano:0" } },
          { t: T_SUELTA, pos: SALE, contacto: { figura: "c", punto: "mano:0" } },
          { t: T_PECHO, pos: PECHO, vuelo: true, contacto: { figura: "j", punto: "pecho", amortigua: true } },
          { t: T_DEJA, pos: DEJA, contacto: { figura: "j", punto: "pecho" } },
          { t: T_BOTA, pos: BOTA, vuelo: true },
          { t: T_TOQUE, pos: TOQUE, vuelo: true, contacto: { figura: "j", punto: "empeine:0" } },
          { t: T_TOQUE + 0.25, pos: SALE_TOQUE, vuelo: true },
          // Rueda y frena hasta pararse (no se detiene en seco): arranca a 1,8 m/s, el 75 % de su avance tras el toque.
          { t: T_TOQUE + 1.25, pos: [SALE_TOQUE[0] + 0.9, RADIO_BALON], curva: "sube" },
        ],
      },
    ],
    pasos: [
      { t: 0, texto: "Tu compañero, a 5 metros, prepara un lanzamiento suave con las dos manos, por abajo." },
      { t: T_SUELTA, texto: "El balón sale en parábola: sube hasta casi 2 metros y baja hacia tu pecho." },
      { t: 0.85, texto: "Pies firmes, rodillas un poco flexionadas y el pecho hacia fuera, mirando al balón." },
      { t: T_PECHO, texto: "Contacto con el pecho: en ese instante retíralo hacia atrás y baja las caderas para amortiguar." },
      { t: T_DEJA, texto: "El balón cae suelto delante de tus pies, no encima de las rodillas. Bota bajo: es un balón de futsal." },
      { t: T_TOQUE, texto: "Primer toque hacia delante con el empeine, sin esperar a que se pare. Después, dos pasos y tiro." },
    ],
    duracion: 3.6,
    fuentes: ["S48", "S1"],
    nivelEvidencia: "P",
  },
  {
    id: "control-muslo",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Control con el muslo: amortiguar un balón que cae de 2 metros",
    descripcion:
      "La persona lanza el balón con las manos hacia arriba, a unos 2 metros. Mientras cae, sube la rodilla hasta dejar el muslo horizontal, de pie sobre la otra pierna; en el contacto baja el muslo para amortiguar y el balón cae suelto delante del pie, con un bote bajo.",
    ancho: 2.4,
    balonFisico: true,
    fidelidad: {
      muestra: [
        "La altura real del lanzamiento: el balón sube a 2 metros y cae en parábola.",
        "El contacto con el muslo, marcado con un anillo, y el muslo que baja para amortiguar.",
        "El balón que cae delante del pie, sin chocar con la rodilla, y su bote bajo de balón de futsal.",
      ],
      noMuestra: [
        "El control con el interior y con el empeine, que también pide el ejercicio: el interior necesita una vista de frente.",
        "El cambio de pierna cada cinco controles.",
        "Orientar el control hacia un lado para salir jugando.",
      ],
    },
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: musloSujeta, apoyos: ["pie:0", "pie:1"] },
          { t: M_SUELTA, pose: musloLanza, apoyos: ["pie:0", "pie:1"] },
          { t: 0.75, pose: musloEspera, apoyos: ["pie:0", "pie:1"] },
          { t: M_T_CONTACTO, pose: musloArriba, apoyos: ["pie:1"] },
          { t: M_T_DEJA, pose: musloAmortigua, apoyos: ["pie:1"] },
          { t: M_T_DEJA + 0.22, pose: musloBaja, apoyos: ["pie:0", "pie:1"] },
        ],
      },
    ],
    objetos: [
      {
        id: "balon",
        tipo: "balon",
        nombre: "Balón",
        inicio: enManosPropias(musloSujeta),
        contactoInicial: { figura: "j", punto: "mano:0" },
        fotogramas: [
          { t: M_SUELTA, pos: M_SALE, contacto: { figura: "j", punto: "mano:0" } },
          { t: M_T_CONTACTO, pos: M_CONTACTO, vuelo: true, contacto: { figura: "j", punto: "muslo:0", amortigua: true } },
          { t: M_T_DEJA, pos: M_DEJA, contacto: { figura: "j", punto: "muslo:0" } },
          { t: M_T_BOTA, pos: M_BOTA, vuelo: true },
          { t: M_T_BOTA2, pos: M_BOTA2, vuelo: true },
          // Rueda un poco y frena hasta pararse.
          { t: M_T_BOTA2 + 0.25, pos: [M_BOTA2[0] + 0.07, RADIO_BALON], curva: "sube" },
        ],
      },
    ],
    pasos: [
      { t: 0, texto: "Sujeta el balón con las dos manos delante de la cintura." },
      { t: M_SUELTA, texto: "Lánzalo hacia arriba, a unos 2 metros: sube y baja delante de ti." },
      { t: 0.75, texto: "Mira el balón y sube la rodilla hasta dejar el muslo horizontal, de pie sobre la otra pierna." },
      { t: M_T_CONTACTO, texto: "Contacto con el muslo: en ese instante bájalo un poco para amortiguar." },
      { t: M_T_DEJA, texto: "El balón cae suelto delante del pie y bota bajo: queda listo para jugar. Repite con la otra pierna." },
    ],
    duracion: M_T_BOTA2 + 0.6,
    fuentes: ["S1"],
    nivelEvidencia: "P",
  },
];
