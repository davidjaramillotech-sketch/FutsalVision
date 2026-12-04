import type { Esquema, Marca, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquemas (vista desde arriba) del lote 26: dos ejercicios que necesitan varios balones a la vez. Dibujan
 * una ronda posible de la ficha, no la única. Práctica de campo [P].
 */

const cono = (id: string, x: number, y: number): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre: "Cono de medio campo", inicio: [x, y] });
const balon = (id: string, nombre: string, x: number, y: number): Pieza => ({ id, tipo: "balon", etiqueta: "", nombre, inicio: [x, y] });
const jugador = (id: string, etiqueta: string, nombre: string, equipo: "A" | "B", x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo, inicio: [x, y], mira,
});
const portero = (id: string, etiqueta: string, nombre: string, equipo: "A" | "B", x: number, y: number, mira: number): Pieza => ({
  id, tipo: "portero", etiqueta, nombre, equipo, inicio: [x, y], mira,
});
const porteria = (x: number): Marca => ({ tipo: "porteria", desde: [x, -1.5], hasta: [x, 1.5] });
const a = (t: number, pieza: string, pos: Punto, extra: Partial<Movimiento> = {}): Movimiento => ({ t, pieza, pos, ...extra });
const gira = (t: number, pieza: string, mira: number): Movimiento => ({ t, pieza, mira });
const toque = (t: number, pieza: string, pos: Punto): Movimiento => a(t, pieza, pos, { curva: "lineal" });
const comun: Pick<Esquema, "tipo" | "nivelEvidencia"> = { tipo: "esquema", nivelEvidencia: "P" };

export const ESQUEMAS_DOS_BALONES: Esquema[] = [
  {
    ...comun,
    id: "multibalon-contacto-visual",
    titulo: "Varios balones: mira, pasa y cambia de sitio",
    descripcion: "Seis jugadores alrededor del cuadrado y tres balones: cada poseedor conduce hacia dentro, busca la mirada, pasa y ocupa el sitio de quien recibe.",
    zona: { largo: 11, ancho: 11 },
    requisito: { campo: 6, porteros: 0 },
    piezas: [
      jugador("j1", "1", "Jugador 1, con balón", "A", -4.6, 1.5, 0),
      jugador("j2", "2", "Jugador 2", "A", -1.5, 4.6, 270),
      jugador("j3", "3", "Jugador 3, con balón", "A", 4.6, -1.5, 180),
      jugador("j4", "4", "Jugador 4", "A", 1.5, -4.6, 90),
      jugador("j5", "5", "Jugador 5, con balón", "A", 2.5, 4.6, 270),
      jugador("j6", "6", "Jugador 6", "A", -4.6, -2.5, 0),
      balon("balon", "Primer balón", -4.15, 1.5),
      balon("b2", "Segundo balón", 4.15, -1.5),
      balon("b3", "Tercer balón", 2.5, 4.15),
    ],
    marcas: [],
    movimientos: [
      a(0.5, "j1", [-4.6, 1.5]),
      a(0.5, "balon", [-4.15, 1.5]),
      a(2, "j1", [-2.6, 1.5]),
      toque(2, "balon", [-2.15, 1.6]),
      a(0.5, "j3", [4.6, -1.5]),
      a(0.5, "b2", [4.15, -1.5]),
      a(2, "j3", [2.6, -1.5]),
      toque(2, "b2", [2.15, -1.6]),
      a(0.5, "j5", [2.5, 4.6]),
      a(0.5, "b3", [2.5, 4.15]),
      a(2, "j5", [1.6, 1.8]),
      toque(2, "b3", [1.35, 1.4]),
      // Antes de pasar, cada poseedor mira a quien va a recibir.
      gira(2.5, "j1", 70),
      gira(2.5, "j3", 250),
      gira(2.5, "j5", 215),
      gira(2.5, "j2", 255),
      gira(2.5, "j4", 75),
      gira(2.5, "j6", 35),
      a(2.6, "balon", [-2.15, 1.6]),
      toque(3.1, "balon", [-1.6, 4.15]),
      a(2.9, "b2", [2.15, -1.6]),
      toque(3.4, "b2", [1.6, -4.15]),
      a(3.2, "b3", [1.35, 1.4]),
      toque(3.9, "b3", [-4.2, -2.25]),
      // Cambio de sitio: el pasador va al lugar del receptor y este conduce hacia dentro.
      a(3.4, "j1", [-2.6, 1.5]),
      a(5.6, "j1", [-3.2, 4.6], { mirando: "avance" }),
      a(3.4, "j2", [-1.5, 4.6]),
      a(5.6, "j2", [-0.65, 2.92], { mirando: "avance" }),
      a(3.4, "balon", [-1.6, 4.15]),
      toque(5.6, "balon", [-0.4, 2.4]),
      a(3.7, "j3", [2.6, -1.5]),
      a(5.9, "j3", [3.2, -4.6], { mirando: "avance" }),
      a(3.7, "j4", [1.5, -4.6]),
      a(5.9, "j4", [0.65, -2.92], { mirando: "avance" }),
      a(3.7, "b2", [1.6, -4.15]),
      toque(5.9, "b2", [0.4, -2.4]),
      a(4.2, "j5", [1.6, 1.8]),
      a(6.4, "j5", [-3.9, -3.9], { mirando: "avance" }),
      a(4.2, "j6", [-4.6, -2.5]),
      a(6.4, "j6", [-2.7, -1.28], { mirando: "avance" }),
      a(4.2, "b3", [-4.2, -2.25]),
      toque(6.4, "b3", [-2.2, -0.95]),
    ],
    pasos: [
      { t: 0, texto: "Tres jugadores tienen balón y tres esperan fuera sin él." },
      { t: 0.5, texto: "Conducen hacia dentro con la cabeza levantada." },
      { t: 2, texto: "Antes de pasar, cada uno busca la mirada de su receptor." },
      { t: 2.6, texto: "Pase al pie, mientras los otros balones también circulan." },
      { t: 3.4, texto: "Quien pasa ocupa el sitio de quien recibe, y este conduce hacia dentro." },
    ],
    duracion: 6.8,
    fuentes: ["S29"],
  },
  {
    ...comun,
    id: "elige-balon-4-contra-2",
    titulo: "Elige un balón, juega 4 contra 2 y finaliza",
    descripcion: "El atacante elige un balón y conduce libre; su defensor envía el otro a su portero y corre a defender. En el campo contrario se juega 4 contra 2.",
    zona: { largo: 30, ancho: 20 },
    requisito: { campo: 6, porteros: 2 },
    piezas: [
      jugador("a1", "1", "Atacante de la zona de los balones", "A", -6.9, 0.4, 0),
      jugador("a2", "2", "Atacante", "A", 4, -7.5, 90),
      jugador("a3", "3", "Atacante adelantado (un toque)", "A", 10, 6.5, 270),
      jugador("a4", "4", "Atacante adelantado (un toque)", "A", 10.5, -5, 90),
      jugador("d1", "D", "Defensor de la zona de los balones", "B", -5.4, -0.6, 160),
      jugador("d2", "E", "Defensor del campo contrario", "B", 7, 1, 180),
      portero("pa", "PA", "Portero del equipo atacante", "A", -13.4, 0, 0),
      portero("pb", "PB", "Portero del equipo defensor", "B", 13.4, 0, 180),
      cono("c1", 0, 9.5),
      cono("c2", 0, -9.5),
      balon("balon", "Balón que elige el atacante", -6.4, 0.45),
      balon("b2", "Segundo balón", -5.9, -0.1),
    ],
    marcas: [porteria(-14.2), porteria(14.2)],
    movimientos: [
      a(0.6, "a1", [-6.9, 0.4]),
      a(0.6, "balon", [-6.4, 0.45]),
      a(3.4, "a1", [1, 3.4], { mirando: "avance" }),
      toque(3.4, "balon", [1.6, 3.55]),
      // El defensor envía el otro balón a su portero y corre a defender.
      gira(0.8, "d1", 5),
      a(0.8, "b2", [-5.9, -0.1]),
      toque(2.2, "b2", [12.9, -0.4]),
      a(1.2, "d1", [-5.4, -0.6]),
      a(4.8, "d1", [7.5, -1.2], { mirando: "avance" }),
      gira(5.3, "d1", 330),
      // El portero aparta ese balón antes de que le tiren.
      a(2.6, "b2", [12.9, -0.4]),
      a(3.8, "b2", [13.4, -8]),
      gira(3.8, "a1", 25),
      gira(3.8, "a3", 205),
      a(3.2, "d2", [7, 1]),
      a(4.5, "d2", [8.8, 2.8]),
      a(3.8, "balon", [1.6, 3.55]),
      toque(4.5, "balon", [9.6, 6.2]),
      gira(4.6, "a3", 272),
      toque(4.7, "balon", [9.6, 6.1]),
      toque(5.4, "balon", [10.4, -4.5]),
      gira(5.4, "a4", 40),
      a(4.5, "pb", [13.4, 0]),
      a(5.4, "pb", [13.5, -1.5]),
      toque(5.6, "balon", [10.55, -4.4]),
      toque(6.4, "balon", [14.8, 1.35]),
    ],
    pasos: [
      { t: 0, texto: "Dos balones juntos en campo propio: uno contra uno en esa zona y 3 contra 1 delante." },
      { t: 0.6, texto: "El atacante elige un balón y conduce; su defensor envía el otro a su portero y corre." },
      { t: 2.4, texto: "El portero recibe ese balón y lo aparta de la zona de juego." },
      { t: 3.4, texto: "En el campo contrario ya son cuatro contra dos: pase al lado con ventaja." },
      { t: 4.6, texto: "Un toque para cambiar de lado." },
      { t: 5.5, texto: "Finaliza antes de que llegue la ayuda." },
    ],
    duracion: 7.2,
    fuentes: ["S30"],
  },
];
