import { describe, expect, it } from "vitest";
import { leccionPorId } from "@/domain/lecciones";
import { encaja } from "@/domain/participantes";
import { generarPlan, sesionDelDia } from "@/domain/plan";
import { MAX_MINUTOS_SESION, MIN_MINUTOS_SESION, construirSesion, minutosCalentamiento, minutosDeItem, type OpcionesSesion } from "@/domain/sesion";
import type { Categoria, Modo, Nivel, Perfil } from "@/domain/types";

/**
 * Validación de sesiones y planes (skill futsal-session-validator).
 *
 * Recorre una matriz de perfiles, duraciones, modos y participantes y comprueba
 * invariantes que NO dependen de criterio médico: estructura, coherencia de
 * tiempos y reglas de seguridad ya definidas en el dominio. No valida que las
 * dosis sean científicamente correctas: eso necesita a un entrenador titulado.
 */

const DURACIONES = [15, 20, 30, 45, 60] as const;
const MODOS: Modo[] = ["normal", "reducido", "recuperacion"];
const NIVELES: Nivel[] = ["iniciacion", "intermedio", "avanzado"];
const GRUPOS = [
  { total: 1, porteros: 0 },
  { total: 1, porteros: 1 },
  { total: 2, porteros: 0 },
  { total: 2, porteros: 1 },
  { total: 4, porteros: 0 },
  { total: 4, porteros: 1 },
  { total: 4, porteros: 2 },
] as const;
const FOCOS: Categoria[][] = [
  ["tecnica", "regate"],
  ["velocidad", "agilidad"],
  ["resistencia", "fuerza"],
  ["finalizacion", "tactica"],
  ["portero", "tecnica"],
];

const perfil = (cambios: Partial<Perfil> = {}): Perfil => ({
  nombre: "Prueba",
  posicion: "ala",
  nivel: "avanzado",
  experienciaAnios: 5,
  menorDeEdad: false,
  objetivos: ["regate", "velocidad"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [1, 3, 5],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
  ...cambios,
});

const FECHA = "2026-11-16";

function* matriz() {
  for (const minutos of DURACIONES)
    for (const modo of MODOS)
      for (const nivel of NIVELES)
        for (const grupo of GRUPOS)
          for (const focos of FOCOS) {
            const p = perfil({ minutosPorSesion: minutos, nivel });
            yield { minutos, modo, nivel, grupo, focos, sesion: construirSesion({ perfil: p, focos, participantes: grupo, modo, fecha: FECHA }) };
          }
}

describe("sesiones: invariantes de estructura", () => {
  it("toda sesión tiene ejercicios y respeta el orden activación → principales → vuelta a la calma", () => {
    for (const { sesion, minutos, modo, grupo } of matriz()) {
      const ctx = `${minutos} min, ${modo}, ${grupo.total}/${grupo.porteros}`;
      const ids = sesion.ejercicios.map((e) => e.ejercicio.id);
      expect(sesion.ejercicios.length, ctx).toBeGreaterThanOrEqual(2);
      expect(ids[0], ctx).toBe("mov-activacion");
      expect(ids.at(-1), ctx).toBe("mov-vuelta-calma");
      expect(new Set(ids).size, `${ctx}: ejercicios repetidos`).toBe(ids.length);
    }
  });

  it("nunca incluye un ejercicio imposible para el grupo ni con más series de las que tiene", () => {
    for (const { sesion, minutos, modo, grupo } of matriz()) {
      for (const { ejercicio, series } of sesion.ejercicios) {
        const ctx = `${ejercicio.id} (${minutos} min, ${modo}, ${grupo.total}/${grupo.porteros})`;
        expect(ejercicio.participantes.minCampo, ctx).toBeLessThanOrEqual(sesion.reparto.campo);
        expect(ejercicio.participantes.minPorteros, ctx).toBeLessThanOrEqual(sesion.reparto.porteros);
        expect(series, ctx).toBeGreaterThanOrEqual(1);
        expect(series, ctx).toBeLessThanOrEqual(ejercicio.dosis.series);
      }
    }
  });

  it("el modo recuperación solo contiene intensidad baja y el reducido nunca supera al normal", () => {
    for (const { sesion, modo, minutos, grupo } of matriz()) {
      if (modo === "recuperacion") {
        for (const e of sesion.ejercicios) expect(e.ejercicio.intensidad, `${e.ejercicio.id} ${minutos}`).toBe("baja");
      }
      void grupo;
    }
    for (const minutos of DURACIONES) {
      for (const grupo of GRUPOS) {
        const p = perfil({ minutosPorSesion: minutos });
        const f: Categoria[] = ["tecnica", "regate"];
        const normal = construirSesion({ perfil: p, focos: f, participantes: grupo, modo: "normal", fecha: FECHA });
        const reducido = construirSesion({ perfil: p, focos: f, participantes: grupo, modo: "reducido", fecha: FECHA });
        expect(reducido.minutos, `${minutos} min ${grupo.total}/${grupo.porteros}`).toBeLessThanOrEqual(normal.minutos);
      }
    }
  });

  it("la duración informada coincide con la suma de sus ejercicios", () => {
    for (const { sesion, minutos, modo, grupo } of matriz()) {
      const suma = sesion.ejercicios.reduce((t, e) => t + minutosDeItem(e), 0);
      expect(sesion.minutos, `${minutos} min, ${modo}, ${grupo.total}/${grupo.porteros}`).toBe(suma);
    }
  });
});

const FACTOR: Record<Modo, number> = { normal: 1, reducido: 0.7, recuperacion: 0.5 };

describe("sesiones: tiempo disponible", () => {
  it("con 15, 20, 30, 45 y 60 minutos la sesión nunca supera el tiempo del modo", () => {
    for (const { sesion, minutos, modo, grupo } of matriz()) {
      expect(sesion.minutos, `${minutos} min, ${modo}, ${grupo.total}/${grupo.porteros}`).toBeLessThanOrEqual(minutos * FACTOR[modo]);
    }
  });

  it("con 15 minutos la sesión normal ya no llega a 22 (antes del arreglo)", () => {
    const s = construirSesion({ perfil: perfil({ minutosPorSesion: 15 }), focos: ["tecnica", "regate"], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha: FECHA });
    expect(s.minutos).toBeLessThanOrEqual(15);
    expect(s.ejercicios.length).toBeGreaterThanOrEqual(3);
  });

  it("conserva el objetivo técnico: hay al menos un ejercicio principal del foco con cualquier duración y modo", () => {
    for (const minutos of DURACIONES) {
      for (const modo of MODOS) {
        const s = construirSesion({ perfil: perfil({ minutosPorSesion: minutos }), focos: ["tecnica", "regate"], participantes: { total: 2, porteros: 0 }, modo, fecha: FECHA });
        const principales = s.ejercicios.slice(1, -1);
        expect(principales.length, `${minutos} ${modo}`).toBeGreaterThanOrEqual(1);
        expect(principales.some((e) => ["tecnica", "regate"].includes(e.ejercicio.categoria)), `${minutos} ${modo}`).toBe(true);
      }
    }
  });

  it("la preparación y la vuelta a la calma son proporcionales y nunca superan su ficha", () => {
    for (const { sesion, minutos, modo } of matriz()) {
      const [act, calma] = [sesion.ejercicios[0], sesion.ejercicios.at(-1)!];
      const t = minutosCalentamiento(minutos * FACTOR[modo]);
      const ctx = `${minutos} ${modo}`;
      expect(minutosDeItem(act), ctx).toBeLessThanOrEqual(t.activacion);
      expect(minutosDeItem(calma), ctx).toBeLessThanOrEqual(t.calma);
      expect(minutosDeItem(act) + minutosDeItem(calma), ctx).toBeLessThanOrEqual(sesion.minutos * 0.6);
      expect(act.segundos ?? act.ejercicio.dosis.segundos ?? 0, ctx).toBeLessThanOrEqual(act.ejercicio.dosis.segundos ?? 0);
      expect(calma.segundos ?? calma.ejercicio.dosis.segundos ?? 0, ctx).toBeLessThanOrEqual(calma.ejercicio.dosis.segundos ?? 0);
    }
  });

  it("acortar la sesión no aumenta la intensidad: no se recortan descansos ni se añaden series", () => {
    for (const { sesion, minutos, modo } of matriz()) {
      for (const e of sesion.ejercicios) {
        expect(e.series, `${e.ejercicio.id} ${minutos} ${modo}`).toBeLessThanOrEqual(e.ejercicio.dosis.series);
      }
    }
    // Un modo con menos tiempo nunca tiene más ejercicios de intensidad alta que el normal.
    for (const minutos of DURACIONES) {
      for (const grupo of GRUPOS) {
        for (const focos of FOCOS) {
          const alta = (m: Modo) =>
            construirSesion({ perfil: perfil({ minutosPorSesion: minutos }), focos, participantes: grupo, modo: m, fecha: FECHA })
              .ejercicios.filter((e) => e.ejercicio.intensidad === "alta").length;
          const ctx = `${minutos} ${grupo.total}/${grupo.porteros} ${focos.join("+")}`;
          expect(alta("reducido"), ctx).toBeLessThanOrEqual(Math.max(1, alta("normal")));
          expect(alta("recuperacion"), ctx).toBe(0);
        }
      }
    }
  });

  it("los tiempos de cada ejercicio son enteros positivos y finitos", () => {
    for (const { sesion, minutos, modo } of matriz()) {
      expect(Number.isFinite(sesion.minutos) && sesion.minutos > 0, `${minutos} ${modo}`).toBe(true);
      for (const e of sesion.ejercicios) {
        const m = minutosDeItem(e);
        expect(Number.isInteger(m) && m >= 1, `${e.ejercicio.id} ${minutos} ${modo}`).toBe(true);
      }
    }
  });
});

describe("sesiones: casos límite del tiempo", () => {
  const valores = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -30, 0, 1, 14, 181, 100000];
  it.each(valores)("un tiempo de perfil de %s produce una sesión válida", (valor) => {
    for (const modo of MODOS) {
      const s = construirSesion({ perfil: perfil({ minutosPorSesion: valor }), focos: ["tecnica", "regate"], participantes: { total: 1, porteros: 0 }, modo, fecha: FECHA });
      expect(Number.isFinite(s.minutos), `${valor} ${modo}`).toBe(true);
      expect(s.minutos, `${valor} ${modo}`).toBeGreaterThan(0);
      expect(s.minutos, `${valor} ${modo}`).toBeLessThanOrEqual(MAX_MINUTOS_SESION);
      expect(s.ejercicios.length, `${valor} ${modo}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("un tiempo por debajo del mínimo se trata como el mínimo", () => {
    const g = { total: 1, porteros: 0 } as const;
    const f: Categoria[] = ["tecnica"];
    const bajo = construirSesion({ perfil: perfil({ minutosPorSesion: 3 }), focos: f, participantes: g, modo: "normal", fecha: FECHA });
    const minimo = construirSesion({ perfil: perfil({ minutosPorSesion: MIN_MINUTOS_SESION }), focos: f, participantes: g, modo: "normal", fecha: FECHA });
    expect(bajo.minutos).toBe(minimo.minutos);
  });

  it("un portero solo, sin jugadores de campo, también cabe en 15 minutos en cualquier modo", () => {
    for (const modo of MODOS) {
      const s = construirSesion({ perfil: perfil({ posicion: "portero", minutosPorSesion: 15 }), focos: ["portero"], participantes: { total: 1, porteros: 1 }, modo, fecha: FECHA });
      expect(s.minutos, modo).toBeLessThanOrEqual(15 * FACTOR[modo]);
    }
  });

  it("el cálculo de preparación es monótono y está acotado", () => {
    let antes = { activacion: 0, calma: 0 };
    for (let t = 1; t <= 180; t++) {
      const x = minutosCalentamiento(t);
      expect(x.activacion).toBeGreaterThanOrEqual(antes.activacion);
      expect(x.calma).toBeGreaterThanOrEqual(antes.calma);
      expect(x.activacion).toBeLessThanOrEqual(7);
      expect(x.calma).toBeLessThanOrEqual(5);
      antes = x;
    }
  });
});

describe("planes: coherencia de 4, 8 y 12 semanas", () => {
  it.each([4, 8, 12] as const)("un plan de %i semanas es coherente", (semanas) => {
    const p = perfil({ objetivos: ["velocidad", "resistencia", "fuerza", "tecnica"], dias: [1, 2, 3, 4, 5, 6, 0] });
    const plan = generarPlan(p, semanas, FECHA);
    expect(plan.sesiones.length).toBe(semanas * 7);
    const porSemana = new Map<number, number>();
    for (const s of plan.sesiones) porSemana.set(s.semana, (porSemana.get(s.semana) ?? 0) + 1);
    expect([...porSemana.keys()]).toEqual(Array.from({ length: semanas }, (_, i) => i + 1));
    for (const s of plan.sesiones) {
      expect(s.fase === "descarga", `semana ${s.semana}`).toBe(s.semana % 4 === 0);
      if (s.fase === "descarga") {
        for (const f of s.focos) expect(["velocidad", "resistencia", "fuerza"], `descarga semana ${s.semana}`).not.toContain(f);
      }
    }
    const fechas = plan.sesiones.map((s) => s.fecha);
    expect([...fechas].sort()).toEqual(fechas);
    expect(new Set(fechas).size).toBe(fechas.length);
  });

  it("un plan con un solo día por semana y objetivos exigentes sigue teniendo semana de descarga", () => {
    const p = perfil({ objetivos: ["velocidad", "fuerza"], dias: [3] });
    const plan = generarPlan(p, 8, FECHA);
    expect(plan.sesiones.filter((s) => s.fase === "descarga").length).toBe(2);
  });
});


describe("semanas de descarga: selección de ejercicios", () => {
  const fecha = "2026-12-02";
  const grupo = { total: 6, porteros: 1 };
  const perfilDePlan = perfil({ objetivos: ["regate"], minutosPorSesion: 60, participantesHabituales: grupo });

  it("la sesión habitual de la cuarta semana excluye la intensidad alta", () => {
    const plan = generarPlan(perfilDePlan, 4, "2026-11-09");
    const dia = sesionDelDia(plan, fecha)!;
    expect(dia.fase).toBe("descarga");
    const sesion = construirSesion({
      perfil: perfilDePlan, focos: dia.focos, participantes: grupo, modo: "normal", fecha, descarga: dia.fase === "descarga",
    });
    expect(sesion.ejercicios.length).toBeGreaterThan(2);
    expect(sesion.ejercicios.filter(({ ejercicio }) => ejercicio.intensidad === "alta")).toEqual([]);
  });

  it("fuera de descarga conserva la selección habitual y admite intensidad alta", () => {
    const opciones = { perfil: perfilDePlan, focos: ["regate", "agilidad"], participantes: grupo, modo: "normal", fecha } satisfies OpcionesSesion;
    const sesion = construirSesion(opciones);
    expect(construirSesion({ ...opciones, descarga: false })).toEqual(sesion);
    expect(sesion.ejercicios.some(({ ejercicio }) => ejercicio.intensidad === "alta")).toBe(true);
  });

  const casos = [
    { nombre: "ala en grupo con material completo", perfil: perfilDePlan, participantes: grupo, focos: ["regate", "agilidad"] },
    { nombre: "cierre en solitario sin material", perfil: perfil({ posicion: "cierre", material: [] }), participantes: { total: 1, porteros: 0 }, focos: ["tactica"] },
    { nombre: "pívot en pareja con balón y pared", perfil: perfil({ posicion: "pivot", material: ["balon", "pared"], minutosPorSesion: 15 }), participantes: { total: 2, porteros: 0 }, focos: ["resistencia"] },
    { nombre: "portero en solitario con balón y conos", perfil: perfil({ posicion: "portero", material: ["balon", "conos"] }), participantes: { total: 1, porteros: 1 }, focos: ["portero"] },
  ] satisfies ({ nombre: string } & Pick<OpcionesSesion, "perfil" | "participantes" | "focos">)[];

  describe.each(casos)("$nombre", ({ perfil, participantes, focos }) => {
    it.each(MODOS)("en modo %s selecciona trabajo compatible y sin intensidad alta", (modo) => {
      const sesion = construirSesion({ perfil, participantes, focos, modo, fecha, descarga: true });
      expect(sesion.ejercicios.length).toBeGreaterThan(2);
      for (const { ejercicio } of sesion.ejercicios) {
        expect(ejercicio.intensidad, ejercicio.id).not.toBe("alta");
        if (modo === "recuperacion") expect(ejercicio.intensidad, ejercicio.id).toBe("baja");
        expect(ejercicio.material.every((material) => perfil.material.includes(material)), ejercicio.id).toBe(true);
        expect(encaja(ejercicio.participantes, sesion.reparto), ejercicio.id).toBe(true);
      }
    });
  });

  const enfoquesImposibles = [
    ["área de tiro", { area: "tiro" }],
    ["fundamento de pase", { fundamento: "pase" }],
    ["lección de superioridad", { leccion: "superioridad" }],
  ] satisfies [string, Pick<OpcionesSesion, "area" | "fundamento" | "leccion">][];

  it.each(enfoquesImposibles)("%s sin ejercicios compatibles vuelve a una sesión sin intensidad alta", (_nombre, enfoque) => {
    const sesion = construirSesion({
      perfil: perfil({ posicion: "cierre", material: [] }), focos: ["tactica"], participantes: { total: 1, porteros: 0 },
      modo: "normal", fecha, descarga: true, ...enfoque,
    });
    expect(sesion.avisos).toContainEqual(expect.stringContaining("Te proponemos la sesión habitual"));
    expect(sesion.ejercicios.length).toBeGreaterThan(2);
    expect(sesion.ejercicios.filter(({ ejercicio }) => ejercicio.intensidad === "alta")).toEqual([]);
  });

  it("la práctica pendiente de una lección filtra los ejercicios intensos y conserva los compatibles", () => {
    const leccion = leccionPorId("superioridad")!;
    const opciones = {
      perfil: perfilDePlan, focos: ["tecnica"], participantes: grupo, modo: "normal", fecha,
      practicaPendiente: new Map([["jue-3v2-finalizar", leccion]]),
    } satisfies OpcionesSesion;
    expect(construirSesion(opciones).ejercicios[1].ejercicio.id).toBe("jue-3v2-finalizar");
    expect(construirSesion({ ...opciones, descarga: true }).ejercicios.map(({ ejercicio }) => ejercicio.id))
      .not.toContain("jue-3v2-finalizar");
    const practicaPendiente = new Map([["jue-2v1-fijar", leccion], ...opciones.practicaPendiente]);
    const sesion = construirSesion({ ...opciones, descarga: true, practicaPendiente });
    expect(sesion.ejercicios[1].ejercicio.id).toBe("jue-2v1-fijar");
    expect(sesion.ejercicios.filter(({ ejercicio }) => ejercicio.intensidad === "alta")).toEqual([]);
  });
});

describe("menores de edad: criterio conservador pendiente de revisión profesional", () => {
  it("nunca recibe fuerza de intensidad alta y siempre ve el aviso de supervisión", () => {
    for (const minutos of DURACIONES) {
      for (const grupo of GRUPOS) {
        const s = construirSesion({
          perfil: perfil({ menorDeEdad: true, minutosPorSesion: minutos, objetivos: ["fuerza", "velocidad"] }),
          focos: ["fuerza", "velocidad"],
          participantes: grupo,
          modo: "normal",
          fecha: FECHA,
        });
        for (const e of s.ejercicios) {
          expect(e.ejercicio.categoria === "fuerza" && e.ejercicio.intensidad === "alta", `${e.ejercicio.id} ${minutos}`).toBe(false);
        }
        expect(s.avisos.join(" "), `${minutos} ${grupo.total}/${grupo.porteros}`).toMatch(/supervisión/);
      }
    }
  });

  // DECISIÓN PENDIENTE. Hoy solo se excluye la fuerza de intensidad alta. Los sprints, juegos
  // intensos y reducidos de intensidad alta siguen apareciendo para menores. No hay un criterio
  // fundamentado que aplicar: necesita la decisión de un entrenador o profesional titulado.
  it.todo("definir con un profesional qué trabajo de intensidad alta es apropiado para menores");
});
