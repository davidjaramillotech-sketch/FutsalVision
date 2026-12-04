import { ESCENAS_AMPLIACION } from "./escenas-ampliacion";
import { ESCENAS_DEFENSA } from "./escenas-defensa";
import { ESCENAS_SISTEMAS } from "./escenas-sistemas";
import type { NivelEvidencia, Posicion, Reparto } from "./types";

/**
 * Escenas tácticas como datos, independientes de cómo se dibujen.
 *
 * Coordenadas en metros con origen en el centro de la cancha:
 *   x a lo largo (−20 … +20), el ataque va hacia +x;
 *   y a lo ancho (−10 … +10), +y es la banda izquierda del equipo que ataca.
 * La misma escena sirve para la vista 2D (SVG) y para una futura vista 3D.
 */

export type Punto = [number, number];

export type TipoEntidad = "campo" | "portero" | "balon" | "cono";

export interface Entidad {
  id: string;
  tipo: TipoEntidad;
  /** Texto corto dentro de la ficha: "A", "P", "PO"… */
  etiqueta: string;
  /** Nombre completo para lectores de pantalla y la leyenda. */
  nombre: string;
  rol?: Posicion;
  equipo?: "A" | "B";
  inicio: Punto;
}

export interface Fotograma {
  t: number;
  entidad: string;
  pos: Punto;
}

export interface Paso {
  t: number;
  texto: string;
}

export interface Escena {
  id: string;
  titulo: string;
  descripcion: string;
  cancha: { largo: number; ancho: number };
  /** Personas reales que hacen falta. Los conos no cuentan. */
  requisito: { campo: number; porteros: number };
  entidades: Entidad[];
  fotogramas: Fotograma[];
  pasos: Paso[];
  duracion: number;
  fuentes: string[];
  nivelEvidencia: NivelEvidencia;
}

const CANCHA = { largo: 40, ancho: 20 };

const BASE: Escena[] = [
  {
    id: "zigzag-tiro",
    titulo: "Conducción en zigzag y tiro",
    descripcion: "Un jugador conduce entre cuatro conos, pasando junto a cada uno, y finaliza a portería vacía.",
    cancha: CANCHA,
    requisito: { campo: 1, porteros: 0 },
    entidades: [
      { id: "j1", tipo: "campo", etiqueta: "A", nombre: "Jugador", rol: "ala", equipo: "A", inicio: [3, 0] },
      { id: "c1", tipo: "cono", etiqueta: "", nombre: "Cono 1", inicio: [6, 0] },
      { id: "c2", tipo: "cono", etiqueta: "", nombre: "Cono 2", inicio: [8, 0] },
      { id: "c3", tipo: "cono", etiqueta: "", nombre: "Cono 3", inicio: [10, 0] },
      { id: "c4", tipo: "cono", etiqueta: "", nombre: "Cono 4", inicio: [12, 0] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [4.2, 0] },
    ],
    fotogramas: [
      { t: 1, entidad: "j1", pos: [6, -0.9] },
      { t: 2, entidad: "j1", pos: [8, 0.9] },
      { t: 3, entidad: "j1", pos: [10, -0.9] },
      { t: 4, entidad: "j1", pos: [12, 0.9] },
      { t: 5, entidad: "j1", pos: [13.5, 0] },
      { t: 1, entidad: "balon", pos: [6.6, -0.9] },
      { t: 2, entidad: "balon", pos: [8.6, 0.9] },
      { t: 3, entidad: "balon", pos: [10.6, -0.9] },
      { t: 4, entidad: "balon", pos: [12.6, 0.9] },
      { t: 5, entidad: "balon", pos: [14.7, 0] },
      { t: 6, entidad: "balon", pos: [20, 1] },
    ],
    pasos: [
      { t: 0, texto: "El jugador sale conduciendo hacia los conos." },
      { t: 1, texto: "Supera cada cono cambiando de lado con el balón cerca del pie." },
      { t: 5, texto: "Tras el último cono, tira raso a una esquina." },
    ],
    duracion: 6.6,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "pared",
    titulo: "Pared (uno-dos)",
    descripcion: "Dos jugadores superan a un defensor, representado por un cono, con una pared.",
    cancha: CANCHA,
    requisito: { campo: 2, porteros: 0 },
    entidades: [
      { id: "a", tipo: "campo", etiqueta: "A", nombre: "Ala", rol: "ala", equipo: "A", inicio: [0, -3] },
      { id: "p", tipo: "campo", etiqueta: "P", nombre: "Pívot", rol: "pivot", equipo: "A", inicio: [6, 2] },
      { id: "c1", tipo: "cono", etiqueta: "", nombre: "Cono defensor", inicio: [5, -2.5] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [1.2, -3] },
    ],
    fotogramas: [
      { t: 1, entidad: "balon", pos: [4.8, 1.6] },
      { t: 1.3, entidad: "balon", pos: [4.8, 1.6] },
      { t: 2.6, entidad: "balon", pos: [11.7, -3.6] },
      { t: 0.4, entidad: "a", pos: [0, -3] },
      { t: 2.6, entidad: "a", pos: [10.5, -3.6] },
      { t: 1.4, entidad: "p", pos: [6, 2] },
      { t: 3, entidad: "p", pos: [9, 3] },
    ],
    pasos: [
      { t: 0, texto: "El ala pasa al pívot." },
      { t: 0.4, texto: "Nada más pasar, el ala acelera por el otro lado del defensor." },
      { t: 1.3, texto: "El pívot devuelve al espacio con un solo toque." },
      { t: 2.6, texto: "El ala recibe por delante del defensor." },
    ],
    duracion: 3.4,
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "pared-tiro",
    titulo: "Pared y tiro",
    descripcion: "El ala se apoya en el pívot, recibe la devolución y finaliza ante el portero.",
    cancha: CANCHA,
    requisito: { campo: 2, porteros: 1 },
    entidades: [
      { id: "a", tipo: "campo", etiqueta: "A", nombre: "Ala", rol: "ala", equipo: "A", inicio: [4, -4] },
      { id: "p", tipo: "campo", etiqueta: "P", nombre: "Pívot", rol: "pivot", equipo: "A", inicio: [13, 0] },
      { id: "po", tipo: "portero", etiqueta: "PO", nombre: "Portero", rol: "portero", equipo: "B", inicio: [19.2, 0] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [5.2, -4] },
    ],
    fotogramas: [
      { t: 1, entidad: "balon", pos: [11.8, -0.2] },
      { t: 1.3, entidad: "balon", pos: [11.8, -0.2] },
      { t: 2.1, entidad: "balon", pos: [12, -2.8] },
      { t: 2.4, entidad: "balon", pos: [12, -2.8] },
      { t: 3.2, entidad: "balon", pos: [20, 1.2] },
      { t: 0.3, entidad: "a", pos: [4, -4] },
      { t: 2.1, entidad: "a", pos: [10.8, -2.8] },
      { t: 2, entidad: "po", pos: [19.2, 0] },
      { t: 3.2, entidad: "po", pos: [19, -0.7] },
    ],
    pasos: [
      { t: 0, texto: "El ala pasa al pívot, que está de espaldas a la portería." },
      { t: 0.3, texto: "El ala corre a recibir la devolución." },
      { t: 1.3, texto: "El pívot deja el balón de cara con un toque." },
      { t: 2.4, texto: "El ala tira cruzado al palo largo; el portero tapa el palo corto." },
    ],
    duracion: 3.8,
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "paralela-diagonal",
    titulo: "Paralela y diagonal",
    descripcion: "Dos desmarques distintos abren una línea de pase para el cierre.",
    cancha: CANCHA,
    requisito: { campo: 3, porteros: 1 },
    entidades: [
      { id: "c", tipo: "campo", etiqueta: "C", nombre: "Cierre", rol: "cierre", equipo: "A", inicio: [0, 0] },
      { id: "ad", tipo: "campo", etiqueta: "A", nombre: "Ala derecha", rol: "ala", equipo: "A", inicio: [2, -7] },
      { id: "ai", tipo: "campo", etiqueta: "A", nombre: "Ala izquierda", rol: "ala", equipo: "A", inicio: [2, 7] },
      { id: "po", tipo: "portero", etiqueta: "PO", nombre: "Portero", rol: "portero", equipo: "B", inicio: [19.2, 0] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [1.2, 0] },
    ],
    fotogramas: [
      { t: 0.5, entidad: "ad", pos: [2, -7] },
      { t: 2.5, entidad: "ad", pos: [12, -8] },
      { t: 0.8, entidad: "ai", pos: [2, 7] },
      { t: 2.8, entidad: "ai", pos: [11, 1] },
      { t: 2, entidad: "balon", pos: [1.2, 0] },
      { t: 2.9, entidad: "balon", pos: [12.2, 1] },
      { t: 3.3, entidad: "balon", pos: [12.2, 1] },
      { t: 4.1, entidad: "balon", pos: [20, -1.2] },
      { t: 2.2, entidad: "c", pos: [0, 0] },
      { t: 4, entidad: "c", pos: [4, 0] },
      { t: 3, entidad: "po", pos: [19.2, 0] },
      { t: 4.1, entidad: "po", pos: [19, 0.7] },
    ],
    pasos: [
      { t: 0, texto: "El cierre tiene el balón en el centro, con un ala a cada lado." },
      { t: 0.5, texto: "El ala derecha corre en paralela, pegada a la banda." },
      { t: 0.8, texto: "El ala izquierda corta en diagonal hacia el centro." },
      { t: 2, texto: "El cierre elige el pase a la diagonal." },
      { t: 3.3, texto: "Quien recibe finaliza al palo contrario al que cubre el portero." },
    ],
    duracion: 4.6,
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "rotacion-40",
    titulo: "Rotación básica en 4-0",
    descripcion: "Quien pasa corta hacia delante y vuelve por la banda; el compañero ocupa su hueco.",
    cancha: CANCHA,
    requisito: { campo: 4, porteros: 0 },
    entidades: [
      { id: "j1", tipo: "campo", etiqueta: "1", nombre: "Jugador 1", rol: "ala", equipo: "A", inicio: [-4, -7.5] },
      { id: "j2", tipo: "campo", etiqueta: "2", nombre: "Jugador 2", rol: "cierre", equipo: "A", inicio: [-4, -2.5] },
      { id: "j3", tipo: "campo", etiqueta: "3", nombre: "Jugador 3", rol: "cierre", equipo: "A", inicio: [-4, 2.5] },
      { id: "j4", tipo: "campo", etiqueta: "4", nombre: "Jugador 4", rol: "ala", equipo: "A", inicio: [-4, 7.5] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [-2.8, -2.5] },
    ],
    fotogramas: [
      { t: 1.2, entidad: "balon", pos: [-2.8, 2.5] },
      { t: 3.9, entidad: "balon", pos: [-2.8, 2.5] },
      { t: 5.1, entidad: "balon", pos: [-2.8, -2.5] },
      { t: 0.75, entidad: "j2", pos: [-4, -2.5] },
      { t: 3, entidad: "j2", pos: [6, -1] },
      { t: 5.25, entidad: "j2", pos: [2, -8] },
      { t: 7.5, entidad: "j2", pos: [-4, -7.5] },
      { t: 1.5, entidad: "j1", pos: [-4, -7.5] },
      { t: 3.75, entidad: "j1", pos: [-4, -2.5] },
    ],
    pasos: [
      { t: 0, texto: "Cuatro jugadores en línea. El jugador 2 pasa al 3." },
      { t: 0.75, texto: "Tras pasar, el 2 corta hacia delante." },
      { t: 1.5, texto: "El jugador 1 ocupa el hueco que deja el 2." },
      { t: 3.9, texto: "El 3 juega con el 1, que ya está en el centro." },
      { t: 5.25, texto: "El 2 vuelve por la banda y la línea de cuatro se recompone." },
    ],
    duracion: 8.4,
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "cobertura-2v2",
    titulo: "Cobertura en 2 contra 2",
    descripcion: "Un defensor presiona al balón y el otro cubre su espalda. Al pasar el balón, cambian.",
    cancha: CANCHA,
    requisito: { campo: 4, porteros: 0 },
    entidades: [
      { id: "a1", tipo: "campo", etiqueta: "A", nombre: "Atacante 1", rol: "ala", equipo: "A", inicio: [-2, -4] },
      { id: "a2", tipo: "campo", etiqueta: "A", nombre: "Atacante 2", rol: "ala", equipo: "A", inicio: [-2, 4] },
      { id: "d1", tipo: "campo", etiqueta: "D", nombre: "Defensor 1", rol: "cierre", equipo: "B", inicio: [3, -3.5] },
      { id: "d2", tipo: "campo", etiqueta: "D", nombre: "Defensor 2", rol: "cierre", equipo: "B", inicio: [4, 2] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [-2, -2.8] },
    ],
    fotogramas: [
      { t: 1, entidad: "d1", pos: [0, -4] },
      { t: 1.6, entidad: "d1", pos: [0, -4] },
      { t: 2.8, entidad: "d1", pos: [4, 0.5] },
      { t: 1, entidad: "d2", pos: [4, -0.5] },
      { t: 1.6, entidad: "d2", pos: [4, -0.5] },
      { t: 2.8, entidad: "d2", pos: [0.2, 3.6] },
      { t: 1.5, entidad: "balon", pos: [-2, -2.8] },
      { t: 2.3, entidad: "balon", pos: [-2, 2.8] },
    ],
    pasos: [
      { t: 0, texto: "El defensor más cercano sale a presionar al balón." },
      { t: 0.3, texto: "Su compañero se coloca en diagonal por detrás, cubriendo." },
      { t: 1.5, texto: "El balón cambia de atacante." },
      { t: 1.6, texto: "Los defensores intercambian el papel: quien cubría presiona y quien presionaba cubre." },
    ],
    duracion: 3.4,
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "uno-v-uno-porteros",
    titulo: "1 contra 1 con dos porteros",
    descripcion: "Un ataque, una parada y transición inmediata hacia la otra portería.",
    cancha: CANCHA,
    requisito: { campo: 2, porteros: 2 },
    entidades: [
      { id: "a", tipo: "campo", etiqueta: "A", nombre: "Atacante", rol: "ala", equipo: "A", inicio: [-6, 0] },
      { id: "d", tipo: "campo", etiqueta: "D", nombre: "Defensor", rol: "cierre", equipo: "B", inicio: [2, 0] },
      { id: "pa", tipo: "portero", etiqueta: "PO", nombre: "Portero del atacante", rol: "portero", equipo: "A", inicio: [-19.2, 0] },
      { id: "pb", tipo: "portero", etiqueta: "PO", nombre: "Portero del defensor", rol: "portero", equipo: "B", inicio: [19.2, 0] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [-4.8, 0] },
    ],
    fotogramas: [
      { t: 2.4, entidad: "a", pos: [4, -3] },
      { t: 4, entidad: "a", pos: [11, -2] },
      { t: 2.4, entidad: "balon", pos: [5.2, -3] },
      { t: 4, entidad: "balon", pos: [12.2, -2] },
      { t: 4.32, entidad: "balon", pos: [12.2, -2] },
      { t: 5.28, entidad: "balon", pos: [18, -0.5] },
      { t: 6.08, entidad: "balon", pos: [18, -0.5] },
      { t: 7.36, entidad: "balon", pos: [11.2, 2.4] },
      { t: 2.4, entidad: "d", pos: [6, -1.5] },
      { t: 4, entidad: "d", pos: [13.2, -0.4] },
      { t: 5.44, entidad: "d", pos: [13.2, -0.4] },
      { t: 7.36, entidad: "d", pos: [10, 2.4] },
      { t: 4, entidad: "pb", pos: [19.2, 0] },
      { t: 5.28, entidad: "pb", pos: [19, -0.5] },
    ],
    pasos: [
      { t: 0, texto: "El atacante encara al defensor." },
      { t: 2.4, texto: "Cambia de dirección y de ritmo para ganar espacio." },
      { t: 4.32, texto: "Tira y el portero para." },
      { t: 6.08, texto: "El portero inicia rápido con la mano hacia su compañero: empieza el ataque contrario." },
    ],
    duracion: 8,
    fuentes: ["S3", "S4"],
    nivelEvidencia: "P",
  },
  {
    id: "uno-contra-portero",
    titulo: "1 contra portero",
    descripcion: "El portero sale a reducir el ángulo y el atacante decide.",
    cancha: CANCHA,
    requisito: { campo: 1, porteros: 1 },
    entidades: [
      { id: "a", tipo: "campo", etiqueta: "A", nombre: "Atacante", rol: "pivot", equipo: "A", inicio: [5, 0] },
      { id: "po", tipo: "portero", etiqueta: "PO", nombre: "Portero", rol: "portero", equipo: "B", inicio: [19.4, 0] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [6.2, 0] },
    ],
    fotogramas: [
      { t: 1.8, entidad: "a", pos: [12, 1] },
      { t: 1.8, entidad: "balon", pos: [13.2, 1] },
      { t: 2, entidad: "balon", pos: [13.2, 1] },
      { t: 2.8, entidad: "balon", pos: [20, -1.3] },
      { t: 0.8, entidad: "po", pos: [19.4, 0] },
      { t: 1.8, entidad: "po", pos: [17.5, 0.4] },
    ],
    pasos: [
      { t: 0, texto: "El atacante avanza con el balón controlado." },
      { t: 0.8, texto: "El portero sale para hacer la portería más pequeña." },
      { t: 2, texto: "El atacante tira colocado al lado que queda libre." },
    ],
    duracion: 3.4,
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },
  {
    id: "portero-desplazamientos",
    titulo: "Desplazamientos del portero",
    descripcion: "El portero se mueve de poste a poste y da un paso adelante para reducir el ángulo.",
    cancha: CANCHA,
    requisito: { campo: 0, porteros: 1 },
    entidades: [
      { id: "po", tipo: "portero", etiqueta: "PO", nombre: "Portero", rol: "portero", equipo: "B", inicio: [19.3, 0] },
      { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón de referencia", inicio: [13, 0] },
    ],
    fotogramas: [
      { t: 1, entidad: "po", pos: [19.3, -1.3] },
      { t: 1.8, entidad: "po", pos: [18.3, -1.3] },
      { t: 2.5, entidad: "po", pos: [19.3, -1.3] },
      { t: 4, entidad: "po", pos: [19.3, 1.3] },
      { t: 4.8, entidad: "po", pos: [18.3, 1.3] },
      { t: 5.5, entidad: "po", pos: [19.3, 1.3] },
      { t: 6.5, entidad: "po", pos: [19.3, 0] },
    ],
    pasos: [
      { t: 0, texto: "Desde el centro, el portero se desplaza lateralmente a un poste." },
      { t: 1, texto: "Da un paso adelante para reducir el ángulo y vuelve." },
      { t: 2.5, texto: "Cruza la portería hasta el otro poste sin cruzar los pies." },
      { t: 4, texto: "Repite el paso adelante en este poste." },
      { t: 5.5, texto: "Vuelve al centro en posición base." },
    ],
    duracion: 7,
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },
];

/** Todas las jugadas: las originales y las del centro táctico (ampliación). */
export const ESCENAS: Escena[] = [...BASE, ...ESCENAS_AMPLIACION, ...ESCENAS_SISTEMAS, ...ESCENAS_DEFENSA];

const POR_ID = new Map(ESCENAS.map((e) => [e.id, e]));

export function escenaPorId(id: string): Escena | undefined {
  return POR_ID.get(id);
}

/** Escenas posibles con este reparto. Primero las que usan exactamente a todos. */
export function escenasPara(r: Reparto): Escena[] {
  const sobra = (e: Escena) => r.campo - e.requisito.campo + (r.porteros - e.requisito.porteros);
  return ESCENAS.filter((e) => e.requisito.campo <= r.campo && e.requisito.porteros <= r.porteros).sort(
    (a, b) => sobra(a) - sobra(b),
  );
}

/** Puntos por los que pasa una entidad, empezando por su posición inicial. */
export function recorrido(escena: Escena, entidadId: string): { t: number; pos: Punto }[] {
  const entidad = escena.entidades.find((e) => e.id === entidadId);
  if (!entidad) return [];
  const marcos = escena.fotogramas.filter((f) => f.entidad === entidadId).sort((a, b) => a.t - b.t);
  return [{ t: 0, pos: entidad.inicio }, ...marcos.map((f) => ({ t: f.t, pos: f.pos }))];
}

const suavizar = (u: number) => u * u * (3 - 2 * u);

/** Posición de cada entidad en el instante `t` (segundos). */
export function posicionesEn(escena: Escena, t: number): Record<string, Punto> {
  const resultado: Record<string, Punto> = {};
  for (const entidad of escena.entidades) {
    const puntos = recorrido(escena, entidad.id);
    let pos = puntos[puntos.length - 1].pos;
    for (let i = 0; i < puntos.length - 1; i++) {
      const a = puntos[i];
      const b = puntos[i + 1];
      if (t <= a.t) {
        pos = a.pos;
        break;
      }
      if (t < b.t) {
        const u = suavizar((t - a.t) / (b.t - a.t));
        pos = [a.pos[0] + (b.pos[0] - a.pos[0]) * u, a.pos[1] + (b.pos[1] - a.pos[1]) * u];
        break;
      }
    }
    resultado[entidad.id] = pos;
  }
  return resultado;
}

/** Índice del paso que se está explicando en el instante `t`. */
export function pasoActivo(escena: Escena, t: number): number {
  let activo = 0;
  escena.pasos.forEach((p, i) => {
    if (t >= p.t) activo = i;
  });
  return activo;
}

/** Comprueba que una escena es coherente. Devuelve la lista de errores (vacía si es válida). */
export function validarEscena(e: Escena): string[] {
  const errores: string[] = [];
  const { largo, ancho } = e.cancha;
  if (largo < 25 || largo > 42 || ancho < 16 || ancho > 25) {
    errores.push(`Cancha fuera del rango reglamentario: ${largo} × ${ancho} m`);
  }
  const dentro = (p: Punto) => Math.abs(p[0]) <= largo / 2 && Math.abs(p[1]) <= ancho / 2;
  const ids = e.entidades.map((x) => x.id);
  if (new Set(ids).size !== ids.length) errores.push("Hay entidades con el mismo id");

  const cuenta = (tipo: TipoEntidad) => e.entidades.filter((x) => x.tipo === tipo).length;
  if (cuenta("campo") !== e.requisito.campo) {
    errores.push(`Hay ${cuenta("campo")} jugadores de campo y el requisito dice ${e.requisito.campo}`);
  }
  if (cuenta("portero") !== e.requisito.porteros) {
    errores.push(`Hay ${cuenta("portero")} porteros y el requisito dice ${e.requisito.porteros}`);
  }
  if (cuenta("balon") !== 1) errores.push(`Debe haber exactamente un balón, hay ${cuenta("balon")}`);

  for (const x of e.entidades) {
    if (!dentro(x.inicio)) errores.push(`${x.id}: posición inicial fuera de la cancha`);
    if (x.tipo === "portero" && x.rol !== "portero") errores.push(`${x.id}: un portero debe tener rol de portero`);
    if (x.tipo === "campo" && (!x.rol || x.rol === "portero")) errores.push(`${x.id}: jugador de campo sin rol de campo`);
  }
  const ultimo = new Map<string, number>();
  for (const f of [...e.fotogramas].sort((a, b) => a.t - b.t)) {
    if (!ids.includes(f.entidad)) errores.push(`Fotograma de una entidad que no existe: ${f.entidad}`);
    if (!dentro(f.pos)) errores.push(`${f.entidad}: fotograma fuera de la cancha en t=${f.t}`);
    if (f.t <= 0 || f.t > e.duracion) errores.push(`${f.entidad}: t=${f.t} fuera de la duración`);
    if (ultimo.get(f.entidad) === f.t) errores.push(`${f.entidad}: dos fotogramas en t=${f.t}`);
    ultimo.set(f.entidad, f.t);
  }
  if (e.pasos.length === 0) errores.push("La escena no tiene pasos explicados");
  if (e.pasos.some((p, i) => i > 0 && p.t < e.pasos[i - 1].t)) errores.push("Los pasos no están en orden");
  return errores;
}
