import type { Esquema, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquema del lote 54 (desmarques), vista desde arriba. Mismas reglas que `esquemas.ts`. Atacantes con letra
 * (equipo A) y defensor con número (equipo B). Práctica de campo [P], sin revisión de un entrenador titulado.
 */

const balon = (x: number, y: number): Pieza => ({ id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [x, y] });
const atacante = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo: "A", inicio: [x, y], mira,
});
const defensor = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo: "B", inicio: [x, y], mira,
});
const a = (t: number, pieza: string, pos: Punto, extra: Partial<Movimiento> = {}): Movimiento => ({ t, pieza, pos, ...extra });
const mira = (t: number, pieza: string, grados: number): Movimiento => ({ t, pieza, mira: grados });
const corre = (t: number, pieza: string, pos: Punto): Movimiento => a(t, pieza, pos, { mirando: "avance" });
const toque = (t: number, pos: Punto): Movimiento => a(t, "balon", pos, { curva: "lineal" });

export const ESQUEMAS_ATAQUE_PROGRESION: Esquema[] = [
  {
    tipo: "esquema",
    id: "des-apoyo-o-ruptura",
    titulo: "Desmarque de apoyo o de ruptura según el defensor",
    descripcion: "Con el defensor pegado, el receptor amaga con venir a recibir y arranca a la espalda del defensor; el pase va al espacio, no al pie.",
    zona: { largo: 16, ancho: 10 },
    requisito: { campo: 3, porteros: 0 },
    piezas: [
      atacante("p", "A", "Pasador", -6, 0, 0),
      atacante("r", "B", "Receptor", 1, 2, 180),
      defensor("d", "1", "Defensor", 2.3, 2.3, 180),
      balon(-5.6, 0),
    ],
    marcas: [],
    movimientos: [
      a(0.6, "r", [-0.4, 1.6]),
      a(0.6, "d", [1.2, 2.6]),
      toque(1.2, [-5.6, 0]),
      corre(2, "r", [4.3, 0.5]),
      a(2, "d", [2.2, 2.4]),
      toque(2, [4.7, 0.5]),
      mira(2.2, "d", 330),
    ],
    pasos: [
      { t: 0, texto: "El defensor está pegado al receptor." },
      { t: 0.3, texto: "El receptor amaga con venir a recibir al pie: el defensor le sigue." },
      { t: 1.2, texto: "Arranca a la espalda del defensor y el pase va al espacio, por delante." },
      { t: 2, texto: "Recibe de cara a la portería. Si el defensor hubiera estado lejos, lo mejor era el desmarque de apoyo: recibir al pie y de cara." },
    ],
    duracion: 2.8,
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
];
