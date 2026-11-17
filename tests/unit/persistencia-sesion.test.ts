import { describe, expect, it } from "vitest";
import { CLAVE_BORRADOR, VERSION_BORRADOR, crearRepositorioBorrador, validarBorrador, type BorradorSesion } from "@/domain/borrador";
import { MAX_MS_SESION, cronometroNuevo, formatoReloj, pausar, reanudar, restaurar, transcurridoMs } from "@/domain/cronometro";
import { CLAVE, DATOS_VACIOS, crearRepositorioLocal, validarDatos } from "@/domain/almacenamiento";

/**
 * Persistencia de la sesión en curso: cronómetro, validación del borrador y repositorio.
 * Usa un almacén en memoria con la misma forma que localStorage.
 */

function almacenEnMemoria(opciones: { falloAlEscribir?: boolean; falloAlLeer?: boolean } = {}) {
  const datos = new Map<string, string>();
  return {
    datos,
    getItem(k: string) {
      if (opciones.falloAlLeer) throw new Error("SecurityError");
      return datos.get(k) ?? null;
    },
    setItem(k: string, v: string) {
      if (opciones.falloAlEscribir) throw new DOMException("cuota", "QuotaExceededError");
      datos.set(k, v);
    },
    removeItem(k: string) {
      datos.delete(k);
    },
  };
}

const borrador = (cambios: Partial<BorradorSesion> = {}): BorradorSesion => ({
  version: VERSION_BORRADOR,
  id: "sesion-1",
  fecha: "2026-11-17",
  planId: "plan-1",
  modo: "reducido",
  participantes: { total: 4, porteros: 1 },
  items: [
    { ejercicioId: "mov-activacion", series: [{ hecho: true, segundos: 180 }] },
    { ejercicioId: "reg-zigzag", series: [{ hecho: true, reps: 4 }, { hecho: false, reps: 4 }] },
    { ejercicioId: "mov-vuelta-calma", series: [{ hecho: false, segundos: 120 }] },
  ],
  previstos: [180, null, 120],
  etapa: "en-curso",
  ejercicioActual: 1,
  acumuladoMs: 754_000,
  minutosPlan: 15,
  rpe: 7,
  fatiga: 3,
  duracion: 15,
  nota: "Me duele un poco el tobillo",
  creado: 1_700_000_000_000,
  actualizado: 1_700_000_900_000,
  ...cambios,
});

describe("cronómetro de la sesión", () => {
  it("acumula solo mientras está en marcha", () => {
    let c = cronometroNuevo(1_000);
    expect(transcurridoMs(c, 61_000)).toBe(60_000);
    c = pausar(c, 61_000);
    expect(transcurridoMs(c, 10_000_000)).toBe(60_000); // en pausa no avanza
    c = reanudar(c, 100_000);
    expect(transcurridoMs(c, 130_000)).toBe(90_000);
  });

  it("pausar y reanudar dos veces seguidas no altera el tiempo", () => {
    const c = pausar(cronometroNuevo(0), 5_000);
    expect(pausar(c, 99_000)).toEqual(c);
    const r = reanudar(c, 10_000);
    expect(reanudar(r, 50_000)).toEqual(r);
  });

  it("al restaurar vuelve en pausa y NO suma el tiempo con la página cerrada", () => {
    const antesDeCerrar = pausar(cronometroNuevo(0), 12 * 60_000); // 12 min de trabajo
    const guardado = transcurridoMs(antesDeCerrar, 12 * 60_000);
    const alVolverHorasDespues = restaurar(guardado);
    expect(alVolverHorasDespues.desde).toBeNull();
    expect(transcurridoMs(alVolverHorasDespues, 12 * 60_000 + 5 * 3_600_000)).toBe(12 * 60_000);
    // Y al reanudar sigue desde donde estaba.
    const seguir = reanudar(alVolverHorasDespues, 20_000_000);
    expect(transcurridoMs(seguir, 20_000_000 + 30_000)).toBe(12 * 60_000 + 30_000);
  });

  it("un reloj que retrocede no resta tiempo y el total tiene tope", () => {
    expect(transcurridoMs({ acumuladoMs: 5_000, desde: 100_000 }, 50_000)).toBe(5_000);
    expect(transcurridoMs({ acumuladoMs: 0, desde: 0 }, 10 * MAX_MS_SESION)).toBe(MAX_MS_SESION);
    expect(restaurar(-5).acumuladoMs).toBe(0);
    expect(restaurar(Number.MAX_SAFE_INTEGER).acumuladoMs).toBe(MAX_MS_SESION);
  });

  it("da formato de reloj", () => {
    expect(formatoReloj(0)).toBe("00:00");
    expect(formatoReloj(61_000)).toBe("01:01");
    expect(formatoReloj(3_725_000)).toBe("1:02:05");
    expect(formatoReloj(-100)).toBe("00:00");
  });
});

describe("borrador de sesión: validación", () => {
  it("acepta un borrador completo y conserva cada campo", () => {
    const r = validarBorrador(JSON.parse(JSON.stringify(borrador())));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.borrador).toEqual(borrador());
  });

  it("descarta campos desconocidos", () => {
    const r = validarBorrador({ ...borrador(), puerta: "trasera", items: borrador().items.map((i) => ({ ...i, extra: 1 })) });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(JSON.stringify(r.borrador)).not.toContain("puerta");
      expect(JSON.stringify(r.borrador)).not.toContain("extra");
    }
  });

  it.each([
    ["una versión desconocida", { version: 2 }],
    ["sin id", { id: "" }],
    ["un modo inventado", { modo: "turbo" }],
    ["fecha imposible", { fecha: "2026-02-31" }],
    ["más porteros que personas", { participantes: { total: 1, porteros: 2 } }],
    ["participantes fuera de rango", { participantes: { total: 99, porteros: 0 } }],
    ["un ejercicio que no existe", { items: [{ ejercicioId: "no-existe", series: [{ hecho: true }] }], previstos: [null] }],
    ["sin ejercicios", { items: [], previstos: [] }],
    ["previstos de otra longitud", { previstos: [180] }],
    ["etapa desconocida", { etapa: "guardada" }],
    ["tiempo negativo", { acumuladoMs: -1 }],
    ["tiempo absurdo", { acumuladoMs: MAX_MS_SESION + 1 }],
    ["esfuerzo fuera de 1-10", { rpe: 11 }],
    ["fatiga fuera de 1-5", { fatiga: 0 }],
    ["nota demasiado larga", { nota: "x".repeat(501) }],
    ["tiempo no numérico", { acumuladoMs: "12" }],
  ])("rechaza %s", (_, cambios) => {
    expect(validarBorrador({ ...borrador(), ...cambios }).ok).toBe(false);
  });

  it.each([null, undefined, 7, "texto", [], true])("rechaza %s como borrador", (x) => {
    expect(validarBorrador(x).ok).toBe(false);
  });

  it("acota el ejercicio actual al número de ejercicios", () => {
    const r = validarBorrador({ ...borrador(), ejercicioActual: 25 });
    expect(r.ok && r.borrador.ejercicioActual).toBe(2);
  });
});

describe("borrador de sesión: repositorio", () => {
  it("guarda, lee y descarta sin tocar el historial", () => {
    const almacen = almacenEnMemoria();
    const repoDatos = crearRepositorioLocal(almacen);
    repoDatos.guardar({ ...DATOS_VACIOS, registros: [] });
    const antes = almacen.datos.get(CLAVE);

    const repo = crearRepositorioBorrador(almacen);
    expect(repo.leer()).toEqual({ estado: "ninguno" });
    expect(repo.guardar(borrador())).toBeNull();
    expect(repo.leer()).toEqual({ estado: "ok", borrador: borrador() });
    repo.descartar();
    expect(repo.leer()).toEqual({ estado: "ninguno" });
    expect(almacen.datos.get(CLAVE)).toBe(antes);
    expect(CLAVE_BORRADOR).not.toBe(CLAVE);
  });

  it("guardar de nuevo la misma sesión la sustituye (no la duplica)", () => {
    const almacen = almacenEnMemoria();
    const repo = crearRepositorioBorrador(almacen);
    repo.guardar(borrador());
    repo.guardar(borrador({ acumuladoMs: 900_000 }));
    expect(almacen.datos.size).toBe(1);
    const l = repo.leer();
    expect(l.estado === "ok" && l.borrador.acumuladoMs).toBe(900_000);
  });

  it("JSON dañado o datos inválidos se informan como inválidos, sin lanzar", () => {
    const almacen = almacenEnMemoria();
    const repo = crearRepositorioBorrador(almacen);
    almacen.datos.set(CLAVE_BORRADOR, "{no es json");
    expect(repo.leer().estado).toBe("invalido");
    almacen.datos.set(CLAVE_BORRADOR, JSON.stringify({ ...borrador(), version: 99 }));
    const l = repo.leer();
    expect(l.estado).toBe("invalido");
    // No se borra solo: el dato dañado sigue ahí hasta que alguien lo sustituya o lo descarte.
    expect(almacen.datos.has(CLAVE_BORRADOR)).toBe(true);
  });

  it("si el almacenamiento falla al escribir, devuelve un aviso y no lanza", () => {
    const repo = crearRepositorioBorrador(almacenEnMemoria({ falloAlEscribir: true }));
    expect(repo.guardar(borrador())).toMatch(/se perderá/);
  });

  it("si el almacenamiento falla al leer, no hay sesión pendiente y no lanza", () => {
    const repo = crearRepositorioBorrador(almacenEnMemoria({ falloAlLeer: true }));
    expect(repo.leer()).toEqual({ estado: "ninguno" });
  });
});

describe("borrador de sesión: el historial y la exportación no cambian", () => {
  it("validarDatos no conoce el borrador y lo ignora si llega dentro de un archivo importado", () => {
    const r = validarDatos({ ...DATOS_VACIOS, sesionEnCurso: borrador() });
    expect(r.ok).toBe(true);
    if (r.ok) expect(JSON.stringify(r.datos)).not.toContain("sesion-1");
  });

  it("el registro final usa el id del borrador: guardar dos veces no duplica", () => {
    const b = borrador();
    const registro = {
      id: b.id,
      fecha: b.fecha,
      modo: b.modo,
      participantes: b.participantes,
      items: b.items,
      rpe: b.rpe,
      fatiga: b.fatiga,
      duracionMin: b.duracion,
    };
    const añadir = (registros: { id: string }[]) => [...registros.filter((r) => r.id !== registro.id), registro];
    expect(añadir(añadir([])).length).toBe(1);
    const datos = validarDatos({ ...DATOS_VACIOS, registros: añadir(añadir([])) });
    expect(datos.ok && datos.datos.registros.length).toBe(1);
  });
});
