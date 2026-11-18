import { describe, expect, it } from "vitest";
import { FORMATO_COPIA_CIFRADA, crearCopia, leerCopia } from "@/domain/copia";
import { DATOS_VACIOS } from "@/domain/almacenamiento";
import type { DatosApp } from "@/domain/types";
import {
  CLAVE_RESPALDO, fechaLocal, RESPALDO_INICIAL, TEXTO_AVISO_COPIA, cambiarRecordatorio, crearRepositorioRespaldo, diasDesde, marcarCopia, motivoAviso,
  posponerAviso, validarRespaldo, type ConfigRespaldo,
} from "@/domain/respaldo";
import { ErrorCifrado, ITERACIONES, MIN_CONTRASENA, cifrarTexto, descifrarTexto, sha256Hex } from "@/lib/cifrado";
import { abrirCopia } from "@/lib/copias";
import type { RegistroSesion } from "@/domain/types";

describe("recordatorios de copia de seguridad", () => {
  const conDatos = { registros: [{} as never], plan: null };
  const config = (c: Partial<ConfigRespaldo> = {}): ConfigRespaldo => ({ ...RESPALDO_INICIAL, ...c });

  it("el texto del aviso es el pedido, sin prometer la nube", () => {
    expect(TEXTO_AVISO_COPIA).toBe("Tus entrenamientos y tu progreso se guardan en este dispositivo. Crea una copia de seguridad para evitar perderlos.");
    expect(TEXTO_AVISO_COPIA).not.toMatch(/nube|sincroniz|servidor/i);
  });

  it.each([
    ["no hay nada que perder", { registros: [], plan: null }, config(), "2026-11-17", null],
    ["hay sesiones y nunca se hizo copia", conDatos, config(), "2026-11-17", "nunca"],
    ["hay un plan y nunca se hizo copia", { registros: [], plan: {} as never }, config(), "2026-11-17", "nunca"],
    ["copia de ayer y recordatorio de 14 días", conDatos, config({ ultimaCopia: new Date(2026, 10, 16, 10).toISOString() }), "2026-11-17", null],
    ["copia de hace 14 días justos", conDatos, config({ ultimaCopia: new Date(2026, 10, 3, 10).toISOString() }), "2026-11-17", "vencido"],
    ["copia de hace 13 días", conDatos, config({ ultimaCopia: new Date(2026, 10, 4, 10).toISOString() }), "2026-11-17", null],
    ["recordatorio desactivado, aunque nunca se hizo copia", conDatos, config({ recordatorioDias: 0 }), "2026-11-17", null],
    ["pospuesto hasta mañana", conDatos, config({ posponerHasta: "2026-11-18" }), "2026-11-17", null],
    ["pospuesto hasta hoy (ya vuelve a avisar)", conDatos, config({ posponerHasta: "2026-11-17" }), "2026-11-17", "nunca"],
    ["recordatorio semanal y copia de hace 8 días", conDatos, config({ recordatorioDias: 7, ultimaCopia: new Date(2026, 10, 9, 12).toISOString() }), "2026-11-17", "vencido"],
  ] as [string, Pick<DatosApp, "registros" | "plan">, ConfigRespaldo, string, string | null][])("%s", (_n, datos, c, hoy, esperado) => {
    expect(motivoAviso(c, datos, hoy)).toBe(esperado);
  });

  // Las fechas se construyen en hora LOCAL y se guardan en UTC, como hace la app: el resultado no depende de la zona del equipo.
  const local = (a: number, m: number, d: number, h = 12, mi = 0) => new Date(a, m - 1, d, h, mi).toISOString();

  it("diasDesde cuenta días de calendario LOCALES (cruza meses y años)", () => {
    expect(diasDesde(local(2026, 11, 17, 23, 59), "2026-11-17")).toBe(0);
    expect(diasDesde(local(2026, 10, 31, 1, 0), "2026-11-01")).toBe(1);
    expect(diasDesde(local(2025, 12, 31), "2026-01-01")).toBe(1);
    expect(diasDesde(local(2026, 2, 28), "2026-03-01")).toBe(1);
  });

  it("una copia hecha a las 00:30 o a las 23:30 locales cuenta como de hoy: ni «ayer» ni días negativos", () => {
    expect(diasDesde(local(2026, 11, 17, 0, 30), "2026-11-17")).toBe(0);
    expect(diasDesde(local(2026, 11, 17, 23, 30), "2026-11-17")).toBe(0);
    expect(fechaLocal(local(2026, 11, 17, 0, 30))).toBe("2026-11-17");
    expect(fechaLocal(local(2026, 11, 17, 23, 30))).toBe("2026-11-17");
  });

  it("marcar una copia anula el aplazamiento; cambiar el recordatorio también", () => {
    const c = marcarCopia(config({ posponerHasta: "2026-12-01" }), "2026-11-17T10:00:00.000Z", 12);
    expect(c).toMatchObject({ ultimaCopia: "2026-11-17T10:00:00.000Z", sesionesEnUltimaCopia: 12, posponerHasta: null });
    expect(cambiarRecordatorio(config({ posponerHasta: "2026-12-01" }), 30)).toMatchObject({ recordatorioDias: 30, posponerHasta: null });
    expect(posponerAviso(config(), "2026-11-24").posponerHasta).toBe("2026-11-24");
  });

  it("una configuración guardada rara vuelve a los valores iniciales sin lanzar", () => {
    for (const x of [null, undefined, 7, "x", [], {}, { version: 2 }, { version: 1, recordatorioDias: 99, ultimaCopia: "ayer", sesionesEnUltimaCopia: -4, posponerHasta: "mañana" }]) {
      const c = validarRespaldo(x);
      expect(c.version).toBe(1);
      expect([0, 7, 14, 30]).toContain(c.recordatorioDias);
      expect(c.ultimaCopia).toBeNull();
      expect(c.posponerHasta).toBeNull();
    }
  });

  it("el repositorio guarda, lee y avisa si el navegador no deja escribir", () => {
    const m = new Map<string, string>();
    const repo = crearRepositorioRespaldo({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) });
    expect(repo.leer()).toEqual(RESPALDO_INICIAL);
    expect(repo.guardar(marcarCopia(RESPALDO_INICIAL, "2026-11-17T10:00:00.000Z", 3))).toBe(true);
    expect(repo.leer().sesionesEnUltimaCopia).toBe(3);
    m.set(CLAVE_RESPALDO, "{rota");
    expect(repo.leer()).toEqual(RESPALDO_INICIAL);
    const sinEspacio = crearRepositorioRespaldo({ getItem: () => null, setItem: () => { throw new Error("cuota"); }, removeItem: () => undefined });
    expect(sinEspacio.guardar(RESPALDO_INICIAL)).toBe(false);
  });
});

describe("cifrado opcional de la copia (AES-GCM con clave PBKDF2)", () => {
  const CLAVE_BUENA = "una contraseña larga";

  it("sha256Hex da el resultado estándar", async () => {
    expect(await sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(await sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  });

  it("ida y vuelta, con acentos y texto largo", async () => {
    const texto = JSON.stringify({ nota: "Dolía el tobillo, ñandú ✓", x: "y".repeat(200_000) });
    const c = await cifrarTexto(texto, CLAVE_BUENA);
    expect(c).toMatchObject({ formato: FORMATO_COPIA_CIFRADA, version: 1, kdf: { nombre: "PBKDF2", hash: "SHA-256", iteraciones: ITERACIONES }, cifrado: { nombre: "AES-GCM" } });
    expect(JSON.stringify(c)).not.toContain("tobillo");
    expect(await descifrarTexto(JSON.parse(JSON.stringify(c)), CLAVE_BUENA)).toBe(texto);
  }, 30_000);

  it("cada cifrado usa sal e IV nuevos (mismo texto, mismo secreto, distinto resultado)", async () => {
    const a = await cifrarTexto("hola", CLAVE_BUENA);
    const b = await cifrarTexto("hola", CLAVE_BUENA);
    expect(a.kdf.sal).not.toBe(b.kdf.sal);
    expect(a.cifrado.iv).not.toBe(b.cifrado.iv);
    expect(a.datos).not.toBe(b.datos);
  }, 30_000);

  it("contraseña incorrecta, datos alterados y cabecera alterada fallan igual y no devuelven nada", async () => {
    const c = await cifrarTexto("secreto", CLAVE_BUENA);
    await expect(descifrarTexto(c, "otra contraseña distinta")).rejects.toMatchObject({ codigo: "contrasena" });
    const bytes = Uint8Array.from(atob(c.datos), (ch) => ch.charCodeAt(0));
    bytes[0] ^= 1;
    const alterado = { ...c, datos: btoa(String.fromCharCode(...bytes)) };
    await expect(descifrarTexto(alterado, CLAVE_BUENA)).rejects.toMatchObject({ codigo: "contrasena" });
    await expect(descifrarTexto({ ...c, kdf: { ...c.kdf, iteraciones: ITERACIONES + 1 } }, CLAVE_BUENA)).rejects.toBeInstanceOf(ErrorCifrado);
  }, 60_000);

  it("la contraseña se normaliza (NFKC): una «ñ» escrita de dos formas abre la misma copia", async () => {
    const compuesta = "contrase\u00F1a larga";
    const descompuesta = compuesta.normalize("NFD"); // la ñ como n + tilde
    expect(descompuesta).not.toBe(compuesta);
    const c = await cifrarTexto("secreto", compuesta);
    expect(await descifrarTexto(c, descompuesta)).toBe("secreto");
  }, 30_000);

  it("rechaza contraseñas cortas al cifrar", async () => {
    await expect(cifrarTexto("x", "corta")).rejects.toMatchObject({ codigo: "contrasena" });
    expect(MIN_CONTRASENA).toBeGreaterThanOrEqual(8);
  });

  it("una cabecera maliciosa no se obedece: iteraciones absurdas, tamaños, formato y base64 inválido", async () => {
    const c = await cifrarTexto("x", CLAVE_BUENA);
    const malos: unknown[] = [
      null, 7, "texto", {},
      { ...c, version: 2 },
      { ...c, kdf: { ...c.kdf, iteraciones: 1_000_000_000 } }, // no puede bloquear el navegador
      { ...c, kdf: { ...c.kdf, iteraciones: 1 } },
      { ...c, kdf: { ...c.kdf, nombre: "scrypt" } },
      { ...c, kdf: { ...c.kdf, sal: "AAAA" } },
      { ...c, cifrado: { ...c.cifrado, iv: "!!!" } },
      { ...c, cifrado: { ...c.cifrado, nombre: "AES-CBC" } },
      { ...c, datos: 12 },
      { ...c, datos: "no es base64 §" },
    ];
    const t0 = Date.now();
    for (const malo of malos) await expect(descifrarTexto(malo, CLAVE_BUENA)).rejects.toBeInstanceOf(ErrorCifrado);
    expect(Date.now() - t0, "las cabeceras inválidas se rechazan sin derivar claves").toBeLessThan(5000);
  }, 30_000);

  it("una copia cifrada con los datos al máximo de la app (5000 sesiones con notas de 500 caracteres) se exporta y se vuelve a abrir", async () => {
    const registro = (i: number): RegistroSesion => ({
      id: `m${i}`, fecha: "2026-01-01", modo: "normal", participantes: { total: 4, porteros: 1 },
      items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: true, reps: 4 }, { hecho: false, reps: 4 }] }],
      rpe: 7, fatiga: 2, duracionMin: 30, nota: "n".repeat(500),
    });
    const datos: DatosApp = { ...DATOS_VACIOS, registros: Array.from({ length: 5000 }, (_, i) => registro(i)), evaluaciones: Array.from({ length: 1000 }, (_, i) => ({ id: `e${i}`, fecha: "2026-01-01", nota: "y".repeat(500) })) };
    const copia = await crearCopia({ datos, sesionPendiente: null, ahora: "2026-11-17T10:00:00.000Z" }, sha256Hex);
    const plano = JSON.stringify(copia);
    expect(plano.length, "datos al máximo: varios MB").toBeGreaterThan(3_000_000);
    const cifrada = JSON.stringify(await cifrarTexto(plano, CLAVE_BUENA));
    expect(cifrada.length).toBeGreaterThan(plano.length); // base64: ocupa ~1,33 veces más
    // El flujo real de la app: leer el archivo cifrado, pedir la contraseña, descifrar y validar con su integridad.
    expect(await abrirCopia(cifrada)).toMatchObject({ ok: false, codigo: "cifrada" });
    const mal = await abrirCopia(cifrada, "contraseña equivocada");
    expect(mal).toMatchObject({ ok: false, codigo: "contrasena" });
    const bien = await abrirCopia(cifrada, CLAVE_BUENA);
    expect(bien.ok).toBe(true);
    if (bien.ok) {
      expect(bien.copia.datos.registros.length).toBe(5000);
      expect(bien.copia.datos.evaluaciones.length).toBe(1000);
      expect(bien.copia.integridad).toBe("verificada");
    }
  }, 120_000);

  it("una copia de seguridad completa cifrada se descifra y se lee con su integridad verificada", async () => {
    const copia = await crearCopia({ datos: DATOS_VACIOS, sesionPendiente: null, ahora: "2026-11-17T10:00:00.000Z" }, sha256Hex);
    const texto = JSON.stringify(copia);
    const cifrada = await cifrarTexto(texto, CLAVE_BUENA);
    // Leer el archivo cifrado directamente avisa de que hace falta la contraseña.
    expect(await leerCopia(JSON.stringify(cifrada), sha256Hex)).toMatchObject({ ok: false, codigo: "cifrada" });
    const plano = await descifrarTexto(cifrada, CLAVE_BUENA);
    expect(await leerCopia(plano, sha256Hex)).toMatchObject({ ok: true, copia: { integridad: "verificada" } });
  }, 30_000);
});
