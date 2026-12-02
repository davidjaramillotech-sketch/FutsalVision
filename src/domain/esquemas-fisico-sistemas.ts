import type { Esquema, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquemas (vista desde arriba) del lote 12: reacción al color, frenada controlada y pase con el interior.
 * Mismas reglas que `esquemas.ts`. Lo que no se ve desde arriba (el pie de apoyo, la cadera baja, el
 * contacto con el interior del pie) lo dicen los pasos. Práctica de campo [P].
 */

const cono = (id: string, x: number, y: number): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre: "Cono", inicio: [x, y] });
const balon = (x: number, y: number): Pieza => ({ id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [x, y] });
const jugador = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo: "A", inicio: [x, y], mira,
});
const a = (t: number, pieza: string, pos: Punto, extra: Partial<Movimiento> = {}): Movimiento => ({ t, pieza, pos, ...extra });
const mira = (t: number, pieza: string, grados: number): Movimiento => ({ t, pieza, mira: grados });
const corre = (t: number, pieza: string, pos: Punto): Movimiento => a(t, pieza, pos, { mirando: "avance" });
const toque = (t: number, pos: Punto): Movimiento => a(t, "balon", pos, { curva: "lineal" });
const comun: Pick<Esquema, "tipo" | "nivelEvidencia"> = { tipo: "esquema", nivelEvidencia: "P" };

export const ESQUEMAS_FISICO_SISTEMAS: Esquema[] = [
  {
    ...comun,
    id: "vel-reaccion-color",
    titulo: "Reacción al color y sprint corto",
    descripcion: "Desde el centro del cuadrado, toca el cono del color que dice tu pareja y sprinta hasta la puerta.",
    zona: { largo: 10, ancho: 8 },
    requisito: { campo: 2, porteros: 0 },
    piezas: [
      jugador("j", "J", "Jugador", -2.5, 0, 0),
      jugador("c", "C", "Pareja", -2.5, -3.2, 90),
      cono("c1", -3.5, -1),
      cono("c2", -3.5, 1),
      cono("c3", -1.5, -1),
      cono("c4", -1.5, 1),
      cono("p1", 2.5, -1),
      cono("p2", 2.5, 1),
    ],
    marcas: [{ tipo: "linea", desde: [2.5, -1], hasta: [2.5, 1], texto: "Puerta" }],
    movimientos: [
      mira(0.4, "j", 40),
      a(0.6, "j", [-1.95, 0.55], { curva: "lineal" }),
      mira(0.95, "j", 0),
      corre(2.4, "j", [2.3, 0]),
      corre(4.7, "j", [-2.5, 0]),
    ],
    pasos: [
      { t: 0, texto: "Desde el centro, atento: tu pareja dice un color (aquí, el cono de delante a la izquierda)." },
      { t: 0.6, texto: "Toca ese cono con el pie." },
      { t: 0.95, texto: "Sprint hasta la puerta, a 5 metros." },
      { t: 2.4, texto: "Frena en la puerta." },
      { t: 2.9, texto: "Vuelve trotando al centro y espera el siguiente color, que será otro." },
    ],
    duracion: 5.2,
    fuentes: ["S29"],
  },
  {
    ...comun,
    id: "vel-frenada-controlada",
    titulo: "Sprint y frenada controlada",
    descripcion: "Acelera de frente y frena con pasos cortos y la cadera baja dentro de la zona marcada.",
    zona: { largo: 16, ancho: 4 },
    requisito: { campo: 1, porteros: 0 },
    piezas: [
      jugador("j", "J", "Jugador", -7, 0, 0),
      cono("z1", 4, -1.2),
      cono("z2", 4, 1.2),
      cono("z3", 6, -1.2),
      cono("z4", 6, 1.2),
    ],
    marcas: [{ tipo: "linea", desde: [4, -1.2], hasta: [4, 1.2], texto: "Frenada" }],
    movimientos: [
      a(2.7, "j", [3.8, 0], { curva: "acelera", mirando: "avance" }),
      a(3.6, "j", [5.1, 0], { curva: "sube", mirando: "avance" }),
    ],
    pasos: [
      { t: 0, texto: "Acelera de frente, sin llegar al máximo en las primeras series." },
      { t: 2.7, texto: "Al llegar a la zona: pasos cortos y rápidos, y la cadera baja." },
      { t: 3.6, texto: "Quédate quieto dentro de la zona dos segundos, con el cuerpo estable y la mirada al frente." },
    ],
    duracion: 5.6,
    fuentes: ["S29"],
  },
  {
    ...comun,
    id: "pas-interior-diana",
    titulo: "Pase con el interior a una diana",
    descripcion: "Con el pie de apoyo junto al balón, pasa con el interior a la diana de la pared y para el rebote con la suela.",
    zona: { largo: 9, ancho: 6 },
    requisito: { campo: 1, porteros: 0 },
    piezas: [
      jugador("j", "J", "Jugador", -0.35, 0, 0),
      cono("d1", 3.7, -0.55),
      cono("d2", 3.7, 0.55),
      balon(0.2, 0),
    ],
    marcas: [
      { tipo: "pared", desde: [4.1, -2.8], hasta: [4.1, 2.8], texto: "Pared" },
      { tipo: "diana", desde: [4.1, -0.5], hasta: [4.1, 0.5], texto: "Diana" },
    ],
    movimientos: [
      toque(0.8, [3.9, 0.05]),
      toque(1.9, [0.5, 0.1]),
      a(2.1, "j", [-0.15, 0.05], { curva: "lineal" }),
      toque(2.35, [0.3, 0.05]),
      toque(3.15, [3.9, -0.05]),
      toque(4.25, [0.5, -0.1]),
    ],
    pasos: [
      { t: 0, texto: "Pie de apoyo al lado del balón y golpe con el interior, hacia la diana." },
      { t: 0.8, texto: "El balón entra entre los conos y rebota." },
      { t: 2.1, texto: "Para el rebote con la suela y prepárate sin precipitarte." },
      { t: 3.15, texto: "Segundo pase: mismo gesto. Alterna las piernas y cuenta los aciertos." },
    ],
    duracion: 4.6,
    fuentes: [],
  },
];
