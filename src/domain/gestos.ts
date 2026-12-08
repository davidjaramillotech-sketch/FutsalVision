import { aplicarCurva, type Curva } from "./demostraciones";
import type { Paso, Punto } from "./escenas";
import type { NivelEvidencia } from "./types";

/**
 * Ilustraciones del gesto: figuras articuladas en vista lateral o frontal.
 *
 * Modelo: huesos de longitud fija (adulto de unos 1,75 m) y ángulos por articulación; las posturas se
 * interpolan por ángulos, así que ningún hueso se estira. Ángulos de las extremidades medidos desde la
 * vertical hacia abajo, positivos hacia +x (hacia delante en la vista lateral): `muslo` 90 es el muslo
 * horizontal hacia delante. `rodilla` y `codo` son la flexión (siempre ≥ 0): la rodilla lleva la pierna
 * hacia atrás y el codo el antebrazo hacia delante. `tronco` 0 es erguido y positivo inclinado hacia
 * delante; 90 es horizontal boca abajo (plancha) y −90, tumbado boca arriba con la cabeza hacia −x.
 *
 * La validación comprueba rangos articulares, que nada atraviese el suelo, que los apoyos declarados
 * lo toquen y que el balón toque el punto del cuerpo indicado. Es una ilustración esquemática de
 * práctica de campo [P]: no sustituye a una demostración real ni a la corrección de un entrenador.
 */

export const HUESOS = {
  tronco: 0.52,
  /** Del hombro al centro de la cabeza. */
  cuello: 0.24,
  cabeza: 0.11,
  muslo: 0.44,
  pierna: 0.43,
  /** Altura del tobillo sobre la planta. */
  tobillo: 0.08,
  /** Del tobillo a la punta, a lo largo de la planta. */
  pie: 0.17,
  talon: 0.05,
  brazo: 0.31,
  /** Del codo al centro de la palma: el punto con que se agarra o se toca. */
  antebrazo: 0.35,
} as const;

/** Radio aproximado de cada punto del cuerpo, para saber si toca o atraviesa el suelo. */
const RADIO = { cabeza: 0.11, hombro: 0.07, cadera: 0.09, rodilla: 0.05, codo: 0.04, mano: 0.04, tobillo: 0.04, talon: 0, punta: 0 } as const;

export interface Pierna {
  muslo: number;
  rodilla: number;
  /**
   * Inclinación de la planta respecto al suelo: 0 = pie plano, positiva baja la punta (de puntillas),
   * negativa la sube (apoyo de talón). El ángulo del tobillo que resulta se valida contra su rango.
   */
  pie?: number;
  /** Escorzo (0 a 1) en la vista frontal, cuando el segmento apunta hacia la cámara o se aleja. */
  escorzo?: { muslo?: number; pierna?: number };
}

export interface Brazo {
  brazo: number;
  codo: number;
  escorzo?: { brazo?: number; antebrazo?: number };
}

export interface Pose {
  /** Posición del punto de anclaje (la cadera si no hay `ancla`). */
  raiz: Punto;
  /** Punto que se queda quieto en `raiz`, p. ej. el tobillo de un pie apoyado: así no resbala. */
  ancla?: PuntoCuerpo;
  tronco: number;
  cabeza?: number;
  /** [0] la pierna cercana a la cámara (o la derecha en vista frontal) y [1] la lejana (o la izquierda). */
  piernas: [Pierna, Pierna];
  brazos: [Brazo, Brazo];
}

type Lado = 0 | 1;
/**
 * Puntos del cuerpo. `pecho` y `muslo:i` son superficies de contacto: están en la piel, por delante del
 * eje del tronco o del muslo (lo que toca el balón), no sobre el hueso.
 */
export type PuntoCuerpo =
  | "cadera"
  | "hombro"
  | "cabeza"
  | "pecho"
  | `${"rodilla" | "tobillo" | "talon" | "punta" | "empeine" | "suela" | "codo" | "mano" | "muslo"}:${Lado}`;

export interface FotogramaPose {
  t: number;
  pose: Pose;
  curva?: Curva;
  /** Puntos que en este instante deben estar apoyados en el suelo. `pie:i` vale con el talón o la punta. */
  apoyos?: (PuntoCuerpo | `pie:${Lado}`)[];
}

export interface Figura {
  id: string;
  nombre: string;
  /**
   * Si existe, la figura mira hacia −x: sus posturas se escriben como si mirara hacia +x y se reflejan
   * respecto a la vertical x = `espejo`.
   */
  espejo?: number;
  /** Colores: jugador (peto), portero (rojo) o compañero (blanco). Por defecto, jugador. */
  rol?: "jugador" | "portero" | "companero";
  /** Texto corto junto a la figura cuando hay más de una. */
  etiqueta?: string;
  fotogramas: FotogramaPose[];
}

export interface Contacto {
  figura: string;
  punto: PuntoCuerpo;
  /** El cuerpo amortigua: el balón debe salir a menos de la mitad de la velocidad con que llegó. */
  amortigua?: boolean;
}

export interface FotogramaObjeto {
  t: number;
  pos: Punto;
  curva?: Curva;
  /**
   * El tramo que acaba en este fotograma es un vuelo libre: la trayectoria es la parábola con gravedad que
   * une los dos extremos en ese tiempo (se ignora `curva`). Así la altura que alcanza el balón es real.
   */
  vuelo?: boolean;
  /** En este instante el balón toca este punto del cuerpo. */
  contacto?: Contacto;
}

export interface Objeto {
  id: string;
  tipo: "balon" | "cono" | "pared";
  nombre: string;
  inicio: Punto;
  /** El balón empieza sujeto o apoyado en este punto del cuerpo (p. ej. en las manos de quien lo lanza). */
  contactoInicial?: Contacto;
  fotogramas?: FotogramaObjeto[];
  /** Instante en que aparece (p. ej. se coloca otro balón en el mismo sitio). Por defecto, desde el principio. */
  aparece?: number;
  /** Instante en que sale de la imagen y deja de dibujarse (p. ej. un tiro que sigue hacia la portería). */
  desaparece?: number;
  /** Nombre del recorrido que se queda dibujado tras el golpeo, para comparar varios tiros («Rasa»). */
  huella?: string;
}

/** ¿Se dibuja el objeto en `t`? */
export const visibleEn = (o: Objeto, t: number) => t >= (o.aparece ?? 0) - 1e-9 && t <= (o.desaparece ?? Infinity) + 1e-9;
/** Más balones que estos no se leen en una ilustración del gesto. */
export const MAX_BALONES_GESTO = 3;

/** Qué enseña de verdad la ilustración y qué queda solo en el texto: la ficha lo dice sin ambigüedad. */
export interface Fidelidad {
  muestra: string[];
  noMuestra: string[];
}

/**
 * Cámara que sigue la acción: una ventana de `ancho` metros (la altura no cambia, así se ve el cuerpo
 * entero y la altura real del balón) que se desplaza en horizontal pasando por `puntos` (centro en x).
 * En pantallas estrechas agranda a las personas; quien mira puede volver a la escena entera.
 */
export interface Camara {
  ancho: number;
  puntos: { t: number; x: number }[];
}

export interface Gesto {
  id: string;
  tipo: "gesto";
  vista: "lateral" | "frontal";
  titulo: string;
  descripcion: string;
  /** Ancho de la vista en metros, centrada en x = 0. La altura es fija (2,2 m). */
  ancho: number;
  /** Qué lado de las extremidades se dibuja delante del balón (por defecto 0, el cercano o el derecho). */
  delante?: Lado;
  /**
   * Personas que hacen falta y no se dibujan (p. ej. quien lanza, a 6 metros, fuera de la imagen). La
   * descripción y los pasos lo dicen.
   */
  personasFuera?: number;
  figuras: Figura[];
  objetos: Objeto[];
  pasos: Paso[];
  duracion: number;
  fuentes: string[];
  nivelEvidencia: NivelEvidencia;
  /**
   * Modo estricto del balón: fuera del suelo solo puede ir en vuelo libre (parábola) o en contacto con el
   * cuerpo en los dos extremos del tramo; los botes respetan el bote bajo del balón de futsal. La vista
   * dibuja además marcas de altura.
   */
  balonFisico?: boolean;
  fidelidad?: Fidelidad;
  camara?: Camara;
}

export const ALTO_VISTA = 2.2;
/** Una ventana más estrecha que esto no deja ver a una persona con los brazos abiertos y el balón delante. */
export const ANCHO_MIN_CAMARA = 2.4;
/** Más rápido que esto (m/s), el desplazamiento de la cámara marea y no deja leer el gesto. */
export const VEL_MAX_CAMARA = 5;

/**
 * Qué parte de la escena se ve en `t`: centro `x` y `ancho` (m). Sin cámara o sin seguir la acción, la
 * escena entera. Entre puntos, la cámara arranca y frena suave.
 */
export function encuadreEn(g: Gesto, t: number, seguir: boolean): { x: number; ancho: number } {
  const c = g.camara;
  if (!seguir || !c || !c.puntos.length) return { x: 0, ancho: g.ancho };
  const ps = c.puntos;
  if (t <= ps[0].t) return { x: ps[0].x, ancho: c.ancho };
  for (let i = 0; i < ps.length - 1; i++) {
    const [a, b] = [ps[i], ps[i + 1]];
    if (t < b.t) return { x: mezcla(a.x, b.x, aplicarCurva("suave", (t - a.t) / (b.t - a.t))), ancho: c.ancho };
  }
  return { x: ps[ps.length - 1].x, ancho: c.ancho };
}
export const RADIO_BALON = 0.11;
export const GRAVEDAD = 9.81;
/**
 * Coeficiente de restitución vertical admitido en un bote. Regla 2 (S1): soltado desde 2 m, el primer
 * bote sube entre 50 y 65 cm, es decir √(0,50/2) ≈ 0,50 … √(0,65/2) ≈ 0,57; se deja un margen por el suelo.
 */
export const BOTE_FUTSAL: readonly [number, number] = [0.4, 0.62];
/** Velocidad máxima razonable de un balón golpeado en futsal (m/s). */
const BALON_MAX = 30;
/** Profundidad del pecho y del muslo desde su eje hasta la piel (m), como el grosor con que se dibujan. */
const PROF_PECHO = 0.1;
const PROF_MUSLO = 0.065;

export interface Articulaciones {
  cadera: Punto;
  hombro: Punto;
  /** Donde nace cada pierna y cada brazo: en vista lateral coinciden con la cadera y el hombro. */
  caderas: [Punto, Punto];
  hombros: [Punto, Punto];
  cabeza: Punto;
  rodilla: [Punto, Punto];
  tobillo: [Punto, Punto];
  talon: [Punto, Punto];
  punta: [Punto, Punto];
  codo: [Punto, Punto];
  mano: [Punto, Punto];
  /** Superficie del pecho (a la altura del esternón) y de la cara delantera de cada muslo. */
  pecho: Punto;
  muslo: [Punto, Punto];
}

const rad = (g: number) => (g * Math.PI) / 180;
/** Dirección de un segmento con el ángulo medido desde la vertical hacia abajo, positivo hacia +x. */
const abajo = (g: number, l: number): Punto => [Math.sin(rad(g)) * l, -Math.cos(rad(g)) * l];
const mas = (a: Punto, b: Punto): Punto => [a[0] + b[0], a[1] + b[1]];

export type Vista = "lateral" | "frontal";

/** Media anchura de caderas y de hombros en la vista frontal. */
const MEDIA_CADERA = 0.09;
const MEDIA_HOMBROS = 0.18;
/** En la vista frontal, la extremidad derecha (0) queda a la izquierda de la imagen (−x). */
const SIGNO: [number, number] = [-1, 1];

/** Desplazamiento lateral (frontal) perpendicular al tronco: gira con él (tumbado de lado, una cadera encima de otra). */
const lateral = (tronco: number, media: number, i: Lado): Punto => [SIGNO[i] * media * Math.cos(rad(tronco)), -SIGNO[i] * media * Math.sin(rad(tronco))];

function desdeCadera(p: Pose, cadera: Punto, vista: Vista): Articulaciones {
  const frontal = vista === "frontal";
  const hombro = mas(cadera, [Math.sin(rad(p.tronco)) * HUESOS.tronco, Math.cos(rad(p.tronco)) * HUESOS.tronco]);
  const caderas: [Punto, Punto] = frontal ? [mas(cadera, lateral(p.tronco, MEDIA_CADERA, 0)), mas(cadera, lateral(p.tronco, MEDIA_CADERA, 1))] : [cadera, cadera];
  const hombros: [Punto, Punto] = frontal ? [mas(hombro, lateral(p.tronco, MEDIA_HOMBROS, 0)), mas(hombro, lateral(p.tronco, MEDIA_HOMBROS, 1))] : [hombro, hombro];
  const giroCabeza = p.tronco + (p.cabeza ?? 0);
  const cabeza = mas(hombro, [Math.sin(rad(giroCabeza)) * HUESOS.cuello, Math.cos(rad(giroCabeza)) * HUESOS.cuello]);
  const pierna = (i: Lado) => {
    const l = p.piernas[i];
    const rodilla = mas(caderas[i], abajo(l.muslo, HUESOS.muslo * (l.escorzo?.muslo ?? 1)));
    const espinilla = l.muslo - l.rodilla;
    const tobillo = mas(rodilla, abajo(espinilla, HUESOS.pierna * (l.escorzo?.pierna ?? 1)));
    if (frontal) {
      // De frente el pie apunta a la cámara: se ve como la anchura de la planta bajo el tobillo. Si la
      // pierna se aleja de la cámara (de rodillas), el pie queda detrás, a la altura del tobillo.
      const planta = mas(tobillo, [0, -HUESOS.tobillo * (l.escorzo?.pierna ?? 1)]);
      return { rodilla, tobillo, talon: mas(planta, [-0.05, 0]), punta: mas(planta, [0.05, 0]) };
    }
    // El pie es rígido: la planta es perpendicular a su eje, y el eje apunta hacia delante.
    const eje = 90 - (l.pie ?? 0);
    const planta = mas(tobillo, abajo(eje - 90, HUESOS.tobillo));
    const talon = mas(planta, abajo(eje + 180, HUESOS.talon));
    const punta = mas(planta, abajo(eje, HUESOS.pie));
    return { rodilla, tobillo, talon, punta };
  };
  const brazo = (i: Lado) => {
    const b = p.brazos[i];
    const codo = mas(hombros[i], abajo(b.brazo, HUESOS.brazo * (b.escorzo?.brazo ?? 1)));
    const mano = mas(codo, abajo(b.brazo + b.codo, HUESOS.antebrazo * (b.escorzo?.antebrazo ?? 1)));
    return { codo, mano };
  };
  const [p0, p1] = [pierna(0), pierna(1)];
  const [b0, b1] = [brazo(0), brazo(1)];
  // Superficies de contacto. De frente miran a la cámara: se quedan sobre el eje. De lado, el pecho está
  // delante del tronco (normal (cos τ, −sen τ)) y la cara del muslo, a 90° de su eje hacia delante y arriba.
  const ejePecho: Punto = [cadera[0] + 0.72 * (hombro[0] - cadera[0]), cadera[1] + 0.72 * (hombro[1] - cadera[1])];
  const pecho = frontal ? ejePecho : mas(ejePecho, [Math.cos(rad(p.tronco)) * PROF_PECHO, -Math.sin(rad(p.tronco)) * PROF_PECHO]);
  const caraMuslo = (i: Lado, rodilla: Punto): Punto => {
    const eje: Punto = [caderas[i][0] + 0.6 * (rodilla[0] - caderas[i][0]), caderas[i][1] + 0.6 * (rodilla[1] - caderas[i][1])];
    const m = p.piernas[i].muslo;
    return frontal ? eje : mas(eje, [Math.cos(rad(m)) * PROF_MUSLO, Math.sin(rad(m)) * PROF_MUSLO]);
  };
  return {
    pecho,
    muslo: [caraMuslo(0, p0.rodilla), caraMuslo(1, p1.rodilla)],
    cadera,
    hombro,
    caderas,
    hombros,
    cabeza,
    rodilla: [p0.rodilla, p1.rodilla],
    tobillo: [p0.tobillo, p1.tobillo],
    talon: [p0.talon, p1.talon],
    punta: [p0.punta, p1.punta],
    codo: [b0.codo, b1.codo],
    mano: [b0.mano, b1.mano],
  };
}

/** Posición de un punto del cuerpo. */
export function punto(a: Articulaciones, p: PuntoCuerpo): Punto {
  if (p === "cadera" || p === "hombro" || p === "cabeza" || p === "pecho") return a[p];
  const [nombre, ladoTxt] = p.split(":") as [string, string];
  const i = Number(ladoTxt) as Lado;
  if (nombre === "muslo") return a.muslo[i];
  if (nombre === "empeine") return [(a.tobillo[i][0] + a.punta[i][0]) / 2, (a.tobillo[i][1] + a.punta[i][1]) / 2];
  if (nombre === "suela") return [(a.talon[i][0] + a.punta[i][0]) / 2, (a.talon[i][1] + a.punta[i][1]) / 2];
  return a[nombre as "rodilla" | "tobillo" | "talon" | "punta" | "codo" | "mano"][i];
}

function transformar(a: Articulaciones, m: (q: Punto) => Punto): Articulaciones {
  const par = (x: [Punto, Punto]): [Punto, Punto] => [m(x[0]), m(x[1])];
  return {
    cadera: m(a.cadera),
    hombro: m(a.hombro),
    caderas: par(a.caderas),
    hombros: par(a.hombros),
    cabeza: m(a.cabeza),
    rodilla: par(a.rodilla),
    tobillo: par(a.tobillo),
    talon: par(a.talon),
    punta: par(a.punta),
    codo: par(a.codo),
    mano: par(a.mano),
    pecho: m(a.pecho),
    muslo: par(a.muslo),
  };
}

const trasladar = (a: Articulaciones, d: Punto) => transformar(a, (q) => mas(q, d));

/** Articulaciones de una postura, con el ancla (o la cadera) en `raiz`. */
export function articulaciones(p: Pose, vista: Vista = "lateral"): Articulaciones {
  const a = desdeCadera(p, [0, 0], vista);
  if (!p.ancla) return trasladar(a, p.raiz);
  const q = punto(a, p.ancla);
  return trasladar(a, [p.raiz[0] - q[0], p.raiz[1] - q[1]]);
}

// Posturas a partir de puntos (cinemática inversa de dos huesos).

const grados = (r: number) => (r * 180) / Math.PI;

/** Ángulo (desde la vertical hacia abajo, + hacia +x) y distancia de `a` a `b`. */
function haciaAbajo(a: Punto, b: Punto): [number, number] {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  return [grados(Math.atan2(dx, -dy)), Math.hypot(dx, dy)];
}

function dosHuesos(origen: Punto, destino: Punto, l1: number, l2: number, que: string) {
  const [angulo, d0] = haciaAbajo(origen, destino);
  if (d0 > l1 + l2 + 0.01) throw new Error(`${que}: punto inalcanzable (a ${d0.toFixed(2)} m; la extremidad mide ${(l1 + l2).toFixed(2)} m)`);
  const d = Math.max(1e-6, Math.min(d0, l1 + l2 - 1e-9));
  const alfa = grados(Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))));
  const beta = grados(Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)))));
  return { angulo, alfa, flexion: 180 - beta, d };
}

export interface PosturaPorPuntos {
  cadera: Punto;
  tronco: number;
  cabeza?: number;
  /** Dónde quedan los tobillos [0, 1]. */
  tobillos: [Punto, Punto];
  /** Inclinación de cada pie (ver `Pierna.pie`). */
  pies?: [number, number];
  manos: [Punto, Punto];
  /**
   * Solo en vista frontal: dónde se ve cada rodilla. Sirve cuando un segmento se aleja de la cámara,
   * p. ej. de rodillas el muslo se ve entero y la pierna casi nada.
   */
  rodillas?: [Punto | undefined, Punto | undefined];
  /** Punto que se queda quieto en las transiciones hacia esta postura. */
  ancla?: PuntoCuerpo;
  vista?: Vista;
}

/**
 * Construye una postura a partir de dónde deben quedar la cadera, los tobillos y las manos. En vista
 * lateral la rodilla se dobla hacia delante y el codo hacia atrás. En la frontal la flexión se ve como
 * escorzo: la rodilla queda en la línea cadera-tobillo, sin irse hacia dentro. Lanza un error si un
 * punto está fuera del alcance de la extremidad: así una postura imposible no llega a dibujarse.
 */
export function construirPose(o: PosturaPorPuntos): Pose {
  const vista = o.vista ?? "lateral";
  const provisional: Pose = {
    raiz: o.cadera,
    tronco: o.tronco,
    cabeza: o.cabeza,
    piernas: [{ muslo: 0, rodilla: 0 }, { muslo: 0, rodilla: 0 }],
    brazos: [{ brazo: 0, codo: 0 }, { brazo: 0, codo: 0 }],
  };
  const base = articulaciones(provisional, vista);
  const pierna = (i: Lado): Pierna => {
    const r = dosHuesos(base.caderas[i], o.tobillos[i], HUESOS.muslo, HUESOS.pierna, `tobillo ${i}`);
    const pie = o.pies?.[i] ?? 0;
    const rodilla = o.rodillas?.[i];
    if (vista === "frontal" && rodilla) {
      const [muslo, dm] = haciaAbajo(base.caderas[i], rodilla);
      const [espinilla, dp] = haciaAbajo(rodilla, o.tobillos[i]);
      if (dm > HUESOS.muslo + 0.01 || dp > HUESOS.pierna + 0.01) throw new Error(`rodilla ${i}: punto inalcanzable`);
      return {
        muslo,
        rodilla: muslo - espinilla,
        pie,
        escorzo: { muslo: Math.max(0.05, dm / HUESOS.muslo), pierna: Math.max(0.05, dp / HUESOS.pierna) },
      };
    }
    if (vista === "frontal") {
      const f = Math.max(0.05, r.d / (HUESOS.muslo + HUESOS.pierna));
      return { muslo: r.angulo, rodilla: 0, pie, escorzo: { muslo: f, pierna: f } };
    }
    return { muslo: r.angulo + r.alfa, rodilla: r.flexion, pie };
  };
  const brazo = (i: Lado): Brazo => {
    const r = dosHuesos(base.hombros[i], o.manos[i], HUESOS.brazo, HUESOS.antebrazo, `mano ${i}`);
    if (vista === "frontal") {
      const f = Math.max(0.05, r.d / (HUESOS.brazo + HUESOS.antebrazo));
      return { brazo: r.angulo, codo: 0, escorzo: { brazo: f, antebrazo: f } };
    }
    return { brazo: r.angulo - r.alfa, codo: r.flexion };
  };
  const pose: Pose = { ...provisional, piernas: [pierna(0), pierna(1)], brazos: [brazo(0), brazo(1)] };
  if (!o.ancla) return pose;
  return { ...pose, ancla: o.ancla, raiz: punto(articulaciones(pose, vista), o.ancla) };
}

const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
/** Ángulos absolutos por el camino corto: una extremidad no da la vuelta entera para pasar de 180° a −110°. */
const mezclaAngulo = (a: number, b: number, k: number) => a + ((((b - a) % 360) + 540) % 360 - 180) * k;

function interpolar(a: Pose, b: Pose, k: number, vista: Vista): Pose {
  // El tramo se ancla en el punto que fija la postura de destino: si ese punto ya estaba en su sitio
  // (un pie apoyado), no se mueve en toda la transición.
  const ancla = b.ancla ?? "cadera";
  const desde = punto(articulaciones(a, vista), ancla);
  const pierna = (x: Pierna, y: Pierna): Pierna => ({
    muslo: mezclaAngulo(x.muslo, y.muslo, k),
    rodilla: mezcla(x.rodilla, y.rodilla, k),
    pie: mezcla(x.pie ?? 0, y.pie ?? 0, k),
    escorzo: {
      muslo: mezcla(x.escorzo?.muslo ?? 1, y.escorzo?.muslo ?? 1, k),
      pierna: mezcla(x.escorzo?.pierna ?? 1, y.escorzo?.pierna ?? 1, k),
    },
  });
  const brazo = (x: Brazo, y: Brazo): Brazo => ({
    brazo: mezclaAngulo(x.brazo, y.brazo, k),
    codo: mezcla(x.codo, y.codo, k),
    escorzo: {
      brazo: mezcla(x.escorzo?.brazo ?? 1, y.escorzo?.brazo ?? 1, k),
      antebrazo: mezcla(x.escorzo?.antebrazo ?? 1, y.escorzo?.antebrazo ?? 1, k),
    },
  });
  return {
    ancla,
    raiz: [mezcla(desde[0], b.raiz[0], k), mezcla(desde[1], b.raiz[1], k)],
    tronco: mezclaAngulo(a.tronco, b.tronco, k),
    cabeza: mezcla(a.cabeza ?? 0, b.cabeza ?? 0, k),
    piernas: [pierna(a.piernas[0], b.piernas[0]), pierna(a.piernas[1], b.piernas[1])],
    brazos: [brazo(a.brazos[0], b.brazos[0]), brazo(a.brazos[1], b.brazos[1])],
  };
}

function poseEn(f: Figura, t: number, vista: Vista): Pose {
  const fs = [...f.fotogramas].sort((x, y) => x.t - y.t);
  if (t <= fs[0].t) return fs[0].pose;
  for (let i = 0; i < fs.length - 1; i++) {
    const [a, b] = [fs[i], fs[i + 1]];
    if (t < b.t) return interpolar(a.pose, b.pose, aplicarCurva(b.curva ?? "suave", (t - a.t) / (b.t - a.t)), vista);
  }
  return fs[fs.length - 1].pose;
}

/** Tramo del recorrido de un objeto entre dos fotogramas, con su velocidad al salir y al llegar (m/s). */
export interface TramoBalon {
  desde: number;
  hasta: number;
  a: Punto;
  b: Punto;
  vuelo: boolean;
  curva: Curva;
  contactoA?: Contacto;
  contactoB?: Contacto;
  salida: Punto;
  llegada: Punto;
}

/**
 * Pendiente de cada curva al empezar y al acabar el tramo, en veces la velocidad media: así un balón que rueda
 * con «sube» arranca al doble de la media y acaba parado (frenada uniforme).
 */
const PENDIENTE: Record<Curva, [number, number]> = { suave: [0, 0], lineal: [1, 1], fluida: [1, 1], sube: [2, 0], baja: [0, 2], acelera: [0, 1.5] };
const curva = (f: FotogramaObjeto): Curva => f.curva ?? "lineal";

/** Velocidad vertical inicial de la parábola que va de `a` a `b` en `T` segundos. */
const vyInicial = (a: Punto, b: Punto, T: number) => (b[1] - a[1]) / T + (GRAVEDAD * T) / 2;

export function tramosBalon(o: Objeto): TramoBalon[] {
  const fs: FotogramaObjeto[] = [{ t: 0, pos: o.inicio, contacto: o.contactoInicial }, ...[...(o.fotogramas ?? [])].sort((x, y) => x.t - y.t)];
  const r: TramoBalon[] = [];
  for (let i = 0; i < fs.length - 1; i++) {
    const [x, y] = [fs[i], fs[i + 1]];
    const T = y.t - x.t;
    const vx = (y.pos[0] - x.pos[0]) / T;
    const vuelo = !!y.vuelo;
    const vy0 = vuelo ? vyInicial(x.pos, y.pos, T) : (y.pos[1] - x.pos[1]) / T;
    r.push({
      desde: x.t,
      hasta: y.t,
      a: x.pos,
      b: y.pos,
      vuelo,
      curva: curva(y),
      contactoA: x.contacto,
      contactoB: y.contacto,
      // Fuera del vuelo, la velocidad media del tramo por la pendiente de su curva al empezar y al acabar.
      salida: vuelo ? [vx, vy0] : [vx * PENDIENTE[curva(y)][0], vy0 * PENDIENTE[curva(y)][0]],
      llegada: vuelo ? [vx, vy0 - GRAVEDAD * T] : [vx * PENDIENTE[curva(y)][1], vy0 * PENDIENTE[curva(y)][1]],
    });
  }
  return r;
}

function objetoEn(o: Objeto, t: number): Punto {
  if (t <= 0) return o.inicio;
  const tramos = tramosBalon(o);
  for (const tr of tramos) {
    if (t >= tr.hasta) continue;
    const s = t - tr.desde;
    if (tr.vuelo) return [tr.a[0] + tr.salida[0] * s, tr.a[1] + tr.salida[1] * s - (GRAVEDAD * s * s) / 2];
    const k = aplicarCurva(tr.curva, s / (tr.hasta - tr.desde));
    return [mezcla(tr.a[0], tr.b[0], k), mezcla(tr.a[1], tr.b[1], k)];
  }
  return tramos.length ? tramos[tramos.length - 1].b : o.inicio;
}

const NOMBRE_PUNTO: Record<string, string> = {
  pecho: "Pecho", muslo: "Muslo", empeine: "Empeine", suela: "Planta", punta: "Punta", talon: "Talón",
  tobillo: "Tobillo", rodilla: "Rodilla", mano: "Mano", codo: "Codo", cabeza: "Cabeza", hombro: "Hombro", cadera: "Cadera",
};

/** Nombre corto de la superficie, sin el lado: «muslo:0» → «Muslo». */
export const nombreDePunto = (p: PuntoCuerpo) => NOMBRE_PUNTO[p.split(":")[0]] ?? p;

/** Una marca de contacto se ve un poco antes del toque y se mantiene un rato después, para poder leerla. */
const MARCA_ANTES = 0.08;
const MARCA_DESPUES = 0.3;

export interface MarcaContacto {
  figura: string;
  punto: PuntoCuerpo;
  nombre: string;
  /** Dónde está ahora esa superficie del cuerpo. */
  pos: Punto;
  /** Balón que toca. */
  objeto: string;
  /**
   * Punto del balón que se golpea, como dirección unitaria desde su centro en el instante del toque (p. ej.
   * [−1, 0], por detrás y en el centro; hacia abajo, por debajo del centro).
   */
  zona: Punto;
}

/** Contactos del balón con el cuerpo que se marcan en el instante `t` (los del lanzamiento con la mano no). */
export function contactosEn(g: Gesto, t: number): MarcaContacto[] {
  const r: MarcaContacto[] = [];
  let estado: EstadoGesto | undefined;
  for (const o of g.objetos) {
    if (!visibleEn(o, t)) continue;
    for (const fo of o.fotogramas ?? []) {
      if (!fo.contacto || fo.contacto.punto.startsWith("mano") || t < fo.t - MARCA_ANTES || t > fo.t + MARCA_DESPUES) continue;
      if (r.some((m) => m.figura === fo.contacto!.figura && m.punto === fo.contacto!.punto)) continue;
      estado ??= estadoGesto(g, t);
      const fig = estado.figuras[fo.contacto.figura];
      if (!fig) continue;
      const enToque = punto(estadoGesto(g, fo.t).figuras[fo.contacto.figura], fo.contacto.punto);
      const [dx, dy] = [enToque[0] - fo.pos[0], enToque[1] - fo.pos[1]];
      const d = Math.hypot(dx, dy) || 1;
      r.push({
        figura: fo.contacto.figura,
        punto: fo.contacto.punto,
        nombre: nombreDePunto(fo.contacto.punto),
        pos: punto(fig, fo.contacto.punto),
        objeto: o.id,
        zona: [dx / d, dy / d],
      });
    }
  }
  return r;
}

/** Refleja la figura si mira hacia −x. */
const colocar = (f: Figura, a: Articulaciones) => (f.espejo === undefined ? a : transformar(a, ([x, y]) => [2 * f.espejo! - x, y]));

export interface EstadoGesto {
  figuras: Record<string, Articulaciones>;
  objetos: Record<string, Punto>;
}

export function estadoGesto(g: Gesto, t: number): EstadoGesto {
  const figuras: Record<string, Articulaciones> = {};
  for (const f of g.figuras) figuras[f.id] = colocar(f, articulaciones(poseEn(f, t, g.vista), g.vista));
  const objetos: Record<string, Punto> = {};
  for (const o of g.objetos) objetos[o.id] = objetoEn(o, t);
  return { figuras, objetos };
}

/** Todos los puntos con su radio, para comprobar el suelo y los límites de la vista. */
function puntos(a: Articulaciones): { nombre: string; p: Punto; r: number }[] {
  const r: { nombre: string; p: Punto; r: number }[] = [
    { nombre: "cabeza", p: a.cabeza, r: RADIO.cabeza },
    { nombre: "hombro", p: a.hombro, r: RADIO.hombro },
    { nombre: "cadera", p: a.cadera, r: RADIO.cadera },
  ];
  for (const i of [0, 1] as const) {
    for (const n of ["rodilla", "tobillo", "talon", "punta", "codo", "mano"] as const) r.push({ nombre: `${n}:${i}`, p: a[n][i], r: RADIO[n] });
  }
  return r;
}

/** Distancia de `p` al segmento `a`-`b`. */
function aSegmento(p: Punto, a: Punto, b: Punto): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l2 = dx * dx + dy * dy;
  const k = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy);
}

/** Segmentos del cuerpo con su medio grosor dibujado (m). */
function segmentosCuerpo(a: Articulaciones): { que: string; a: Punto; b: Punto; r: number; lado?: 0 | 1 }[] {
  const r: { que: string; a: Punto; b: Punto; r: number; lado?: 0 | 1 }[] = [
    { que: "el tronco", a: a.cadera, b: a.hombro, r: 0.1 },
    { que: "la cabeza", a: a.cabeza, b: a.cabeza, r: 0.11 },
  ];
  for (const i of [0, 1] as const) {
    r.push(
      { que: "el muslo", a: a.caderas[i], b: a.rodilla[i], r: 0.0625, lado: i },
      { que: "la pierna", a: a.rodilla[i], b: a.tobillo[i], r: 0.0525, lado: i },
      { que: "el pie", a: a.talon[i], b: a.punta[i], r: 0.0325, lado: i },
      { que: "el brazo", a: a.hombros[i], b: a.codo[i], r: 0.0425, lado: i },
      { que: "el antebrazo", a: a.codo[i], b: a.mano[i], r: 0.0375, lado: i },
    );
  }
  return r;
}

/** Cerca de un contacto el balón toca el cuerpo a propósito: ahí no se busca choque. */
const MARGEN_CONTACTO = 0.07;

/**
 * Primer instante del tramo en que el balón se superpone a una parte del cuerpo (lo vería así quien mira).
 * En la vista lateral el balón va en el plano del lado cercano: el brazo y la pierna del otro lado quedan
 * por detrás (p. ej. el pie de apoyo junto al balón) y se dibujan detrás de él, así que no cuentan.
 */
function primerChoque(g: Gesto, o: Objeto, tr: TramoBalon): { t: number; que: string; figura: string } | undefined {
  const contactos = [...(o.contactoInicial ? [0] : []), ...(o.fotogramas ?? []).filter((f) => f.contacto).map((f) => f.t)];
  const lejano = 1 - (g.delante ?? 0);
  for (let t = tr.desde; t <= tr.hasta + 1e-9; t += 0.01) {
    if (contactos.some((c) => Math.abs(t - c) < MARGEN_CONTACTO) || !visibleEn(o, t)) continue;
    const s = estadoGesto(g, t);
    const b = s.objetos[o.id];
    for (const f of g.figuras) {
      const seg = segmentosCuerpo(s.figuras[f.id]).find((x) => x.lado !== lejano && aSegmento(b, x.a, x.b) < RADIO_BALON + x.r - 0.01);
      if (seg) return { t, que: seg.que, figura: f.nombre.toLowerCase() };
    }
  }
  return undefined;
}

const rapidez = (v: Punto) => Math.hypot(v[0], v[1]);
/** Parte de la velocidad horizontal que conserva un balón hueco sin efecto al chocar con el suelo. */
const RETENCION_HORIZONTAL: readonly [number, number] = [0.6, 1];
/** Cambio de velocidad (m/s) que se admite entre dos tramos sin contacto: lo que no se nota al verlo. */
const SALTO_VELOCIDAD = 0.5;
const enSuelo = (p: Punto) => Math.abs(p[1] - RADIO_BALON) <= 0.02;
const f2 = (n: number) => n.toFixed(2);

/**
 * Física del balón: velocidad máxima, amortiguación y, en modo `balonFisico`, que fuera del suelo solo
 * vaya en vuelo libre o llevado por el cuerpo, y que los botes sean los de un balón de futsal.
 */
function validarBalon(g: Gesto, o: Objeto): string[] {
  const errores: string[] = [];
  const tramos = tramosBalon(o);
  tramos.forEach((tr, i) => {
    const v = Math.max(rapidez(tr.salida), rapidez(tr.llegada));
    if (v > BALON_MAX) errores.push(`${o.id}: entre t=${f2(tr.desde)} y t=${f2(tr.hasta)} va a ${v.toFixed(1)} m/s (más de ${BALON_MAX} m/s)`);
    if (g.balonFisico && !tr.vuelo) {
      const rueda = enSuelo(tr.a) && enSuelo(tr.b);
      const llevado = !!tr.contactoA && !!tr.contactoB;
      if (!rueda && !llevado) {
        errores.push(`${o.id}: entre t=${f2(tr.desde)} y t=${f2(tr.hasta)} el balón se mueve por el aire sin una trayectoria física (márcalo como vuelo o como llevado por el cuerpo)`);
      }
    }
    if (tr.contactoB?.amortigua) {
      const sig = tramos[i + 1];
      const [vin, vout] = [rapidez(tr.llegada), sig ? rapidez(sig.salida) : 0];
      if (vout > vin / 2) errores.push(`${o.id}: en t=${f2(tr.hasta)} el ${nombreDePunto(tr.contactoB.punto).toLowerCase()} no amortigua (llega a ${vin.toFixed(1)} m/s y sale a ${vout.toFixed(1)} m/s)`);
    }
    if (g.balonFisico && g.vista === "lateral" && !(tr.contactoA && tr.contactoB)) {
      const choque = primerChoque(g, o, tr);
      if (choque) errores.push(`${o.id}: en t=${f2(choque.t)} el balón atraviesa ${choque.que} de ${choque.figura}`);
    }
    // Continuidad: sin nadie que lo toque, el balón no cambia de velocidad de golpe. Al chocar con el suelo
    // (bote o toma de tierra) cambia la vertical, pero la horizontal se conserva entre 3/5 y el total: es un
    // balón hueco sin efecto (I = 2/3·m·R²), que como mucho pasa a rodar. Un balón que sale de la imagen ya no cuenta.
    if (g.balonFisico && !tr.contactoB && !(o.desaparece !== undefined && o.desaparece <= tr.hasta + 1e-9)) {
      const sigue = tramos[i + 1];
      const vout: Punto = sigue ? sigue.salida : [0, 0];
      if (tr.vuelo && enSuelo(tr.b) && tr.llegada[1] < 0) {
        const k = Math.abs(tr.llegada[0]) > 0.2 ? vout[0] / tr.llegada[0] : 1;
        if (k < RETENCION_HORIZONTAL[0] - 1e-6 || k > RETENCION_HORIZONTAL[1] + 1e-6) {
          errores.push(`${o.id}: al chocar con el suelo en t=${f2(tr.hasta)} se queda con el ${Math.round(k * 100)} % de la velocidad horizontal; sin efecto, entre el ${RETENCION_HORIZONTAL[0] * 100} y el ${RETENCION_HORIZONTAL[1] * 100} %`);
        }
      } else {
        const salto = Math.hypot(vout[0] - tr.llegada[0], vout[1] - tr.llegada[1]);
        if (salto > SALTO_VELOCIDAD) {
          errores.push(`${o.id}: en t=${f2(tr.hasta)} cambia de velocidad de golpe (de ${rapidez(tr.llegada).toFixed(1)} a ${rapidez(vout).toFixed(1)} m/s) sin que nadie lo toque`);
        }
      }
    }
    // Bote: un vuelo que acaba en el suelo, sin nadie que lo toque, seguido de otro vuelo.
    const sig = tramos[i + 1];
    if (g.balonFisico && tr.vuelo && sig?.vuelo && enSuelo(tr.b) && !tr.contactoB && tr.llegada[1] < 0) {
      const e = sig.salida[1] / -tr.llegada[1];
      if (e < BOTE_FUTSAL[0] || e > BOTE_FUTSAL[1]) {
        errores.push(`${o.id}: el bote en t=${f2(tr.hasta)} devuelve el ${Math.round(e * 100)} % de la velocidad vertical; un balón de futsal, entre ${BOTE_FUTSAL[0] * 100} y ${BOTE_FUTSAL[1] * 100} %`);
      }
    }
  });
  return errores;
}

/**
 * La cámara nunca sale de la escena, no se mueve tan rápido que maree y siempre deja ver entero el balón y
 * la superficie del cuerpo que lo toca: seguir la acción no puede esconder lo que el gesto enseña.
 */
function validarCamara(g: Gesto): string[] {
  const c = g.camara!;
  const errores: string[] = [];
  if (c.ancho < ANCHO_MIN_CAMARA || c.ancho > g.ancho - 0.5) {
    return [`El ancho de la cámara (${c.ancho} m) debe estar entre ${ANCHO_MIN_CAMARA} m y el de la escena menos medio metro`];
  }
  if (!c.puntos.length) return ["La cámara necesita al menos un punto"];
  if (c.puntos.some((q, i) => q.t < 0 || q.t > g.duracion || (i > 0 && q.t <= c.puntos[i - 1].t))) errores.push("Los puntos de la cámara no están en orden o se salen de la duración");
  const limite = (g.ancho - c.ancho) / 2;
  if (c.puntos.some((q) => Math.abs(q.x) > limite + 1e-9)) errores.push(`La cámara se sale de la escena (su centro debe quedar a menos de ${limite.toFixed(2)} m del centro)`);
  const balones = g.objetos.filter((o) => o.tipo === "balon");
  const PASO = 0.01;
  // (Solo los balones a la vista: uno que ya salió de la imagen no se puede seguir.)
  let antes = encuadreEn(g, 0, true).x;
  for (let t = 0; t <= g.duracion + 1e-9; t += PASO) {
    const { x } = encuadreEn(g, t, true);
    const v = Math.abs(x - antes) / PASO;
    antes = x;
    if (v > VEL_MAX_CAMARA + 1e-6) {
      errores.push(`En t=${f2(t)} la cámara se mueve a ${v.toFixed(1)} m/s (más de ${VEL_MAX_CAMARA} m/s)`);
      break;
    }
    const s = estadoGesto(g, t);
    const fuera = balones.find((o) => visibleEn(o, t) && Math.abs(s.objetos[o.id][0] - x) + RADIO_BALON > c.ancho / 2 + 1e-9);
    if (fuera) {
      errores.push(`En t=${f2(t)} el balón sale del encuadre de la cámara`);
      break;
    }
    const tapada = contactosEn(g, t).find((m) => Math.abs(m.pos[0] - x) > c.ancho / 2);
    if (tapada) {
      errores.push(`En t=${f2(t)} el contacto con ${tapada.nombre.toLowerCase()} queda fuera del encuadre`);
      break;
    }
  }
  return errores;
}

/** Comprueba la coherencia de un gesto. Devuelve los errores (vacío si es válido). */
export function validarGesto(g: Gesto): string[] {
  const errores: string[] = [];
  const mitad = g.ancho / 2;
  if (g.ancho < 1.5 || g.ancho > 12) errores.push(`Ancho de la vista fuera de rango: ${g.ancho} m`);
  if (g.duracion > 10) errores.push("Dura más de 10 s: a velocidad muy lenta pasaría de 40 s");
  if (g.figuras.length === 0) errores.push("No hay ninguna figura");
  const ids = [...g.figuras.map((f) => f.id), ...g.objetos.map((o) => o.id)];
  if (new Set(ids).size !== ids.length) errores.push("Hay figuras u objetos con el mismo id");
  if (g.objetos.filter((o) => o.tipo === "balon").length > MAX_BALONES_GESTO) errores.push(`Como mucho ${MAX_BALONES_GESTO} balones`);
  for (const o of g.objetos) {
    if ((o.aparece ?? 0) < 0 || (o.desaparece ?? g.duracion) > g.duracion || (o.aparece ?? 0) >= (o.desaparece ?? Infinity)) errores.push(`${o.id}: aparece o desaparece fuera de la duración`);
    const primero = (o.fotogramas ?? [])[0];
    if (o.aparece !== undefined && primero && primero.t < o.aparece) errores.push(`${o.id}: se mueve antes de aparecer`);
  }

  const rango = (fig: string, t: number, que: string, v: number, min: number, max: number) => {
    if (v < min - 1e-9 || v > max + 1e-9) errores.push(`${fig} en t=${t}: ${que} ${v.toFixed(0)}° fuera de ${min}…${max}°`);
  };
  for (const f of g.figuras) {
    const fs = f.fotogramas;
    if (fs[0]?.t !== 0) errores.push(`${f.id}: el primer fotograma debe empezar en 0`);
    if (fs.some((x, i) => i > 0 && x.t <= fs[i - 1].t)) errores.push(`${f.id}: los fotogramas no están en orden`);
    if (fs.some((x) => x.t > g.duracion)) errores.push(`${f.id}: un fotograma pasa de la duración`);
    for (const { t, pose, apoyos } of fs) {
      // En la vista frontal los ángulos dibujados son proyecciones, no flexiones: ahí solo se comprueba
      // que ningún hueso se vea más largo de lo que es (escorzo), el suelo y los apoyos.
      const lateral = g.vista === "lateral";
      if (lateral) rango(f.id, t, "cabeza", pose.cabeza ?? 0, -45, 45);
      for (const i of [0, 1] as const) {
        const l = pose.piernas[i];
        const b = pose.brazos[i];
        for (const e of [l.escorzo?.muslo, l.escorzo?.pierna, b.escorzo?.brazo, b.escorzo?.antebrazo]) {
          if (e !== undefined && (e < 0.05 || e > 1)) errores.push(`${f.id} en t=${t}: escorzo ${e} fuera de 0,05…1 (un hueso no puede verse más largo de lo que es)`);
        }
        if (!lateral) continue;
        rango(f.id, t, `rodilla ${i}`, l.rodilla, 0, 155);
        // Flexión plantar del tobillo respecto a la pierna: negativa es flexión dorsal (rodilla por delante del pie).
        rango(f.id, t, `tobillo ${i}`, l.muslo - l.rodilla + (l.pie ?? 0), -40, 55);
        // Ángulos relativos al tronco, llevados a un intervalo continuo: tumbado boca arriba, el brazo por
        // encima de la cabeza da −190° con la fórmula y son 170° de flexión de hombro.
        const enIntervalo = (v: number, desde: number) => ((((v - desde) % 360) + 360) % 360) + desde;
        rango(f.id, t, `cadera ${i}`, enIntervalo(l.muslo + pose.tronco, -180), -35, 140);
        rango(f.id, t, `codo ${i}`, b.codo, 0, 150);
        rango(f.id, t, `hombro ${i}`, enIntervalo(b.brazo + pose.tronco, -90), -70, 185);
      }
      const a = colocar(f, articulaciones(pose, g.vista));
      for (const ap of apoyos ?? []) {
        const [nombre, lado] = ap.split(":");
        const candidatos = nombre === "pie" ? [`talon:${lado}`, `punta:${lado}`] : [ap];
        const toca = candidatos.some((c) => {
          const q = puntos(a).find((x) => x.nombre === c) ?? { p: punto(a, c as PuntoCuerpo), r: 0 };
          return Math.abs(q.p[1] - q.r) <= 0.03;
        });
        if (!toca) errores.push(`${f.id} en t=${t}: el apoyo ${ap} no toca el suelo`);
      }
    }
  }

  // Muestreo continuo: nada bajo el suelo ni fuera de la vista.
  for (let t = 0; t <= g.duracion + 1e-9; t += 0.02) {
    const s = estadoGesto(g, t);
    for (const f of g.figuras) {
      for (const q of puntos(s.figuras[f.id])) {
        if (q.p[1] - q.r < -0.02) {
          errores.push(`${f.id}: ${q.nombre} bajo el suelo en t=${t.toFixed(2)}`);
          break;
        }
        if (Math.abs(q.p[0]) > mitad || q.p[1] + q.r > ALTO_VISTA) {
          errores.push(`${f.id}: ${q.nombre} fuera de la vista en t=${t.toFixed(2)}`);
          break;
        }
      }
    }
    for (const o of g.objetos) {
      if (!visibleEn(o, t)) continue;
      const p = s.objetos[o.id];
      if (o.tipo === "balon" && p[1] - RADIO_BALON < -0.01) errores.push(`${o.id}: el balón atraviesa el suelo en t=${t.toFixed(2)}`);
      if (Math.abs(p[0]) > mitad || p[1] > ALTO_VISTA) errores.push(`${o.id}: fuera de la vista en t=${t.toFixed(2)}`);
    }
    if (errores.length > 20) break;
  }

  for (const o of g.objetos) {
    if (o.tipo !== "balon" && o.fotogramas?.length) errores.push(`${o.id}: solo el balón se mueve`);
    if (o.tipo === "balon") errores.push(...validarBalon(g, o));
    const conInicial: FotogramaObjeto[] = o.contactoInicial ? [{ t: 0, pos: o.inicio, contacto: o.contactoInicial }] : [];
    for (const fo of [...conInicial, ...(o.fotogramas ?? [])]) {
      if (fo !== conInicial[0] && (fo.t <= 0 || fo.t > g.duracion)) errores.push(`${o.id}: t=${fo.t} fuera de la duración`);
      if (!fo.contacto) continue;
      const fig = estadoGesto(g, fo.t).figuras[fo.contacto.figura];
      if (!fig) {
        errores.push(`${o.id}: contacto con una figura que no existe (${fo.contacto.figura})`);
        continue;
      }
      const d = Math.hypot(...([0, 1].map((k) => fo.pos[k] - punto(fig, fo.contacto!.punto)[k]) as [number, number]));
      if (d < RADIO_BALON - 0.05 || d > RADIO_BALON + 0.06) {
        errores.push(`${o.id}: en t=${fo.t} no hay contacto con ${fo.contacto.punto} (a ${d.toFixed(2)} m)`);
      }
    }
  }

  if (g.camara) errores.push(...validarCamara(g));
  if (g.fidelidad && (!g.fidelidad.muestra.length || !g.fidelidad.noMuestra.length)) {
    errores.push("La fidelidad debe decir qué muestra el dibujo y qué queda solo en el texto");
  }
  if (g.pasos.length === 0) errores.push("El gesto no tiene pasos explicados");
  if (g.pasos[0]?.t !== 0) errores.push("El primer paso debe empezar en 0");
  if (g.pasos.some((p, i) => (i > 0 && p.t <= g.pasos[i - 1].t) || p.t >= g.duracion)) errores.push("Los pasos no están en orden o se salen de la duración");
  return errores;
}
