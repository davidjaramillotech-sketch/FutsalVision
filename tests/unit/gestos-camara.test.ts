import { describe, expect, it } from "vitest";
import { ALTO_VISTA, RADIO_BALON, VEL_MAX_CAMARA, contactosEn, encuadreEn, estadoGesto, validarGesto, type Gesto } from "@/domain/gestos";
import { GESTOS, gestoPorId } from "@/domain/gestos-datos";

/**
 * Cámara que sigue la acción (lote 44): en el móvil la escena del control de pecho (6,4 m de ancho) dejaba a
 * la persona en unos 85 px de alto. Una ventana más estrecha que se desplaza en horizontal la agranda sin
 * recortar la altura: se ve el cuerpo entero y la altura real del balón.
 */

const conCamara = (g: Gesto, camara: Gesto["camara"]): Gesto => ({ ...g, camara });

describe("encuadre de la cámara", () => {
  const pecho = gestoPorId("control-pecho")!;

  it("sin cámara, el encuadre es la escena entera centrada", () => {
    const g = gestoPorId("semivolea")!;
    expect(encuadreEn(g, 0.7, true)).toEqual({ x: 0, ancho: g.ancho });
  });

  it("con cámara, solo sigue la acción si se pide; si no, enseña la escena entera", () => {
    expect(encuadreEn(pecho, 1, false)).toEqual({ x: 0, ancho: pecho.ancho });
    expect(encuadreEn(pecho, 1, true).ancho).toBe(pecho.camara!.ancho);
  });

  it("se queda quieta antes del primer punto y después del último, y pasa por cada punto", () => {
    const c = pecho.camara!;
    expect(encuadreEn(pecho, 0, true).x).toBeCloseTo(c.puntos[0].x, 9);
    expect(encuadreEn(pecho, pecho.duracion, true).x).toBeCloseTo(c.puntos[c.puntos.length - 1].x, 9);
    for (const q of c.puntos) expect(encuadreEn(pecho, q.t, true).x).toBeCloseTo(q.x, 9);
  });

  it("todos los gestos con cámara son válidos: el balón y la superficie que lo toca siempre se ven", () => {
    const con = GESTOS.filter((g) => g.camara);
    expect(con.length).toBeGreaterThanOrEqual(1);
    for (const g of con) {
      expect(validarGesto(g), g.id).toEqual([]);
      for (let t = 0; t <= g.duracion; t += 0.01) {
        const { x, ancho } = encuadreEn(g, t, true);
        const b = estadoGesto(g, t).objetos.balon;
        expect(Math.abs(b[0] - x) + RADIO_BALON, `${g.id} t=${t.toFixed(2)}`).toBeLessThanOrEqual(ancho / 2 + 1e-9);
        for (const m of contactosEn(g, t)) expect(Math.abs(m.pos[0] - x), `${g.id} ${m.nombre}`).toBeLessThanOrEqual(ancho / 2);
      }
    }
  });

  it("en el móvil la persona se ve al menos 1,7 veces más grande que con la escena entera", () => {
    // El alto del dibujo es fijo (la altura real se conserva): lo que agranda es estrechar el ancho.
    const escala = (ancho: number) => 1 / (ancho + 0.5);
    expect(escala(pecho.camara!.ancho) / escala(pecho.ancho)).toBeGreaterThanOrEqual(1.7);
    expect(ALTO_VISTA).toBe(2.2);
  });

  it("la validación detecta una cámara que se sale de la escena, que pierde el balón o que gira demasiado rápido", () => {
    const c = pecho.camara!;
    expect(validarGesto(conCamara(pecho, { ...c, puntos: [{ t: 0, x: 3 }] })).join(" ")).toMatch(/cámara se sale de la escena/);
    expect(validarGesto(conCamara(pecho, { ...c, puntos: [{ t: 0, x: -1.5 }] })).join(" ")).toMatch(/balón sale del encuadre/);
    expect(validarGesto(conCamara(pecho, { ...c, puntos: [{ t: 0, x: 1.5 }, { t: 0.1, x: -1.5 }] })).join(" ")).toMatch(
      new RegExp(`más de ${VEL_MAX_CAMARA} m/s`),
    );
    expect(validarGesto(conCamara(pecho, { ...c, ancho: 1.8 })).join(" ")).toMatch(/ancho de la cámara/);
    expect(validarGesto(conCamara(pecho, { ...c, puntos: [] })).join(" ")).toMatch(/ancho de la cámara|al menos un punto/);
  });
});
