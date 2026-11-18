import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { canonico, crearCopia } from "../../src/domain/copia";
import { generarPlan } from "../../src/domain/plan";

/**
 * Copias de seguridad: exportar, restaurar, avisos y estado del almacenamiento. Cada prueba corre en un
 * contexto de navegador nuevo con datos sembrados: nunca toca datos reales. Prioridad que se vigila en todas:
 * ningún error de exportación, restauración o actualización borra el historial, la sesión pendiente ni el progreso.
 */

const CLAVE = "futsal-vision:v1";
const CLAVE_BORRADOR = "futsal-vision:sesion-en-curso";
const CLAVE_PREVIA = "futsal-vision:copia-previa";
const CLAVE_RESPALDO = "futsal-vision:respaldo";
const CLAVE_ILEGIBLE = "futsal-vision:v1:ilegible";

const perfil = {
  nombre: "Dani", posicion: "ala", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false,
  objetivos: ["regate", "tactica"], material: ["balon", "conos", "pared", "porteria"], dias: [1, 3, 5], minutosPorSesion: 30,
  molestias: ["tobillo"], participantesHabituales: { total: 4, porteros: 1 },
};
const registro = (id: string, fecha: string) => ({
  id, fecha, modo: "normal", participantes: { total: 4, porteros: 1 },
  items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: true, reps: 4 }, { hecho: false, reps: 4 }] }],
  rpe: 7, fatiga: 2, duracionMin: 30, nota: `Nota de ${id}`,
});
const datosCompletos = () => ({
  version: 1, perfil, plan: generarPlan(perfil as never, 4, "2026-11-16"),
  registros: [registro("r1", "2026-11-10"), registro("r2", "2026-11-12"), registro("r3", "2026-11-14")],
  evaluaciones: [{ id: "e1", fecha: "2026-11-01", sprint10m: 2.1 }, { id: "e2", fecha: "2026-11-15", toques: 40 }],
  ajustes: { reducirMovimiento: false },
});
const datosOtros = () => ({
  version: 1, perfil: { ...perfil, nombre: "Actual" }, plan: null,
  registros: [registro("a1", "2026-10-01"), registro("a2", "2026-10-02")],
  evaluaciones: [], ajustes: { reducirMovimiento: false },
});
const borrador = (id: string) => ({
  version: 1, id, fecha: "2026-11-17", modo: "reducido", participantes: { total: 4, porteros: 1 },
  items: [{ ejercicioId: "mov-activacion", series: [{ hecho: true, segundos: 180 }] }, { ejercicioId: "reg-zigzag", series: [{ hecho: false, reps: 4 }] }],
  previstos: [180, null], etapa: "en-curso", ejercicioActual: 1, acumuladoMs: 125_000, minutosPlan: 15, rpe: 6, fatiga: 2, duracion: 15, nota: "",
  creado: 1_700_000_000_000, actualizado: 1_700_000_100_000,
});

const hash = async (t: string) => createHash("sha256").update(t).digest("hex");
const textoCopia = async (datos: unknown, sesionPendiente: unknown = null, ahora = "2026-11-17T10:00:00.000Z") =>
  JSON.stringify(await crearCopia({ datos: datos as never, sesionPendiente: sesionPendiente as never, ahora }, hash));
const rehacer = async (c: Record<string, unknown>) => ({ ...c, integridad: { algoritmo: "SHA-256", hash: await hash(canonico({ creada: c.creada, datos: c.datos, sesionPendiente: c.sesionPendiente, version: c.version })) } });

async function sembrar(page: Page, datos: unknown, extra: Record<string, unknown> = {}) {
  await page.addInitScript(
    ([entradas]) => { for (const [k, v] of entradas) if (!window.localStorage.getItem(k)) window.localStorage.setItem(k, v); },
    [[[CLAVE, JSON.stringify(datos)], ...Object.entries(extra).map(([k, v]) => [k, JSON.stringify(v)])]] as [[string, string][]],
  );
}
const leer = (page: Page, clave: string) => page.evaluate((c) => window.localStorage.getItem(c), clave);
const subir = (page: Page, nombre: string, contenido: string) =>
  page.getByLabel("Archivo con una copia de Futsal Vision").setInputFiles({ name: nombre, mimeType: "application/json", buffer: Buffer.from(contenido) });
const chip = (page: Page, texto: string) => page.locator("label").filter({ hasText: new RegExp(`^${texto}$`) });
const dialogo = (page: Page, nombre: string) => page.getByRole("dialog", { name: nombre });
const vistaPrevia = (page: Page) => dialogo(page, "¿Restaurar esta copia?");
async function descargar(page: Page) {
  const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descargar una copia" }).click()]);
  return { nombre: d.suggestedFilename(), texto: await readFile((await d.path())!, "utf8") };
}
async function esperarSW(page: Page) {
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
}
const vaciarCacheHttp = async (page: Page, context: BrowserContext) => { const c = await context.newCDPSession(page); await c.send("Network.clearBrowserCache"); await c.detach(); };

test.describe("exportar", () => {
  test("la copia incluye todo lo que existe, con formato versionado e integridad correcta, y no cambia los datos", async ({ page }) => {
    await sembrar(page, datosCompletos(), { [CLAVE_BORRADOR]: borrador("p1") });
    await page.goto("/ajustes");
    const antes = { datos: await leer(page, CLAVE), borrador: await leer(page, CLAVE_BORRADOR) };
    const { nombre, texto } = await descargar(page);
    expect(nombre).toMatch(/^futsal-vision-\d{4}-\d{2}-\d{2}\.json$/);
    const c = JSON.parse(texto);
    expect(c).toMatchObject({ formato: "futsal-vision-copia", version: 1, integridad: { algoritmo: "SHA-256" } });
    expect(Object.keys(c).sort()).toEqual(["app", "creada", "datos", "formato", "integridad", "sesionPendiente", "version"]);
    expect(c.datos.perfil.nombre).toBe("Dani");
    expect(c.datos.plan.semanas).toBe(4);
    expect(c.datos.registros.map((r: { id: string }) => r.id)).toEqual(["r1", "r2", "r3"]);
    expect(c.datos.evaluaciones.length).toBe(2);
    expect(c.sesionPendiente.id).toBe("p1");
    expect(c.integridad.hash).toBe(await hash(canonico({ creada: c.creada, datos: c.datos, sesionPendiente: c.sesionPendiente, version: c.version })));
    expect(texto).not.toMatch(/token|password|secret/i);
    await expect(page.getByText(/Copia descargada: 3 sesiones y tu sesión en curso/)).toBeVisible();
    expect(await leer(page, CLAVE), "exportar no toca los datos").toBe(antes.datos);
    expect(await leer(page, CLAVE_BORRADOR), "ni la sesión en curso").toBe(antes.borrador);
  });

  test("anota la fecha de la última copia y la muestra en el estado de los datos", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/ajustes");
    await expect(page.getByText("Todavía no has creado ninguna desde este dispositivo.")).toBeVisible();
    await descargar(page);
    await expect(page.getByText(/\(hoy\), con 3 sesiones/)).toBeVisible();
    expect(JSON.parse((await leer(page, CLAVE_RESPALDO)) ?? "{}")).toMatchObject({ sesionesEnUltimaCopia: 3 });
  });

  test("exportar con una sesión en curso no la altera ni detiene su cronómetro", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/entrenar");
    await page.getByRole("button", { name: "Empezar sesión" }).click();
    await page.getByRole("checkbox").first().check();
    await page.goto("/ajustes"); // al salir de la sesión se guarda el avance (pagehide): se mide después, no antes
    const antes = await leer(page, CLAVE_BORRADOR);
    expect(antes).not.toBeNull();
    const { texto } = await descargar(page);
    expect(JSON.parse(texto).sesionPendiente.items[0].series[0].hecho).toBe(true);
    expect(await leer(page, CLAVE_BORRADOR)).toBe(antes);
  });

  test("copia cifrada: no deja texto legible, pide la contraseña y rechaza las incorrectas sin tocar los datos", async ({ page }) => {
    test.setTimeout(90_000);
    await sembrar(page, datosCompletos());
    await page.goto("/ajustes");
    await chip(page, "Proteger con contraseña").click();
    await page.getByRole("button", { name: "Descargar una copia" }).click();
    await expect(page.getByText(/al menos 8 caracteres/).first()).toBeVisible(); // contraseña vacía
    await page.getByLabel("Contraseña de la copia", { exact: true }).fill("corta");
    await page.getByRole("button", { name: "Descargar una copia" }).click();
    await expect(page.getByText(/al menos 8 caracteres/).first()).toBeVisible();
    await page.getByLabel("Contraseña de la copia", { exact: true }).fill("contraseña segura 123");
    await page.getByLabel("Repite la contraseña").fill("contraseña segura 123");
    const { nombre, texto } = await descargar(page);
    expect(nombre).toMatch(/-cifrada\.json$/);
    expect(JSON.parse(texto)).toMatchObject({ formato: "futsal-vision-copia-cifrada", cifrado: { nombre: "AES-GCM" }, kdf: { nombre: "PBKDF2" } });
    expect(texto).not.toContain("Dani");
    expect(texto).not.toContain("Nota de r1");
    await expect(page.getByText(/Sin la contraseña no se puede recuperar/)).toBeVisible();

    // Restaurar en un navegador limpio: pide contraseña, falla con la incorrecta y funciona con la buena.
    const antes = await leer(page, CLAVE);
    await subir(page, nombre, texto);
    const pide = dialogo(page, "Esta copia tiene contraseña");
    await expect(pide).toBeVisible();
    await pide.getByLabel("Contraseña").fill("la contraseña equivocada");
    await pide.getByRole("button", { name: "Abrir la copia" }).click();
    await expect(pide.getByText(/Contraseña incorrecta/)).toBeVisible();
    expect(await leer(page, CLAVE)).toBe(antes);
    await pide.getByLabel("Contraseña").fill("contraseña segura 123");
    await pide.getByRole("button", { name: "Abrir la copia" }).click();
    await expect(vistaPrevia(page)).toBeVisible();
    await expect(vistaPrevia(page).getByText(/Integridad comprobada/)).toBeVisible();
  });
});

test.describe("restaurar", () => {
  test("restauración correcta: vista previa, confirmación, datos verificados y copia automática para deshacer", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    const original = await leer(page, CLAVE);
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    const vp = vistaPrevia(page);
    await expect(vp).toBeVisible();
    await expect(vp.getByText(/Integridad comprobada/)).toBeVisible();
    await expect(vp.getByText(/Perfil de Dani\. 3 sesiones, 2 evaluaciones, plan de 4 semanas/)).toBeVisible();
    await expect(vp.locator("p").filter({ hasText: "Ahora tienes" })).toContainText("2 sesiones");
    expect(await leer(page, CLAVE), "la vista previa no cambia nada").toBe(original);

    await chip(page, "Reemplazar").click();
    await expect(vp.getByText(/Tus 2 sesiones de ahora se sustituirán/)).toBeVisible();
    await vp.getByRole("button", { name: "Reemplazar mis datos" }).click();
    await expect(page.getByText(/Copia restaurada\./)).toBeVisible();
    const guardado = JSON.parse((await leer(page, CLAVE))!);
    expect(canonico(guardado)).toBe(canonico(datosCompletos()));
    expect(JSON.parse((await leer(page, CLAVE_PREVIA))!).crudoDatos, "los datos de antes quedan guardados byte a byte").toBe(original);

    await page.getByRole("button", { name: "Deshacer la restauración" }).click();
    await dialogo(page, "¿Deshacer la restauración?").getByRole("button", { name: "Recuperar mis datos de antes" }).click();
    await expect(page.getByText(/Se han recuperado tus datos de antes/)).toBeVisible();
    expect(await leer(page, CLAVE)).toBe(original);
  });

  test("persiste tras recargar: datos, copia automática y posibilidad de deshacer", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await chip(page, "Reemplazar").click();
    await vistaPrevia(page).getByRole("button", { name: "Reemplazar mis datos" }).click();
    await expect(page.getByText(/Copia restaurada\./)).toBeVisible();
    await page.reload();
    expect(JSON.parse((await leer(page, CLAVE))!).registros.length).toBe(3);
    await expect(page.getByRole("button", { name: "Deshacer la restauración" })).toBeVisible();
    await page.goto("/calendario");
    await expect(page.getByText("Nota de r1").first()).toBeVisible();
  });

  const invalidos: [string, () => Promise<string>, RegExp][] = [
    ["archivo corrupto (JSON cortado)", async () => (await textoCopia(datosCompletos())).slice(0, 300), /no se puede leer como JSON/],
    ["no es una copia de Futsal Vision", async () => JSON.stringify({ hola: "mundo" }), /no es una copia de Futsal Vision/],
    ["versión incompatible (más nueva)", async () => JSON.stringify(await rehacer({ ...JSON.parse(await textoCopia(datosCompletos())), version: 2 })), /versión más nueva/],
    ["contenido alterado a mano", async () => (await textoCopia(datosCompletos())).replace('"rpe": 7', '"rpe": 1').replace('"rpe":7', '"rpe":1'), /dañada o se ha modificado/],
    ["datos inesperados en la copia", async () => JSON.stringify({ ...JSON.parse(await textoCopia(datosCompletos())), puertaTrasera: { x: 1 } }), /contenido inesperado/],
    ["datos fuera de rango con la integridad rehecha", async () => { const c = JSON.parse(await textoCopia(datosCompletos())); c.datos.registros[0].rpe = 99; return JSON.stringify(await rehacer(c)); }, /rpe/],
    ["claves peligrosas", async () => (await textoCopia(datosCompletos())).replace('"datos":', '"__proto__":{"x":1},"datos":'), /claves no permitidas/],
  ];
  for (const [nombre, hacer, mensaje] of invalidos) {
    test(`rechaza: ${nombre}, sin tocar nada`, async ({ page }) => {
      await sembrar(page, datosOtros(), { [CLAVE_BORRADOR]: borrador("mia") });
      await page.goto("/ajustes");
      const antes = { datos: await leer(page, CLAVE), borrador: await leer(page, CLAVE_BORRADOR), previa: await leer(page, CLAVE_PREVIA) };
      await subir(page, "copia.json", await hacer());
      await expect(page.getByText(/No se ha importado nada\./)).toBeVisible();
      await expect(page.getByText(mensaje).first()).toBeVisible();
      await expect(vistaPrevia(page)).toBeHidden();
      expect(await leer(page, CLAVE)).toBe(antes.datos);
      expect(await leer(page, CLAVE_BORRADOR)).toBe(antes.borrador);
      expect(await leer(page, CLAVE_PREVIA)).toBe(antes.previa);
    });
  }

  test("cancelar la restauración no cambia nada ni deja copia automática", async ({ page }) => {
    await sembrar(page, datosOtros(), { [CLAVE_BORRADOR]: borrador("mia") });
    await page.goto("/ajustes");
    const antes = { datos: await leer(page, CLAVE), borrador: await leer(page, CLAVE_BORRADOR) };
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await vistaPrevia(page).getByRole("button", { name: "Cancelar" }).click();
    await expect(vistaPrevia(page)).toBeHidden();
    expect(await leer(page, CLAVE)).toBe(antes.datos);
    expect(await leer(page, CLAVE_BORRADOR)).toBe(antes.borrador);
    expect(await leer(page, CLAVE_PREVIA)).toBeNull();
  });

  test("fallo de escritura: se explica, los datos y la sesión pendiente siguen intactos, también tras recargar", async ({ page }) => {
    await sembrar(page, datosOtros(), { [CLAVE_BORRADOR]: borrador("mia") });
    await page.goto("/ajustes");
    const antes = { datos: await leer(page, CLAVE), borrador: await leer(page, CLAVE_BORRADOR) };
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await chip(page, "Reemplazar").click();
    await page.evaluate((c) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === c) throw new DOMException("cuota", "QuotaExceededError");
        return original.call(this, k, v);
      };
    }, CLAVE);
    await vistaPrevia(page).getByRole("button", { name: "Reemplazar mis datos" }).click();
    await expect(page.getByText(/No se ha restaurado la copia\./)).toBeVisible();
    await expect(page.getByText(/Tus datos anteriores siguen intactos/)).toBeVisible();
    await page.reload();
    expect(await leer(page, CLAVE)).toBe(antes.datos);
    expect(await leer(page, CLAVE_BORRADOR)).toBe(antes.borrador);
    await expect(page.getByText(/Copia restaurada\./)).toHaveCount(0);
  });

  test("sin espacio para la copia automática previa: se niega a restaurar y no toca nada", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    const antes = await leer(page, CLAVE);
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await page.evaluate((c) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === c) throw new DOMException("cuota", "QuotaExceededError");
        return original.call(this, k, v);
      };
    }, CLAVE_PREVIA);
    await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(page.getByText(/No hay espacio para guardar antes una copia automática/)).toBeVisible();
    expect(await leer(page, CLAVE)).toBe(antes);
  });

  test("sesión pendiente: la de este dispositivo nunca se pisa; si no hay, se recupera la de la copia", async ({ page }) => {
    await sembrar(page, datosOtros(), { [CLAVE_BORRADOR]: borrador("mia") });
    await page.goto("/ajustes");
    await subir(page, "copia.json", await textoCopia(datosCompletos(), borrador("de-la-copia")));
    await vistaPrevia(page).getByText("Incluye una sesión en curso.").waitFor();
    await chip(page, "Reemplazar").click();
    await vistaPrevia(page).getByRole("button", { name: "Reemplazar mis datos" }).click();
    await expect(page.getByText(/Tu sesión en curso de este dispositivo no se ha tocado/)).toBeVisible();
    expect(JSON.parse((await leer(page, CLAVE_BORRADOR))!).id).toBe("mia");

    await page.evaluate((c) => window.localStorage.removeItem(c), CLAVE_BORRADOR);
    await subir(page, "copia.json", await textoCopia(datosCompletos(), borrador("de-la-copia")));
    await chip(page, "Combinar").click();
    await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(page.getByText(/Se ha recuperado una sesión en curso/)).toBeVisible();
    expect(JSON.parse((await leer(page, CLAVE_BORRADOR))!).id).toBe("de-la-copia");
    await page.goto("/entrenar");
    await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
  });

  test("duplicados: combinar la misma copia dos veces no repite sesiones, y el resultado conserva lo que ya tenías", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    const copia = await textoCopia(datosCompletos());
    for (const [esperadas, texto] of [[5, /3 sesiones nuevas y 2 evaluaciones nuevas/], [5, /0 sesiones nuevas y 0 evaluaciones nuevas/]] as [number, RegExp][]) {
      await subir(page, "copia.json", copia);
      await expect(vistaPrevia(page).getByText(texto)).toBeVisible();
      await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
      await expect(page.getByText(/Copia restaurada\./)).toBeVisible();
      const ids = JSON.parse((await leer(page, CLAVE))!).registros.map((r: { id: string }) => r.id);
      expect(ids.length).toBe(esperadas);
      expect(new Set(ids).size).toBe(ids.length);
    }
    expect(JSON.parse((await leer(page, CLAVE))!).perfil.nombre, "el perfil actual se conserva al combinar").toBe("Actual");
  });

  test("las copias antiguas (sin integridad) se siguen aceptando, avisando de ello", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    await subir(page, "antigua.json", JSON.stringify(datosCompletos()));
    await expect(vistaPrevia(page).getByText(/Sin comprobación de integridad \(formato antiguo\)/)).toBeVisible();
    await expect(vistaPrevia(page).getByText(/copia antigua/i).first()).toBeVisible();
    await chip(page, "Reemplazar").click();
    await vistaPrevia(page).getByRole("button", { name: "Reemplazar mis datos" }).click();
    await expect(page.getByText(/Copia restaurada\./)).toBeVisible();
  });

  test("restaurar en un navegador sin datos (primer uso) y deshacer deja el almacén vacío como estaba", async ({ page }) => {
    await page.goto("/ajustes");
    expect(await leer(page, CLAVE)).toBeNull();
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(page.getByText(/Copia restaurada\./)).toBeVisible();
    expect(JSON.parse((await leer(page, CLAVE))!).registros.length).toBe(3);
    await page.getByRole("button", { name: "Deshacer la restauración" }).click();
    await dialogo(page, "¿Deshacer la restauración?").getByRole("button", { name: "Recuperar mis datos de antes" }).click();
    await expect(page.getByText(/Se han recuperado tus datos de antes/)).toBeVisible();
    expect(await leer(page, CLAVE)).toBeNull();
  });

  test("«Borrar todos mis datos» elimina también la copia automática previa y los ajustes de copias", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(page.getByText(/Copia restaurada\./)).toBeVisible();
    await descargar(page);
    expect(await leer(page, CLAVE_PREVIA)).not.toBeNull();
    expect(await leer(page, CLAVE_RESPALDO)).not.toBeNull();
    await page.getByRole("button", { name: "Borrar todos mis datos" }).click();
    await page.getByRole("dialog", { name: "¿Borrar todos tus datos?" }).getByRole("button", { name: "Borrar todo", exact: true }).click();
    await expect(page.getByText("Datos borrados.")).toBeVisible();
    for (const k of [CLAVE, CLAVE_BORRADOR, CLAVE_PREVIA, CLAVE_RESPALDO]) expect(await leer(page, k), k).toBeNull();
  });
});

test.describe("revisión independiente: pérdidas de datos", () => {
  const bloquearEscritura = (page: Page, clave: string) =>
    page.evaluate((c) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === c) throw new DOMException("cuota", "QuotaExceededError");
        return original.call(this, k, v);
      };
    }, clave);

  test("con cambios que el navegador no pudo guardar, restaurar se niega (no los perdería en silencio)", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    await bloquearEscritura(page, CLAVE);
    await page.getByLabel("Reducir el movimiento").check(); // solo queda en pantalla: el navegador no puede guardarlo
    await expect(page.getByRole("alert").filter({ hasText: /No se han podido guardar los cambios/ }).first()).toBeVisible();
    const antes = await leer(page, CLAVE);
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(page.getByText(/solo están en la pantalla/)).toBeVisible();
    expect(await leer(page, CLAVE)).toBe(antes);
    expect(await leer(page, CLAVE_PREVIA)).toBeNull();
  });

  test("una pestaña de Entrenar que ya estaba abierta no pisa la sesión pendiente que se restauró en otra", async ({ context }) => {
    const a = await context.newPage();
    await sembrar(a, datosOtros());
    await a.goto("/ajustes"); // al cargar, se siembran los datos (el almacenamiento es común a las dos pestañas)
    await expect(a.getByRole("heading", { name: "Estado de tus datos" })).toBeVisible();
    const b = await context.newPage();
    await b.goto("/entrenar");
    await expect(b.getByRole("button", { name: "Empezar sesión" })).toBeVisible(); // B ya cargó: no hay sesión pendiente


    await subir(a, "copia.json", await textoCopia(datosCompletos(), borrador("de-la-copia")));
    await a.getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(a.getByText(/Se ha recuperado una sesión en curso/)).toBeVisible();
    const restaurada = await leer(a, CLAVE_BORRADOR);

    await b.getByRole("button", { name: "Empezar sesión" }).click();
    await expect(b.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
    expect(await leer(b, CLAVE_BORRADOR), "la sesión restaurada sigue intacta").toBe(restaurada);
  });

  test("una pestaña que perdió el aviso de cambios no revierte una restauración al guardar un ajuste", async ({ context }) => {
    test.setTimeout(60_000);
    const b = await context.newPage();
    // B no recibe nunca los avisos entre pestañas (como una pestaña congelada o en segundo plano).
    await b.addInitScript(() => {
      const original = window.addEventListener.bind(window);
      window.addEventListener = ((tipo: string, ...resto: unknown[]) => (tipo === "storage" ? undefined : (original as (...a: unknown[]) => void)(tipo, ...resto))) as typeof window.addEventListener;
    });
    await sembrar(b, datosOtros());
    await b.goto("/ajustes");
    await expect(b.getByLabel("Reducir el movimiento")).toBeVisible();

    const a = await context.newPage();
    await a.goto("/ajustes");
    await subir(a, "copia.json", await textoCopia(datosCompletos()));
    await a.getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(a.getByText(/Copia restaurada\./)).toBeVisible();
    expect(JSON.parse((await leer(a, CLAVE))!).registros.length).toBe(5);

    await b.getByLabel("Reducir el movimiento").check(); // B tiene la memoria antigua (2 sesiones)
    await expect.poll(async () => JSON.parse((await leer(b, CLAVE))!).ajustes.reducirMovimiento).toBe(true);
    expect(JSON.parse((await leer(b, CLAVE))!).registros.length, "lo restaurado sigue ahí").toBe(5);
  });

  test("«Borrar todos mis datos» no dice que borró si el navegador no lo permitió", async ({ page }) => {
    await sembrar(page, datosCompletos(), { [CLAVE_BORRADOR]: borrador("p1") });
    await page.goto("/ajustes");
    await page.evaluate((c) => {
      const original = Storage.prototype.removeItem;
      Storage.prototype.removeItem = function (k: string) {
        if (k === c) throw new DOMException("bloqueado", "SecurityError");
        return original.call(this, k);
      };
    }, CLAVE);
    await page.getByRole("button", { name: "Borrar todos mis datos" }).click();
    await page.getByRole("dialog", { name: "¿Borrar todos tus datos?" }).getByRole("button", { name: "Borrar todo", exact: true }).click();
    await expect(page.getByText(/No se han podido borrar todos los datos/)).toBeVisible();
    await expect(page.getByText("Datos borrados.")).toHaveCount(0);
    expect(await leer(page, CLAVE)).not.toBeNull();
  });

  test("datos guardados que no se pueden leer se conservan aparte y se pueden descargar", async ({ page }) => {
    const invalidos = JSON.stringify({ ...datosCompletos(), registros: [{ ...registro("x", "2026-11-10"), items: [{ ejercicioId: "ejercicio-retirado", series: [{ hecho: true }] }] }] });
    await page.addInitScript(([c, v]) => { if (!window.localStorage.getItem(c)) window.localStorage.setItem(c, v); }, [CLAVE, invalidos] as const);
    await page.goto("/ajustes");
    await expect(page.getByText(/no se han podido leer y se han guardado aparte/)).toBeVisible(); // la app ya cargó los datos
    expect(await leer(page, CLAVE_ILEGIBLE), "copia byte a byte").toBe(invalidos);
    const [d] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descargar los datos ilegibles" }).click()]);
    expect(await readFile((await d.path())!, "utf8")).toBe(invalidos);
    await expect(page.getByRole("heading", { name: "Estado de tus datos" })).toBeVisible();
  });

  test("antes de restaurar se puede descargar una copia de lo actual, y se avisa de que la copia automática anterior se sustituye", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(page.getByText(/Copia restaurada\./)).toBeVisible();

    await subir(page, "otra.json", await textoCopia(datosCompletos()));
    const vp = vistaPrevia(page);
    await expect(vp.getByText(/Ya hay una copia automática de antes de otra operación/)).toBeVisible();
    await expect(vp.getByText(/Esta restauración la sustituirá/)).toBeVisible();
    const [d] = await Promise.all([page.waitForEvent("download"), vp.getByRole("button", { name: "Descargar antes una copia de lo que tengo ahora" }).click()]);
    expect(JSON.parse(await readFile((await d.path())!, "utf8")).datos.registros.length).toBe(5);
    await expect(vp.getByText(/Copia descargada\./)).toBeVisible();
  });

  test("la copia automática previa ocupa espacio y se muestra", async ({ page }) => {
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(page.getByText(/La copia automática previa ocupa \d+ KB/)).toBeVisible();
  });

  test("la contraseña se pide dos veces: si no coinciden, no se crea la copia", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/ajustes");
    await chip(page, "Proteger con contraseña").click();
    await page.getByLabel("Contraseña de la copia", { exact: true }).fill("contraseña segura 123");
    await page.getByLabel("Repite la contraseña").fill("contraseña segura 124");
    await page.getByRole("button", { name: "Descargar una copia" }).click();
    await expect(page.getByText(/Las dos contraseñas no coinciden/)).toBeVisible();
    await expect(page.getByText(/Copia descargada/)).toHaveCount(0);
    expect(await leer(page, CLAVE_RESPALDO)).toBeNull();
    await chip(page, "Mostrar la contraseña").click();
    await expect(page.getByLabel("Contraseña de la copia", { exact: true })).toHaveAttribute("type", "text");
  });

  test("una copia grande (2500 sesiones) se exporta compacta y se vuelve a importar", async ({ page }) => {
    test.setTimeout(90_000);
    const grandes = Array.from({ length: 2500 }, (_, i) => ({ ...registro(`g${i}`, "2026-01-01"), nota: "x".repeat(300) }));
    await sembrar(page, { ...datosCompletos(), registros: grandes });
    await page.goto("/ajustes");
    const { texto } = await descargar(page);
    expect(texto).not.toContain("\n  "); // sin sangrías: el archivo no se infla
    await subir(page, "grande.json", texto);
    await expect(vistaPrevia(page).getByText(/2500 sesiones/).first()).toBeVisible();
  });
});

test.describe("sin conexión", () => {
  test("exportar y restaurar funcionan sin internet, y el estado lo indica", async ({ page, context }) => {
    test.setTimeout(90_000);
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    await esperarSW(page);
    await vaciarCacheHttp(page, context);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByText(/Sin conexión\. Puedes seguir entrenando y guardando\./)).toBeVisible();
    const { texto } = await descargar(page);
    expect(JSON.parse(texto).datos.registros.length).toBe(2);
    await subir(page, "copia.json", await textoCopia(datosCompletos()));
    await vistaPrevia(page).getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(page.getByText(/Copia restaurada\./)).toBeVisible();
    await page.reload();
    expect(JSON.parse((await leer(page, CLAVE))!).registros.length).toBe(5);
    await context.setOffline(false);
  });
});

test.describe("entre pestañas", () => {
  test("restaurar en una pestaña se ve en la otra sin recargar, y no pisa su sesión en curso", async ({ context }) => {
    test.setTimeout(90_000);
    const a = await context.newPage();
    await sembrar(a, datosOtros());
    await a.goto("/entrenar");
    await a.getByRole("button", { name: "Empezar sesión" }).click();
    await a.getByRole("checkbox").first().check();
    const borradorA = await leer(a, CLAVE_BORRADOR);

    const b = await context.newPage();
    await b.goto("/estadisticas");
    await expect(b.getByText(/2/).first()).toBeVisible();
    await b.goto("/ajustes");
    await subir(b, "copia.json", await textoCopia(datosCompletos()));
    await b.getByRole("button", { name: "Combinar con mis datos" }).click();
    await expect(b.getByText(/Copia restaurada\./)).toBeVisible();

    // A, sin recargar, ya tiene los datos nuevos y conserva su sesión en curso.
    await expect.poll(async () => JSON.parse((await leer(a, CLAVE)) ?? "{}").registros?.length, { timeout: 15_000 }).toBe(5);
    expect(await leer(a, CLAVE_BORRADOR)).toBe(borradorA);
    await expect(a.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
    await a.getByRole("button", { name: "Terminar sesión" }).click();
    await a.getByRole("button", { name: "Guardar sesión" }).click();
    await expect(a.getByRole("heading", { level: 1, name: "Sesión guardada" })).toBeVisible();
    const finales = JSON.parse((await leer(a, CLAVE))!).registros.map((r: { id: string }) => r.id);
    expect(finales.length, "la sesión terminada se suma a las restauradas, sin perder ninguna").toBe(6);
    expect(new Set(finales).size).toBe(6);
  });
});

test.describe("avisos de copia de seguridad", () => {
  test("aparece de forma discreta en el inicio cuando hay algo que perder, y desaparece al crear una copia", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/");
    const aviso = page.getByRole("complementary", { name: "Copia de seguridad" });
    await expect(aviso).toContainText("Tus entrenamientos y tu progreso se guardan en este dispositivo. Crea una copia de seguridad para evitar perderlos.");
    await expect(aviso).not.toContainText(/nube/i);
    await aviso.getByRole("link", { name: "Crear una copia" }).click();
    await expect(page).toHaveURL(/\/ajustes#copias$/);
    await descargar(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Copia de seguridad" })).toHaveCount(0);
  });

  test("se puede aplazar, y no aparece sin datos que proteger", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/");
    await page.getByRole("button", { name: "Recordármelo en 7 días" }).click();
    await expect(page.getByRole("complementary", { name: "Copia de seguridad" })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Copia de seguridad" })).toHaveCount(0);
  });

  test("sin sesiones ni plan no molesta", async ({ page }) => {
    await sembrar(page, { ...datosOtros(), registros: [], plan: null });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Copia de seguridad" })).toHaveCount(0);
  });

  test("el recordatorio es configurable: «No recordármelo» lo desactiva", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/ajustes");
    await page.getByLabel("Recordarme crear una copia").selectOption("0");
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Copia de seguridad" })).toHaveCount(0);
    await page.goto("/ajustes");
    await expect(page.getByLabel("Recordarme crear una copia")).toHaveValue("0");
  });

  test("nunca interrumpe un entrenamiento: ni en la sesión en curso ni con una sesión pendiente en el inicio", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/entrenar");
    await page.getByRole("button", { name: "Empezar sesión" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
    await expect(page.getByText(/Crea una copia de seguridad/)).toHaveCount(0);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "Copia de seguridad" })).toHaveCount(0);
  });
});

test.describe("estado del almacenamiento", () => {
  test("informa de conexión, dónde se guardan los datos, tamaño y protección del navegador, sin hablar de la nube como si existiera", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/ajustes");
    const estado = page.locator("div").filter({ has: page.getByRole("heading", { name: "Estado de tus datos" }) }).first();
    await expect(estado.getByText(/Con conexión\. La app no la necesita para entrenar\./)).toBeVisible();
    await expect(estado.getByText(/Solo en este dispositivo y este navegador\. No hay copia en la nube/)).toBeVisible();
    await expect(estado.getByText(/\d+ KB/).first()).toBeVisible();
    await expect(estado.getByText(/Protección concedida|Sin protección|no informa/)).toBeVisible();
  });

  test("avisa si el navegador no puede guardar los cambios", async ({ page }) => {
    await sembrar(page, datosCompletos());
    await page.goto("/ajustes");
    await page.evaluate((c) => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === c) throw new DOMException("cuota", "QuotaExceededError");
        return original.call(this, k, v);
      };
    }, CLAVE);
    await page.getByLabel("Reducir el movimiento").check();
    await expect(page.getByRole("alert").filter({ hasText: /No se han podido guardar los cambios/ }).first()).toBeVisible();
  });
});

for (const ancho of [360, 390, 1280]) {
  test(`accesibilidad y sin desbordamiento en copias de seguridad a ${ancho}px (pantalla, vista previa y contraseña)`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: ancho, height: ancho >= 1024 ? 900 : 780 });
    await sembrar(page, datosOtros());
    await page.goto("/ajustes");
    const revisar = async (nombre: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${nombre} → ${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${nombre} desborda a ${ancho}px`).toBe(true);
    };
    await revisar("ajustes");
    await page.screenshot({ path: `test-results/pantallas/copias-ajustes-${ancho}.png`, fullPage: true });
    // Controles táctiles de 44 px en móvil.
    if (ancho < 1024) {
      const pequenos = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("main button, main select, main input:not([type=file]):not([type=checkbox]):not([type=radio]):not(.sr-only)")]
          .filter((el) => !el.closest("dialog") && getComputedStyle(el).visibility !== "hidden")
          .map((el) => ({ t: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 30), r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 43.5)
          .map(({ t, r }) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
      );
      expect(pequenos, "controles de menos de 44 px de alto").toEqual([]);
    }
    await subir(page, "copia.json", await textoCopia(datosCompletos(), borrador("de-la-copia")));
    await expect(vistaPrevia(page)).toBeVisible();
    await revisar("vista previa");
    await page.screenshot({ path: `test-results/pantallas/copias-vista-previa-${ancho}.png` });
    await chip(page, "Reemplazar").click();
    await revisar("vista previa (reemplazar)");
    await vistaPrevia(page).getByRole("button", { name: "Cancelar" }).click();
    await subir(page, "cifrada.json", JSON.stringify({ formato: "futsal-vision-copia-cifrada", version: 1 }));
    await expect(dialogo(page, "Esta copia tiene contraseña")).toBeVisible();
    await revisar("contraseña");
  });
}
