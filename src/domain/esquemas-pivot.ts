import type { Esquema, Marca, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/**
 * Esquemas del lote 52 (el pívot en ataque y en defensa), vista desde arriba. Mismas reglas que `esquemas.ts`:
 * personas, porteros y material de la ficha. Atacantes con letra (equipo A) y defensores con número (equipo B).
 * Muestran una forma correcta de resolver, no la única. Práctica de campo [P], sin revisión de un entrenador.
 *
 * Orientación (`mira`): 0 = hacia +x, 90 = hacia +y. La portería, cuando la hay, está a 0,8 m del borde (+x).
 */

const cono = (id: string, x: number, y: number): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre: "Cono", inicio: [x, y] });
const balon = (x: number, y: number): Pieza => ({ id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [x, y] });
const atacante = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo: "A", inicio: [x, y], mira,
});
const defensor = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo: "B", inicio: [x, y], mira,
});
const portero = (x: number, y: number, mira: number): Pieza => ({ id: "po", tipo: "portero", etiqueta: "PO", nombre: "Portero", equipo: "B", inicio: [x, y], mira });
const porteria = (largo: number): Marca => ({ tipo: "porteria", desde: [largo / 2 - 0.8, -1.5], hasta: [largo / 2 - 0.8, 1.5] });
const a = (t: number, pieza: string, pos: Punto, extra: Partial<Movimiento> = {}): Movimiento => ({ t, pieza, pos, ...extra });
const mira = (t: number, pieza: string, grados: number): Movimiento => ({ t, pieza, mira: grados });
const toque = (t: number, pos: Punto): Movimiento => a(t, "balon", pos, { curva: "lineal" });
const corre = (t: number, pieza: string, pos: Punto): Movimiento => a(t, pieza, pos, { mirando: "avance" });

const comun: Pick<Esquema, "tipo" | "fuentes" | "nivelEvidencia"> = { tipo: "esquema", fuentes: ["S3"], nivelEvidencia: "P" };

export const ESQUEMAS_PIVOT: Esquema[] = [
  {
    ...comun,
    id: "piv-espaldas-descarga",
    titulo: "Pívot en parejas: recibir de espaldas, proteger y dejar de cara",
    descripcion: "El pívot recibe de espaldas con un cono detrás que hace de defensor, protege con el cuerpo y deja el balón de cara al compañero, que se ha abierto.",
    zona: { largo: 12, ancho: 8 },
    requisito: { campo: 2, porteros: 0 },
    piezas: [atacante("p", "A", "Pasador", -4, 0, 0), atacante("v", "V", "Pívot", 2, 0, 180), cono("c", 2.9, 0), balon(-3.6, 0)],
    marcas: [],
    movimientos: [
      toque(0.5, [-3.6, 0]),
      toque(1.2, [1.55, 0.05]),
      a(1.2, "v", [2.05, 0.15]),
      mira(1.2, "v", 185),
      toque(1.8, [1.55, 0.1]),
      a(1.8, "p", [-2.8, 2.2]),
      mira(1.8, "p", 340),
      toque(2.5, [-2.45, 2.05]),
      mira(2.5, "v", 150),
    ],
    pasos: [
      { t: 0, texto: "El pívot, de espaldas y con el cono detrás como si fuera su defensor, pide el balón al pie." },
      { t: 0.5, texto: "Pase raso y tenso al pie del pívot." },
      { t: 1.2, texto: "Recibe con la planta, lejos del cono, con el cuerpo entre el cono y el balón." },
      { t: 1.8, texto: "El pasador se abre; el pívot le deja el balón de cara para que llegue de frente." },
    ],
    duracion: 3,
  },
  {
    ...comun,
    id: "piv-girar-o-dejar",
    titulo: "El pívot decide: girarse, dejar de cara o buscar el segundo palo",
    descripcion: "El ala pasa al pívot con su defensor pegado a la espalda: como no puede girarse, protege y la pone en el segundo palo, donde llega el ala contraria.",
    zona: { largo: 20, ancho: 20 },
    requisito: { campo: 5, porteros: 1 },
    piezas: [
      atacante("i", "A", "Ala con balón", -4, 6, 330),
      atacante("v", "V", "Pívot", 5.2, 0.5, 180),
      atacante("d", "B", "Ala contraria", -4, -6, 30),
      defensor("m", "1", "Defensor del ala", -2.6, 6.9, 220),
      defensor("t", "2", "Defensor del pívot", 6.6, 0.6, 180),
      portero(8.2, 0, 180),
      balon(-3.6, 5.8),
    ],
    marcas: [porteria(20)],
    movimientos: [
      toque(0.6, [-3.6, 5.8]),
      a(0.6, "m", [-2.8, 7]),
      toque(1.3, [4.75, 0.6]),
      a(1.3, "t", [6.6, 0.5]),
      a(1.2, "d", [0.8, -4.8]),
      mira(1.4, "d", 30),
      toque(1.9, [4.8, 0.5]),
      a(1.9, "v", [5.25, 0.4]),
      a(2.5, "d", [6.3, -2.8]),
      toque(2.5, [6.05, -2.55]),
      mira(2.2, "v", 250),
      a(2.6, "po", [8.1, -0.8]),
      toque(2.9, [9.3, -0.9]),
    ],
    pasos: [
      { t: 0, texto: "El ala tiene el balón; el defensor del pívot se pega a su espalda." },
      { t: 0.6, texto: "Pase al pívot. El ala contraria ya arranca hacia el segundo palo." },
      { t: 1.3, texto: "Con el defensor pegado no puede girarse: protege con el cuerpo." },
      { t: 1.9, texto: "La pone en el segundo palo, por delante del ala que llega, y remata. Si el defensor se hubiera separado, lo mejor sería girarse y tirar." },
    ],
    duracion: 3.4,
  },
  {
    ...comun,
    id: "piv-def-marcar-espaldas",
    titulo: "Marcar al pívot de espaldas: no dejarle girar",
    descripcion: "El defensor se coloca detrás del pívot, medio paso hacia el lado del balón y con un brazo de contacto. El pívot intenta girarse hacia la puerta de conos y acaba devolviendo el balón.",
    zona: { largo: 14, ancho: 10 },
    requisito: { campo: 3, porteros: 0 },
    piezas: [
      atacante("p", "A", "Pasador", -5, 0, 0),
      atacante("v", "V", "Pívot", 1.5, 0, 180),
      defensor("t", "1", "Defensor del pívot", 2.55, 0.15, 180),
      cono("c1", 5.5, 1),
      cono("c2", 5.5, -1),
      balon(-4.6, 0),
    ],
    marcas: [],
    movimientos: [
      toque(0.5, [-4.6, 0]),
      a(1.1, "t", [2.5, 0.45]),
      toque(1.2, [1.05, 0.05]),
      a(1.8, "v", [1.6, -0.45]),
      mira(1.8, "v", 230),
      toque(1.8, [1.15, -0.5]),
      a(1.8, "t", [2.65, -0.35]),
      mira(1.8, "t", 200),
      toque(2.2, [1.15, -0.45]),
      toque(2.8, [-4.4, 0.4]),
    ],
    pasos: [
      { t: 0, texto: "El defensor, detrás del pívot y medio paso hacia el lado del balón." },
      { t: 0.5, texto: "Pase al pívot: el defensor apoya un brazo en su espalda, sin agarrar." },
      { t: 1.2, texto: "El pívot intenta girarse por un lado: el defensor se desplaza con él y sigue entre el pívot y la puerta." },
      { t: 2.2, texto: "Sin poder girarse, devuelve el balón al pasador: punto para la defensa." },
    ],
    duracion: 3.2,
  },
  {
    ...comun,
    id: "piv-def-anticipar-cobertura",
    titulo: "Anticipar al pívot solo con cobertura",
    descripcion: "El cierre está detrás, cubriendo: el defensor del pívot se adelanta a la línea de pase. El ala pasa tarde al otro lado, el pívot se gira y el cierre le sale de frente y recupera.",
    zona: { largo: 20, ancho: 20 },
    requisito: { campo: 6, porteros: 1 },
    piezas: [
      atacante("i", "A", "Ala con balón", -3, 6, 330),
      atacante("v", "V", "Pívot", 4.5, 0.5, 180),
      atacante("d", "B", "Ala contraria", -2, -6, 20),
      defensor("m", "1", "Defensor del ala", -1.9, 6.7, 210),
      defensor("t", "2", "Defensor del pívot", 5.8, 0.9, 180),
      defensor("c", "3", "Cierre en cobertura", 7, -1.6, 160),
      portero(8.2, 0, 180),
      balon(-2.6, 5.8),
    ],
    marcas: [porteria(20)],
    movimientos: [
      corre(0.45, "t", [5.6, 2.2]),
      corre(0.9, "t", [3.6, 1.9]),
      mira(0.9, "t", 150),
      toque(1.2, [-2.6, 5.8]),
      toque(1.9, [4.3, -0.35]),
      a(1.9, "v", [4.6, -0.15]),
      mira(2.1, "v", 0),
      a(2.4, "v", [5.1, -0.8]),
      toque(2.4, [5.55, -0.95]),
      a(2.4, "c", [6.4, -1.3]),
      mira(2.4, "c", 180),
      toque(2.8, [6.0, -1.15]),
    ],
    pasos: [
      { t: 0, texto: "El cierre está detrás, cubriendo: el defensor del pívot se puede adelantar." },
      { t: 0.9, texto: "Se adelanta a la línea de pase: el ala tiene que pasar más tarde y al otro lado." },
      { t: 1.9, texto: "El pívot recibe y se gira…" },
      { t: 2.4, texto: "…pero el cierre le sale de frente y recupera. Sin nadie detrás, el defensor del pívot se habría quedado pegado a su espalda." },
    ],
    duracion: 3.2,
  },
];
