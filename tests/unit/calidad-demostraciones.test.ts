import { describe, expect, it } from "vitest";
import { estadoEsquema, radioPersona, validarEsquema, type Esquema } from "@/domain/demostraciones";
import { EJERCICIOS } from "@/domain/ejercicios";
import { demoPorId } from "@/domain/catalogo-demos";
import { ESQUEMAS, esquemaPorId } from "@/domain/esquemas";
import { validarGesto } from "@/domain/gestos";
import { GESTOS } from "@/domain/gestos-datos";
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

  it.each(casos)("%s: un tiro que cruza la línea de gol entra entre los postes, y nadie se mete en la portería", (_id, e) => {
    for (const g of e.marcas.filter((m) => m.tipo === "porteria")) {
      expect(dist(g.desde, g.hasta), "portería de 3 metros (S1)").toBeCloseTo(3, 5);
      const dentro = lado([0, 0], g.desde, g.hasta);
      const r = radioPersona(e.zona);
      for (const { t, s } of muestras(e)) {
        for (const p of e.piezas.filter((x) => x.tipo !== "cono")) {
          const q = s[p.id].pos;
          if (lado(q, g.desde, g.hasta) === dentro) continue;
          // Al otro lado de la línea de gol: solo el balón, y solo entre los postes.
          expect(p.tipo, `${p.id} detrás de la línea de gol a ${t.toFixed(2)} s`).toBe("balon");
          expect(aSegmento(q, g.desde, g.hasta), `${p.id} fuera de la boca de la portería a ${t.toFixed(2)} s`).toBeLessThanOrEqual(0.85);
          const [ux, uy] = [(g.hasta[0] - g.desde[0]) / 3, (g.hasta[1] - g.desde[1]) / 3];
          const u = (q[0] - g.desde[0]) * ux + (q[1] - g.desde[1]) * uy;
          expect(u, `el balón entra entre los postes (a ${t.toFixed(2)} s)`).toBeGreaterThanOrEqual(0.11);
          expect(u).toBeLessThanOrEqual(3 - 0.11);
        }
        for (const p of personas(e)) expect(aSegmento(s[p.id].pos, g.desde, g.hasta), `${p.id} encima de la portería`).toBeGreaterThanOrEqual(r);
      }
    }
  });

  it.each(casos)("%s: al empezar, cada balón está en los pies de alguien o junto a otro que lo está", (_id, e) => {
    const balones = e.piezas.filter((p) => p.tipo === "balon");
    const enPies = balones.filter((b) => Math.min(...personas(e).map((p) => dist(p.inicio, b.inicio))) <= 0.6);
    for (const b of balones) expect(Math.min(...enPies.map((a) => dist(a.inicio, b.inicio))), b.id).toBeLessThanOrEqual(1.2);
  });
});

describe("ilustraciones del gesto: anatomía, suelo, apoyos y contactos", () => {
  it.each(GESTOS.map((g) => [g.id, g] as const))("%s es válida", (_id, g) => {
    expect(validarGesto(g)).toEqual([]);
  });
});

describe("demostraciones: coinciden con la ficha del ejercicio", () => {
  const enlazados = EJERCICIOS.flatMap((ej) => (ej.multimedia.demos ?? []).map((id) => [ej.id, id] as const));
  const esquemas = enlazados.filter(([, id]) => esquemaPorId(id));
  const gestos = enlazados.filter(([, id]) => !esquemaPorId(id));

  it("toda demostración citada existe, no se repite en una ficha y la usa algún ejercicio", () => {
    for (const [ej, id] of enlazados) expect(demoPorId(id), `${ej} → ${id}`).toBeDefined();
    const usados = new Set(enlazados.map(([, id]) => id));
    for (const d of [...ESQUEMAS, ...GESTOS]) expect(usados.has(d.id), d.id).toBe(true);
    const ids = [...ESQUEMAS, ...GESTOS].map((d) => d.id);
    expect(new Set(ids).size, "ids de demostración únicos entre esquemas y gestos").toBe(ids.length);
  });

  it.each(gestos)("%s → %s: la ilustración no muestra más personas de las que pide la ficha, y el balón cuadra", (ejId, id) => {
    const ej = EJERCICIOS.find((x) => x.id === ejId)!;
    const g = GESTOS.find((x) => x.id === id)!;
    const p = ej.participantes;
    const minimo = Math.max(1, p.minCampo + p.minPorteros, p.minPersonas ?? 0);
    expect(g.figuras.length + (g.personasFuera ?? 0), "personas, contando a quien queda fuera de la imagen").toBe(minimo);
    expect(g.figuras.filter((f) => f.rol === "portero").length, "porteros dibujados").toBeLessThanOrEqual(Math.max(p.minPorteros, 0) || 0);
    if (g.objetos.some((o) => o.tipo === "balon")) expect(ej.material, "un balón dibujado exige balón en el material").toContain("balon");
    // La pared puede venir en el material o en el propio texto de la ficha («tobillo contra la pared»).
    if (g.objetos.some((o) => o.tipo === "pared")) {
      expect(ej.material.includes("pared") || ej.explicacion.join(" ").toLowerCase().includes("pared"), "pared").toBe(true);
    }
  });

  it.each(esquemas)("%s → %s: mismas personas, porteros y material que la ficha", (ejId, id) => {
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
    expect(e.marcas.some((m) => m.tipo === "porteria"), "portería").toBe(ej.material.includes("porteria"));
  });
});

/**
 * Ejercicios que todavía no tienen ninguna demostración. La lista se vacía lote a lote; si una
 * demostración no se puede hacer bien, se deja aquí documentada en lugar de inventarla.
 */
const PENDIENTES = [
  // Caída lateral desde rodillas: de frente, la pierna que se aleja de la cámara no se ve y la figura
  // parece de pie; además el cuerpo caía en bloque y no se distinguía el orden muslo-cadera-costado.
  // Hace falta una vista de tres cuartos o dibujar el pie que asoma por detrás (revisión deportiva).
  "por-caidas",
  // Posturas y gestos del cuerpo que la figura articulada todavía no representa con fidelidad
  // (saltos horizontales, aductores de lado, escalera y técnica de carrera). El control aéreo ya tiene
  // ilustración con balón físico (lote 42: «control-muslo»).
  "fis-prevencion-aterrizajes", "fis-prevencion-aductores", "fis-potencia-saltos-horizontales",
  "fis-coordinacion-escalera", "fis-coordinacion-carrera",
  // Recuperación (lote 1): el modelo de figura tiene el tronco rígido y solo dos vistas planas. No puede
  // dibujar la flexión y extensión de la columna (gato-camello) ni sus giros (libro abierto), ni la
  // rotación de cadera del 90/90. Antes que una figura que no se parece al ejercicio, se dejan sin ilustrar.
  "rec-movilidad-columna", "rec-cadera-90-90",
  // Lote 12: antirrotación con banda y sentadilla a una pierna con el pie trasero apoyado (la figura no dibuja
  // la banda ni el apoyo en la silla). Mejor sin demostración que con una engañosa.
  "fis-estabilidad-antirrotacion-banda", "fue-sentadilla-bulgara",
  // Lote 33: las tres alturas y el control de pecho ya tienen ilustración con balón físico (lotes 37 y 45).
  // Lote 34: 8 jugadores de campo y 2 porteros sobre pista completa; una ronda legible no cabe en la vista
  // cenital sin que las piezas se solapen, y un dibujo recortado no sería fiel al plan.
  "def-presion-cruce-conduciendo", "def-presion-bloque-bajo-pase-banda", "def-bloque-medio-franjas", "jue-pivot-salida-por-zonas",
  // Lote 35: ejercicios de portero con rotación de varios porteros, balones en dos bandas o zonas con conos;
  // una ronda legible no cabe en la vista cenital sin recortar el plan.
  "por-borde-area-tres-segundos", "por-leer-primer-toque-media-distancia", "por-linea-meta-dos-opciones",
  // Lote 46: 4 contra 4 con dos porteros en pista completa y bloqueos sin balón; como en el lote 34, una ronda
  // legible no cabe en la vista cenital sin recortar el plan.
  "jue-salida-tres-pases-bloqueo",
];

describe("cobertura", () => {
  it("los ejercicios sin demostración son exactamente los pendientes documentados", () => {
    const sin = EJERCICIOS.filter((e) => !e.multimedia.escenaId && !(e.multimedia.demos ?? []).length).map((e) => e.id);
    expect(sin.sort()).toEqual([...PENDIENTES].sort());
  });
});
