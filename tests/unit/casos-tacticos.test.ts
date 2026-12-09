import { describe, expect, it } from "vitest";
import { CASOS_TACTICOS, casosDeJugada, casosDeJugadas, casosDeSituacion, textoDeCaso } from "@/domain/casos-tacticos";
import { COMPETENCIAS } from "@/domain/competencias";
import { SITUACIONES } from "@/domain/decisiones";
import { ejercicioPorId } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { FUENTES } from "@/domain/fuentes";
import { leccionPorId } from "@/domain/lecciones";

/** Casos tácticos de equipos reales (lotes T1 y T2): procedencia, separación hecho/propuesta y enlaces reales. */
describe("casos tácticos reales", () => {
  it("hay casos y sus ids son únicos y estables (minúsculas y guiones)", () => {
    expect(CASOS_TACTICOS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(CASOS_TACTICOS.map((c) => c.id)).size).toBe(CASOS_TACTICOS.length);
    for (const c of CASOS_TACTICOS) expect(c.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(CASOS_TACTICOS.map((c) => [c.id, c] as const))("%s: los equipos reales tienen hechos con fuente registrada y con URL", (_id, c) => {
    const afirmaciones = [...c.queSucedio, ...c.porQue, ...c.alternativa];
    if (c.tipoEquipo !== "didactico") {
      expect(c.queSucedio.some((a) => a.tipo === "hecho"), "al menos un hecho").toBe(true);
      expect(c.fuentes.length).toBeGreaterThan(0);
      for (const f of c.fuentes) expect(FUENTES[f]?.url, f).toMatch(/^https:\/\//);
    }
    for (const a of afirmaciones) {
      if (a.tipo === "hecho") {
        expect(a.fuentes?.length, a.texto).toBeGreaterThan(0);
        for (const f of a.fuentes!) expect(c.fuentes, `${f} no está en las fuentes del caso`).toContain(f);
      }
      // Un caso real no mezcla ejemplos inventados; uno didáctico no contiene hechos.
      if (c.tipoEquipo !== "didactico") expect(a.tipo, a.texto).not.toBe("didactico");
      else expect(a.tipo, a.texto).not.toBe("hecho");
    }
  });

  it("lo que pasó son hechos; el porqué es análisis; la alternativa es una propuesta hipotética", () => {
    for (const c of CASOS_TACTICOS) {
      for (const a of c.porQue) expect(a.tipo, `${c.id}: ${a.texto}`).toBe("analisis");
      for (const a of c.alternativa) expect(a.tipo, `${c.id}: ${a.texto}`).toBe("hipotesis");
      expect(c.limites.length, c.id).toBeGreaterThan(30);
      expect(c.reconocerlo.length, c.id).toBeGreaterThan(30);
    }
  });

  it("no inventa datos: fecha solo en formato ISO y minutos o alineaciones nunca aparecen sin fuente", () => {
    for (const c of CASOS_TACTICOS) {
      if (c.fecha) expect(c.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const a of [...c.porQue, ...c.alternativa]) expect(a.texto, `${c.id}: un análisis no da minutos`).not.toMatch(/\bminuto \d+|\d+'/);
    }
  });

  it("los casos con un error no lo deducen solo del resultado: lo describe la fuente", () => {
    for (const c of CASOS_TACTICOS.filter((x) => x.valoracion === "error")) {
      expect(c.queSucedio.some((a) => a.tipo === "hecho" && /error|robaron|perdió|tardaba|abría huecos|abandona|se deja/.test(a.texto)), c.id).toBe(true);
    }
  });

  it("todas las conexiones apuntan a contenido que existe", () => {
    const comp = new Set(COMPETENCIAS.map((c) => c.id));
    for (const c of CASOS_TACTICOS) {
      for (const x of c.competencias) expect(comp.has(x), `${c.id} → ${x}`).toBe(true);
      for (const x of c.lecciones) expect(leccionPorId(x), `${c.id} → ${x}`).toBeDefined();
      for (const x of c.ejercicios) expect(ejercicioPorId(x), `${c.id} → ${x}`).toBeDefined();
      for (const x of c.jugadas) expect(escenaPorId(x), `${c.id} → ${x}`).toBeDefined();
      for (const x of c.situaciones) expect(SITUACIONES.some((s) => s.id === x), `${c.id} → ${x}`).toBe(true);
      expect(c.jugadas.length, `${c.id}: necesita una jugada de la cancha donde mostrarse`).toBeGreaterThan(0);
      expect(c.ejercicios.length, `${c.id}: necesita práctica`).toBeGreaterThan(0);
    }
  });

  it("la cancha encuentra los casos de cada jugada y el texto sirve para buscarlos", () => {
    expect(casosDeJugada("portero-jugador-5v4").length).toBeGreaterThanOrEqual(3);
    expect(textoDeCaso(CASOS_TACTICOS[0])).toMatch(/Argentina/);
  });

  it("las situaciones inspiradas en un caso apuntan a un caso que existe y que las enlaza de vuelta (lote 72)", () => {
    const inspiradas = SITUACIONES.filter((x) => x.casoReal);
    expect(inspiradas.length).toBeGreaterThanOrEqual(1);
    for (const x of inspiradas) {
      const c = CASOS_TACTICOS.find((k) => k.id === x.casoReal);
      expect(c, x.id).toBeDefined();
      expect(c!.situaciones, x.id).toContain(x.id);
      // Una situación original no se presenta como verdad: dice de qué depende la decisión.
      expect(x.cambiaria, x.id).toMatch(/Si /);
    }
  });

  it("cada buena decisión se enseña también desde el otro lado, como análisis o propuesta (lote 74)", () => {
    for (const c of CASOS_TACTICOS.filter((x) => x.valoracion === "acierto")) {
      expect(c.comoContrarrestarlo?.length, c.id).toBeGreaterThan(0);
      for (const a of c.comoContrarrestarlo!) expect(["analisis", "hipotesis"], `${c.id}: ${a.texto}`).toContain(a.tipo);
    }
  });

  it("un entrenador solo aparece si un hecho con fuente recoge sus palabras", () => {
    for (const c of CASOS_TACTICOS.filter((x) => x.entrenador)) {
      expect(c.queSucedio.some((a) => a.tipo === "hecho" && /seleccionador|entrenador/.test(a.texto)), c.id).toBe(true);
    }
  });

  it("se encuentran por situación de «Decide tú» y por jugadas de una ficha (lote 84)", () => {
    expect(casosDeSituacion("decide-pivot").length).toBeGreaterThan(0);
    for (const c of casosDeSituacion("decide-pivot")) expect(c.situaciones).toContain("decide-pivot");
    expect(casosDeJugadas(["basculacion-bloque"]).map((c) => c.id)).toContain("paraguay-2021-cambio-a-zona");
    expect(casosDeJugadas([])).toEqual([]);
  });
});
