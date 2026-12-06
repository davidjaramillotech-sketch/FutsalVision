import type { Esquema, Marca, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquemas (vista desde arriba) del lote 33. La superficie del pie, qué pierna golpea y la inclinación del
 * cuerpo no se ven desde arriba: las dicen los pasos. Cada dibujo muestra una ronda posible. Práctica de campo [P].
 */

const balon = (x: number, y: number, id = "balon"): Pieza => ({ id, tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [x, y] });
const cono = (id: string, x: number, y: number, nombre = "Cono"): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre, inicio: [x, y] });
const jugador = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number, equipo: "A" | "B" = "A"): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo, inicio: [x, y], mira,
});
const portero = (x: number, y: number, mira: number, equipo: "A" | "B" = "B"): Pieza => ({
  id: "po", tipo: "portero", etiqueta: "PO", nombre: "Portero", equipo, inicio: [x, y], mira,
});
const porteria = (largo: number): Marca => ({ tipo: "porteria", desde: [largo / 2 - 0.8, -1.5], hasta: [largo / 2 - 0.8, 1.5] });
const a = (t: number, pieza: string, pos: Punto, extra: Partial<Movimiento> = {}): Movimiento => ({ t, pieza, pos, ...extra });
const corre = (t: number, pieza: string, pos: Punto): Movimiento => a(t, pieza, pos, { mirando: "avance" });
const gira = (t: number, pieza: string, mira: number): Movimiento => ({ t, pieza, mira });
const toque = (t: number, pos: Punto, id = "balon"): Movimiento => a(t, id, pos, { curva: "lineal" });
const comun: Pick<Esquema, "tipo" | "nivelEvidencia"> = { tipo: "esquema", nivelEvidencia: "P" };

export const ESQUEMAS_TIRO_SUPERFICIES: Esquema[] = [
  {
    ...comun,
    id: "tiro-empeine-tras-enganche",
    titulo: "Enganche y golpeo con empeine",
    descripcion: "Conducción, enganche del balón hacia un lado y golpeo con el empeine con el balón junto al pie de apoyo.",
    zona: { largo: 20, ancho: 20 },
    requisito: { campo: 1, porteros: 0 },
    piezas: [
      jugador("t", "T", "Quien tira", -4, -3, 0),
      balon(-3.55, -3),
      cono("salida", -4.6, -4.7, "Salida"),
      cono("enganche", 1, -4.9, "Sitio del enganche"),
    ],
    marcas: [porteria(20)],
    movimientos: [
      a(0.6, "t", [-4, -3]),
      corre(1.8, "t", [-0.5, -3]),
      a(0.6, "balon", [-3.55, -3]),
      toque(1.8, [-0.05, -3]),
      toque(2.3, [0.3, -1.8]),
      corre(2.4, "t", [0, -2.6]),
      gira(2.6, "t", 20),
      a(3, "t", [0.1, -2.6]),
      a(3, "balon", [0.3, -1.8]),
      toque(3.8, [9.6, 1.1]),
    ],
    pasos: [
      { t: 0, texto: "Conduces con el balón pegado al pie." },
      { t: 1.8, texto: "Enganche: con la suela o el interior, empujas el balón hacia un lado." },
      { t: 2.6, texto: "Con el balón a tu lado, abres la pierna: el pie de apoyo queda junto al balón." },
      { t: 3, texto: "Golpeas con el empeine, el tobillo firme. Si el balón hubiera quedado delante, sería la puntera." },
    ],
    duracion: 4.6,
    fuentes: [],
  },
  {
    ...comun,
    id: "tiro-pierna-menos-habil-doble-valor",
    titulo: "2 contra 1: gol con la pierna menos hábil",
    descripcion: "Dos atacantes contra un defensor y un portero: el pase abre al compañero que tira con su pierna menos hábil.",
    zona: { largo: 20, ancho: 20 },
    requisito: { campo: 3, porteros: 1 },
    piezas: [
      jugador("a1", "A1", "Atacante con balón", -3, 2, 0),
      jugador("a2", "A2", "Atacante que se abre", -3, -3, 0),
      jugador("d", "D", "Defensor", 3.2, 0.8, 180, "B"),
      portero(8.2, 0, 180),
      balon(-2.55, 2),
    ],
    marcas: [porteria(20)],
    movimientos: [
      a(0.6, "a1", [-3, 2]),
      corre(2.6, "a1", [1.5, 2.2]),
      a(0.6, "balon", [-2.55, 2]),
      toque(2.6, [1.95, 2.2]),
      a(0.6, "a2", [-3, -3]),
      corre(2.8, "a2", [1.8, -3.2]),
      a(0.6, "d", [3.2, 0.8]),
      a(2.6, "d", [3.8, 0.6]),
      toque(3.2, [2.4, -3.1]),
      corre(3.6, "a2", [3.1, -3]),
      a(3.2, "a1", [1.5, 2.2]),
      a(3.6, "balon", [2.4, -3.1]),
      toque(4.3, [9.6, -1.2]),
      corre(4.3, "d", [3.0, -1.2]),
      a(3.4, "po", [8.2, 0]),
      a(4.2, "po", [8.2, -0.6]),
    ],
    pasos: [
      { t: 0, texto: "2 contra 1: un gol vale 1 punto y, con la pierna menos hábil, 2." },
      { t: 2.6, texto: "El defensor temporiza y cierra el paso al centro." },
      { t: 3.2, texto: "Pase al que se ha abierto, con la pierna menos hábil libre." },
      { t: 3.6, texto: "Recibe y tira con la pierna menos hábil, colocando el balón." },
    ],
    duracion: 5.2,
    fuentes: [],
  },
];
