import { describe, expect, it } from "vitest";
import { APRENDIZAJE_VACIO, registrarRespuesta } from "@/domain/aprendizaje";
import { competenciaPorId } from "@/domain/competencias";
import { CLAVE_POR_POSICION, PROTOCOLOS, ZONAS_PRUEBA, informeEvaluacion, itemsAutoevaluacion, protocoloParaPerfil, type ModuloInforme } from "@/domain/evaluacion-jugador";
import type { Evaluacion, Perfil } from "@/domain/types";

const HOY = "2026-12-07";
const perfil = (extra: Partial<Perfil> = {}): Perfil => ({
  nombre: "Prueba", posicion: "ala", nivel: "intermedio", experienciaAnios: 2, menorDeEdad: false, objetivos: ["tecnica"],
  material: ["balon"], dias: [1, 3], minutosPorSesion: 40, molestias: [], participantesHabituales: { total: 1, porteros: 0 }, ...extra,
});
const modulo = (m: ModuloInforme[], id: ModuloInforme["id"]) => m.find((x) => x.id === id)!;
const informe = (o: Partial<Parameters<typeof informeEvaluacion>[0]> = {}) =>
  informeEvaluacion({ perfil: perfil(), aprendizaje: undefined, registros: [], evaluaciones: [], hoy: HOY, ...o });

describe("evaluación modular: protocolos de las pruebas físicas", () => {
  it("cada prueba dice qué mide, qué no mide, cómo hacerla, su material, su seguridad y su margen de ruido", () => {
    for (const p of Object.values(PROTOCOLOS)) {
      expect(p.mide.length, p.campo).toBeGreaterThan(20);
      expect(p.noMide.length, p.campo).toBeGreaterThan(20);
      expect(p.pasos.length, p.campo).toBeGreaterThanOrEqual(3);
      expect(p.material.length, p.campo).toBeGreaterThan(5);
      expect(p.seguridad.join(" "), p.campo).toMatch(/Para si notas dolor/);
      expect(p.ruido.valor, p.campo).toBeGreaterThan(0);
    }
  });

  it("las pruebas que piden esfuerzo intenso piden calentar y tienen adaptación para menores", () => {
    for (const c of ["sprint10m", "zigzagBalon", "saltoVertical"] as const) {
      expect(PROTOCOLOS[c].seguridad.join(" "), c).toMatch(/Calienta/);
      expect(PROTOCOLOS[c].seguridad.join(" "), c).toMatch(/menor de edad/);
    }
  });
});

describe("evaluación modular: informe", () => {
  it("sin datos, todos los módulos dicen que les faltan datos y ninguno inventa cifras", () => {
    const { modulos, proxima } = informe();
    expect(modulos.map((m) => m.id)).toEqual(["conocimiento", "decisiones", "practica", "autopercepcion", "pruebas", "posicion"]);
    for (const m of modulos) {
      expect(m.tipo, m.id).toBe("incompleto");
      expect(m.mide.length && m.noMide.length && m.incertidumbre.length, m.id).toBeTruthy();
    }
    expect(proxima).toMatch(/primera evaluación/);
  });

  it("las preguntas teóricas nunca producen datos físicos: el módulo de pruebas solo lee mediciones", () => {
    let a = APRENDIZAJE_VACIO;
    for (const id of ["pase-a-la-pierna", "la-suela", "perfil-corporal"]) a = registrarRespuesta(a, id, true, "2026-12-06");
    const { modulos } = informe({ aprendizaje: a });
    expect(modulo(modulos, "conocimiento").tipo).toBe("objetivo");
    expect(modulo(modulos, "conocimiento").lineas[0]).toMatch(/^3 de \d+ lecciones respondidas: 3 acertadas/);
    expect(modulo(modulos, "pruebas").tipo).toBe("incompleto");
    const una = informe({ aprendizaje: registrarRespuesta(APRENDIZAJE_VACIO, "la-suela", true, "2026-12-06") });
    expect(modulo(una.modulos, "conocimiento").lineas[0]).toMatch(/1 acertada la última vez/);
    expect(modulo(modulos, "pruebas").noMide).toMatch(/Ninguna pregunta teórica la sustituye/);
  });

  it("«Decide tú» se declara como dato incompleto, con dónde practicarlo", () => {
    const d = modulo(informe().modulos, "decisiones");
    expect(d.tipo).toBe("incompleto");
    expect(d.accion?.href).toBe("/cancha");
  });

  it("las mediciones se comparan con su margen de ruido: una diferencia pequeña no es mejora", () => {
    const ev = (fecha: string, sprint10m: number): Evaluacion => ({ id: fecha, fecha, sprint10m });
    const pequena = modulo(informe({ evaluaciones: [ev("2026-10-01", 2.05), ev("2026-11-15", 1.95)] }).modulos, "pruebas");
    expect(pequena.tipo).toBe("medido");
    expect(pequena.lineas.join(" ")).toMatch(/dentro del ruido/);
    const grande = modulo(informe({ evaluaciones: [ev("2026-10-01", 2.3), ev("2026-11-15", 1.95)] }).modulos, "pruebas");
    expect(grande.lineas.join(" ")).toMatch(/Mejor que la anterior .*confírmalo/);
  });

  it("la autopercepción se muestra aparte, contrastada con las evidencias, y sin respuestas es dato incompleto", () => {
    const items = itemsAutoevaluacion("ala");
    const { modulos } = informe({ percepcion: { [items[0].id]: "con-seguridad" } });
    const m = modulo(modulos, "autopercepcion");
    expect(m.tipo).toBe("autopercepcion");
    expect(m.lineas[0]).toMatch(/Con seguridad; la app aún no tiene datos de/);
    let a = APRENDIZAJE_VACIO;
    a = registrarRespuesta(a, "pase-a-la-pierna", true, "2026-12-06");
    const conDatos = modulo(informe({ aprendizaje: a, percepcion: { "pase-dos-piernas": "a-veces" } }).modulos, "autopercepcion");
    expect(conDatos.lineas[0]).toMatch(/A veces; según la app, pase está en «en estudio»/);
    expect(m.incertidumbre).toMatch(/no se guarda/);
  });

  it("las afirmaciones de autoevaluación dependen de la posición y apuntan a competencias que existen", () => {
    expect(itemsAutoevaluacion("portero").map((i) => i.competenciaId).every((id) => id.startsWith("por-"))).toBe(true);
    for (const pos of ["ala", "cierre", "pivot", "portero", undefined] as const) {
      for (const i of itemsAutoevaluacion(pos)) expect(competenciaPorId(i.competenciaId), i.id).toBeDefined();
    }
    for (const ids of Object.values(CLAVE_POR_POSICION)) for (const id of ids) expect(competenciaPorId(id), id).toBeDefined();
  });

  it("propone la siguiente evaluación física a las 6 semanas de la última, o ya si ha pasado ese tiempo", () => {
    expect(informe({ evaluaciones: [{ id: "a", fecha: "2026-11-20", toques: 20 }] }).proxima).toMatch(/hacia el 1 ene/);
    expect(informe({ evaluaciones: [{ id: "a", fecha: "2026-09-01", toques: 20 }] }).proxima).toMatch(/Toca repetir/);
  });

  it("sin perfil, el resumen por posición usa competencias comunes y pide completarlo", () => {
    const p = modulo(informe({ perfil: null }).modulos, "posicion");
    expect(p.accion?.href).toBe("/perfil");
    expect(p.lineas).toHaveLength(CLAVE_POR_POSICION.comun.length);
  });
});

describe("evaluación modular: cada prueba adaptada al perfil (lote 49)", () => {
  it("sin perfil o sin nada que adaptar, la prueba se recomienda tal cual", () => {
    for (const p of Object.values(PROTOCOLOS)) {
      expect(protocoloParaPerfil(p, null)).toEqual({ recomendada: true, avisos: [] });
      expect(protocoloParaPerfil(p, perfil())).toEqual({ recomendada: true, avisos: [] });
    }
  });

  it("una molestia en una zona que carga la prueba la desaconseja hoy y pide consultar si no mejora; si no la carga, no", () => {
    const rodilla = perfil({ molestias: ["rodilla"] });
    for (const c of ["sprint10m", "zigzagBalon", "saltoVertical"] as const) {
      const r = protocoloParaPerfil(PROTOCOLOS[c], rodilla);
      expect(r.recomendada, c).toBe(false);
      expect(r.avisos[0], c).toMatch(/molestia en la rodilla, que esta prueba carga: no la hagas hasta que pase. .*profesional sanitario/);
    }
    expect(protocoloParaPerfil(PROTOCOLOS.toques, rodilla).recomendada).toBe(true);
    expect(protocoloParaPerfil(PROTOCOLOS.sprint10m, perfil({ molestias: ["hombro"] })).recomendada).toBe(true);
  });

  it("toda prueba que pide esfuerzo de piernas carga al menos tobillo y rodilla", () => {
    for (const c of ["sprint10m", "zigzagBalon", "saltoVertical"] as const) expect(ZONAS_PRUEBA[c]).toEqual(expect.arrayContaining(["tobillo", "rodilla"]));
  });

  it("menores: supervisión de un adulto; iniciación: una adaptación concreta por prueba, después de la seguridad", () => {
    const r = protocoloParaPerfil(PROTOCOLOS.saltoVertical, perfil({ menorDeEdad: true, nivel: "iniciacion", molestias: ["tobillo"] }));
    expect(r.avisos).toHaveLength(3);
    expect(r.avisos[0]).toMatch(/molestia en el tobillo/);
    expect(r.avisos[1]).toMatch(/menor de edad: hazla con un adulto que supervise/);
    expect(r.avisos[2]).toMatch(/aterrizajes suaves/);
    const adaptaciones = Object.values(PROTOCOLOS).map((p) => protocoloParaPerfil(p, perfil({ nivel: "iniciacion" })).avisos[0]);
    expect(new Set(adaptaciones).size).toBe(4);
    for (const a of adaptaciones) expect(a).toMatch(/^Si empiezas/);
  });
});
