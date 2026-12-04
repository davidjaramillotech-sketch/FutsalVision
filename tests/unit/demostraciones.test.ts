import { describe, expect, it } from "vitest";
import { estadoEsquema, radioPersona, recorridoEsquema, tramoDelPaso, validarEsquema, type Esquema } from "@/domain/demostraciones";

/** Esquema mínimo y válido sobre el que se prueban las reglas. */
const base = (): Esquema => ({
  id: "prueba",
  tipo: "esquema",
  titulo: "Prueba",
  descripcion: "Un jugador conduce y pasa a la pared.",
  zona: { largo: 10, ancho: 6 },
  requisito: { campo: 1, porteros: 0 },
  piezas: [
    { id: "j", tipo: "campo", etiqueta: "J", nombre: "Jugador", inicio: [-3, 0], mira: 0 },
    { id: "c", tipo: "cono", etiqueta: "", nombre: "Cono", inicio: [0, 2] },
    { id: "balon", tipo: "balon", etiqueta: "", nombre: "Balón", inicio: [-2.6, 0] },
  ],
  marcas: [{ tipo: "pared", desde: [4.5, -2.5], hasta: [4.5, 2.5] }],
  movimientos: [
    { t: 2, pieza: "j", pos: [1, 0], curva: "lineal" },
    { t: 2, pieza: "balon", pos: [1.4, 0], curva: "lineal" },
  ],
  pasos: [
    { t: 0, texto: "Conduce." },
    { t: 1, texto: "Sigue." },
  ],
  duracion: 2.5,
  fuentes: [],
  nivelEvidencia: "P",
});

describe("esquemas: movimiento", () => {
  it("interpola según la curva: lineal a velocidad constante, «sube» frena al final y «baja» acelera", () => {
    const e = base();
    expect(estadoEsquema(e, 1).j.pos).toEqual([-1, 0]);
    const sube: Esquema = { ...e, movimientos: [{ t: 2, pieza: "j", pos: [1, 0], curva: "sube" }] };
    const baja: Esquema = { ...e, movimientos: [{ t: 2, pieza: "j", pos: [1, 0], curva: "baja" }] };
    expect(estadoEsquema(sube, 1).j.pos[0]).toBeCloseTo(0); // 3/4 del camino en la mitad del tiempo
    expect(estadoEsquema(baja, 1).j.pos[0]).toBeCloseTo(-2); // 1/4 del camino
    const acelera: Esquema = { ...e, movimientos: [{ t: 2, pieza: "j", pos: [1, 0], curva: "acelera" }] };
    expect(estadoEsquema(acelera, 1).j.pos[0], "a mitad de tiempo, algo más de un tercio del camino").toBeCloseTo(-3 + 4 * 0.5 ** 1.5);
    expect(estadoEsquema(e, 99).j.pos, "al final se queda en el último punto").toEqual([1, 0]);
    expect(estadoEsquema(e, 0).balon.pos).toEqual([-2.6, 0]);
  });

  it("la curva fluida pasa por todos los puntos sin pararse en ellos", () => {
    const e: Esquema = {
      ...base(),
      movimientos: [
        { t: 1, pieza: "j", pos: [-2, 1], curva: "fluida" },
        { t: 2, pieza: "j", pos: [-1, -1], curva: "fluida" },
        { t: 3, pieza: "j", pos: [0, 1], curva: "fluida" },
      ],
      duracion: 3.5,
    };
    expect(estadoEsquema(e, 1).j.pos).toEqual([-2, 1]);
    expect(estadoEsquema(e, 2).j.pos).toEqual([-1, -1]);
    // En el punto intermedio no se detiene: avanza entre dos instantes muy próximos.
    const a = estadoEsquema(e, 1.99).j.pos;
    const b = estadoEsquema(e, 2.01).j.pos;
    expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeGreaterThan(0.01);
  });

  it("la orientación gira por el camino corto y, con «avance», mira hacia donde se mueve y lo mantiene al parar", () => {
    const e = base();
    const gira: Esquema = { ...e, movimientos: [{ t: 2, pieza: "j", mira: 10 }, { t: 1, pieza: "j", mira: 350 }] };
    // De 350° a 10° pasa por 0°, no por 180°.
    const m = estadoEsquema(gira, 1.5).j.mira!;
    expect(Math.min(Math.abs(m - 0), Math.abs(m - 360))).toBeLessThan(1e-6);

    const avance: Esquema = { ...e, movimientos: [{ t: 2, pieza: "j", pos: [-3, 3], curva: "lineal", mirando: "avance" }] };
    expect(estadoEsquema(avance, 1).j.mira).toBeCloseTo(90);
    expect(estadoEsquema(avance, 2.4).j.mira, "parado tras el avance, mantiene la dirección").toBeCloseTo(90);

    const lateral: Esquema = { ...e, movimientos: [{ t: 2, pieza: "j", pos: [-3, 3], curva: "lineal" }] };
    expect(estadoEsquema(lateral, 1).j.mira, "sin «avance», se desplaza de lado mirando al frente").toBe(0);
  });

  it("el recorrido que se dibuja es solo el del paso en curso, y nada si en él la pieza apenas se mueve", () => {
    const e = base();
    expect(tramoDelPaso(e, 0.5)).toEqual([0, 1]);
    expect(tramoDelPaso(e, 1.7)).toEqual([1, 2.5]);
    const r = recorridoEsquema(e, "j", 0, 1);
    expect(r[0]).toEqual([-3, 0]);
    expect(r.at(-1)![0]).toBeCloseTo(-1);
    expect(recorridoEsquema(e, "j", 2, 2.5), "parado después de llegar").toEqual([]);
    expect(recorridoEsquema(e, "c"), "un cono no tiene recorrido").toEqual([]);
    // Si la pieza llega antes del final del tramo, no quedan puntos repetidos al final (la flecha se orienta bien).
    const r2 = recorridoEsquema(e, "j", 1, 2.5);
    expect(Math.hypot(r2.at(-1)![0] - r2.at(-2)![0], r2.at(-1)![1] - r2.at(-2)![1])).toBeGreaterThan(0.01);
  });

  it("los conos y el balón no tienen orientación", () => {
    expect(estadoEsquema(base(), 1).c.mira).toBeNull();
    expect(estadoEsquema(base(), 1).balon.mira).toBeNull();
  });

  it("el tamaño de las fichas crece con la zona dentro de unos límites", () => {
    expect(radioPersona({ largo: 6, ancho: 6 })).toBe(0.3);
    expect(radioPersona({ largo: 15, ancho: 10 })).toBeCloseTo(0.544);
    expect(radioPersona({ largo: 40, ancho: 20 })).toBe(0.65);
  });
});

describe("esquemas: validación", () => {
  it("un esquema correcto no tiene errores", () => {
    expect(validarEsquema(base())).toEqual([]);
  });

  it("admite varios balones, cada uno con su propio recorrido", () => {
    const e = base();
    const dos: Esquema = { ...e, piezas: [...e.piezas, { id: "b2", tipo: "balon", etiqueta: "", nombre: "Segundo balón", inicio: [0, 0] }], movimientos: [...e.movimientos, { t: 1, pieza: "b2", pos: [1, 0] }] };
    expect(validarEsquema(dos)).toEqual([]);
    expect(estadoEsquema(dos, 1).b2.pos).toEqual([1, 0]);
  });

  it("detecta piezas o marcas fuera de la zona, conos que se mueven y recuentos que no cuadran", () => {
    const e = base();
    const casos: [string, Esquema, RegExp][] = [
      ["fuera", { ...e, movimientos: [{ t: 1, pieza: "j", pos: [9, 0] }] }, /fuera de la zona/],
      ["marca", { ...e, marcas: [{ tipo: "pared", desde: [6, 0], hasta: [6, 1] }] }, /marca fuera/],
      ["cono", { ...e, movimientos: [{ t: 1, pieza: "c", pos: [0, 1] }] }, /cono no puede moverse/],
      ["campo", { ...e, requisito: { campo: 2, porteros: 0 } }, /jugadores de campo/],
      ["porteros", { ...e, requisito: { campo: 1, porteros: 1 } }, /porteros/],
      ["mira", { ...e, piezas: e.piezas.map((p) => (p.id === "j" ? { ...p, mira: undefined } : p)) }, /orientación/],
      // Lote 26: hay ejercicios con varios balones; el tope pasa de uno a seis.
      ["balones", { ...e, piezas: [...e.piezas, ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `b${n}`, tipo: "balon" as const, etiqueta: "", nombre: "Otro", inicio: [0, 0] as [number, number] }))] }, /balón|balones/],
      ["pasos", { ...e, pasos: [{ t: 1, texto: "b" }, { t: 0, texto: "a" }] }, /pasos/],
      ["tiempo", { ...e, movimientos: [{ t: 3, pieza: "j", pos: [0, 0] }] }, /duración/],
      ["pieza", { ...e, movimientos: [{ t: 1, pieza: "nadie", pos: [0, 0] }] }, /no existe/],
      ["larga", { ...e, duracion: 11 }, /10 s/],
    ];
    for (const [nombre, esquema, patron] of casos) {
      const errores = validarEsquema(esquema);
      expect(errores.join(" | "), nombre).toMatch(patron);
    }
  });
});
