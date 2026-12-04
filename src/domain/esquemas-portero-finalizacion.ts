import type { Esquema, Marca, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquemas (vista desde arriba) del lote 19. Muestran colocación y trayectorias; lo que no se ve desde
 * arriba (la pisada, la postura del portero) lo dicen los pasos. Práctica de campo [P], sin revisión de un
 * entrenador titulado.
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
const corre = (t: number, pieza: string, pos: Punto): Movimiento => a(t, pieza, pos, { mirando: "avance" });
const toque = (t: number, pos: Punto): Movimiento => a(t, "balon", pos, { curva: "lineal" });
const comun: Pick<Esquema, "tipo" | "nivelEvidencia"> = { tipo: "esquema", nivelEvidencia: "P" };

export const ESQUEMAS_PORTERO_FINALIZACION: Esquema[] = [
  {
    ...comun,
    id: "por-pasito-antes-del-tiro",
    titulo: "El pasito adelante antes del tiro",
    descripcion: "El atacante desborda hacia el centro y el portero da un paso corto, se planta y detiene el tiro.",
    zona: { largo: 14, ancho: 12 },
    requisito: { campo: 1, porteros: 1 },
    piezas: [
      jugador("j", "A", "Atacante", -2, -4.2, 20),
      cono("d", -0.4, -3.2, "Cono que hace de defensor"),
      portero(5.4, -0.9, 200),
      balon(-1.5, -4),
    ],
    marcas: [porteria(14)],
    movimientos: [
      a(1.2, "j", [-0.6, -2], { mirando: "avance" }),
      a(1.2, "balon", [-0.1, -1.8]),
      gira(2.2, "j", 12),
      a(2, "j", [0.4, -1.6]),
      a(2, "balon", [1, -1.4]),
      a(1.2, "po", [5.4, -0.9]),
      a(1.9, "po", [4.7, -0.7]),
      gira(1.9, "po", 190),
      toque(2.2, [1.1, -1.35]),
      toque(2.8, [4.3, -0.7]),
    ],
    pasos: [
      { t: 0, texto: "El portero en su sitio, entre el balón y el centro de la portería." },
      { t: 0.6, texto: "El atacante desborda hacia dentro, donde tiene más ángulo." },
      { t: 1.2, texto: "El portero da un paso corto hacia delante." },
      { t: 1.9, texto: "Se planta en posición base antes del golpeo." },
      { t: 2.2, texto: "Llega el tiro y ya está quieto." },
    ],
    duracion: 3.4,
    fuentes: ["S41", "S4"],
  },
  {
    ...comun,
    id: "por-pisar-cambiar-pie",
    titulo: "Pisar, cambiar de pie y pasar por la puerta",
    descripcion: "Pase en diagonal a la pared, control pisando el rebote, arrastre al otro lado y pase por la puerta.",
    zona: { largo: 10, ancho: 8 },
    requisito: { campo: 0, porteros: 1 },
    piezas: [
      portero(-2.6, -1.4, 0),
      cono("p1", 1, -0.5, "Puerta"),
      cono("p2", 1, 0.5, "Puerta"),
      balon(-2.1, -1.3),
    ],
    marcas: [{ tipo: "pared", desde: [4.5, -3.5], hasta: [4.5, 3.5] }],
    movimientos: [
      toque(1, [4.35, 0.1]),
      toque(2.3, [-2.1, 1.5]),
      a(1, "po", [-2.6, -1.4]),
      a(2.2, "po", [-2.65, 1.4]),
      a(2.6, "balon", [-2.1, 1.45]),
      a(3.3, "po", [-2.65, -0.2]),
      a(3.3, "balon", [-2.1, 0.1]),
      toque(4.2, [4.35, -0.2]),
      toque(5.4, [-2.1, -0.9]),
      a(4.2, "po", [-2.65, -0.2]),
      a(5.3, "po", [-2.65, -1]),
    ],
    pasos: [
      { t: 0, texto: "Pasa en diagonal: el rebote volverá abierto hacia el otro lado." },
      { t: 1, texto: "Muévete de lado hacia donde llega el balón." },
      { t: 2.3, texto: "Pisa el balón con la parte delantera del pie." },
      { t: 2.6, texto: "Arrástralo hacia el centro y pasa con la otra pierna por la puerta." },
      { t: 4.2, texto: "Encadena la siguiente repetición sin pararte." },
    ],
    duracion: 6,
    fuentes: ["S42"],
  },
  {
    ...comun,
    id: "tiro-pase-atras-suela",
    titulo: "Pase atrás con la suela y tiro de primera",
    descripcion: "El compañero rueda el balón hacia atrás con la suela y se aparta; quien llega golpea de primera.",
    zona: { largo: 16, ancho: 10 },
    requisito: { campo: 2, porteros: 0 },
    piezas: [
      jugador("c", "C", "Compañero de espaldas a portería", 0.6, 0, 180),
      jugador("t", "T", "Tirador", -5.5, 1, 350),
      balon(0.1, 0),
    ],
    marcas: [porteria(16)],
    movimientos: [
      a(0.8, "balon", [0.1, 0]),
      toque(1.8, [-1.8, 0.35]),
      corre(2.2, "t", [-2.3, 0.45]),
      a(1.2, "c", [0.6, 0]),
      a(2.2, "c", [1, -2]),
      toque(2.35, [-1.8, 0.35]),
      toque(3.35, [7.6, -0.7]),
      corre(3.2, "t", [-1.2, 0.3]),
    ],
    pasos: [
      { t: 0, texto: "El compañero, de espaldas a la portería, protege el balón." },
      { t: 0.8, texto: "Lo rueda hacia atrás con la suela: el tirador ya está arrancando." },
      { t: 1.8, texto: "El compañero se aparta hacia un lado." },
      { t: 2.35, texto: "Golpeo de primera, raso, con el cuerpo hacia delante." },
    ],
    duracion: 4,
    fuentes: ["S43"],
  },
  {
    ...comun,
    id: "tiro-banda-corte-centro",
    titulo: "Corre la banda, corta al centro y tira",
    descripcion: "Conduce por la banda, corta hacia dentro junto al cono acelerando y tira raso.",
    zona: { largo: 18, ancho: 14 },
    requisito: { campo: 1, porteros: 0 },
    piezas: [
      jugador("j", "J", "Jugador", -7, -5.6, 0),
      cono("c", 0.2, -4.3, "Punto del corte"),
      balon(-6.4, -5.6),
    ],
    marcas: [porteria(18)],
    movimientos: [
      a(2, "j", [-1.2, -5.6], { curva: "lineal", mirando: "avance" }),
      a(2, "balon", [-0.5, -5.55], { curva: "lineal" }),
      toque(2.4, [1.4, -3.9]),
      a(2.6, "j", [0.6, -5.2], { mirando: "avance" }),
      corre(3.5, "j", [2.6, -2.4]),
      a(3.5, "balon", [3.2, -1.9]),
      gira(3.8, "j", 20),
      toque(3.8, [3.25, -1.85]),
      toque(4.6, [8.6, 0.8]),
    ],
    pasos: [
      { t: 0, texto: "Conduce por la banda a ritmo medio." },
      { t: 2, texto: "Junto al cono, corta hacia dentro con un toque." },
      { t: 2.6, texto: "Acelera de golpe." },
      { t: 3.5, texto: "Mira la portería y tira raso a un lado." },
    ],
    duracion: 5.2,
    fuentes: ["S43"],
  },
];
