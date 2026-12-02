import { describe, expect, it } from "vitest";
import { CLAVE, CLAVE_ILEGIBLE, DATOS_VACIOS, crearRepositorioLocal, validarDatos } from "@/domain/almacenamiento";
import {
  APRENDIZAJE_VACIO, INTERVALOS_REPASO, combinarAprendizaje, estadoDeLeccion, practicaPendiente, progresoDe, registrarRespuesta,
  resumirAprendizaje, sesionesDePractica, siguientePaso, type ProgresoAprendizaje,
} from "@/domain/aprendizaje";
import { combinarDatos, crearCopia, leerCopia, type Resumen } from "@/domain/copia";
import { LECCIONES, leccionPorId } from "@/domain/lecciones";
import type { DatosApp, RegistroSesion } from "@/domain/types";

/**
 * Arquitectura del aprendizaje: respuestas guardadas, práctica derivada de las sesiones reales, repasos,
 * siguiente paso y compatibilidad con datos y copias anteriores.
 */

const hash: Resumen = async (t) => {
  const r = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(r)].map((b) => b.toString(16).padStart(2, "0")).join("");
};

const L = leccionPorId("perfil-corporal")!;
const registroCon = (id: string, fecha: string, ejercicioId: string, hecho = true): RegistroSesion => ({
  id, fecha, modo: "normal", participantes: { total: 1, porteros: 0 },
  items: [{ ejercicioId, series: [{ hecho, reps: 5 }] }], rpe: 5, fatiga: 2, duracionMin: 30,
});
const unEjercicio = L.ejercicios[0];

describe("registrar respuestas", () => {
  it("la primera respuesta crea el progreso y no toca el original", () => {
    const antes = APRENDIZAJE_VACIO;
    const p = registrarRespuesta(antes, L.id, true, "2026-12-01");
    expect(antes.lecciones).toHaveLength(0);
    expect(progresoDe(p, L.id)).toEqual({ leccionId: L.id, primera: "2026-12-01", ultima: "2026-12-01", intentos: 1, aciertos: 1, racha: 1, ultimaCorrecta: true });
  });

  it("un fallo reinicia la racha pero conserva los aciertos; un acierto la retoma", () => {
    let p = registrarRespuesta(undefined, L.id, true, "2026-12-01");
    p = registrarRespuesta(p, L.id, true, "2026-12-05");
    p = registrarRespuesta(p, L.id, false, "2026-12-10");
    expect(progresoDe(p, L.id)).toMatchObject({ intentos: 3, aciertos: 2, racha: 0, ultimaCorrecta: false, primera: "2026-12-01", ultima: "2026-12-10" });
    p = registrarRespuesta(p, L.id, true, "2026-12-11");
    expect(progresoDe(p, L.id)).toMatchObject({ racha: 1, ultimaCorrecta: true });
  });

  it("ignora lecciones que no existen y fechas no válidas", () => {
    expect(registrarRespuesta(undefined, "no-existe", true, "2026-12-01").lecciones).toHaveLength(0);
    expect(registrarRespuesta(undefined, L.id, true, "ayer").lecciones).toHaveLength(0);
  });
});

describe("estado de cada lección", () => {
  const hoy = "2026-12-20";
  it("nueva → por practicar → al día → toca repaso, según lo entrenado de verdad", () => {
    expect(estadoDeLeccion(undefined, L, [], hoy)).toBe("nueva");
    const p = registrarRespuesta(undefined, L.id, true, "2026-12-18");
    expect(estadoDeLeccion(p, L, [], "2026-12-18")).toBe("por-practicar");
    // Una sesión anterior a la respuesta no cuenta; una serie sin hacer tampoco.
    expect(estadoDeLeccion(p, L, [registroCon("a", "2026-12-17", unEjercicio)], "2026-12-18")).toBe("por-practicar");
    expect(estadoDeLeccion(p, L, [registroCon("b", "2026-12-18", unEjercicio, false)], "2026-12-18")).toBe("por-practicar");
    // Un ejercicio ajeno a la lección tampoco.
    expect(estadoDeLeccion(p, L, [registroCon("c", "2026-12-18", "mov-activacion")], "2026-12-18")).toBe("por-practicar");
    const practicada = [registroCon("d", "2026-12-18", unEjercicio)];
    expect(sesionesDePractica(L, practicada, "2026-12-18")).toBe(1);
    expect(estadoDeLeccion(p, L, practicada, "2026-12-19")).toBe("al-dia");
    expect(estadoDeLeccion(p, L, practicada, "2026-12-21")).toBe("toca-repaso");
  });

  it("fallar manda a repasar aunque se haya practicado; el repaso se espacia más con cada acierto", () => {
    const practicada = [registroCon("d", "2026-12-18", unEjercicio)];
    const fallada = registrarRespuesta(undefined, L.id, false, "2026-12-18");
    expect(estadoDeLeccion(fallada, L, practicada, "2026-12-18")).toBe("repasar");
    let p: ProgresoAprendizaje | undefined;
    const dias = ["2026-01-01", "2026-01-05", "2026-01-15", "2026-02-10"];
    dias.forEach((d) => (p = registrarRespuesta(p, L.id, true, d)));
    const registros = [registroCon("e", "2026-01-01", unEjercicio)];
    // Con racha 4 hay que esperar 60 días.
    expect(estadoDeLeccion(p, L, registros, "2026-04-10")).toBe("al-dia");
    expect(estadoDeLeccion(p, L, registros, "2026-04-12")).toBe("toca-repaso");
    expect(INTERVALOS_REPASO).toEqual([3, 7, 21, 60]);
  });
});

describe("siguiente paso y práctica pendiente", () => {
  const hoy = "2026-12-20";
  it("sin nada hecho propone la primera lección del nivel", () => {
    const paso = siguientePaso({ aprendizaje: undefined, registros: [], hoy, nivel: "iniciacion" });
    expect(paso).toMatchObject({ tipo: "nueva", leccion: LECCIONES[0], href: `/lecciones/${LECCIONES[0].id}` });
    expect(paso!.leccion.nivel).toBe("principiante");
  });

  it("primero repasa lo fallado, luego practica lo estudiado, luego repasa por tiempo, luego lección nueva", () => {
    const a = LECCIONES[0], b = LECCIONES[1], c = LECCIONES[2];
    let p = registrarRespuesta(undefined, c.id, true, "2026-12-01");
    p = registrarRespuesta(p, b.id, true, "2026-12-19");
    p = registrarRespuesta(p, a.id, false, "2026-12-19");
    const regC = [registroCon("rc", "2026-12-02", c.ejercicios[0])];
    expect(siguientePaso({ aprendizaje: p, registros: regC, hoy, nivel: "avanzado" })).toMatchObject({ tipo: "repasar", leccion: a });
    p = registrarRespuesta(p, a.id, true, "2026-12-19");
    const sinPracticarB = siguientePaso({ aprendizaje: p, registros: [...regC, registroCon("ra", "2026-12-19", a.ejercicios[0])], hoy, nivel: "avanzado" });
    expect(sinPracticarB).toMatchObject({ tipo: "por-practicar", leccion: b, href: `/entrenar?leccion=${b.id}` });
    const todoPracticado = [...regC, registroCon("ra", "2026-12-19", a.ejercicios[0]), registroCon("rb", "2026-12-19", b.ejercicios[0])];
    expect(siguientePaso({ aprendizaje: p, registros: todoPracticado, hoy, nivel: "avanzado" })).toMatchObject({ tipo: "toca-repaso", leccion: c });
    const alDia = siguientePaso({ aprendizaje: p, registros: todoPracticado, hoy: "2026-12-02", nivel: "avanzado" });
    expect(alDia?.tipo).toBe("nueva");
    expect([a.id, b.id, c.id]).not.toContain(alDia!.leccion.id);
  });

  it("solo prioriza ejercicios de lecciones empezadas y aún sin practicar o falladas", () => {
    expect(practicaPendiente(undefined, [], hoy).size).toBe(0);
    const p = registrarRespuesta(undefined, L.id, true, "2026-12-19");
    const m = practicaPendiente(p, [], hoy);
    for (const id of L.ejercicios) expect(m.get(id)?.id).toBe(L.id);
    const tras = practicaPendiente(p, [registroCon("x", "2026-12-19", unEjercicio)], hoy);
    expect(tras.has(unEjercicio)).toBe(false);
  });

  it("el resumen cuenta cada lección en un solo estado", () => {
    const p = registrarRespuesta(registrarRespuesta(undefined, L.id, true, "2026-12-19"), LECCIONES[1].id, false, "2026-12-19");
    const r = resumirAprendizaje(p, [], hoy);
    expect(r).toMatchObject({ estudiadas: 2, total: LECCIONES.length, aciertos: 1, intentos: 2 });
    expect(Object.values(r.porEstado).reduce((t, n) => t + n, 0)).toBe(LECCIONES.length);
    expect(r.porEstado).toMatchObject({ "por-practicar": 1, repasar: 1 });
  });
});

describe("persistencia y compatibilidad", () => {
  const base: DatosApp = { ...DATOS_VACIOS };
  const conProgreso = (): DatosApp => ({ ...base, aprendizaje: registrarRespuesta(registrarRespuesta(undefined, L.id, true, "2026-12-01"), LECCIONES[1].id, false, "2026-12-02") });

  it("los datos anteriores, sin progreso, siguen siendo válidos e idénticos", () => {
    const r = validarDatos(JSON.parse(JSON.stringify(base)));
    expect(r).toEqual({ ok: true, datos: base });
    expect("aprendizaje" in (r as { datos: object }).datos).toBe(false);
  });

  it("el progreso se guarda, se relee igual y no pierde nada al repetirse", () => {
    const a = new Map<string, string>();
    const almacen = { getItem: (k: string) => a.get(k) ?? null, setItem: (k: string, v: string) => void a.set(k, v), removeItem: (k: string) => void a.delete(k) };
    const repo = crearRepositorioLocal(almacen);
    repo.guardar(conProgreso());
    expect(repo.cargar()).toEqual(conProgreso());
    repo.guardar(repo.cargar());
    expect(repo.cargar()).toEqual(conProgreso());
  });

  it("una lección que ya no existe se ignora sin invalidar el resto", () => {
    const sucio = JSON.parse(JSON.stringify(conProgreso()));
    sucio.aprendizaje.lecciones.push({ leccionId: "borrada-en-otra-version", primera: "2026-12-01", ultima: "2026-12-01", intentos: 1, aciertos: 1, racha: 1, ultimaCorrecta: true });
    sucio.aprendizaje.lecciones.push({ ...sucio.aprendizaje.lecciones[0] });
    const r = validarDatos(sucio);
    expect(r.ok && r.datos.aprendizaje?.lecciones.map((l) => l.leccionId)).toEqual([L.id, LECCIONES[1].id].sort());
  });

  it.each([
    ["más aciertos que intentos", { aciertos: 5 }],
    ["fecha inventada", { ultima: "2026-13-45" }],
    ["última anterior a la primera", { primera: "2026-12-05", ultima: "2026-12-01" }],
    ["racha mayor que los aciertos", { racha: 9 }],
    ["contador negativo", { intentos: -1 }],
  ])("rechaza el dato dañado (%s) y el almacén conserva lo guardado aparte", (_n, cambio) => {
    const sucio = JSON.parse(JSON.stringify(conProgreso()));
    Object.assign(sucio.aprendizaje.lecciones[0], cambio);
    expect(validarDatos(sucio).ok).toBe(false);
    const a = new Map<string, string>([[CLAVE, JSON.stringify(sucio)]]);
    const almacen = { getItem: (k: string) => a.get(k) ?? null, setItem: (k: string, v: string) => void a.set(k, v), removeItem: (k: string) => void a.delete(k) };
    expect(crearRepositorioLocal(almacen).cargar()).toEqual(DATOS_VACIOS);
    expect(a.get(CLAVE_ILEGIBLE)).toBe(JSON.stringify(sucio));
  });

  it("la copia de seguridad lleva el progreso, lo protege con el hash y las copias antiguas siguen valiendo", async () => {
    const t = JSON.stringify(await crearCopia({ datos: conProgreso(), sesionPendiente: null, ahora: "2026-12-03T10:00:00.000Z" }, hash));
    const ok = await leerCopia(t, hash);
    expect(ok.ok && ok.copia.datos.aprendizaje).toEqual(conProgreso().aprendizaje);
    const manipulada = JSON.parse(t);
    manipulada.datos.aprendizaje.lecciones[0].aciertos = 1;
    manipulada.datos.aprendizaje.lecciones[0].racha = 1;
    manipulada.datos.aprendizaje.lecciones[0].intentos = 1;
    const mala = await leerCopia(JSON.stringify(manipulada), hash);
    expect(mala.ok).toBe(false);
    // Copia sin el campo (anterior a esta versión): se lee igual, con su hash.
    const antigua = JSON.stringify(await crearCopia({ datos: base, sesionPendiente: null, ahora: "2026-12-03T10:00:00.000Z" }, hash));
    const l = await leerCopia(antigua, hash);
    expect(l.ok && l.copia.integridad).toBe("verificada");
  });

  it("al combinar una copia se une el progreso: gana la respuesta más reciente de cada lección", () => {
    const actual: DatosApp = { ...base, aprendizaje: registrarRespuesta(undefined, L.id, true, "2026-12-01") };
    let copia = registrarRespuesta(undefined, L.id, false, "2026-12-09");
    copia = registrarRespuesta(copia, LECCIONES[1].id, true, "2026-12-03");
    const r = combinarDatos(actual, { ...base, aprendizaje: copia }).datos.aprendizaje!;
    expect(progresoDe(r, L.id)).toMatchObject({ ultima: "2026-12-09", ultimaCorrecta: false, primera: "2026-12-01", intentos: 1 });
    expect(progresoDe(r, LECCIONES[1].id)).toBeDefined();
    expect(combinarAprendizaje(undefined, undefined)).toBeUndefined();
    expect("aprendizaje" in combinarDatos(base, base).datos).toBe(false);
  });
});
