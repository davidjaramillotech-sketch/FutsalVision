import { describe, expect, it } from "vitest";
import { CLAVE, CLAVE_ILEGIBLE, DATOS_VACIOS, crearRepositorioLocal } from "@/domain/almacenamiento";
import { CLAVE_BORRADOR, VERSION_BORRADOR, type BorradorSesion } from "@/domain/borrador";
import {
  CLAVE_PREVIA, FORMATO_COPIA, FORMATO_COPIA_CIFRADA, MAX_BYTES_COPIA, canonico, combinarDatos, crearCopia, deshacerRestauracion, leerCopia, leerPrevia,
  resumirDatos, restaurarCopia, type Copia, type Resumen,
} from "@/domain/copia";
import { generarPlan } from "@/domain/plan";
import type { DatosApp, Perfil, RegistroSesion } from "@/domain/types";

/**
 * Copias de seguridad: formato, lectura estricta, combinación y restauración transaccional.
 * Prioridad: ningún caso inválido ni ningún fallo de escritura puede alterar los datos originales.
 */

const hash: Resumen = async (t) => {
  const r = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(r)].map((b) => b.toString(16).padStart(2, "0")).join("");
};

const perfil: Perfil = {
  nombre: "Dani", posicion: "ala", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false,
  objetivos: ["regate", "tactica"], material: ["balon", "conos"], dias: [1, 3, 5], minutosPorSesion: 30, molestias: ["tobillo"],
  participantesHabituales: { total: 4, porteros: 1 },
};
const registro = (id: string, fecha: string, extra: Partial<RegistroSesion> = {}): RegistroSesion => ({
  id, fecha, modo: "normal", participantes: { total: 4, porteros: 1 },
  items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: true, reps: 4 }, { hecho: false, reps: 4 }] }],
  rpe: 7, fatiga: 2, duracionMin: 30, nota: "ok", ...extra,
});
const completos = (): DatosApp => ({
  version: 1, perfil, plan: generarPlan(perfil, 4, "2026-11-16"),
  registros: [registro("r1", "2026-11-10"), registro("r2", "2026-11-12"), registro("r3", "2026-11-14")],
  evaluaciones: [{ id: "e1", fecha: "2026-11-01", sprint10m: 2.1 }, { id: "e2", fecha: "2026-11-15", toques: 40 }],
  ajustes: { reducirMovimiento: true },
});
const pendiente = (id = "p1"): BorradorSesion => ({
  version: VERSION_BORRADOR, id, fecha: "2026-11-17", modo: "reducido", participantes: { total: 4, porteros: 1 },
  items: [{ ejercicioId: "mov-activacion", series: [{ hecho: true, segundos: 180 }] }, { ejercicioId: "reg-zigzag", series: [{ hecho: false, reps: 4 }] }],
  previstos: [180, null], etapa: "en-curso", ejercicioActual: 1, acumuladoMs: 125_000, minutosPlan: 15, rpe: 6, fatiga: 2, duracion: 15, nota: "",
  creado: 1_700_000_000_000, actualizado: 1_700_000_100_000,
});
const AHORA = "2026-11-17T18:00:00.000Z";
const texto = async (datos = completos(), borrador: BorradorSesion | null = pendiente()) => JSON.stringify(await crearCopia({ datos, sesionPendiente: borrador, ahora: AHORA }, hash));
/** Rehace el hash tras tocar el contenido: simula a quien edita el archivo con intención. */
const rehacer = async (c: Record<string, unknown>) => {
  const cuerpo = { creada: c.creada, datos: c.datos, sesionPendiente: c.sesionPendiente, version: c.version };
  return { ...c, integridad: { algoritmo: "SHA-256", hash: await hash(canonico(cuerpo)) } };
};

/** Almacén en memoria con fallos programables. */
function almacen(inicial: Record<string, string> = {}) {
  const m = new Map(Object.entries(inicial));
  const reglas = { lanza: new Set<string>(), corrompe: new Set<string>(), lanzaAlQuitar: new Set<string>(), lanzaDespues: new Map<string, number>() };
  const escrituras: string[] = [];
  return {
    m, reglas, escrituras,
    getItem: (k: string) => m.get(k) ?? null,
    setItem(k: string, v: string) {
      const restantes = reglas.lanzaDespues.get(k);
      if (reglas.lanza.has(k) || (restantes !== undefined && restantes <= 0)) throw new DOMException("cuota", "QuotaExceededError");
      if (restantes !== undefined) reglas.lanzaDespues.set(k, restantes - 1);
      escrituras.push(k);
      m.set(k, reglas.corrompe.has(k) ? `${v} ` : v);
    },
    removeItem(k: string) {
      if (reglas.lanzaAlQuitar.has(k)) throw new Error("no se puede borrar");
      m.delete(k);
    },
    instantanea: () => JSON.stringify([...m.entries()].filter(([k]) => k !== CLAVE_PREVIA).sort()),
  };
}
const leida = async (d: DatosApp, b: BorradorSesion | null = null) => {
  const r = await leerCopia(await texto(d, b), hash);
  if (!r.ok) throw new Error(r.error);
  return r.copia;
};

describe("copia de seguridad: formato y exportación", () => {
  it("la copia lleva formato, versión, fecha, datos completos, sesión pendiente e integridad SHA-256", async () => {
    const c = JSON.parse(await texto()) as Copia;
    expect(c).toMatchObject({ formato: FORMATO_COPIA, version: 1, creada: AHORA, integridad: { algoritmo: "SHA-256" } });
    expect(c.integridad.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(c.datos.perfil?.nombre).toBe("Dani");
    expect(c.datos.plan?.sesiones.length).toBeGreaterThan(0);
    expect(c.datos.registros.map((r) => r.id)).toEqual(["r1", "r2", "r3"]);
    expect(c.datos.evaluaciones.length).toBe(2);
    expect(c.datos.ajustes.reducirMovimiento).toBe(true);
    expect(c.sesionPendiente?.id).toBe("p1");
    expect(Object.keys(c).sort()).toEqual(["app", "creada", "datos", "formato", "integridad", "sesionPendiente", "version"]);
  });

  it("sin sesión pendiente se exporta `null`", async () => {
    expect((JSON.parse(await texto(completos(), null)) as Copia).sesionPendiente).toBeNull();
  });

  it("ida y vuelta: lo exportado se lee idéntico y con integridad verificada", async () => {
    const r = await leerCopia(await texto(), hash);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(canonico(r.copia.datos)).toBe(canonico(completos()));
      expect(r.copia.sesionPendiente).toEqual(pendiente());
      expect(r.copia).toMatchObject({ origen: "v1", integridad: "verificada", creada: AHORA, duplicadosIgnorados: 0 });
    }
  });

  it("no cuela campos que no son del dominio (sin secretos ni basura) aunque estén en memoria", async () => {
    const sucio = { ...completos(), token: "SECRETO", perfil: { ...perfil, correo: "x@y.z" } } as unknown as DatosApp;
    const t = await texto(sucio);
    expect(t).not.toContain("SECRETO");
    expect(t).not.toContain("x@y.z");
  });

  it("es determinista: mismos datos y fecha, mismo hash", async () => {
    expect(await texto()).toBe(await texto());
  });

  it("una copia con el máximo de datos que admite la app (5000 sesiones, 1000 evaluaciones) cabe en el límite y se vuelve a leer", async () => {
    const muchas = Array.from({ length: 5000 }, (_, i) => registro(`m${i}`, "2026-01-01", { nota: "x".repeat(300) }));
    const evs = Array.from({ length: 1000 }, (_, i) => ({ id: `e${i}`, fecha: "2026-01-01", nota: "y".repeat(100) }));
    const t = await texto({ ...completos(), registros: muchas, evaluaciones: evs }, null);
    expect(t.length, "sin sangrías: el archivo es compacto").toBeLessThan(MAX_BYTES_COPIA);
    expect(t).not.toContain("\n");
    const r = await leerCopia(t, hash);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.copia.datos.registros.length).toBe(5000);
  }, 60_000);

  it("el límite de tamaño solo se aplica al archivo ya descifrado: una copia cifrada grande llega a pedir la contraseña", async () => {
    const cifradoGrande = JSON.stringify({ formato: FORMATO_COPIA_CIFRADA, version: 1, datos: "A".repeat(MAX_BYTES_COPIA + 1000) });
    expect(await leerCopia(cifradoGrande, hash)).toMatchObject({ ok: false, codigo: "cifrada" });
  });

  it("copia vacía (sin datos): también es válida", async () => {
    const r = await leerCopia(await texto(DATOS_VACIOS, null), hash);
    expect(r.ok).toBe(true);
  });
});

describe("copia de seguridad: archivos inválidos (no se importa nada)", () => {
  const casos: [string, () => Promise<string>, string][] = [
    ["archivo vacío", async () => "", "json"],
    ["texto que no es JSON", async () => "esto no es json", "json"],
    ["JSON cortado a la mitad", async () => (await texto()).slice(0, 400), "json"],
    ["JSON que no es un objeto", async () => "[1,2,3]", "formato"],
    ["un objeto cualquiera, sin formato ni versión", async () => JSON.stringify({ hola: "mundo" }), "formato"],
    ["número suelto", async () => "42", "formato"],
    ["otro formato", async () => JSON.stringify({ formato: "otra-app", version: 1 }), "formato"],
    ["versión más nueva", async () => JSON.stringify(await rehacer({ ...JSON.parse(await texto()), version: 2 })), "version"],
    ["versión 0", async () => JSON.stringify(await rehacer({ ...JSON.parse(await texto()), version: 0 })), "formato"],
    ["versión como texto", async () => JSON.stringify(await rehacer({ ...JSON.parse(await texto()), version: "1" })), "formato"],
    ["sin integridad", async () => { const c = JSON.parse(await texto()); delete c.integridad; return JSON.stringify(c); }, "formato"],
    ["hash con formato raro", async () => { const c = JSON.parse(await texto()); c.integridad.hash = "abc"; return JSON.stringify(c); }, "formato"],
    ["algoritmo desconocido", async () => { const c = JSON.parse(await texto()); c.integridad.algoritmo = "MD5"; return JSON.stringify(c); }, "formato"],
    ["fecha de copia inválida", async () => JSON.stringify(await rehacer({ ...JSON.parse(await texto()), creada: "ayer" })), "formato"],
    ["falta la sesión pendiente", async () => { const c = JSON.parse(await texto()); delete c.sesionPendiente; return JSON.stringify(c); }, "formato"],
    ["copia antigua de otra versión", async () => JSON.stringify({ ...completos(), version: 2 }), "version"],
    ["copia cifrada (pide contraseña)", async () => JSON.stringify({ formato: FORMATO_COPIA_CIFRADA, version: 1 }), "cifrada"],
    ["demasiado grande", async () => `{"x":"${"a".repeat(MAX_BYTES_COPIA + 100)}"}`, "tamano"],
  ];
  it.each(casos)("%s", async (_n, hacer, codigo) => {
    const r = await leerCopia(await hacer(), hash);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.codigo).toBe(codigo);
      expect(r.error.length).toBeGreaterThan(10);
    }
  });
});

describe("copia de seguridad: manipulación y contenido inesperado", () => {
  it("cualquier cambio en el contenido sin rehacer la integridad se detecta", async () => {
    const original = JSON.parse(await texto());
    const cambios: [string, (c: Copia) => void][] = [
      ["una sesión", (c) => { c.datos.registros[0].rpe = 1; }],
      ["se borra una sesión", (c) => { c.datos.registros.pop(); }],
      ["el perfil", (c) => { c.datos.perfil!.nombre = "Otro"; }],
      ["la sesión pendiente", (c) => { c.sesionPendiente!.rpe = 9; }],
      ["la fecha", (c) => { c.creada = "2026-11-18T00:00:00.000Z"; }],
      ["el hash", (c) => { c.integridad.hash = "0".repeat(64); }],
      ["un campo desconocido dentro de los datos", (c) => { (c.datos as unknown as Record<string, unknown>).extra = 1; }],
    ];
    for (const [nombre, cambiar] of cambios) {
      const c = structuredClone(original) as Copia;
      cambiar(c);
      const r = await leerCopia(JSON.stringify(c), hash);
      expect(r.ok, nombre).toBe(false);
      if (!r.ok) expect(r.codigo, nombre).toBe("integridad");
    }
  });

  it("con la integridad rehecha, un dato fuera de rango se rechaza igualmente", async () => {
    for (const [nombre, tocar] of [
      ["rpe 99", (c: Copia) => { c.datos.registros[0].rpe = 99; }],
      ["ejercicio inexistente", (c: Copia) => { c.datos.registros[0].items[0].ejercicioId = "no-existe"; }],
      ["fecha imposible", (c: Copia) => { c.datos.registros[0].fecha = "2026-02-31"; }],
      ["más porteros que personas", (c: Copia) => { c.datos.registros[0].participantes = { total: 1, porteros: 2 }; }],
      ["posición inventada", (c: Copia) => { (c.datos.perfil as unknown as { posicion: string }).posicion = "delantero"; }],
      ["nota enorme", (c: Copia) => { c.datos.registros[0].nota = "x".repeat(501); }],
    ] as [string, (c: Copia) => void][]) {
      const c = JSON.parse(await texto()) as Copia;
      tocar(c);
      const r = await leerCopia(JSON.stringify(await rehacer(c as unknown as Record<string, unknown>)), hash);
      expect(r.ok, nombre).toBe(false);
      if (!r.ok) expect(r.codigo, nombre).toBe("contenido");
    }
  });

  it("una sesión pendiente inválida (con la integridad rehecha) rechaza la copia entera", async () => {
    const c = JSON.parse(await texto()) as Copia;
    (c.sesionPendiente as unknown as { items: unknown[] }).items = [];
    const r = await leerCopia(JSON.stringify(await rehacer(c as unknown as Record<string, unknown>)), hash);
    expect(r.ok).toBe(false);
  });

  it("claves de nivel superior desconocidas, también con la integridad rehecha", async () => {
    const c = { ...JSON.parse(await texto()), puertaTrasera: { x: 1 } };
    const r = await leerCopia(JSON.stringify(await rehacer(c)), hash);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.codigo).toBe("contenido");
  });

  it.each(["__proto__", "constructor", "prototype"])("rechaza la clave peligrosa %s en cualquier nivel", async (clave) => {
    const base = await texto();
    const con = base.replace('"datos":', `"datos":{"${clave}":{"polluted":true},"x":0},"zzz":`);
    const r = await leerCopia(con, hash);
    expect(r.ok).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("copia antigua (DatosApp suelto): se acepta, avisando de que no tiene integridad", async () => {
    const r = await leerCopia(JSON.stringify(completos()), hash);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.copia).toMatchObject({ origen: "antigua", integridad: "sin-comprobar", sesionPendiente: null, creada: null });
      expect(r.copia.avisos.join(" ")).toMatch(/sin comprobación de integridad/);
    }
  });

  it("copia antigua con datos inválidos: se rechaza como siempre", async () => {
    const r = await leerCopia(JSON.stringify({ version: 1, perfil: { posicion: "delantero" } }), hash);
    expect(r.ok).toBe(false);
  });
});

describe("copia de seguridad: duplicados", () => {
  it("ids repetidos dentro del archivo: se queda con el primero y lo avisa", async () => {
    const d = completos();
    d.registros.push(registro("r1", "2026-12-01", { nota: "repetida" }));
    d.evaluaciones.push({ id: "e1", fecha: "2026-12-02", toques: 1 });
    const c = await leida(d);
    expect(c.datos.registros.length).toBe(3);
    expect(c.datos.registros.find((r) => r.id === "r1")!.nota).toBe("ok");
    expect(c.datos.evaluaciones.length).toBe(2);
    expect(c.duplicadosIgnorados).toBe(2);
    expect(c.avisos.join(" ")).toMatch(/2 elementos repetidos/);
  });

  it("una sesión pendiente que ya es una sesión terminada no se restaura como pendiente", async () => {
    const r = await leerCopia(await texto(completos(), pendiente("r2")), hash);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.copia.sesionPendiente).toBeNull();
      expect(r.copia.avisos.join(" ")).toMatch(/ya estaba guardada/);
    }
  });

  it("combinar: añade solo lo que falta, conserva perfil, plan y ajustes actuales y ordena por fecha", () => {
    const actual: DatosApp = { ...completos(), perfil: { ...perfil, nombre: "Actual" }, registros: [registro("r2", "2026-11-12"), registro("n1", "2026-11-20")], evaluaciones: [], ajustes: { reducirMovimiento: false } };
    const r = combinarDatos(actual, completos());
    expect(r.datos.registros.map((x) => x.id)).toEqual(["r1", "r2", "r3", "n1"]);
    expect(r).toMatchObject({ nuevosRegistros: 2, nuevasEvaluaciones: 2 });
    expect(r.datos.perfil?.nombre).toBe("Actual");
    expect(r.datos.ajustes.reducirMovimiento).toBe(false);
  });

  it("combinar con datos vacíos toma el perfil y el plan de la copia", () => {
    const r = combinarDatos(DATOS_VACIOS, completos());
    expect(r.datos.perfil?.nombre).toBe("Dani");
    expect(r.datos.plan).not.toBeNull();
  });

  it("combinar dos veces la misma copia no duplica nada (idempotente)", () => {
    const una = combinarDatos(DATOS_VACIOS, completos()).datos;
    const dos = combinarDatos(una, completos());
    expect(dos.nuevosRegistros).toBe(0);
    expect(canonico(dos.datos)).toBe(canonico(una));
  });

  it("combinar se niega a superar el máximo de sesiones", () => {
    const muchas = (n: number, p: string) => Array.from({ length: n }, (_, i) => registro(`${p}${i}`, "2026-01-01"));
    expect(() => combinarDatos({ ...DATOS_VACIOS, registros: muchas(4000, "a") }, { ...DATOS_VACIOS, registros: muchas(1500, "b") })).toThrow(/máximo/);
  });

  it("el resumen cuenta sesiones, evaluaciones, rango de fechas, plan y sesión pendiente", () => {
    expect(resumirDatos(completos(), pendiente())).toEqual({ sesiones: 3, evaluaciones: 2, perfil: "Dani", plan: { semanas: 4, sesiones: completos().plan!.sesiones.length }, desde: "2026-11-10", hasta: "2026-11-14", sesionPendiente: true });
    expect(resumirDatos(DATOS_VACIOS, null)).toMatchObject({ sesiones: 0, perfil: null, plan: null, desde: null, sesionPendiente: false });
  });
});

describe("datos ilegibles: nunca se pierden en silencio", () => {
  it("si lo guardado no es válido, cargar devuelve vacío pero deja una copia aparte byte a byte", () => {
    const a = almacen({ [CLAVE]: JSON.stringify({ ...completos(), registros: [registro("x", "2026-13-45")] }) });
    const original = a.m.get(CLAVE);
    expect(crearRepositorioLocal(a).cargar()).toEqual(DATOS_VACIOS);
    expect(a.m.get(CLAVE_ILEGIBLE)).toBe(original);
    expect(a.m.get(CLAVE), "no se toca lo original").toBe(original);
  });

  it("también con JSON roto o de una versión desconocida, y no se vuelve a escribir si ya está", () => {
    for (const crudo of ["{dañado", JSON.stringify({ version: 2, perfil: null })]) {
      const a = almacen({ [CLAVE]: crudo });
      crearRepositorioLocal(a).cargar();
      crearRepositorioLocal(a).cargar();
      expect(a.m.get(CLAVE_ILEGIBLE)).toBe(crudo);
      expect(a.escrituras.filter((k) => k === CLAVE_ILEGIBLE).length).toBe(1);
    }
  });

  it("datos válidos o ausentes no crean ninguna cuarentena", () => {
    const a = almacen({ [CLAVE]: JSON.stringify(completos()) });
    crearRepositorioLocal(a).cargar();
    crearRepositorioLocal(almacen()).cargar();
    expect(a.m.has(CLAVE_ILEGIBLE)).toBe(false);
  });

  it("si no hay espacio para la cuarentena, cargar no lanza y lo original sigue intacto", () => {
    const a = almacen({ [CLAVE]: "{dañado" });
    a.reglas.lanza.add(CLAVE_ILEGIBLE);
    expect(() => crearRepositorioLocal(a).cargar()).not.toThrow();
    expect(a.m.get(CLAVE)).toBe("{dañado");
  });
});

describe("restauración transaccional", () => {
  const actualDatos = (): DatosApp => ({ ...DATOS_VACIOS, perfil: { ...perfil, nombre: "Actual" }, registros: [registro("a1", "2026-10-01"), registro("a2", "2026-10-02")] });
  const crudoActual = () => JSON.stringify(actualDatos());

  it("reemplazar: escribe los datos de la copia, guarda antes los de ahora byte a byte y verifica", async () => {
    const a = almacen({ [CLAVE]: crudoActual() });
    const r = restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
    expect(r.ok).toBe(true);
    expect(canonico(JSON.parse(a.m.get(CLAVE)!))).toBe(canonico(completos()));
    const previa = leerPrevia(a);
    expect(previa.estado === "ok" && previa.previa.crudoDatos).toBe(crudoActual());
    expect(previa.estado === "ok" && previa.resumen?.sesiones).toBe(2);
  });

  it("sin datos previos (primer uso) también funciona, y deshacer deja el almacén como estaba", async () => {
    const a = almacen();
    expect(restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA }).ok).toBe(true);
    expect(deshacerRestauracion(a, AHORA).ok).toBe(true);
    expect(a.m.has(CLAVE)).toBe(false);
  });

  it("combinar conserva lo que ya tenías y añade lo de la copia", async () => {
    const a = almacen({ [CLAVE]: crudoActual() });
    const r = restaurarCopia(a, { copia: await leida(completos()), modo: "combinar", ahora: AHORA });
    expect(r.ok).toBe(true);
    const guardado = JSON.parse(a.m.get(CLAVE)!) as DatosApp;
    expect(guardado.registros.map((x) => x.id).sort()).toEqual(["a1", "a2", "r1", "r2", "r3"]);
    expect(guardado.perfil?.nombre).toBe("Actual");
  });

  it("restaurar la misma copia dos veces combinando no duplica registros", async () => {
    const a = almacen({ [CLAVE]: crudoActual() });
    const copia = await leida(completos());
    restaurarCopia(a, { copia, modo: "combinar", ahora: AHORA });
    restaurarCopia(a, { copia, modo: "combinar", ahora: AHORA });
    const ids = (JSON.parse(a.m.get(CLAVE)!) as DatosApp).registros.map((x) => x.id);
    expect(ids.length).toBe(new Set(ids).size);
    expect(ids.length).toBe(5);
  });

  describe("sesión pendiente", () => {
    it("la de este dispositivo nunca se pisa", async () => {
      const mia = JSON.stringify(pendiente("mia"));
      const a = almacen({ [CLAVE]: crudoActual(), [CLAVE_BORRADOR]: mia });
      const r = restaurarCopia(a, { copia: await leida(completos(), pendiente("de-la-copia")), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: true, borrador: "conservado" });
      expect(a.m.get(CLAVE_BORRADOR)).toBe(mia);
    });

    it("si no hay ninguna, se recupera la de la copia", async () => {
      const a = almacen({ [CLAVE]: crudoActual() });
      const r = restaurarCopia(a, { copia: await leida(completos(), pendiente("de-la-copia")), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: true, borrador: "restaurado" });
      expect(JSON.parse(a.m.get(CLAVE_BORRADOR)!).id).toBe("de-la-copia");
    });

    it("una pendiente ilegible de este dispositivo se conserva tal cual (no se pierde nada)", async () => {
      const a = almacen({ [CLAVE]: crudoActual(), [CLAVE_BORRADOR]: "{dañado" });
      const r = restaurarCopia(a, { copia: await leida(completos(), pendiente()), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: true, borrador: "ilegible-conservado" });
      expect(a.m.get(CLAVE_BORRADOR)).toBe("{dañado");
    });

    it("sin pendiente en ninguno de los dos lados no se crea ninguna", async () => {
      const a = almacen({ [CLAVE]: crudoActual() });
      restaurarCopia(a, { copia: await leida(completos(), null), modo: "reemplazar", ahora: AHORA });
      expect(a.m.has(CLAVE_BORRADOR)).toBe(false);
    });

    it("si la pendiente de la copia ya es una sesión de los datos resultantes, no se restaura", async () => {
      const d = completos();
      d.registros.push(registro("p1", "2026-11-17"));
      const a = almacen({ [CLAVE]: crudoActual() });
      const r = restaurarCopia(a, { copia: { datos: d, sesionPendiente: pendiente("p1") }, modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: true, borrador: "ninguno" });
      expect(a.m.has(CLAVE_BORRADOR)).toBe(false);
    });
  });

  describe("los fallos no alteran los datos originales", () => {
    const original = () => ({ [CLAVE]: crudoActual(), [CLAVE_BORRADOR]: JSON.stringify(pendiente("mia")), [CLAVE_PREVIA]: JSON.stringify({ version: 1, creada: "2026-01-01T00:00:00.000Z", crudoDatos: null, crudoBorrador: null }) });

    it("sin espacio para la copia automática previa: no se toca nada", async () => {
      const a = almacen(original());
      a.reglas.lanza.add(CLAVE_PREVIA);
      const antes = a.instantanea();
      const r = restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: false, codigo: "espacio", revertido: true });
      expect(a.instantanea()).toBe(antes);
      expect(a.escrituras).not.toContain(CLAVE);
    });

    it("falla la escritura de los datos (cuota): los datos y la sesión pendiente siguen intactos y se recupera la copia previa anterior", async () => {
      const a = almacen(original());
      a.reglas.lanza.add(CLAVE);
      const antes = a.instantanea();
      const previaAntes = a.m.get(CLAVE_PREVIA);
      const r = restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: false, codigo: "escritura", revertido: true });
      expect(a.instantanea()).toBe(antes);
      expect(a.m.get(CLAVE_PREVIA)).toBe(previaAntes);
    });

    it("el navegador guarda algo distinto de lo escrito: se detecta, se revierte y se avisa", async () => {
      const a = almacen(original());
      a.reglas.corrompe.add(CLAVE);
      // Tras la corrupción simulada, la reversión también se corrompería: se lo quitamos justo antes de revertir.
      const base = a.setItem.bind(a);
      let n = 0;
      a.setItem = (k: string, v: string) => { if (k === CLAVE && ++n === 2) a.reglas.corrompe.delete(CLAVE); base(k, v); };
      const antes = a.instantanea();
      const r = restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: false, codigo: "verificacion", revertido: true });
      expect(a.instantanea()).toBe(antes);
    });

    it("si ni la reversión se puede confirmar, lo dice (no afirma que todo está bien)", async () => {
      const a = almacen(original());
      a.reglas.corrompe.add(CLAVE);
      const r = restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: false, codigo: "verificacion", revertido: false });
      expect(r.ok === false && r.error).toMatch(/Descarga ahora una copia/);
      // Los datos originales siguen a salvo en la copia previa NUEVA: no se sustituye por la antigua.
      const p = leerPrevia(a);
      expect(p.estado === "ok" && p.previa.crudoDatos).toBe(crudoActual());
      expect(p.estado === "ok" && p.previa.crudoBorrador).toBe(JSON.stringify(pendiente("mia")));
    });

    it("falla al escribir la sesión pendiente restaurada: se revierte también lo ya escrito", async () => {
      const inicial = { [CLAVE]: crudoActual() };
      const a = almacen(inicial);
      a.reglas.lanza.add(CLAVE_BORRADOR);
      const antes = a.instantanea();
      const r = restaurarCopia(a, { copia: await leida(completos(), pendiente("x")), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: false, codigo: "escritura", revertido: true });
      expect(a.instantanea()).toBe(antes);
    });

    it("el almacenamiento no se puede ni leer: no se toca nada", async () => {
      const a = almacen(original());
      a.getItem = () => { throw new Error("SecurityError"); };
      const r = restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      expect(r).toMatchObject({ ok: false, codigo: "lectura" });
      expect(a.escrituras).toEqual([]);
    });

    it("combinar sobre datos actuales ilegibles se niega y no toca nada", async () => {
      const a = almacen({ [CLAVE]: "{dañado" });
      const r = restaurarCopia(a, { copia: await leida(completos()), modo: "combinar", ahora: AHORA });
      expect(r).toMatchObject({ ok: false, codigo: "actual-ilegible" });
      expect(a.m.get(CLAVE)).toBe("{dañado");
      expect(a.escrituras).toEqual([]);
    });

    it("reemplazar sobre datos ilegibles los conserva byte a byte en la copia previa", async () => {
      const a = almacen({ [CLAVE]: "{dañado pero quizá recuperable" });
      expect(restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA }).ok).toBe(true);
      const p = leerPrevia(a);
      expect(p.estado === "ok" && p.previa.crudoDatos).toBe("{dañado pero quizá recuperable");
      expect(deshacerRestauracion(a, AHORA).ok).toBe(true);
      expect(a.m.get(CLAVE)).toBe("{dañado pero quizá recuperable");
    });

    it("combinar que superaría el máximo no toca nada", async () => {
      const muchas = Array.from({ length: 4900 }, (_, i) => registro(`m${i}`, "2026-01-01"));
      const a = almacen({ [CLAVE]: JSON.stringify({ ...DATOS_VACIOS, registros: muchas }) });
      const antes = a.instantanea();
      const grande = await leida({ ...completos(), registros: Array.from({ length: 300 }, (_, i) => registro(`g${i}`, "2026-01-02")) });
      expect(restaurarCopia(a, { copia: grande, modo: "combinar", ahora: AHORA })).toMatchObject({ ok: false, codigo: "limite" });
      expect(a.instantanea()).toBe(antes);
    });
  });

  describe("deshacer", () => {
    it("vuelve exactamente a lo de antes y guarda lo restaurado, así que se puede volver a deshacer", async () => {
      const a = almacen({ [CLAVE]: crudoActual() });
      restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      const restaurado = a.m.get(CLAVE);
      expect(deshacerRestauracion(a, AHORA).ok).toBe(true);
      expect(a.m.get(CLAVE)).toBe(crudoActual());
      expect(deshacerRestauracion(a, AHORA).ok).toBe(true);
      expect(a.m.get(CLAVE)).toBe(restaurado);
    });

    it("sin copia previa no hace nada", () => {
      const a = almacen({ [CLAVE]: crudoActual() });
      expect(deshacerRestauracion(a, AHORA)).toMatchObject({ ok: false, codigo: "sin-previa" });
      expect(a.m.get(CLAVE)).toBe(crudoActual());
    });

    it("con la copia previa dañada no toca los datos", () => {
      const a = almacen({ [CLAVE]: crudoActual(), [CLAVE_PREVIA]: "{rota" });
      expect(leerPrevia(a).estado).toBe("invalida");
      expect(deshacerRestauracion(a, AHORA).ok).toBe(false);
      expect(a.m.get(CLAVE)).toBe(crudoActual());
    });

    it("si falla al deshacer, los datos actuales siguen intactos", async () => {
      const a = almacen({ [CLAVE]: crudoActual() });
      restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      const restaurado = a.m.get(CLAVE);
      a.reglas.lanza.add(CLAVE);
      expect(deshacerRestauracion(a, AHORA)).toMatchObject({ ok: false, codigo: "escritura", revertido: true });
      expect(a.m.get(CLAVE)).toBe(restaurado);
    });

    it("quita la sesión pendiente que trajo la restauración si sigue sin tocar, y respeta la que ya se esté usando", async () => {
      const a = almacen({ [CLAVE]: crudoActual() });
      restaurarCopia(a, { copia: await leida(completos(), pendiente("de-la-copia")), modo: "reemplazar", ahora: AHORA });
      expect(JSON.parse(a.m.get(CLAVE_BORRADOR)!).id).toBe("de-la-copia");
      expect(deshacerRestauracion(a, AHORA).ok).toBe(true);
      expect(a.m.has(CLAVE_BORRADOR), "la pendiente restaurada ya no corresponde a los datos de antes").toBe(false);

      const b = almacen({ [CLAVE]: crudoActual() });
      restaurarCopia(b, { copia: await leida(completos(), pendiente("de-la-copia")), modo: "reemplazar", ahora: AHORA });
      const enUso = JSON.stringify({ ...pendiente("de-la-copia"), acumuladoMs: 999_000 }); // la persona ya la ha seguido usando
      b.m.set(CLAVE_BORRADOR, enUso);
      deshacerRestauracion(b, AHORA);
      expect(b.m.get(CLAVE_BORRADOR)).toBe(enUso);
    });

    it("tras deshacer, la copia previa es de tipo «deshacer» (no se confunde con la de la restauración)", async () => {
      const a = almacen({ [CLAVE]: crudoActual() });
      restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      const p1 = leerPrevia(a);
      expect(p1.estado === "ok" && p1.previa.origen).toBe("restauracion");
      deshacerRestauracion(a, AHORA);
      const p2 = leerPrevia(a);
      expect(p2.estado === "ok" && p2.previa.origen).toBe("deshacer");
    });

    it("no pisa una sesión pendiente que ya exista", async () => {
      const a = almacen({ [CLAVE]: crudoActual(), [CLAVE_BORRADOR]: JSON.stringify(pendiente("antes")) });
      restaurarCopia(a, { copia: await leida(completos()), modo: "reemplazar", ahora: AHORA });
      a.m.delete(CLAVE_BORRADOR);
      a.m.set(CLAVE_BORRADOR, JSON.stringify(pendiente("ahora")));
      deshacerRestauracion(a, AHORA);
      expect(JSON.parse(a.m.get(CLAVE_BORRADOR)!).id).toBe("ahora");
    });
  });
});
