import type { Paso, Punto } from "./escenas";
import type { NivelEvidencia } from "./types";

/**
 * Demostraciones de ejercicios que no son jugadas de cancha entera.
 *
 * Tipos (la ficha dice siempre cuál es, y ninguna es un vídeo ni una demostración validada):
 * - «esquema»: vista desde arriba de la zona real del ejercicio (pared, cuadrado, conos) a escala.
 *   Cada persona lleva una marca de hacia dónde mira, que distingue correr de frente, de lado o de
 *   espaldas.
 * - «gesto» (en `gestos.ts`): figura articulada en vista lateral o frontal.
 *
 * Coordenadas en metros con origen en el centro de la zona; x a lo largo, y a lo ancho. Orientación
 * en grados: 0 mira hacia +x y 90 hacia +y.
 */

export type Curva = "suave" | "lineal" | "fluida" | "sube" | "baja" | "acelera";

export interface Pieza {
  id: string;
  tipo: "campo" | "portero" | "balon" | "cono";
  /** Texto corto dentro de la ficha. */
  etiqueta: string;
  /** Nombre completo para la leyenda y los lectores de pantalla. */
  nombre: string;
  equipo?: "A" | "B";
  inicio: Punto;
  /** Hacia dónde mira al empezar. Obligatorio para las personas. */
  mira?: number;
}

export interface Marca {
  /**
   * «porteria»: portería reglamentaria (3 m entre postes, S1); `desde` y `hasta` son los postes y la red
   * se dibuja hacia fuera de la zona.
   */
  tipo: "pared" | "diana" | "linea" | "porteria";
  desde: Punto;
  hasta: Punto;
  texto?: string;
}

export interface Movimiento {
  /** Instante en que la pieza llega a `pos` o a `mira`. */
  t: number;
  pieza: string;
  pos?: Punto;
  mira?: number;
  /** Cómo se recorre el tramo que termina aquí. Por defecto, «suave» (arranca y frena). */
  curva?: Curva;
  /** En este tramo, la persona mira hacia donde avanza (correr de frente, conducir). */
  mirando?: "avance";
}

export interface Esquema {
  id: string;
  tipo: "esquema";
  titulo: string;
  descripcion: string;
  zona: { largo: number; ancho: number };
  /** Personas que aparecen. Los conos y el balón no cuentan. */
  requisito: { campo: number; porteros: number };
  piezas: Pieza[];
  marcas: Marca[];
  movimientos: Movimiento[];
  pasos: Paso[];
  duracion: number;
  fuentes: string[];
  nivelEvidencia: NivelEvidencia;
}

/**
 * Radio con que se dibuja una persona: proporcional a la vista para que en un móvil de 360 px la ficha
 * mida unos 20 px y su letra unos 11 px también en las zonas grandes, sin exagerar en las pequeñas.
 */
export function radioPersona(zona: { largo: number; ancho: number }): number {
  return Math.min(0.65, Math.max(0.3, (zona.largo + 2) * 0.032));
}

const CURVAS: Record<Exclude<Curva, "fluida">, (u: number) => number> = {
  suave: (u) => u * u * (3 - 2 * u),
  lineal: (u) => u,
  // Un balón que sube frena (cuadrática exacta en caída libre) y uno que baja acelera.
  sube: (u) => 1 - (1 - u) * (1 - u),
  baja: (u) => u * u,
  // Salida de velocidad: arranca rápido y sigue ganando velocidad, que al final es 1,5 veces la media
  // (con «baja» sería el doble, irreal en 5 o 10 metros).
  acelera: (u) => u ** 1.5,
};

/** Avance (0 a 1) del tramo según la curva. «fluida» solo tiene sentido con varios puntos: aquí es lineal. */
export function aplicarCurva(curva: Curva, u: number): number {
  return curva === "fluida" ? u : CURVAS[curva](u);
}

interface Nudo {
  t: number;
  pos: Punto;
  curva: Curva;
  mirando?: "avance";
}

function pista(e: Esquema, id: string): Nudo[] {
  const pieza = e.piezas.find((p) => p.id === id)!;
  const marcos = e.movimientos.filter((m) => m.pieza === id && m.pos).sort((a, b) => a.t - b.t);
  return [
    { t: 0, pos: pieza.inicio, curva: "lineal" },
    ...marcos.map((m) => ({ t: m.t, pos: m.pos!, curva: m.curva ?? "suave", mirando: m.mirando })),
  ];
}

/** Catmull-Rom uniforme: pasa por los puntos sin detenerse en ellos. */
function catmull(p0: Punto, p1: Punto, p2: Punto, p3: Punto, u: number): Punto {
  const u2 = u * u;
  const u3 = u2 * u;
  const c = (a: number, b: number, c2: number, d: number) =>
    0.5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u2 + (-a + 3 * b - 3 * c2 + d) * u3);
  return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
}

function posEn(nudos: Nudo[], t: number): Punto {
  if (t <= nudos[0].t) return nudos[0].pos;
  for (let i = 0; i < nudos.length - 1; i++) {
    const a = nudos[i];
    const b = nudos[i + 1];
    if (t >= b.t) continue;
    const u = (t - a.t) / (b.t - a.t);
    if (b.curva === "fluida") {
      return catmull(nudos[i - 1]?.pos ?? a.pos, a.pos, b.pos, nudos[i + 2]?.pos ?? b.pos, u);
    }
    const k = CURVAS[b.curva](u);
    return [a.pos[0] + (b.pos[0] - a.pos[0]) * k, a.pos[1] + (b.pos[1] - a.pos[1]) * k];
  }
  return nudos[nudos.length - 1].pos;
}

const normal = (g: number) => ((g % 360) + 360) % 360;
/** Diferencia más corta de `a` a `b`, entre −180 y 180. */
const giro = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;

/** Dirección de avance en el tramo [a, b] alrededor de `t`. */
function rumbo(nudos: Nudo[], i: number, t: number): number {
  const a = nudos[i];
  const b = nudos[i + 1];
  const p = posEn(nudos, Math.max(a.t, t - 0.02));
  const q = posEn(nudos, Math.min(b.t - 1e-6, t + 0.02));
  const [dx, dy] = Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4 ? [q[0] - p[0], q[1] - p[1]] : [b.pos[0] - a.pos[0], b.pos[1] - a.pos[1]];
  return normal((Math.atan2(dy, dx) * 180) / Math.PI);
}

function miraEn(e: Esquema, pieza: Pieza, nudos: Nudo[], t: number): number | null {
  if (pieza.mira === undefined) return null;
  // Tramo de avance en curso: mira hacia donde se mueve.
  for (let i = 0; i < nudos.length - 1; i++) {
    if (nudos[i + 1].mirando === "avance" && t > nudos[i].t && t < nudos[i + 1].t) return rumbo(nudos, i, t);
  }
  // Si no, la última orientación conocida (orientación indicada o final de un tramo de avance), y
  // hacia la siguiente orientación indicada si la hay.
  const marcas: { t: number; mira: number; explicita: boolean }[] = [{ t: 0, mira: pieza.mira, explicita: true }];
  for (const m of e.movimientos) if (m.pieza === pieza.id && m.mira !== undefined) marcas.push({ t: m.t, mira: m.mira, explicita: true });
  for (let i = 0; i < nudos.length - 1; i++) {
    if (nudos[i + 1].mirando === "avance") marcas.push({ t: nudos[i + 1].t, mira: rumbo(nudos, i, nudos[i + 1].t - 0.03), explicita: false });
  }
  marcas.sort((a, b) => a.t - b.t);
  let desde = marcas[0];
  for (const m of marcas) if (m.t <= t) desde = m;
  const hasta = marcas.find((m) => m.t > t && m.explicita);
  if (!hasta || hasta.t === desde.t) return normal(desde.mira);
  const u = CURVAS.suave((t - desde.t) / (hasta.t - desde.t));
  return normal(desde.mira + giro(desde.mira, hasta.mira) * u);
}

export interface EstadoPieza {
  pos: Punto;
  /** Grados; `null` si la pieza no tiene orientación (conos y balón). */
  mira: number | null;
}

/** Posición y orientación de cada pieza en el instante `t` (segundos). */
export function estadoEsquema(e: Esquema, t: number): Record<string, EstadoPieza> {
  const r: Record<string, EstadoPieza> = {};
  for (const p of e.piezas) {
    const nudos = pista(e, p.id);
    r[p.id] = { pos: posEn(nudos, t), mira: p.tipo === "campo" || p.tipo === "portero" ? miraEn(e, p, nudos, t) : null };
  }
  return r;
}

/**
 * Puntos por los que pasa una pieza entre `desde` y `hasta` (para dibujar su recorrido). Vacío si en
 * ese tramo apenas se mueve (menos de 15 cm): así no se dibujan flechas sin sentido.
 */
export function recorridoEsquema(e: Esquema, id: string, desde = 0, hasta = e.duracion, paso = 0.05): Punto[] {
  const nudos = pista(e, id);
  const puntos: Punto[] = [];
  // Sin puntos repetidos: un último tramo de longitud cero orientaría mal la flecha del final.
  const anadir = (q: Punto) => {
    const u = puntos.at(-1);
    if (!u || Math.hypot(q[0] - u[0], q[1] - u[1]) > 0.01) puntos.push(q);
  };
  for (let t = desde; t < hasta; t += paso) anadir(posEn(nudos, t));
  anadir(posEn(nudos, hasta));
  let largo = 0;
  for (let i = 1; i < puntos.length; i++) largo += Math.hypot(puntos[i][0] - puntos[i - 1][0], puntos[i][1] - puntos[i - 1][1]);
  return largo < 0.15 ? [] : puntos;
}

/** Tramo de tiempo del paso que se explica en el instante `t`. */
export function tramoDelPaso(e: { pasos: Paso[]; duracion: number }, t: number): [number, number] {
  let i = 0;
  e.pasos.forEach((p, k) => {
    if (t >= p.t) i = k;
  });
  return [e.pasos[i].t, e.pasos[i + 1]?.t ?? e.duracion];
}

/** Más balones que estos no se leen en la pantalla de un móvil. */
const MAX_BALONES = 6;

/** Comprueba la coherencia de un esquema. Devuelve los errores (vacío si es válido). */
export function validarEsquema(e: Esquema): string[] {
  const errores: string[] = [];
  const { largo, ancho } = e.zona;
  if (largo < 2 || largo > 40 || ancho < 2 || ancho > 25) errores.push(`Zona fuera de rango: ${largo} × ${ancho} m`);
  const dentro = ([x, y]: Punto) => Math.abs(x) <= largo / 2 + 1e-9 && Math.abs(y) <= ancho / 2 + 1e-9;
  const ids = e.piezas.map((p) => p.id);
  if (new Set(ids).size !== ids.length) errores.push("Hay piezas con el mismo id");

  const cuenta = (tipo: Pieza["tipo"]) => e.piezas.filter((p) => p.tipo === tipo).length;
  if (cuenta("campo") !== e.requisito.campo) errores.push(`Hay ${cuenta("campo")} jugadores de campo y el requisito dice ${e.requisito.campo}`);
  if (cuenta("portero") !== e.requisito.porteros) errores.push(`Hay ${cuenta("portero")} porteros y el requisito dice ${e.requisito.porteros}`);
  if (cuenta("balon") > MAX_BALONES) errores.push(`Como mucho ${MAX_BALONES} balones; hay ${cuenta("balon")}`);

  for (const p of e.piezas) {
    if (!dentro(p.inicio)) errores.push(`${p.id}: posición inicial fuera de la zona`);
    const persona = p.tipo === "campo" || p.tipo === "portero";
    if (persona && p.mira === undefined) errores.push(`${p.id}: una persona necesita orientación inicial`);
    if (!persona && p.mira !== undefined) errores.push(`${p.id}: solo las personas tienen orientación`);
  }
  for (const m of e.marcas) if (!dentro(m.desde) || !dentro(m.hasta)) errores.push(`${m.tipo}: marca fuera de la zona`);

  const vistos = new Set<string>();
  for (const m of e.movimientos) {
    const pieza = e.piezas.find((p) => p.id === m.pieza);
    if (!pieza) {
      errores.push(`Movimiento de una pieza que no existe: ${m.pieza}`);
      continue;
    }
    if (pieza.tipo === "cono") errores.push(`${m.pieza}: un cono no puede moverse`);
    if (m.pos && !dentro(m.pos)) errores.push(`${m.pieza}: posición fuera de la zona en t=${m.t}`);
    if (m.t <= 0 || m.t > e.duracion) errores.push(`${m.pieza}: t=${m.t} fuera de la duración`);
    if (!m.pos && m.mira === undefined) errores.push(`${m.pieza}: movimiento vacío en t=${m.t}`);
    for (const canal of [m.pos ? "pos" : null, m.mira !== undefined ? "mira" : null]) {
      if (!canal) continue;
      const clave = `${m.pieza}/${canal}/${m.t}`;
      if (vistos.has(clave)) errores.push(`${m.pieza}: dos movimientos de ${canal} en t=${m.t}`);
      vistos.add(clave);
    }
  }
  if (e.duracion > 10) errores.push("Dura más de 10 s: a velocidad muy lenta pasaría de 40 s");
  if (e.pasos.length === 0) errores.push("El esquema no tiene pasos explicados");
  if (e.pasos[0]?.t !== 0) errores.push("El primer paso debe empezar en 0");
  if (e.pasos.some((p, i) => (i > 0 && p.t <= e.pasos[i - 1].t) || p.t >= e.duracion)) errores.push("Los pasos no están en orden o se salen de la duración");
  return errores;
}
