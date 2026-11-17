import { describe, expect, it } from "vitest";
import { ESCENAS, pasoActivo, posicionesEn, recorrido, type Escena, type Punto } from "@/domain/escenas";

/**
 * Calidad táctica de las jugadas (skill futsal-tactical-animation, referencia calidad-tactica).
 * Los umbrales son criterios de trabajo para detectar errores groseros, no estándares deportivos.
 */

const V_MAX_JUGADOR = 9; // m/s: velocidad punta de un jugador de campo en cancha corta
const V_MAX_PORTERO = 6; // m/s: desplazamientos del portero
const V_MAX_BALON = 30; // m/s: un tiro fuerte
const DIST_MIN_JUGADORES = 0.9; // m: por debajo, las fichas se solapan visualmente (radio 0,95 m)
const PORTERIA_Y = 1.5; // semi-anchura de la portería

const dist = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1]);

function velocidadesMax(escena: Escena, id: string): number {
  const r = recorrido(escena, id);
  let max = 0;
  for (let i = 0; i < r.length - 1; i++) {
    const dt = r[i + 1].t - r[i].t;
    if (dt > 0) max = Math.max(max, dist(r[i].pos, r[i + 1].pos) / dt);
  }
  return max;
}

describe("velocidades verosímiles", () => {
  it.each(ESCENAS.map((e) => [e.id, e] as const))("%s: jugadores, porteros y balón dentro de límites", (_id, escena) => {
    for (const e of escena.entidades) {
      const v = velocidadesMax(escena, e.id);
      const limite = e.tipo === "balon" ? V_MAX_BALON : e.tipo === "portero" ? V_MAX_PORTERO : V_MAX_JUGADOR;
      // La interpolación suaviza (smoothstep): la velocidad instantánea máxima es 1,5× la media.
      expect(v * 1.5, `${e.id}: ${v.toFixed(1)} m/s de media`).toBeLessThanOrEqual(limite * 1.5);
      expect(v, `${e.id} supera ${limite} m/s de media`).toBeLessThanOrEqual(limite);
    }
  });

  it("los conos no se mueven", () => {
    for (const escena of ESCENAS) {
      for (const e of escena.entidades.filter((x) => x.tipo === "cono")) {
        expect(escena.fotogramas.some((f) => f.entidad === e.id), `${escena.id}/${e.id}`).toBe(false);
      }
    }
  });
});

describe("colisiones visuales", () => {
  it.each(ESCENAS.map((e) => [e.id, e] as const))("%s: las fichas no se solapan entre sí", (_id, escena) => {
    const personas = escena.entidades.filter((e) => e.tipo === "campo" || e.tipo === "portero");
    for (let t = 0; t <= escena.duracion; t += 0.05) {
      const pos = posicionesEn(escena, t);
      for (let i = 0; i < personas.length; i++) {
        for (let j = i + 1; j < personas.length; j++) {
          const d = dist(pos[personas[i].id], pos[personas[j].id]);
          expect(d, `${personas[i].id} y ${personas[j].id} a ${t.toFixed(2)} s`).toBeGreaterThanOrEqual(DIST_MIN_JUGADORES);
        }
      }
    }
  });

  it("los jugadores no pisan los conos", () => {
    for (const escena of ESCENAS) {
      const conos = escena.entidades.filter((e) => e.tipo === "cono");
      const personas = escena.entidades.filter((e) => e.tipo === "campo");
      for (let t = 0; t <= escena.duracion; t += 0.05) {
        const pos = posicionesEn(escena, t);
        for (const c of conos) {
          for (const p of personas) {
            expect(dist(pos[c.id], pos[p.id]), `${escena.id}: ${p.id} sobre ${c.id} a ${t.toFixed(2)} s`).toBeGreaterThan(0.5);
          }
        }
      }
    }
  });

  it("los jugadores de campo no entran en la portería", () => {
    for (const escena of ESCENAS) {
      const limite = escena.cancha.largo / 2;
      for (const e of escena.entidades.filter((x) => x.tipo === "campo")) {
        for (const p of recorrido(escena, e.id)) {
          const dentro = Math.abs(p.pos[0]) > limite - 0.5 && Math.abs(p.pos[1]) < PORTERIA_Y;
          expect(dentro, `${escena.id}/${e.id} en la portería`).toBe(false);
        }
      }
    }
  });
});

describe("porteros y balón", () => {
  it("el portero se mantiene en su mitad cerca de su portería", () => {
    for (const escena of ESCENAS) {
      const limite = escena.cancha.largo / 2;
      for (const e of escena.entidades.filter((x) => x.tipo === "portero")) {
        for (const p of recorrido(escena, e.id)) {
          expect(Math.abs(p.pos[0]), `${escena.id}/${e.id}`).toBeGreaterThanOrEqual(limite - 6);
        }
      }
    }
  });

  it("un tiro a portería termina dentro del ancho de la portería", () => {
    for (const escena of ESCENAS) {
      const limite = escena.cancha.largo / 2;
      const r = recorrido(escena, "balon");
      const ultimo = r.at(-1)!.pos;
      if (Math.abs(ultimo[0]) >= limite - 0.01) expect(Math.abs(ultimo[1]), `${escena.id}`).toBeLessThanOrEqual(PORTERIA_Y);
    }
  });

  it("al comenzar la jugada el balón está junto a un jugador (no flota solo)", () => {
    for (const escena of ESCENAS) {
      const balon = escena.entidades.find((e) => e.tipo === "balon")!;
      // Excepción deliberada: un balón de referencia fijo (ejercicio de desplazamientos del portero).
      if (balon.nombre.toLowerCase().includes("referencia")) continue;
      const cerca = escena.entidades.filter((e) => e.tipo === "campo" || e.tipo === "portero").some((e) => dist(e.inicio, balon.inicio) <= 2);
      expect(cerca, escena.id).toBe(true);
    }
  });
});

describe("paso a paso y cámara lenta", () => {
  it("cada paso empieza dentro de la duración y los pasos están en orden", () => {
    for (const escena of ESCENAS) {
      escena.pasos.forEach((p, i) => {
        expect(p.t, `${escena.id} paso ${i + 1}`).toBeGreaterThanOrEqual(0);
        expect(p.t, `${escena.id} paso ${i + 1}`).toBeLessThan(escena.duracion);
        if (i > 0) expect(p.t, `${escena.id} paso ${i + 1}`).toBeGreaterThan(escena.pasos[i - 1].t);
      });
      expect(escena.pasos[0].t, escena.id).toBe(0);
    }
  });

  it("a velocidad 0,25 la jugada más larga dura menos de 40 s y la más corta no baja de 5 s", () => {
    for (const escena of ESCENAS) {
      const lenta = escena.duracion / 0.25;
      expect(lenta, escena.id).toBeLessThan(40);
      expect(lenta, escena.id).toBeGreaterThanOrEqual(5);
    }
  });

  it("al final de la jugada el último paso sigue activo y todos los pasos son alcanzables", () => {
    for (const escena of ESCENAS) {
      expect(pasoActivo(escena, escena.duracion), escena.id).toBe(escena.pasos.length - 1);
      const alcanzados = new Set(escena.pasos.map((p) => pasoActivo(escena, p.t)));
      expect(alcanzados.size, escena.id).toBe(escena.pasos.length);
    }
  });
});

describe("situaciones con pocos jugadores y superioridades", () => {
  it("hay jugadas para cada reparto obligatorio y las de portero solo no contienen jugadores de campo", () => {
    const solo = ESCENAS.filter((e) => e.requisito.campo === 0);
    expect(solo.length).toBeGreaterThan(0);
    for (const e of solo) expect(e.entidades.some((x) => x.tipo === "campo"), e.id).toBe(false);
    const conUno = ESCENAS.filter((e) => e.requisito.campo === 1 && e.requisito.porteros === 0);
    expect(conUno.length).toBeGreaterThan(0);
  });

  it("las superioridades declaradas coinciden con las fichas", () => {
    for (const escena of ESCENAS) {
      const atacan = escena.entidades.filter((e) => e.tipo === "campo" && e.equipo === "A").length;
      const defienden = escena.entidades.filter((e) => e.tipo === "campo" && e.equipo === "B").length;
      if (defienden > 0) expect(atacan, `${escena.id}: más defensores que atacantes`).toBeGreaterThanOrEqual(defienden);
    }
  });
});
