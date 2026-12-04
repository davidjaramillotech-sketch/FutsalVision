import { describe, expect, it } from "vitest";
import { SITUACIONES, escenaDeRama } from "@/domain/decisiones";
import { estadoEsquema } from "@/domain/demostraciones";
import { ESCENAS, posicionesEn, recorrido, type Escena, type Punto } from "@/domain/escenas";
import { ESQUEMAS } from "@/domain/esquemas";

/**
 * Un pase o un tiro no puede «atravesar» a un rival ni al portero contrario: si alguien está en la
 * trayectoria, o corta el balón (y entonces es quien lo recibe) o la jugada está mal dibujada. Quien
 * lo envía y quien lo recibe quedan fuera de la comprobación; en un remate a gol nadie lo recibe.
 */

const MARGEN = 0.6; // m del centro de la persona al balón en vuelo
const VUELO = 5; // m/s de media a partir de los que un tramo del balón es un pase o un tiro (no conducción)
const DT = 0.02;
const dist = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1]);

interface Jugada {
  personas: { id: string; equipo?: "A" | "B" }[];
  balon: { t: number; pos: Punto }[];
  /** Id de la pieza cuyo vuelo se mira; «balon» si solo hay uno. */
  idBalon?: string;
  en: (t: number) => Record<string, Punto>;
  /** El punto está al otro lado de una línea de gol (el balón ha entrado). */
  esGol: (p: Punto) => boolean;
}

function atraviesa(j: Jugada): string[] {
  const fallos: string[] = [];
  for (let i = 1; i < j.balon.length; i++) {
    const a = j.balon[i - 1];
    const b = j.balon[i];
    const largo = dist(a.pos, b.pos);
    if (largo < 2 || largo / (b.t - a.t) < VUELO) continue;
    const cerca = (t: number, p: Punto) => {
      const s = j.en(t);
      return j.personas.map((x) => ({ x, d: dist(s[x.id], p) })).sort((m, n) => m.d - n.d)[0];
    };
    const envia = cerca(a.t, a.pos);
    if (!envia || envia.d > 1.5) continue;
    const recibe = j.esGol(b.pos) ? undefined : cerca(b.t, b.pos);
    for (const x of j.personas) {
      if (x.id === envia.x.id || (recibe && recibe.d <= 1.5 && x.id === recibe.x.id)) continue;
      if (!x.equipo || x.equipo === envia.x.equipo) continue;
      let minimo = Infinity;
      let cuando = a.t;
      for (let t = a.t; t <= b.t + 1e-9; t += DT) {
        const s = j.en(t);
        const d = dist(s[x.id], s[j.idBalon ?? "balon"]);
        if (d < minimo) [minimo, cuando] = [d, t];
      }
      if (minimo < MARGEN) fallos.push(`el balón atraviesa a ${x.id} a ${cuando.toFixed(2)} s (${minimo.toFixed(2)} m)`);
    }
  }
  return fallos;
}

const deEscena = (e: Escena): Jugada => ({
  personas: e.entidades.filter((x) => x.tipo === "campo" || x.tipo === "portero"),
  balon: recorrido(e, "balon"),
  en: (t) => posicionesEn(e, t),
  esGol: (p) => Math.abs(p[0]) >= e.cancha.largo / 2 - 0.01,
});

const escenas = [
  ...ESCENAS,
  ...SITUACIONES.flatMap((s) => s.opciones.map((o) => escenaDeRama(s, o))),
];

describe("trayectorias del balón: jugadas de cancha entera y situaciones", () => {
  it.each(escenas.map((e) => [e.id, e] as const))("%s: ningún pase ni tiro atraviesa a un rival", (_id, e) => {
    expect(atraviesa(deEscena(e))).toEqual([]);
  });
});

describe("trayectorias del balón: esquemas de ejercicio", () => {
  // Un caso por balón: con varios, cada vuelo se comprueba por separado.
  const balones = ESQUEMAS.flatMap((e) => e.piezas.filter((p) => p.tipo === "balon").map((b) => [`${e.id} (${b.id})`, e, b] as const));
  it.each(balones)("%s: ningún pase ni tiro atraviesa a un rival", (_id, e, b) => {
    const inicio = b.inicio;
    const marcos = e.movimientos.filter((m) => m.pieza === b.id && m.pos).sort((a, b) => a.t - b.t);
    const porterias = e.marcas.filter((m) => m.tipo === "porteria");
    expect(
      atraviesa({
        personas: e.piezas.filter((x) => x.tipo === "campo" || x.tipo === "portero"),
        balon: [{ t: 0, pos: inicio }, ...marcos.map((m) => ({ t: m.t, pos: m.pos! }))],
        idBalon: b.id,
        en: (t) => Object.fromEntries(Object.entries(estadoEsquema(e, t)).map(([id, s]) => [id, s.pos])),
        esGol: (p) => porterias.some((g) => Math.abs(p[0]) > Math.abs(g.desde[0]) && Math.sign(p[0]) === Math.sign(g.desde[0])),
      }),
    ).toEqual([]);
  });
});
