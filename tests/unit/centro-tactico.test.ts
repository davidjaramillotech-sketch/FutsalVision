import { describe, expect, it } from "vitest";
import { FASES_DECISION, SITUACIONES, escenaDeRama } from "@/domain/decisiones";
import { ejercicioPorId } from "@/domain/ejercicios";
import { ESCENAS, escenaPorId, pasoActivo, posicionesEn, recorrido, validarEscena, type Escena } from "@/domain/escenas";
import { FICHAS_TACTICAS, NOMBRE_TIPO_JUGADA } from "@/domain/fichas-tacticas";
import { FUENTES } from "@/domain/fuentes";
import { repartoSeguro } from "@/domain/participantes";

/**
 * Centro táctico (lote 5): cada jugada tiene su ficha pedagógica y cada situación «Decide tú» se
 * comprueba con las mismas reglas de física que las jugadas, en la base y en todas sus opciones.
 */

const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe("fichas de las jugadas", () => {
  it("hay exactamente una ficha por jugada, con objetivo, claves, errores y práctica que existe", () => {
    expect(Object.keys(FICHAS_TACTICAS).sort()).toEqual(ESCENAS.map((e) => e.id).sort());
    for (const [id, f] of Object.entries(FICHAS_TACTICAS)) {
      expect(NOMBRE_TIPO_JUGADA[f.tipo], id).toBeDefined();
      expect(f.objetivo.length, id).toBeGreaterThan(20);
      expect(f.claves.length, id).toBeGreaterThanOrEqual(2);
      expect(f.errores.length, id).toBeGreaterThanOrEqual(2);
      expect(f.ejercicios.length, id).toBeGreaterThanOrEqual(1);
      for (const e of f.ejercicios) expect(ejercicioPorId(e), `${id} → ${e}`).toBeDefined();
    }
  });

  it("todos los tipos de jugada tienen al menos una, y las jugadas caben en la app", () => {
    for (const t of Object.keys(NOMBRE_TIPO_JUGADA)) expect(Object.values(FICHAS_TACTICAS).some((f) => f.tipo === t), t).toBe(true);
    for (const e of ESCENAS) {
      const total = e.requisito.campo + e.requisito.porteros;
      expect(repartoSeguro({ total, porteros: e.requisito.porteros }), e.id).toEqual({ total, ...e.requisito });
    }
    expect(escenaPorId("portero-jugador-5v4")).toBeDefined();
  });
});

/** Las mismas reglas de `calidad-tactica.test.ts`, para cualquier escena. */
function problemas(e: Escena): string[] {
  const errores = [...validarEscena(e)];
  for (const x of e.entidades) {
    const r = recorrido(e, x.id);
    const limite = x.tipo === "balon" ? 30 : x.tipo === "portero" ? 6 : 9;
    for (let i = 1; i < r.length; i++) {
      const v = dist(r[i].pos, r[i - 1].pos) / (r[i].t - r[i - 1].t);
      if (v > limite) errores.push(`${x.id} a ${v.toFixed(1)} m/s hasta t=${r[i].t}`);
    }
    if (x.tipo === "campo" && r.some((p) => Math.abs(p.pos[0]) > 19.5 && Math.abs(p.pos[1]) < 1.5)) errores.push(`${x.id} en la portería`);
    if (x.tipo === "portero" && r.some((p) => Math.abs(p.pos[0]) < 14)) errores.push(`${x.id} lejos de su portería`);
  }
  const personas = e.entidades.filter((x) => x.tipo === "campo" || x.tipo === "portero");
  for (let t = 0; t <= e.duracion; t += 0.05) {
    const p = posicionesEn(e, t);
    for (let i = 0; i < personas.length; i++) {
      for (let j = i + 1; j < personas.length; j++) {
        const d = dist(p[personas[i].id], p[personas[j].id]);
        if (d < 0.9) errores.push(`${personas[i].id}/${personas[j].id} solapados a ${t.toFixed(2)} s (${d.toFixed(2)} m)`);
      }
    }
    if (errores.length > 8) break;
  }
  const fin = recorrido(e, "balon").at(-1)!.pos;
  if (Math.abs(fin[0]) >= 19.99 && Math.abs(fin[1]) > 1.5) errores.push("tiro fuera de la portería");
  if (e.pasos[0].t !== 0 || e.pasos.some((p, i) => (i > 0 && p.t <= e.pasos[i - 1].t) || p.t >= e.duracion)) errores.push("pasos desordenados");
  if (pasoActivo(e, e.duracion) !== e.pasos.length - 1) errores.push("el último paso no se alcanza");
  if (e.duracion / 0.25 >= 40 || e.duracion / 0.25 < 5) errores.push(`duración ${e.duracion}`);
  const balon = e.entidades.find((x) => x.tipo === "balon")!;
  if (!personas.some((x) => dist(x.inicio, balon.inicio) <= 2)) errores.push("el balón empieza solo");
  return errores;
}

describe("situaciones «Decide tú»", () => {
  it("hay al menos cuatro, con ids únicos, y cada una ofrece una sola decisión correcta entre tres", () => {
    expect(SITUACIONES.length).toBeGreaterThanOrEqual(4);
    expect(new Set(SITUACIONES.map((s) => s.id)).size).toBe(SITUACIONES.length);
    for (const s of SITUACIONES) {
      expect(s.opciones, s.id).toHaveLength(3);
      expect(s.opciones.filter((o) => o.correcta), s.id).toHaveLength(1);
      expect(new Set(s.opciones.map((o) => o.id)).size, s.id).toBe(3);
      for (const f of s.base.fuentes) expect(FUENTES[f], `${s.id} ${f}`).toBeDefined();
    }
  });

  it("cada una dice qué haría cambiar la mejor opción: ninguna vale para todos los casos", () => {
    for (const s of SITUACIONES) expect(s.cambiaria, s.id).toMatch(/^Si .{30,}\.$/);
  });

  it("cada situación pertenece a un momento del juego y ningún grupo queda vacío", () => {
    const fases = FASES_DECISION.map((f) => f.id);
    for (const s of SITUACIONES) expect(fases, s.id).toContain(s.fase);
    for (const f of fases) expect(SITUACIONES.some((s) => s.fase === f), f).toBe(true);
  });

  it("la correcta no está siempre en la misma posición", () => {
    expect(new Set(SITUACIONES.map((s) => s.opciones.findIndex((o) => o.correcta))).size).toBeGreaterThan(1);
  });

  const ramas = SITUACIONES.flatMap((s) => [
    [`${s.id} (hasta decidir)`, s.base] as const,
    ...s.opciones.map((o) => [`${s.id} / ${o.id}`, escenaDeRama(s, o)] as const),
  ]);

  it.each(ramas)("%s es físicamente coherente", (_nombre, escena) => {
    expect(problemas(escena)).toEqual([]);
  });

  it.each(SITUACIONES.map((s) => [s.id, s] as const))("%s: cada opción continúa desde el momento de decidir, sin saltos", (_id, s) => {
    const momento = s.base.duracion;
    const antes = posicionesEn(s.base, momento);
    for (const o of s.opciones) {
      for (const f of o.fotogramas) expect(f.t, `${o.id} ${f.entidad}`).toBeGreaterThan(momento);
      for (const p of o.pasos) expect(p.t, o.id).toBeGreaterThanOrEqual(momento);
      const despues = posicionesEn(escenaDeRama(s, o), momento);
      for (const [id, pos] of Object.entries(antes)) expect(dist(pos, despues[id]), `${o.id} ${id}`).toBeLessThan(0.01);
    }
  });
});
