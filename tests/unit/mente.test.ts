import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BLOQUES, MOMENTOS, OBJETIVOS, SESIONES_MENTE, TEMAS_MENTE, duracionEstimadaSeg, inicioSegmentoSeg, palabras, posicionEnGuion,
  prepararmeParaFlow, sesionMentePorId, tiempoSegmentoSeg, totalGuionSeg, type TemaMente,
} from "@/domain/mente";

/**
 * Mente y Flow: contenido original de preparación mental para fútbol sala. Las pruebas vigilan que el
 * contenido sea honesto (ni promesas de flow ni lenguaje clínico), que las duraciones sean reales y
 * que la rutina «Prepararme para Flow» cuadre con el tiempo elegido.
 */

const textoDe = (s: (typeof SESIONES_MENTE)[number]) => [s.titulo, s.resumen, ...s.segmentos.map((x) => x.texto)].join(" ");
const PROHIBIDO = /garantiz|asegura(?:mos|rá)? que|te har[áa] entrar|cura|terapia|tratamiento|trastorno|diagn[oó]stic|cl[ií]nic|medicaci[oó]n/i;

describe("sesiones de Mente y Flow", () => {
  it("los ids son únicos y se encuentran por id", () => {
    const ids = SESIONES_MENTE.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(sesionMentePorId(id)?.id).toBe(id);
    expect(sesionMentePorId("no-existe")).toBeUndefined();
  });

  it("cada tema tiene al menos una guía práctica, y hay podcasts", () => {
    for (const tema of Object.keys(TEMAS_MENTE) as TemaMente[]) {
      const guias = SESIONES_MENTE.filter((s) => s.tema === tema && s.tipo === "guia");
      expect(guias.length, tema).toBeGreaterThanOrEqual(1);
    }
    expect(SESIONES_MENTE.filter((s) => s.tipo === "podcast").length).toBeGreaterThanOrEqual(5);
  });

  it("las duraciones son las del guion leído: guías de 1,5 a 8 minutos y podcasts de 4 a 12", () => {
    for (const s of SESIONES_MENTE) {
      const min = duracionEstimadaSeg(s) / 60;
      if (s.tipo === "guia") {
        expect(min, s.id).toBeGreaterThanOrEqual(1.5);
        expect(min, s.id).toBeLessThanOrEqual(8);
      } else {
        expect(min, s.id).toBeGreaterThanOrEqual(4);
        expect(min, s.id).toBeLessThanOrEqual(12);
      }
    }
  });

  it("la duración suma el texto a un ritmo pausado y los silencios", () => {
    const s = { segmentos: [{ texto: "uno dos tres cuatro cinco seis siete ocho nueve diez" }, { texto: "once", pausaSeg: 10 }] };
    expect(palabras("  hola,   qué tal  ")).toBe(3);
    expect(duracionEstimadaSeg(s as never)).toBeCloseTo((11 / 130) * 60 + 10, 5);
  });

  it("ningún texto promete el flow ni usa lenguaje clínico", () => {
    for (const s of SESIONES_MENTE) expect(textoDe(s), s.id).not.toMatch(PROHIBIDO);
    for (const b of BLOQUES) expect([b.titulo, ...b.pasos].join(" "), b.id).not.toMatch(PROHIBIDO);
    for (const t of Object.values(TEMAS_MENTE)) expect([t.descripcion, ...t.claves].join(" ")).not.toMatch(PROHIBIDO);
  });

  it("los segmentos no están vacíos y los silencios son razonables", () => {
    for (const s of SESIONES_MENTE) {
      expect(s.segmentos.length, s.id).toBeGreaterThanOrEqual(3);
      for (const seg of s.segmentos) {
        expect(seg.texto.trim().length, s.id).toBeGreaterThan(0);
        expect(seg.pausaSeg ?? 0, s.id).toBeGreaterThanOrEqual(0);
        expect(seg.pausaSeg ?? 0, s.id).toBeLessThanOrEqual(60);
      }
    }
  });

  it("solo declara audio grabado la sesión que tiene su archivo en public/", () => {
    for (const s of SESIONES_MENTE) {
      if (!s.audio) continue;
      expect(existsSync(join(process.cwd(), "public", s.audio.src.replace(/^\//, ""))), s.id).toBe(true);
    }
  });

  it("los bloques de la rutina enlazan sesiones que existen", () => {
    for (const b of BLOQUES) if (b.sesionId) expect(sesionMentePorId(b.sesionId), b.id).toBeDefined();
  });
});

describe("tiempos del reproductor de guion", () => {
  const s = {
    segmentos: [
      { texto: "uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece", pausaSeg: 4 }, // 6 s + 4 s
      { texto: "uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece" }, // 6 s
    ],
  };

  it("cada frase dura su lectura a ritmo pausado, dividida por la velocidad, más su silencio (que no se acelera)", () => {
    expect(tiempoSegmentoSeg(s.segmentos[0], 1)).toBeCloseTo(10);
    expect(tiempoSegmentoSeg(s.segmentos[0], 2)).toBeCloseTo(7);
    expect(totalGuionSeg(s.segmentos, 1)).toBeCloseTo(16);
  });

  it("inicio, total y posición nunca discrepan por redondeo: en el inicio de cada frase se está en esa frase, y al final se termina", () => {
    for (const sesion of SESIONES_MENTE) {
      for (const v of [0.85, 1, 1.2]) {
        for (let i = 0; i < sesion.segmentos.length; i++) {
          expect(posicionEnGuion(sesion.segmentos, inicioSegmentoSeg(sesion.segmentos, i, v), v).indice, `${sesion.id} frase ${i} a ${v}`).toBe(i);
        }
        expect(posicionEnGuion(sesion.segmentos, totalGuionSeg(sesion.segmentos, v), v).indice).toBe(sesion.segmentos.length);
      }
    }
  });

  it("sabe en qué frase va y desde cuándo empieza cada una", () => {
    expect(posicionEnGuion(s.segmentos, 0, 1)).toEqual({ indice: 0, enSilencio: false });
    expect(posicionEnGuion(s.segmentos, 7, 1)).toEqual({ indice: 0, enSilencio: true });
    expect(posicionEnGuion(s.segmentos, 10.5, 1)).toEqual({ indice: 1, enSilencio: false });
    expect(posicionEnGuion(s.segmentos, 99, 1)).toEqual({ indice: 2, enSilencio: false });
    expect(inicioSegmentoSeg(s.segmentos, 1, 1)).toBeCloseTo(10);
    expect(inicioSegmentoSeg(s.segmentos, 1, 2)).toBeCloseTo(7);
  });
});

describe("Prepararme para Flow", () => {
  // Cada momento ofrece sus objetivos (después de entrenar no se busca activarse).
  const casos = MOMENTOS.flatMap((m) => m.duraciones.flatMap((min) => m.objetivos.map((o) => [m.id, min, o] as const)));

  it("los objetivos que ofrece cada momento existen", () => {
    const validos = new Set(OBJETIVOS.map((o) => o.id));
    for (const m of MOMENTOS) for (const o of m.objetivos) expect(validos.has(o), `${m.id}/${o}`).toBe(true);
  });

  it.each(casos)("%s, %i minutos, %s: cuadra con el tiempo y con el momento", (momento, minutos, objetivo) => {
    const r = prepararmeParaFlow({ momento, minutos, objetivo });
    const ids = r.bloques.map((b) => b.id);
    expect(new Set(ids).size, "sin bloques repetidos").toBe(ids.length);
    for (const b of r.bloques) expect(b.momentos, b.id).toContain(momento);
    expect(r.totalSeg, "no se pasa del tiempo elegido").toBeLessThanOrEqual(minutos * 60 + 15);
    if (r.totalSeg < minutos * 60 * 0.7) expect(r.aviso, "si se queda corta, lo dice").toBeTruthy();
    expect(r.bloques[0].respiracion, "empieza respirando").toBe(true);
    expect(r.bloques.some((b) => b.objetivos.includes(objetivo)), "trabaja el objetivo elegido").toBe(true);
  });

  it("antes de entrenar o de un partido termina con la intención; en el descanso, con una cosa a mantener y otra a cambiar", () => {
    for (const momento of ["antes-entrenar", "antes-partido"] as const) {
      for (const objetivo of ["concentracion", "activacion"] as const) {
        expect(prepararmeParaFlow({ momento, minutos: 5, objetivo }).bloques.at(-1)?.id).toBe("intencion");
      }
    }
    for (const minutos of [3, 5]) {
      expect(prepararmeParaFlow({ momento: "descanso-partido", minutos, objetivo: "concentracion" }).bloques.at(-1)?.id).toBe("plan-descanso");
    }
  });

  it("con el objetivo de activarse, los bloques activos van justo antes del cierre y la rutina empieza con la respiración 4-6", () => {
    for (const minutos of [3, 5, 10]) {
      const r = prepararmeParaFlow({ momento: "antes-partido", minutos, objetivo: "activacion" });
      expect(r.bloques[0].id).toBe("respiracion-4-6");
      const activos = r.bloques.map((b, i) => (b.activo ? i : -1)).filter((i) => i >= 0);
      expect(activos.length, `${minutos} min`).toBeGreaterThan(0);
      expect(Math.max(...activos), "el último activo, justo antes de la intención").toBe(r.bloques.length - 2);
      if (r.aviso) expect(r.aviso).not.toMatch(/repetir/);
    }
  });

  it("si no se busca activarse, no entra ningún bloque de activación", () => {
    for (const m of MOMENTOS) for (const min of m.duraciones) for (const o of m.objetivos.filter((x) => x !== "activacion")) {
      expect(prepararmeParaFlow({ momento: m.id, minutos: min, objetivo: o }).bloques.some((b) => b.activo), `${m.id}/${min}/${o}`).toBe(false);
    }
  });

  it("la palabra clave va después de las visualizaciones, y no se juntan bloques que dicen lo mismo", () => {
    const r = prepararmeParaFlow({ momento: "antes-partido", minutos: 10, objetivo: "concentracion" });
    const ids = r.bloques.map((b) => b.id);
    expect(ids.indexOf("palabra-clave")).toBeGreaterThan(ids.indexOf("visualizar-primera-accion"));
    const despues = prepararmeParaFlow({ momento: "despues", minutos: 10, objetivo: "confianza" }).bloques.map((b) => b.id);
    expect(despues.includes("repaso") && despues.includes("tres-acciones")).toBe(false);
  });

  it("el descanso solo ofrece 3 o 5 minutos, y después de entrenar no se ofrece activarse", () => {
    expect(MOMENTOS.find((m) => m.id === "descanso-partido")!.duraciones).toEqual([3, 5]);
    expect(MOMENTOS.find((m) => m.id === "despues")!.objetivos).not.toContain("activacion");
  });

  it("es determinista: la misma elección da la misma rutina", () => {
    const a = prepararmeParaFlow({ momento: "descanso-partido", minutos: 3, objetivo: "calma" });
    const b = prepararmeParaFlow({ momento: "descanso-partido", minutos: 3, objetivo: "calma" });
    expect(a).toEqual(b);
  });
});
