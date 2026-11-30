import type { Esquema, Pieza } from "./demostraciones";

/**
 * Esquemas (vista desde arriba) para ejercicios que estaban sin demostración y que sí se pueden
 * representar con fidelidad desde arriba: la salida a la señal, el cuadrado de técnica y la finalización
 * con defensor encima. Lo que no se ve desde arriba (el bote, la superficie de contacto) lo dice el paso.
 * Práctica de campo [P], sin revisión de un entrenador titulado.
 */

const cono = (id: string, x: number, y: number): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre: "Cono", inicio: [x, y] });
const balon = (x: number, y: number): Pieza => ({ id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [x, y] });
const jugador = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number, equipo: "A" | "B" = "A"): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo, inicio: [x, y], mira,
});

export const ESQUEMAS_PENDIENTES: Esquema[] = [
  {
    id: "salida-senal",
    tipo: "esquema",
    titulo: "Salida a la señal",
    descripcion: "Un compañero sujeta el balón a unos 3 metros y lo suelta; quien sale lo coge antes del segundo bote mientras el otro se aparta.",
    zona: { largo: 8, ancho: 4 },
    requisito: { campo: 2, porteros: 0 },
    piezas: [
      jugador("s", "S", "Quien sale", -2, 0, 0),
      jugador("l", "L", "Quien suelta", 1, 0, 180),
      balon(0.5, 0),
    ],
    marcas: [],
    movimientos: [
      { t: 0.9, pieza: "s", pos: [-2, 0], curva: "lineal" },
      { t: 2.0, pieza: "s", pos: [0, 0], mirando: "avance" },
      { t: 0.9, pieza: "l", pos: [1, 0], curva: "lineal" },
      { t: 1.8, pieza: "l", pos: [2.2, 0] },
      { t: 2.0, pieza: "balon", pos: [0.45, 0], curva: "lineal" },
    ],
    pasos: [
      { t: 0, texto: "Postura atenta, rodillas flexionadas. El compañero sujeta el balón con el brazo extendido." },
      { t: 0.9, texto: "Suelta el balón: sal en cuanto lo veas caer y él se aparta hacia atrás." },
      { t: 2.0, texto: "Cógelo antes del segundo bote (el bote no se ve desde arriba). Cambiad el papel." },
    ],
    duracion: 3.0,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "cuadrado-tecnica",
    tipo: "esquema",
    titulo: "Técnica en el cuadrado",
    descripcion: "Un jugador en un cuadrado de 3 × 3 metros encadena toques, conducción por el borde, pisadas y arrastres.",
    zona: { largo: 5, ancho: 5 },
    requisito: { campo: 1, porteros: 0 },
    piezas: [
      jugador("j", "J", "Jugador", 0, 0, 0),
      cono("c1", -1.5, -1.5),
      cono("c2", 1.5, -1.5),
      cono("c3", 1.5, 1.5),
      cono("c4", -1.5, 1.5),
      balon(0.35, 0.15),
    ],
    marcas: [],
    movimientos: [
      { t: 0.3, pieza: "balon", pos: [0.35, -0.15] },
      { t: 0.6, pieza: "balon", pos: [0.35, 0.15] },
      { t: 0.9, pieza: "balon", pos: [0.35, -0.15] },
      { t: 1.2, pieza: "balon", pos: [0.35, 0.15] },
      { t: 1.5, pieza: "j", pos: [0, 0], curva: "lineal" },
      { t: 1.5, pieza: "balon", pos: [-0.2, -0.3] },
      { t: 2.3, pieza: "j", pos: [-0.9, -0.9], mirando: "avance" },
      { t: 2.3, pieza: "balon", pos: [-0.6, -1.15] },
      { t: 3.5, pieza: "j", pos: [0.9, -0.9], mirando: "avance" },
      { t: 3.5, pieza: "balon", pos: [1.15, -0.65] },
      { t: 4.7, pieza: "j", pos: [0.9, 0.9], mirando: "avance" },
      { t: 4.7, pieza: "balon", pos: [0.65, 1.15] },
      { t: 5.9, pieza: "j", pos: [-0.9, 0.9], mirando: "avance" },
      { t: 5.9, pieza: "balon", pos: [-1.15, 0.65] },
      { t: 6.6, pieza: "j", pos: [0, 0], mirando: "avance" },
      { t: 6.6, pieza: "balon", pos: [0.3, -0.2] },
      { t: 6.7, pieza: "j", mira: 0 },
      { t: 7.0, pieza: "balon", pos: [0.35, 0.15] },
      { t: 7.3, pieza: "balon", pos: [0.35, -0.15] },
      { t: 7.6, pieza: "balon", pos: [0.35, 0.15] },
      { t: 8.3, pieza: "balon", pos: [0.15, 0] },
      { t: 9.0, pieza: "balon", pos: [0.5, 0.35] },
    ],
    pasos: [
      { t: 0, texto: "Toques alternos con el interior, con el balón entre los pies." },
      { t: 1.5, texto: "Conduce por el borde del cuadrado solo con el exterior." },
      { t: 6.6, texto: "Pisadas: la suela toca el balón alternando los pies." },
      { t: 7.7, texto: "Arrastra el balón hacia atrás con la suela y sal con el interior." },
    ],
    duracion: 9.5,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "espacio-reducido-tiro",
    tipo: "esquema",
    titulo: "Finalizar con defensor encima",
    descripcion: "El defensor pasa al atacante y sale a presionar; el atacante controla alejando el balón, y tira antes de que llegue.",
    zona: { largo: 10, ancho: 7 },
    requisito: { campo: 2, porteros: 0 },
    piezas: [
      jugador("a", "A", "Atacante", 0.8, 0.6, 205),
      jugador("d", "D", "Defensor", -3, -1.2, 25, "B"),
      cono("c1", -3.8, -3),
      cono("c2", -3.8, 3),
      cono("c3", 3.8, -3),
      cono("c4", 3.8, 3),
      balon(-2.6, -1.1),
    ],
    marcas: [{ tipo: "porteria", desde: [4.2, -1.5], hasta: [4.2, 1.5] }],
    movimientos: [
      { t: 0.5, pieza: "balon", pos: [-2.6, -1.1], curva: "lineal" },
      { t: 1.0, pieza: "balon", pos: [0.4, 0.45], curva: "lineal" },
      { t: 0.6, pieza: "d", pos: [-3, -1.2], curva: "lineal" },
      { t: 2.2, pieza: "d", pos: [-0.3, 0.1], mirando: "avance" },
      { t: 1.0, pieza: "a", pos: [0.8, 0.6], curva: "lineal" },
      { t: 1.8, pieza: "a", pos: [1.4, 1.4] },
      { t: 1.8, pieza: "a", mira: 340 },
      { t: 1.8, pieza: "balon", pos: [1.8, 1.45] },
      { t: 2.2, pieza: "balon", pos: [1.85, 1.45], curva: "lineal" },
      { t: 2.75, pieza: "balon", pos: [4.7, -0.8], curva: "lineal" },
      { t: 2.9, pieza: "d", pos: [0.3, 0.5], mira: 20 },
    ],
    pasos: [
      { t: 0, texto: "El defensor pasa raso al atacante dentro del rectángulo…" },
      { t: 0.6, texto: "…y sale a presionar sin entrar por detrás." },
      { t: 1.0, texto: "El atacante controla llevando el balón al lado libre." },
      { t: 2.2, texto: "Tira rápido, antes de que el defensor llegue. Cinco segundos como máximo." },
    ],
    duracion: 3.5,
    fuentes: [],
    nivelEvidencia: "P",
  },
];
