import { describe, expect, it } from "vitest";
import { SITUACIONES, escenaDeRama } from "@/domain/decisiones";
import { SITUACIONES_POSICIONAL } from "@/domain/decisiones-posicional";

/** Lote 36. La física, la continuidad y las reglas generales las cubren `centro-tactico` y `trayectorias`. */
describe("lote 36: defender al pívot y atacar con portero-jugador", () => {
  it("añade dos situaciones registradas, una defendiendo y otra atacando", () => {
    expect(SITUACIONES_POSICIONAL.map((s) => [s.id, s.fase])).toEqual([
      ["decide-defender-pivot", "defensa"],
      ["decide-portero-jugador-propio", "ataque"],
    ]);
    for (const s of SITUACIONES_POSICIONAL) expect(SITUACIONES, s.id).toContain(s);
  });

  it("la decisión correcta de cada una no es una verdad universal: dice cuándo cambiaría", () => {
    for (const s of SITUACIONES_POSICIONAL) {
      expect(s.cambiaria, s.id).toMatch(/^Si /);
      const buena = s.opciones.find((o) => o.correcta)!;
      expect(buena.consecuencia.length, s.id).toBeGreaterThan(40);
    }
  });

  it("pegarse al pívot gana la jugada sin gol y las otras dos acaban en remate", () => {
    const s = SITUACIONES_POSICIONAL.find((x) => x.id === "decide-defender-pivot")!;
    for (const o of s.opciones.filter((x) => !x.correcta)) {
      const e = escenaDeRama(s, o);
      const ultimo = e.fotogramas.filter((f) => f.entidad === "balon").at(-1)!;
      expect(ultimo.pos[0], o.id).toBe(20);
    }
    const buena = escenaDeRama(s, s.opciones.find((o) => o.correcta)!);
    expect(buena.fotogramas.filter((f) => f.entidad === "balon").at(-1)!.pos[0]).toBeLessThan(10);
  });

  it("el ataque con portero-jugador muestra el cambio de lado: el balón pasa por el portero-jugador y llega al otro lado", () => {
    const s = SITUACIONES_POSICIONAL.find((x) => x.id === "decide-portero-jugador-propio")!;
    const buena = escenaDeRama(s, s.opciones.find((o) => o.correcta)!);
    const ys = buena.fotogramas.filter((f) => f.entidad === "balon").map((f) => f.pos[1]);
    expect(Math.max(...ys)).toBeGreaterThan(5);
    expect(Math.min(...ys)).toBeLessThan(-5);
  });
});
