import { describe, expect, it } from "vitest";
import { DATOS_VACIOS, crearRepositorioLocal, validarDatos } from "@/domain/almacenamiento";
import { motorDeReglas } from "@/domain/entrenador";
import { resumir } from "@/domain/estadisticas";
import { deISO, diasEntre, esISO, lunesDe, sumarDias } from "@/domain/fechas";
import { encaja } from "@/domain/participantes";
import { cicloDeFocos, faseDeSemana, generarPlan, sesionDelDia } from "@/domain/plan";
import { construirSesion } from "@/domain/sesion";
import type { DatosApp, Perfil, RegistroSesion } from "@/domain/types";

const perfil = (cambios: Partial<Perfil> = {}): Perfil => ({
  nombre: "Dani",
  posicion: "ala",
  nivel: "intermedio",
  experienciaAnios: 3,
  menorDeEdad: false,
  objetivos: ["regate", "velocidad"],
  material: ["balon", "conos", "pared", "porteria"],
  dias: [1, 3, 5],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
  ...cambios,
});

const registro = (fecha: string, cambios: Partial<RegistroSesion> = {}): RegistroSesion => ({
  id: `r-${fecha}`,
  fecha,
  modo: "normal",
  participantes: { total: 1, porteros: 0 },
  items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: true, reps: 4 }, { hecho: true, reps: 4 }, { hecho: false }] }],
  rpe: 6,
  fatiga: 2,
  duracionMin: 40,
  ...cambios,
});

const LUNES = "2026-11-16";

describe("fechas", () => {
  it("opera en días naturales", () => {
    expect(sumarDias("2026-12-30", 3)).toBe("2027-01-02");
    expect(diasEntre("2026-11-16", "2026-11-26")).toBe(10);
    expect(lunesDe("2026-11-22")).toBe(LUNES);
    expect(deISO(LUNES).getDay()).toBe(1);
    expect(esISO("2026-02-30")).toBe(false);
    expect(esISO("16/11/2026")).toBe(false);
  });
});

describe("generador de planes", () => {
  it.each([4, 8, 12] as const)("un plan de %i semanas tiene 3 sesiones por semana en los días elegidos", (semanas) => {
    const plan = generarPlan(perfil(), semanas, LUNES);
    expect(plan.sesiones).toHaveLength(semanas * 3);
    for (const s of plan.sesiones) expect([1, 3, 5]).toContain(deISO(s.fecha).getDay());
    expect(plan.sesiones.at(-1)!.semana).toBe(semanas);
  });

  it("cada cuarta semana es de descarga y sin las categorías más exigentes", () => {
    const plan = generarPlan(perfil({ objetivos: ["velocidad", "resistencia", "fuerza"] }), 12, LUNES);
    for (const s of plan.sesiones) {
      expect(s.fase === "descarga").toBe(s.semana % 4 === 0);
      if (s.fase === "descarga") {
        expect(s.focos).not.toContain("velocidad");
        expect(s.focos).not.toContain("resistencia");
        expect(s.focos).not.toContain("fuerza");
      }
    }
    expect(faseDeSemana(1, 12)).toBe("base");
    expect(faseDeSemana(5, 12)).toBe("desarrollo");
    expect(faseDeSemana(9, 12)).toBe("consolidacion");
    expect(faseDeSemana(2, 4)).toBe("desarrollo");
  });

  it("es determinista y empieza en la fecha indicada aunque no sea lunes", () => {
    expect(generarPlan(perfil(), 8, LUNES)).toEqual(generarPlan(perfil(), 8, LUNES));
    const plan = generarPlan(perfil(), 4, "2026-11-18");
    expect(plan.sesiones[0].fecha).toBe("2026-11-18");
    expect(plan.sesiones.every((s) => s.fecha >= "2026-11-18")).toBe(true);
  });

  it("un portero trabaja portería en todas las sesiones", () => {
    const plan = generarPlan(perfil({ posicion: "portero", objetivos: ["tecnica"] }), 4, LUNES);
    expect(plan.sesiones.every((s) => s.focos.includes("portero"))).toBe(true);
  });

  it("no repite la misma pareja de focos en sesiones seguidas cuando hay tres o más categorías", () => {
    const plan = generarPlan(perfil({ objetivos: ["velocidad", "fuerza", "tecnica"] }), 4, LUNES);
    const pares = plan.sesiones.filter((s) => s.fase !== "descarga").map((s) => s.focos.join());
    for (let i = 1; i < pares.length; i++) expect(pares[i], `sesión ${i}`).not.toBe(pares[i - 1]);
  });

  it("sin material ni opciones en los focos, recurre a trabajo físico sin material en vez de dejar la sesión vacía", () => {
    // Regate y finalización necesitan balón. (Antes el caso usaba regate y agilidad, pero desde la
    // Fase 2 hay ejercicios de agilidad sin material y ese foco ya no se queda sin opciones.)
    const s = construirSesion({
      perfil: perfil({ material: [], objetivos: ["regate"] }),
      focos: ["regate", "finalizacion"],
      participantes: { total: 1, porteros: 0 },
      modo: "normal",
      fecha: LUNES,
    });
    const principales = s.ejercicios.filter((e) => !["mov-activacion", "mov-vuelta-calma"].includes(e.ejercicio.id));
    expect(principales.length).toBeGreaterThan(0);
    for (const e of principales) {
      expect(e.ejercicio.material, e.ejercicio.id).toEqual([]);
      expect(["agilidad", "fuerza"], e.ejercicio.id).toContain(e.ejercicio.categoria);
    }
  });

  it("sin objetivos usa un ciclo por defecto, y sin días no genera plan", () => {
    expect(cicloDeFocos({ objetivos: [], posicion: "cierre" })).toEqual(["tecnica", "regate"]);
    expect(() => generarPlan(perfil({ dias: [] }), 4, LUNES)).toThrow();
  });
});

describe("sesión del día", () => {
  const base = { perfil: perfil(), focos: ["regate", "velocidad"] as const, fecha: LUNES };

  it("empieza con activación, termina con vuelta a la calma y cabe en el tiempo", () => {
    const s = construirSesion({ ...base, focos: [...base.focos], participantes: { total: 1, porteros: 0 }, modo: "normal" });
    expect(s.ejercicios[0].ejercicio.id).toBe("mov-activacion");
    expect(s.ejercicios.at(-1)!.ejercicio.id).toBe("mov-vuelta-calma");
    expect(s.ejercicios.length).toBeGreaterThanOrEqual(4);
    expect(s.minutos).toBeLessThanOrEqual(45 + 5);
  });

  it.each([
    [4, 0], [4, 1], [4, 2], [2, 0], [2, 1], [1, 1], [1, 0],
  ])("con %i personas y %i porteros todos los ejercicios son posibles", (total, porteros) => {
    for (const modo of ["normal", "reducido", "recuperacion"] as const) {
      const s = construirSesion({
        perfil: perfil({ objetivos: ["tactica", "finalizacion", "porteria"], nivel: "avanzado" }),
        focos: ["tactica", "finalizacion"],
        participantes: { total, porteros },
        modo,
        fecha: LUNES,
      });
      expect(s.reparto.campo).toBe(total - porteros);
      for (const { ejercicio } of s.ejercicios) expect(encaja(ejercicio.participantes, s.reparto), ejercicio.id).toBe(true);
      expect(s.ejercicios.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("un portero solo recibe una sesión de portería", () => {
    const s = construirSesion({
      perfil: perfil({ posicion: "portero" }),
      focos: ["regate", "velocidad"],
      participantes: { total: 1, porteros: 1 },
      modo: "normal",
      fecha: LUNES,
    });
    const principales = s.ejercicios.filter((e) => e.ejercicio.categoria !== "movilidad");
    expect(principales.filter((e) => e.ejercicio.categoria === "portero").length).toBeGreaterThanOrEqual(3);
    expect(principales.every((e) => ["portero", "fuerza", "agilidad"].includes(e.ejercicio.categoria))).toBe(true);
    expect(principales.every((e) => e.ejercicio.categoria === "portero" || e.ejercicio.intensidad !== "alta")).toBe(true);
  });

  it("el modo reducido quita una serie y el de recuperación solo deja intensidad baja", () => {
    const comun = { ...base, focos: [...base.focos], participantes: { total: 1, porteros: 0 } };
    const normal = construirSesion({ ...comun, modo: "normal" });
    const reducido = construirSesion({ ...comun, modo: "reducido" });
    const recuperacion = construirSesion({ ...comun, modo: "recuperacion" });
    for (const e of reducido.ejercicios.filter((x) => x.ejercicio.categoria !== "movilidad")) {
      expect(e.series).toBe(Math.max(1, e.ejercicio.dosis.series - 1));
    }
    expect(reducido.minutos).toBeLessThan(normal.minutos);
    expect(recuperacion.ejercicios.every((e) => e.ejercicio.intensidad === "baja")).toBe(true);
    expect(recuperacion.ejercicios.length).toBeGreaterThanOrEqual(3);
  });

  it("con molestias quita los ejercicios que cargan esa zona y avisa sin diagnosticar", () => {
    const s = construirSesion({
      ...base,
      focos: [...base.focos],
      perfil: perfil({ molestias: ["tobillo"] }),
      participantes: { total: 1, porteros: 0 },
      modo: "normal",
    });
    expect(s.ejercicios.some((e) => e.ejercicio.zonasCarga.includes("tobillo"))).toBe(false);
    expect(s.avisos.join(" ")).toMatch(/profesional sanitario/);
  });

  it("respeta nivel, material y minoría de edad", () => {
    const s = construirSesion({
      perfil: perfil({ nivel: "iniciacion", material: ["balon"], menorDeEdad: true, objetivos: ["fuerza"] }),
      focos: ["fuerza", "tecnica"],
      participantes: { total: 1, porteros: 0 },
      modo: "normal",
      fecha: LUNES,
    });
    for (const { ejercicio } of s.ejercicios) {
      expect(ejercicio.nivel).toBe("iniciacion");
      expect(ejercicio.material.every((m) => m === "balon")).toBe(true);
      expect(ejercicio.id).not.toBe("fue-saltos");
    }
    expect(s.avisos.join(" ")).toMatch(/supervisión/);
  });

  it("al entrenar solo completa la sesión con técnica si los focos se agotan, sin añadir carga física", () => {
    // Sin portería, quien entrena solo tiene un único ejercicio de finalización (tiro a dianas en la
    // pared): el foco se agota y el resto se completa. (Antes el caso usaba regate y agilidad, que
    // desde la Fase 2 tienen ejercicios de sobra para una persona sola.)
    const s = construirSesion({
      perfil: perfil({ objetivos: ["finalizacion"], material: ["balon", "conos", "pared"] }),
      focos: ["finalizacion"],
      participantes: { total: 1, porteros: 0 },
      modo: "normal",
      fecha: LUNES,
    });
    const principales = s.ejercicios.filter((e) => e.ejercicio.categoria !== "movilidad");
    expect(principales.length).toBeGreaterThanOrEqual(4);
    expect(s.minutos).toBeLessThanOrEqual(45);
    const anadidos = principales.filter((e) => e.ejercicio.categoria !== "finalizacion");
    expect(anadidos.length).toBeGreaterThan(0);
    for (const e of anadidos) expect(["velocidad", "resistencia", "fuerza"]).not.toContain(e.ejercicio.categoria);
  });

  it("varía los ejercicios de un día a otro y es determinista para el mismo día", () => {
    const de = (fecha: string) =>
      construirSesion({ perfil: perfil({ nivel: "avanzado" }), focos: ["tecnica", "regate"], participantes: { total: 4, porteros: 0 }, modo: "normal", fecha })
        .ejercicios.map((e) => e.ejercicio.id);
    expect(de(LUNES)).toEqual(de(LUNES));
    const variantes = new Set(["2026-11-16", "2026-11-18", "2026-11-20", "2026-11-23"].map((f) => de(f).join()));
    expect(variantes.size).toBeGreaterThan(1);
  });
});

describe("estadísticas y sugerencias", () => {
  it("resume sesiones, minutos, esfuerzo, racha y cumplimiento del plan", () => {
    const plan = generarPlan(perfil(), 4, LUNES);
    const registros = [registro("2026-11-16"), registro("2026-11-18", { rpe: 8 }), registro("2026-11-25")];
    const r = resumir(registros, plan, "2026-11-25");
    expect(r.sesiones).toBe(3);
    expect(r.minutos).toBe(120);
    expect(r.rpeMedio).toBe(6.7);
    expect(r.rachaSemanas).toBe(2);
    expect(r.seriesPorCategoria).toEqual([{ categoria: "regate", series: 6 }]);
    expect(r.plan).toEqual({ previstas: 5, hechas: 3 });
    expect(r.porSemana).toHaveLength(8);
    expect(r.porSemana.at(-1)).toEqual({ lunes: "2026-11-23", sesiones: 1 });
    expect(resumir([], null, LUNES)).toMatchObject({ sesiones: 0, rpeMedio: null, rachaSemanas: 0, plan: null });
  });

  it("sugiere bajar la carga a partir de los datos registrados y explica el motivo", () => {
    const ctx = { perfil: perfil(), plan: null, hoy: "2026-11-20" };
    expect(motorDeReglas.sugerir({ ...ctx, registros: [] })).toEqual([]);
    const fatiga = motorDeReglas.sugerir({ ...ctx, registros: [registro("2026-11-19", { fatiga: 5 })] });
    expect(fatiga[0]).toMatchObject({ id: "fatiga-alta", modoSugerido: "recuperacion" });
    const esfuerzo = motorDeReglas.sugerir({
      ...ctx,
      registros: ["2026-11-15", "2026-11-17", "2026-11-19"].map((f) => registro(f, { rpe: 9 })),
    });
    expect(esfuerzo[0]).toMatchObject({ id: "esfuerzo-alto", modoSugerido: "reducido" });
    expect(esfuerzo[0].motivo).toContain("9.0");
    const vuelta = motorDeReglas.sugerir({ ...ctx, registros: [registro("2026-11-01")] });
    expect(vuelta.map((s) => s.id)).toContain("vuelta");
    const plan = generarPlan(perfil(), 4, "2026-10-26");
    expect(sesionDelDia(plan, "2026-11-20")?.fase).toBe("descarga");
    expect(motorDeReglas.sugerir({ ...ctx, plan, registros: [] })[0].id).toBe("semana-descarga");
  });
});

describe("almacenamiento", () => {
  const memoria = () => {
    const m = new Map<string, string>();
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    };
  };
  const datos: DatosApp = {
    version: 1,
    perfil: perfil(),
    plan: generarPlan(perfil(), 4, LUNES),
    registros: [registro(LUNES, { nota: "bien" })],
    evaluaciones: [{ id: "e1", fecha: LUNES, sprint10m: 1.95, toques: 40 }],
    ajustes: { reducirMovimiento: true },
  };

  it("guarda y recupera los datos sin cambios", () => {
    const repo = crearRepositorioLocal(memoria());
    expect(repo.cargar()).toEqual(DATOS_VACIOS);
    repo.guardar(datos);
    expect(repo.cargar()).toEqual(datos);
    repo.borrar();
    expect(repo.cargar()).toEqual(DATOS_VACIOS);
  });

  it("ante datos corruptos devuelve datos vacíos en vez de fallar", () => {
    const almacen = memoria();
    almacen.setItem("futsal-vision:v1", "{no es json");
    expect(crearRepositorioLocal(almacen).cargar()).toEqual(DATOS_VACIOS);
  });

  it("rechaza archivos importados no válidos y descarta campos desconocidos", () => {
    expect(validarDatos(null).ok).toBe(false);
    expect(validarDatos({ version: 2 }).ok).toBe(false);
    expect(validarDatos({ ...datos, perfil: { ...datos.perfil, posicion: "delantero" } }).ok).toBe(false);
    expect(validarDatos({ ...datos, registros: [{ ...datos.registros[0], rpe: 11 }] }).ok).toBe(false);
    expect(validarDatos({ ...datos, registros: [{ ...datos.registros[0], fecha: "ayer" }] }).ok).toBe(false);
    expect(
      validarDatos({ ...datos, registros: [{ ...datos.registros[0], items: [{ ejercicioId: "<script>", series: [] }] }] }).ok,
    ).toBe(false);
    expect(
      validarDatos({ ...datos, registros: [{ ...datos.registros[0], participantes: { total: 2, porteros: 3 } }] }).ok,
    ).toBe(false);
    const limpio = validarDatos({ ...datos, intruso: "x", perfil: { ...datos.perfil, __proto__x: 1 } });
    expect(limpio).toEqual({ ok: true, datos });
  });
});
