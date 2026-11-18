import { describe, expect, it } from "vitest";
import { estadoEsquema, radioPersona, validarEsquema, type Esquema } from "@/domain/demostraciones";
import { EJERCICIOS } from "@/domain/ejercicios";
import { ESQUEMAS, esquemaPorId } from "@/domain/esquemas";
import type { Punto } from "@/domain/escenas";

/**
 * Calidad de las demostraciones (esquemas vistos desde arriba). Se muestrea cada 0,05 s: lo que se ve
 * en pantalla tiene que ser físicamente posible y coincidir con la ficha del ejercicio.
 */

const DT = 0.05;
const dist = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const personas = (e: Esquema) => e.piezas.filter((p) => p.tipo === "campo" || p.tipo === "portero");

/** Distancia de un punto a un segmento. */
function aSegmento(p: Punto, a: Punto, b: Punto): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return dist(p, [a[0] + dx * u, a[1] + dy * u]);
}
const lado = (p: Punto, a: Punto, b: Punto) => Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));

function muestras(e: Esquema) {
  const r: { t: number; s: ReturnType<typeof estadoEsquema> }[] = [];
  for (let t = 0; t <= e.duracion + 1e-9; t += DT) r.push({ t, s: estadoEsquema(e, t) });
  return r;
}

const casos = ESQUEMAS.map((e) => [e.id, e] as const);

describe("esquemas: coherencia y física", () => {
  it.each(casos)("%s es válido", (_id, e) => {
    expect(validarEsquema(e)).toEqual([]);
  });

  it.each(casos)("%s: velocidades humanas y de balón creíbles", (_id, e) => {
    const m = muestras(e);
    for (let i = 1; i < m.length; i++) {
      for (const p of e.piezas) {
        const v = dist(m[i].s[p.id].pos, m[i - 1].s[p.id].pos) / DT;
        const limite = p.tipo === "balon" ? 25 : 8.5;
        expect(v, `${p.id} a ${m[i].t.toFixed(2)} s`).toBeLessThanOrEqual(limite);
      }
    }
  });

  it.each(casos)("%s: quien va rápido mira hacia donde avanza (nadie esprinta de lado ni de espaldas)", (_id, e) => {
    const m = muestras(e);
    for (let i = 1; i < m.length - 1; i++) {
      for (const p of personas(e)) {
        const [a, b] = [m[i - 1].s[p.id].pos, m[i + 1].s[p.id].pos];
        const v = dist(a, b) / (2 * DT);
        if (v <= 4) continue;
        const rumbo = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
        const dif = Math.abs(((((m[i].s[p.id].mira! - rumbo) % 360) + 540) % 360) - 180);
        expect(dif, `${p.id} a ${m[i].t.toFixed(2)} s va a ${v.toFixed(1)} m/s`).toBeLessThanOrEqual(60);
      }
    }
  });

  it.each(casos)("%s: las personas no se solapan ni pisan conos", (_id, e) => {
    const r = radioPersona(e.zona);
    const gente = personas(e);
    const conos = e.piezas.filter((p) => p.tipo === "cono");
    for (const { t, s } of muestras(e)) {
      for (let i = 0; i < gente.length; i++) {
        for (let j = i + 1; j < gente.length; j++) {
          expect(dist(s[gente[i].id].pos, s[gente[j].id].pos), `${gente[i].id}/${gente[j].id} a ${t.toFixed(2)} s`).toBeGreaterThanOrEqual(2 * r - 0.02);
        }
        // Con los conos cuenta el cuerpo real (unos 0,5 m del centro del jugador al cono), no la ficha
        // dibujada, que es mayor que una persona: en un zigzag se pasa a 40 o 50 cm de cada cono.
        for (const c of conos) {
          expect(dist(s[gente[i].id].pos, s[c.id].pos), `${gente[i].id} sobre ${c.id} a ${t.toFixed(2)} s`).toBeGreaterThanOrEqual(0.5);
        }
      }
    }
  });

  it.each(casos)("%s: nada atraviesa una pared, y en los ejercicios de pared el balón llega a ella", (_id, e) => {
    const paredes = e.marcas.filter((m) => m.tipo === "pared");
    const r = radioPersona(e.zona);
    const m = muestras(e);
    for (const w of paredes) {
      for (const p of e.piezas) {
        const inicial = lado(p.inicio, w.desde, w.hasta);
        let minimo = Infinity;
        for (const { t, s } of m) {
          expect(lado(s[p.id].pos, w.desde, w.hasta), `${p.id} cruza la pared a ${t.toFixed(2)} s`).toBe(inicial);
          const d = aSegmento(s[p.id].pos, w.desde, w.hasta);
          minimo = Math.min(minimo, d);
          if (p.tipo !== "balon") expect(d, `${p.id} pegado a la pared`).toBeGreaterThanOrEqual(r);
        }
        if (p.tipo === "balon") expect(minimo, "el pase llega a la pared").toBeLessThanOrEqual(0.3);
      }
    }
  });

  it.each(casos)("%s: al empezar, el balón está en los pies de alguien", (_id, e) => {
    const b = e.piezas.find((p) => p.tipo === "balon");
    if (!b) return;
    expect(Math.min(...personas(e).map((p) => dist(p.inicio, b.inicio)))).toBeLessThanOrEqual(0.6);
  });
});

describe("esquemas: coinciden con la ficha del ejercicio", () => {
  const enlazados = EJERCICIOS.flatMap((ej) => (ej.multimedia.demos ?? []).map((id) => [ej.id, id] as const));

  it("toda demostración citada existe y todo esquema lo usa algún ejercicio", () => {
    for (const [ej, id] of enlazados) expect(esquemaPorId(id), `${ej} → ${id}`).toBeDefined();
    const usados = new Set(enlazados.map(([, id]) => id));
    for (const e of ESQUEMAS) expect(usados.has(e.id), e.id).toBe(true);
  });

  it.each(enlazados)("%s → %s: mismas personas, porteros y material que la ficha", (ejId, id) => {
    const ej = EJERCICIOS.find((x) => x.id === ejId)!;
    const e = esquemaPorId(id)!;
    const p = ej.participantes;
    const minimo = Math.max(1, p.minCampo + p.minPorteros, p.minPersonas ?? 0);
    expect(e.requisito.campo + e.requisito.porteros, "personas").toBe(minimo);
    expect(e.requisito.porteros, "porteros").toBe(p.minPorteros);
    const tiene = (tipo: string) => e.piezas.some((x) => x.tipo === tipo);
    expect(tiene("balon"), "balón").toBe(ej.material.includes("balon"));
    expect(tiene("cono"), "conos").toBe(ej.material.includes("conos"));
    expect(e.marcas.some((m) => m.tipo === "pared"), "pared").toBe(ej.material.includes("pared"));
  });
});

/**
 * Ejercicios que todavía no tienen ninguna demostración. La lista se vacía lote a lote; si una
 * demostración no se puede hacer bien, se deja aquí documentada en lugar de inventarla.
 */
const PENDIENTES = [
  // Lote 1b (ilustración del gesto): fuerza, saltos, toques, caídas, blocajes, reacción y vuelta a la calma.
  "mov-vuelta-calma", "tec-toques", "vel-reaccion", "fue-basico", "fue-saltos", "por-caidas", "por-blocaje",
];

describe("cobertura", () => {
  it("los ejercicios originales sin demostración son exactamente los pendientes documentados", () => {
    const originales = EJERCICIOS.filter((e) => !e.id.includes("-") || !/^(fis|hab|tiro)-/.test(e.id));
    const sin = originales.filter((e) => !e.multimedia.escenaId && !(e.multimedia.demos ?? []).length).map((e) => e.id);
    expect(sin.sort()).toEqual([...PENDIENTES].sort());
  });
});
