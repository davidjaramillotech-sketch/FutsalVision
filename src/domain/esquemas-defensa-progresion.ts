import type { Esquema, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquemas del lote 53 (progresión de la defensa colectiva), vista desde arriba. Mismas reglas que `esquemas.ts`.
 * Atacantes con letra (equipo A) y defensores con número (equipo B). Muestran una forma correcta de resolver, no
 * la única. Práctica de campo [P], sin revisión de un entrenador titulado. Orientación: 0 = hacia +x.
 */

const cono = (id: string, x: number, y: number): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre: "Cono", inicio: [x, y] });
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

const comun: Pick<Esquema, "tipo" | "fuentes" | "nivelEvidencia"> = { tipo: "esquema", fuentes: ["S3"], nivelEvidencia: "P" };

export const ESQUEMAS_DEFENSA_PROGRESION: Esquema[] = [
  {
    ...comun,
    id: "def-cobertura-sombra",
    titulo: "Cobertura en sombra: quién aprieta y quién cubre",
    descripcion: "Dos pasadores y dos defensores que no roban: el más cercano al balón aprieta y el otro se coloca en diagonal por detrás, entre el balón y la portería de conos. Con cada pase cambian los papeles.",
    zona: { largo: 14, ancho: 10 },
    requisito: { campo: 4, porteros: 0 },
    piezas: [
      atacante("a", "A", "Pasador", -5, 2.5, 0),
      atacante("b", "B", "Pasador", -5, -2.5, 0),
      defensor("d1", "1", "Defensor", -1.5, 1.6, 180),
      defensor("d2", "2", "Defensor", 0.2, -0.6, 160),
      cono("c1", 5.5, 1.2),
      cono("c2", 5.5, -1.2),
      balon(-4.6, 2.4),
    ],
    marcas: [],
    movimientos: [
      a(0.8, "d1", [-3.5, 2.2]),
      a(0.8, "d2", [-1.6, 0.6]),
      mira(0.8, "d2", 160),
      toque(1.4, [-4.6, 2.4]),
      toque(2.1, [-4.6, -2.1]),
      a(2.1, "d1", [-3.5, 2.2]),
      a(2.1, "d2", [-1.6, 0.6]),
      corre(2.9, "d2", [-3.5, -2.2]),
      corre(2.9, "d1", [-1.2, -0.6]),
      mira(3.1, "d2", 180),
      mira(3.1, "d1", 200),
    ],
    pasos: [
      { t: 0, texto: "Balón en A: el defensor más cercano (1) aprieta; el otro (2) se coloca en diagonal por detrás, entre el balón y la portería." },
      { t: 1.4, texto: "Pase a B: mientras viaja el balón, cambian los papeles." },
      { t: 2.1, texto: "2 sale a apretar a B y 1 se retira en diagonal para cubrir su espalda." },
    ],
    duracion: 3.4,
  },
  {
    ...comun,
    id: "def-interceptar-sombra",
    titulo: "Tapar la línea de pase con la sombra",
    descripcion: "El defensor aprieta al que tiene el balón colocándose en la línea del pase hacia delante, de modo que solo le queda el pase lateral. Cuando el pasador insiste hacia delante, el defensor corta el balón.",
    zona: { largo: 14, ancho: 10 },
    requisito: { campo: 4, porteros: 0 },
    piezas: [
      atacante("a", "A", "Pasador", -4, 3, 0),
      atacante("b", "B", "Pasador", -4, -3, 0),
      atacante("c", "C", "Receptor adelantado", 3, 0, 180),
      defensor("d", "1", "Defensor", -1.2, 0.6, 180),
      balon(-3.6, 2.6),
    ],
    marcas: [],
    movimientos: [
      a(0.8, "d", [-2.6, 2.3]),
      mira(0.8, "d", 160),
      toque(1.3, [-3.6, 2.6]),
      toque(2, [-3.6, -2.6]),
      a(2, "d", [-2.6, 2.3]),
      corre(2.9, "d", [-2.6, -2.3]),
      mira(3, "d", 200),
      toque(3.1, [-3.6, -2.6]),
      toque(3.45, [-2.75, -2.25]),
      corre(4.1, "d", [-0.6, -2.6]),
      toque(4.1, [-0.2, -2.65]),
    ],
    pasos: [
      { t: 0, texto: "Balón en A: el defensor aprieta colocado en la línea del pase hacia C, la que más daño hace." },
      { t: 1.3, texto: "A solo puede pasar a su lado, a B." },
      { t: 2, texto: "Mientras viaja el balón, el defensor se desplaza a tapar ahora la línea de B hacia C." },
      { t: 3.1, texto: "B insiste hacia C: el defensor ya está en la línea y corta el pase." },
    ],
    duracion: 4.4,
  },
  {
    ...comun,
    id: "def-repliegue-senal",
    titulo: "Repliegue a la señal: girar por el lado del balón y ocupar el centro",
    descripcion: "Al perder el balón (lo lanzas hacia atrás tú mismo), giras por el lado del balón, vuelves por el camino más corto hacia el cono central delante de tu portería y te colocas de cara al balón.",
    zona: { largo: 20, ancho: 12 },
    requisito: { campo: 1, porteros: 0 },
    piezas: [defensor("d", "1", "Tú", -5, 3, 180), cono("inicio", -5.6, 3.6), cono("centro", 5, 0), balon(-5.5, 3.2)],
    marcas: [],
    movimientos: [
      toque(0.4, [-5.5, 3.2]),
      toque(1.1, [-8.4, 4.4]),
      mira(0.6, "d", 160),
      corre(1.4, "d", [-3, 2.4]),
      corre(2.9, "d", [4.1, 0.3]),
      mira(3.2, "d", 175),
    ],
    pasos: [
      { t: 0, texto: "Empiezas en el cono de ataque con el balón." },
      { t: 0.4, texto: "Lo pierdes: lánzalo hacia atrás, como si te lo robaran." },
      { t: 0.6, texto: "Gira por el lado del balón, sin darle la espalda, y vuelve por el camino más corto." },
      { t: 2.9, texto: "Llegas al cono central, delante de tu portería, y te colocas de cara al balón." },
    ],
    duracion: 3.6,
  },
];
