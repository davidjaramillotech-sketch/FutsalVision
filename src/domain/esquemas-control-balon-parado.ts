import type { Esquema, Marca, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquemas (vista desde arriba) del lote 22. La altura del balón, el contacto con muslo o pecho y el apoyo a
 * una pierna no se ven desde arriba: los dicen los pasos. Práctica de campo [P].
 */

const cono = (id: string, x: number, y: number, nombre = "Cono"): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre, inicio: [x, y] });
const balon = (x: number, y: number): Pieza => ({ id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [x, y] });
const jugador = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo: "A", inicio: [x, y], mira,
});
const portero = (x: number, y: number, mira: number): Pieza => ({
  id: "po", tipo: "portero", etiqueta: "PO", nombre: "Portero", equipo: "B", inicio: [x, y], mira,
});
const porteria = (largo: number): Marca => ({ tipo: "porteria", desde: [largo / 2 - 0.8, -1.5], hasta: [largo / 2 - 0.8, 1.5] });
const a = (t: number, pieza: string, pos: Punto, extra: Partial<Movimiento> = {}): Movimiento => ({ t, pieza, pos, ...extra });
const gira = (t: number, pieza: string, mira: number): Movimiento => ({ t, pieza, mira });
const toque = (t: number, pos: Punto): Movimiento => a(t, "balon", pos, { curva: "lineal" });
const comun: Pick<Esquema, "tipo" | "nivelEvidencia"> = { tipo: "esquema", nivelEvidencia: "P" };

export const ESQUEMAS_CONTROL_BALON_PARADO: Esquema[] = [
  {
    ...comun,
    id: "control-aereo-dos-puertas",
    titulo: "Controla el balón del aire y sal por una puerta",
    descripcion: "El compañero lanza; el receptor gira hacia una puerta, amortigua dejando el balón de ese lado y sale conduciendo.",
    zona: { largo: 10, ancho: 8 },
    requisito: { campo: 2, porteros: 0 },
    piezas: [
      jugador("l", "L", "Lanzador", -3.5, 0, 0),
      jugador("r", "R", "Receptor", 1.5, 0, 180),
      cono("p1", 0.5, 2.5, "Puerta de la izquierda"),
      cono("p2", 2.5, 2.5, "Puerta de la izquierda"),
      cono("q1", 0.5, -2.5, "Puerta de la derecha"),
      cono("q2", 2.5, -2.5, "Puerta de la derecha"),
      balon(-3.05, 0),
    ],
    marcas: [],
    movimientos: [
      a(0.5, "balon", [-3.05, 0]),
      gira(0.5, "r", 180),
      gira(1.4, "r", 135),
      toque(1.7, [1.1, 0.15]),
      toque(2.3, [1.35, 0.8]),
      a(2.3, "r", [1.5, 0]),
      a(3.8, "r", [1.5, 2.6], { mirando: "avance" }),
      a(3.8, "balon", [1.5, 3.1]),
    ],
    pasos: [
      { t: 0, texto: "El lanzador envía el balón con las manos, a la altura del muslo o el pecho." },
      { t: 0.5, texto: "Mientras vuela, decide la puerta y gira el cuerpo hacia ella." },
      { t: 1.7, texto: "Amortigua y deja caer el balón hacia ese lado." },
      { t: 2.3, texto: "Sal conduciendo por la puerta." },
    ],
    duracion: 4.6,
    fuentes: [],
  },
  {
    ...comun,
    id: "equilibrio-devolver-pases",
    titulo: "Devuelve pases a la pata coja",
    descripcion: "Uno pasa raso y suave; el otro, apoyado en una sola pierna, devuelve de primera con la que está en el aire.",
    zona: { largo: 6, ancho: 4 },
    requisito: { campo: 2, porteros: 0 },
    piezas: [jugador("p", "P", "Pasador", -1.6, 0, 0), jugador("e", "E", "Quien hace equilibrio", 1.6, 0, 180), balon(-1.15, 0)],
    marcas: [],
    movimientos: [
      a(0.5, "balon", [-1.15, 0]),
      toque(1.5, [1.15, 0.1]),
      toque(2.5, [-1.15, 0]),
      a(3, "balon", [-1.15, 0]),
      toque(4, [1.15, -0.1]),
      toque(5, [-1.15, 0]),
    ],
    pasos: [
      { t: 0, texto: "Apoya una sola pierna, con la rodilla un poco flexionada." },
      { t: 0.5, texto: "Llega un pase raso y suave al pie que está en el aire." },
      { t: 1.5, texto: "Devuelve de primera con el interior, sin apoyar." },
      { t: 3, texto: "Repite; la rodilla de apoyo sigue mirando al frente." },
    ],
    duracion: 5.6,
    fuentes: [],
  },
  {
    ...comun,
    id: "bp-banda-atras-tiro",
    titulo: "Saque de banda: arrastra, juega atrás y tira",
    descripcion: "Un receptor corre al fondo; el otro llega desde atrás, recibe el saque y tira de primera ante el portero.",
    zona: { largo: 20, ancho: 20 },
    requisito: { campo: 3, porteros: 1 },
    piezas: [
      jugador("s", "S", "Quien saca", 3, -9.4, 90),
      jugador("f", "F", "Quien arrastra al fondo", 3, -4, 0),
      jugador("t", "T", "Quien tira", -3.5, -1, 330),
      portero(8.4, -0.5, 200),
      balon(3, -8.9),
    ],
    marcas: [porteria(20), { tipo: "linea", desde: [-10, -8.9], hasta: [10, -8.9], texto: "Línea de banda" }],
    movimientos: [
      a(0.6, "f", [3, -4]),
      a(2, "f", [7.6, -6], { mirando: "avance" }),
      a(0.9, "t", [-3.5, -1]),
      a(2.2, "t", [0.2, -2], { mirando: "avance" }),
      a(1.6, "balon", [3, -8.9]),
      toque(2.5, [0.6, -2.3]),
      gira(2.5, "t", 20),
      a(2.2, "po", [8.4, -0.5]),
      a(2.9, "po", [8.4, -0.8]),
      toque(2.7, [0.65, -2.25]),
      toque(3.6, [9.6, 0.9]),
    ],
    pasos: [
      { t: 0, texto: "Balón quieto en la línea de banda: hay 4 segundos para sacar." },
      { t: 0.6, texto: "Un receptor corre hacia el fondo y se lleva la atención." },
      { t: 1.6, texto: "El otro se acerca desde atrás y recibe el pase." },
      { t: 2.7, texto: "Tiro de primera, raso, al lado que deja el portero." },
    ],
    duracion: 4.4,
    fuentes: ["S24"],
  },
];
