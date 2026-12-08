import type { Esquema, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquemas (vista desde arriba) del lote 66: los primeros pasos de la presión y del saque de banda, para que esas
 * competencias tengan ejercicios de iniciación además de los avanzados. Práctica de campo [P].
 */

const cono = (id: string, x: number, y: number, nombre = "Cono"): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre, inicio: [x, y] });
const balon = (x: number, y: number): Pieza => ({ id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [x, y] });
const atacante = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo: "A", inicio: [x, y], mira,
});
const defensor = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo: "B", inicio: [x, y], mira,
});
const a = (t: number, pieza: string, pos: Punto, extra: Partial<Movimiento> = {}): Movimiento => ({ t, pieza, pos, ...extra });
const mira = (t: number, pieza: string, grados: number): Movimiento => ({ t, pieza, mira: grados });
const toque = (t: number, pos: Punto): Movimiento => a(t, "balon", pos, { curva: "lineal" });

export const ESQUEMAS_ACADEMIA: Esquema[] = [
  {
    id: "def-presion-senal",
    tipo: "esquema",
    titulo: "Presionar con la señal: el pase lento",
    descripcion: "Dos atacantes se pasan el balón a 6 metros. El defensor espera a un lado y solo salta a presionar cuando el pase es lento.",
    zona: { largo: 12, ancho: 8 },
    requisito: { campo: 3, porteros: 0 },
    piezas: [
      atacante("a1", "A1", "Atacante", -3, 0, 0),
      atacante("a2", "A2", "Atacante", 3, 0, 180),
      defensor("d", "D", "Defensor", 0, 2.5, -90),
      balon(-2.6, 0),
    ],
    marcas: [],
    movimientos: [
      toque(0.3, [-2.6, 0]),
      toque(0.9, [2.6, 0]),
      toque(1.4, [2.6, 0]),
      toque(3, [-2.6, 0]),
      a(1.6, "d", [0, 2.5]),
      a(2.4, "d", [-1.2, 1.3]),
      a(2.9, "d", [-1.9, 0.6]),
      mira(2.9, "d", -150),
      a(3, "a1", [-3, 0]),
      a(3.8, "a1", [-4.2, -0.8]),
      mira(3.8, "a1", -150),
      toque(3.1, [-2.65, 0]),
      toque(3.8, [-4.55, -0.95]),
      a(3.8, "d", [-3.1, -0.1]),
    ],
    pasos: [
      { t: 0, texto: "Pase tenso entre los atacantes: no hay señal y el defensor espera." },
      { t: 1.4, texto: "Pase lento: esa es la señal." },
      { t: 1.6, texto: "Salta mientras viaja el balón, en curva, tapando el pase de vuelta." },
      { t: 3, texto: "Llega cuando controla y le obliga a girarse hacia fuera." },
    ],
    duracion: 4.2,
    fuentes: ["S39", "S3"],
    nivelEvidencia: "P",
  },
  {
    id: "bp-banda-cuatro-segundos",
    tipo: "esquema",
    titulo: "Saque de banda en cuatro segundos",
    descripcion: "El sacador cuenta hasta cuatro en voz alta. Un receptor está marcado y el otro, libre detrás: saca al libre antes de llegar a cuatro.",
    zona: { largo: 12, ancho: 8 },
    requisito: { campo: 4, porteros: 0 },
    piezas: [
      atacante("s", "S", "Sacador", -1, -3.5, 90),
      atacante("r1", "R1", "Receptor marcado", 3, -1, -150),
      atacante("r2", "R2", "Receptor libre", -4.5, 0.5, -60),
      defensor("d", "D", "Defensor", 3.8, -0.4, -150),
      balon(-1, -3.85),
    ],
    marcas: [],
    movimientos: [
      a(0.5, "r1", [3, -1]),
      a(1.2, "r1", [2.2, -1.6]),
      a(0.5, "d", [3.8, -0.4]),
      a(1.2, "d", [3.2, -0.6]),
      mira(1.4, "s", 120),
      toque(1.6, [-1, -3.85]),
      toque(2.3, [-4.2, 0.2]),
      toque(3.2, [-3, 1.4]),
      a(2.3, "r2", [-4.5, 0.5]),
      a(3.2, "r2", [-3.3, 1.2]),
      mira(3.2, "r2", 30),
    ],
    pasos: [
      { t: 0, texto: "Saque de banda: el sacador cuenta en voz alta hasta cuatro." },
      { t: 0.5, texto: "Un receptor intenta soltarse y su defensor le sigue." },
      { t: 1.6, texto: "Antes de llegar a cuatro, saca al compañero libre." },
      { t: 2.3, texto: "Recibe orientado y la jugada sigue." },
    ],
    duracion: 3.6,
    fuentes: ["S24", "S46"],
    nivelEvidencia: "P",
  },
  {
    id: "res-sprints-repetidos-balon",
    tipo: "esquema",
    titulo: "Esfuerzos repetidos con balón",
    descripcion: "Sprint conduciendo unos 15 metros, frenada con el balón controlado y vuelta andando con el balón: la pausa es incompleta.",
    zona: { largo: 18, ancho: 4 },
    requisito: { campo: 1, porteros: 0 },
    piezas: [
      { id: "j", tipo: "campo", etiqueta: "J", nombre: "Jugador", equipo: "A", inicio: [-7.6, 0], mira: 0 },
      cono("inicio", -7.6, 1.1, "Salida"),
      cono("final", 6.8, 1.1, "Final"),
      balon(-7.15, 0),
    ],
    marcas: [],
    movimientos: [
      a(0.4, "j", [-7.6, 0]),
      a(3.2, "j", [6.3, 0], { mirando: "avance" }),
      toque(0.4, [-7.15, 0]),
      toque(3.1, [6.75, 0]),
      toque(3.4, [6.75, 0]),
      mira(3.8, "j", 180),
      a(4.2, "j", [6.3, -0.5]),
      a(8.6, "j", [0.2, -0.5], { mirando: "avance" }),
      toque(4.3, [5.85, -0.5]),
      toque(8.6, [-0.25, -0.5]),
    ],
    pasos: [
      { t: 0, texto: "Sal conduciendo a la máxima velocidad que puedas controlar." },
      { t: 3.1, texto: "Frena con la suela antes del cono, con el balón controlado: si se te escapa, la repetición no vale." },
      { t: 4.2, texto: "Vuelve andando con el balón a la salida: la pausa es de unos 25 segundos y no da para recuperar del todo. Seis salidas son una serie." },
    ],
    duracion: 9,
    fuentes: ["S6", "S29"],
    nivelEvidencia: "P",
  },
  {
    id: "jue-2v2-apoyos-dos-toques",
    tipo: "esquema",
    titulo: "2 contra 2 con apoyos a dos toques",
    descripcion: "Dos atacantes y dos defensores en el centro, y un apoyo en cada extremo. Punto si el balón va de un apoyo al otro pasando por los atacantes, con dos toques como máximo.",
    zona: { largo: 16, ancho: 10 },
    requisito: { campo: 6, porteros: 0 },
    piezas: [
      atacante("e1", "E1", "Apoyo", -7, 0, 0),
      atacante("e2", "E2", "Apoyo", 7, 0, 180),
      atacante("a1", "A1", "Atacante", -2, -2.5, 150),
      atacante("a2", "A2", "Atacante", 1.5, 2.5, -90),
      defensor("d1", "D1", "Defensor", -0.5, -1.2, -150),
      defensor("d2", "D2", "Defensor", 3.2, 2.9, 180),
      cono("c1", -7.5, -4.5),
      cono("c2", 7.5, -4.5),
      cono("c3", -7.5, 4.5),
      cono("c4", 7.5, 4.5),
      balon(-6.6, 0),
    ],
    marcas: [],
    movimientos: [
      toque(0.4, [-6.6, 0]),
      toque(1, [-2.4, -2.4]),
      mira(0.9, "a1", 45),
      a(0.9, "d1", [-0.5, -1.2]),
      a(1.4, "d1", [-1, -3.4]),
      toque(1.4, [-2.4, -2.4]),
      toque(2, [1.2, 2.3]),
      a(2, "a2", [1.2, 2.3]),
      mira(2, "a2", -20),
      a(2, "d2", [2.3, 2.8]),
      toque(2.3, [1.2, 2.3]),
      toque(3, [6.6, 0]),
    ],
    pasos: [
      { t: 0, texto: "El apoyo pasa; el atacante ya ha mirado dónde está su compañero libre." },
      { t: 1, texto: "Recibe con el defensor llegando: segundo toque y pase, sin pensarlo después." },
      { t: 2, texto: "Su compañero recibe y busca al otro apoyo antes de que cierre el defensor." },
      { t: 3, texto: "El balón llega de un apoyo al otro: punto." },
    ],
    duracion: 3.6,
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
];
