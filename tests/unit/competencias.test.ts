import { describe, expect, it } from "vitest";
import { APRENDIZAJE_VACIO, registrarRespuesta, type ProgresoAprendizaje } from "@/domain/aprendizaje";
import { BLOQUES_COMPETENCIA, COMPETENCIAS, competenciaPorId, evaluarCompetencias, type EvidenciaCompetencia } from "@/domain/competencias";
import { SITUACIONES } from "@/domain/decisiones";
import { EJERCICIOS } from "@/domain/ejercicios";
import { LECCIONES, leccionPorId } from "@/domain/lecciones";
import { LISTA_TEMAS } from "@/domain/taxonomia";
import type { Evaluacion, RegistroSesion } from "@/domain/types";

const HOY = "2026-12-07";

const sesion = (fecha: string, ejercicioId: string, hecho = true): RegistroSesion => ({
  id: `r-${fecha}-${ejercicioId}`,
  fecha,
  modo: "normal",
  participantes: { total: 1, porteros: 0 },
  items: [{ ejercicioId, series: [{ hecho }] }],
  rpe: 5,
  fatiga: 2,
  duracionMin: 40,
});

const de = (lista: EvidenciaCompetencia[], id: string) => lista.find((x) => x.competencia.id === id)!;
const evaluar = (o: { aprendizaje?: ProgresoAprendizaje; registros?: RegistroSesion[]; evaluaciones?: Evaluacion[] } = {}) =>
  evaluarCompetencias({ aprendizaje: o.aprendizaje, registros: o.registros ?? [], evaluaciones: o.evaluaciones ?? [], hoy: HOY });

describe("competencias: coherencia del mapa", () => {
  it("ids únicos y cinco bloques con competencias", () => {
    const ids = COMPETENCIAS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of BLOQUES_COMPETENCIA) expect(COMPETENCIAS.filter((c) => c.bloque === b.id).length, b.id).toBeGreaterThanOrEqual(3);
  });

  it("todas las referencias existen: lecciones, temas, situaciones y prerrequisitos", () => {
    const temas = new Set<string>(LISTA_TEMAS);
    const situaciones = new Set(SITUACIONES.map((s) => s.id));
    for (const c of COMPETENCIAS) {
      for (const l of c.lecciones) expect(leccionPorId(l), `${c.id} → ${l}`).toBeDefined();
      for (const t of c.temas) expect(temas.has(t), `${c.id} → ${t}`).toBe(true);
      for (const s of c.situaciones) expect(situaciones.has(s), `${c.id} → ${s}`).toBe(true);
      for (const p of c.prerrequisitos) expect(competenciaPorId(p), `${c.id} → ${p}`).toBeDefined();
    }
  });

  it("los prerrequisitos no forman ciclos", () => {
    const visitando = new Set<string>();
    const hecho = new Set<string>();
    const visitar = (id: string): void => {
      if (hecho.has(id)) return;
      expect(visitando.has(id), `ciclo en ${id}`).toBe(false);
      visitando.add(id);
      for (const p of competenciaPorId(id)!.prerrequisitos) visitar(p);
      visitando.delete(id);
      hecho.add(id);
    };
    for (const c of COMPETENCIAS) visitar(c.id);
  });

  it("cada lección, cada tema de ejercicio y cada situación de «Decide tú» pertenecen al menos a una competencia", () => {
    const lecciones = new Set(COMPETENCIAS.flatMap((c) => c.lecciones));
    for (const l of LECCIONES) expect(lecciones.has(l.id), l.id).toBe(true);
    const temas = new Set<string>(COMPETENCIAS.flatMap((c) => c.temas));
    for (const t of LISTA_TEMAS) expect(temas.has(t), t).toBe(true);
    const sits = new Set(COMPETENCIAS.flatMap((c) => c.situaciones));
    for (const s of SITUACIONES) expect(sits.has(s.id), s.id).toBe(true);
  });

  it("cada competencia dice qué observaría un entrenador y tiene algún camino para aprenderla", () => {
    for (const c of COMPETENCIAS) {
      expect(c.observable.length, c.id).toBeGreaterThan(20);
      expect(c.lecciones.length + c.temas.length + (c.enlace ? 1 : 0), c.id).toBeGreaterThan(0);
    }
  });
});

describe("competencias: evidencias y estados", () => {
  it("sin datos, ninguna competencia aparenta progreso y todas proponen por dónde empezar", () => {
    const r = evaluar();
    expect(r).toHaveLength(COMPETENCIAS.length);
    for (const e of r) {
      expect(e.estado, e.competencia.id).toBe("sin-datos");
      expect(e.siguiente, e.competencia.id).not.toBeNull();
    }
  });

  it("los datos antiguos o incompletos no rompen nada: progreso ausente, lecciones y ejercicios que ya no existen", () => {
    const viejo: ProgresoAprendizaje = { lecciones: [{ leccionId: "leccion-borrada", primera: "2026-01-01", ultima: "2026-01-02", intentos: 3, aciertos: 1, racha: 0, ultimaCorrecta: false }] };
    const r = evaluar({ aprendizaje: viejo, registros: [sesion("2026-12-01", "ejercicio-borrado")], evaluaciones: [{ id: "e1", fecha: "2026-11-01" }] });
    // La sesión registrada sí es evidencia de control de la carga (anotó esfuerzo y fatiga); nada más cuenta.
    expect(r.filter((e) => e.estado !== "sin-datos").map((e) => [e.competencia.id, e.estado])).toEqual([["fis-carga-recuperacion", "en-practica"]]);
  });

  it("una pregunta fallada pide repasar esa lección, con su título en el motivo", () => {
    const a = registrarRespuesta(APRENDIZAJE_VACIO, "pase-a-la-pierna", false, "2026-12-05");
    const e = de(evaluar({ aprendizaje: a }), "tec-pase");
    expect(e.estado).toBe("repasar");
    expect(e.siguiente!.href).toBe("/lecciones/pase-a-la-pierna");
    expect(e.motivos.join(" ")).toMatch(/«Pasa a la pierna que toca»/);
  });

  it("responder bien no es practicar: el estado se queda en estudio y propone entrenarlo", () => {
    const a = registrarRespuesta(APRENDIZAJE_VACIO, "pase-a-la-pierna", true, "2026-12-06");
    const e = de(evaluar({ aprendizaje: a }), "tec-pase");
    expect(e.estado).toBe("en-estudio");
    expect(e.siguiente!.href).toBe("/entrenar?leccion=pase-a-la-pierna");
  });

  it("practicar sin haber respondido las preguntas es práctica, pero el conocimiento queda sin comprobar", () => {
    const ej = leccionPorId("pase-a-la-pierna")!.ejercicios[0];
    const e = de(evaluar({ registros: [sesion("2026-12-03", ej)] }), "tec-pase");
    expect(e.estado).toBe("en-practica");
    expect(e.motivos).toContain("Su pregunta está sin responder.");
    expect(e.siguiente!.href).toBe("/lecciones/pase-a-la-pierna");
  });

  it("una serie sin hacer no cuenta como práctica", () => {
    const ej = leccionPorId("pase-a-la-pierna")!.ejercicios[0];
    expect(de(evaluar({ registros: [sesion("2026-12-03", ej, false)] }), "tec-pase").estado).toBe("sin-datos");
  });

  it("conocimiento comprobado y práctica regular dan evidencia sólida, pero nunca certifican el dominio técnico", () => {
    const leccion = leccionPorId("pase-a-la-pierna")!;
    const a = registrarRespuesta(APRENDIZAJE_VACIO, leccion.id, true, "2026-12-05");
    const registros = ["2026-10-20", "2026-11-04", "2026-11-18", "2026-12-02"].map((f) => sesion(f, leccion.ejercicios[0]));
    const e = de(evaluar({ aprendizaje: a, registros }), "tec-pase");
    expect(e.practica.sesiones).toBe(4);
    expect(e.estado).toBe("evidencia-solida");
    expect(e.limite).toMatch(/alguien que te vea jugar/);
    expect(JSON.stringify(e)).not.toMatch(/domina[sd]?\b|dominio comprobado/i);
  });

  it("la práctica de hace más de ocho semanas no cuenta para el estado actual", () => {
    const leccion = leccionPorId("pase-a-la-pierna")!;
    const a = registrarRespuesta(APRENDIZAJE_VACIO, leccion.id, true, "2026-12-05");
    const registros = ["2026-08-01", "2026-08-08", "2026-08-15", "2026-08-22"].map((f) => sesion(f, leccion.ejercicios[0]));
    expect(de(evaluar({ aprendizaje: a, registros }), "tec-pase").estado).toBe("en-estudio");
  });

  it("una lección acertada hace tiempo pide un repaso por intervalos", () => {
    const leccion = leccionPorId("pase-a-la-pierna")!;
    const a = registrarRespuesta(APRENDIZAJE_VACIO, leccion.id, true, "2026-11-01");
    const e = de(evaluar({ aprendizaje: a, registros: [sesion("2026-11-20", leccion.ejercicios[0])] }), "tec-pase");
    expect(e.estado).toBe("toca-repaso");
  });

  it("las mediciones se muestran con su fecha y sin prometer progreso por una sola diferencia", () => {
    const evaluaciones: Evaluacion[] = [
      { id: "a", fecha: "2026-10-01", toques: 18 },
      { id: "b", fecha: "2026-11-15", toques: 25 },
      { id: "c", fecha: "2026-11-20", sprint10m: 1.95 },
    ];
    const e = de(evaluar({ evaluaciones }), "tec-control");
    const toques = e.medicion.find((m) => m.campo === "toques")!;
    expect(toques.valores.map((v) => v.valor)).toEqual([18, 25]);
    expect(e.motivos.join(" ")).toMatch(/una sola diferencia no demuestra/i);
    expect(e.motivos.join(" "), "fechas legibles, no ISO").toMatch(/25 toques el 15 nov; la primera, 18 toques el 1 oct/);
    expect(e.estado, "medir sin estudiar ni practicar no es dominio").toBe("en-practica");
  });

  it("una competencia de reglas sí se puede comprobar del todo con preguntas", () => {
    const reglas = competenciaPorId("men-reglas")!;
    let a: ProgresoAprendizaje = APRENDIZAJE_VACIO;
    for (const l of reglas.lecciones) a = registrarRespuesta(a, l, true, "2026-12-06");
    const e = de(evaluar({ aprendizaje: a }), "men-reglas");
    expect(e.estado).toBe("evidencia-solida");
    expect(e.limite).toMatch(/aplicarla/);
  });

  it("el control de la carga se apoya en las sesiones registradas con su esfuerzo", () => {
    const registros = ["2026-11-10", "2026-11-17", "2026-11-24", "2026-12-01"].map((f) => sesion(f, EJERCICIOS[0].id));
    const e = de(evaluar({ registros }), "fis-carga-recuperacion");
    expect(e.practica.sesiones).toBe(4);
    expect(e.motivos.join(" ")).toMatch(/esfuerzo/);
  });

  it("las respuestas de «Decide tú» no se guardan y se dice, sin inventar resultados", () => {
    const e = de(evaluar(), "def-pivot");
    expect(e.competencia.situaciones).toContain("decide-defender-pivot");
    expect(e.motivos.join(" ") + e.limite).toMatch(/Decide tú/);
  });
});
