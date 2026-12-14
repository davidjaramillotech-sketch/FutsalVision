import type { Esquema, Movimiento, Pieza } from "./demostraciones";
import type { Punto } from "./escenas";

/** Lote 111: demostración de «Proteger de espaldas ante un defensor y salir por una puerta». Vista desde arriba. */
const cono = (id: string, x: number, y: number): Pieza => ({ id, tipo: "cono", etiqueta: "", nombre: "Cono", inicio: [x, y] });
const balon = (x: number, y: number): Pieza => ({ id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [x, y] });
const jugador = (id: string, etiqueta: string, nombre: string, x: number, y: number, mira: number, equipo: "A" | "B" = "A"): Pieza => ({
  id, tipo: "campo", etiqueta, nombre, equipo, inicio: [x, y], mira,
});
const a = (t: number, pieza: string, pos: Punto, extra: Partial<Movimiento> = {}): Movimiento => ({ t, pieza, pos, ...extra });
const mira = (t: number, pieza: string, grados: number): Movimiento => ({ t, pieza, mira: grados });
const corre = (t: number, pieza: string, pos: Punto): Movimiento => a(t, pieza, pos, { mirando: "avance" });

export const ESQUEMAS_PROTECCION: Esquema[] = [
  {
    tipo: "esquema",
    fuentes: [],
    nivelEvidencia: "P",
    id: "tec-proteccion-espaldas-puertas",
    titulo: "Proteger de espaldas y salir por la puerta libre",
    descripcion: "El atacante aguanta de espaldas con el defensor pegado; cuando este carga hacia un lado, se gira hacia el otro y sale conduciendo por esa puerta.",
    zona: { largo: 10, ancho: 8 },
    requisito: { campo: 2, porteros: 0 },
    piezas: [
      jugador("a", "A", "Atacante", 0, 0, 180),
      jugador("d", "D", "Defensor", 0.95, 0, 180, "B"),
      cono("p1", 3, 1.5),
      cono("p2", 3, 3.5),
      cono("q1", 3, -1.5),
      cono("q2", 3, -3.5),
      balon(-0.45, 0),
    ],
    marcas: [],
    movimientos: [
      a(1.5, "a", [0, -0.05]),
      a(1.5, "balon", [-0.45, -0.15]),
      a(1.5, "d", [0.9, 0.6]),
      mira(1.9, "a", 315),
      corre(2.6, "a", [1.6, -1.6]),
      corre(3.4, "a", [3.6, -2.5]),
      a(2.3, "balon", [1.1, -1.3], { curva: "lineal" }),
      a(2.9, "balon", [2.4, -2.1], { curva: "lineal" }),
      a(3.5, "balon", [4.2, -2.5], { curva: "lineal" }),
      a(2.6, "d", [1.3, -0.2]),
      a(3.3, "d", [2.3, -1.2]),
    ],
    pasos: [
      { t: 0, texto: "Recibe de espaldas a las puertas, con el defensor pegado detrás." },
      { t: 0.4, texto: "Cuerpo entre el defensor y el balón, balón en el pie más alejado y el antebrazo sintiendo al defensor." },
      { t: 1.5, texto: "El defensor carga hacia un lado…" },
      { t: 1.9, texto: "…gírate hacia el otro…" },
      { t: 2.6, texto: "…y sal conduciendo por la puerta libre." },
    ],
    duracion: 3.8,
  },
];
