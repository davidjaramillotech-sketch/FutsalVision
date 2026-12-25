import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

/**
 * Modo sin conexión (PWA). Cubre: primera visita online, segunda visita sin red, navegación,
 * persistencia de registros, recuperación al reconectar, versión de la caché, errores críticos
 * y accesibilidad. Los datos del usuario son locales (localStorage): el service worker solo
 * guarda la interfaz, nunca decide sobre los datos.
 */

const CLAVE = "futsal-vision:v1";
const RUTAS = ["/", "/entrenar", "/academia", "/academia/pase", "/biblioteca", "/cancha", "/calendario", "/estadisticas", "/conceptos", "/lecciones", "/lecciones/la-pared", "/recuperacion", "/mente", "/perfil", "/ajustes", "/mas"];

const datos = () => ({
  version: 1,
  perfil: {
    nombre: "Dani", posicion: "ala", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false,
    objetivos: ["regate", "tactica"], material: ["balon", "conos", "pared", "porteria"],
    dias: [0, 1, 2, 3, 4, 5, 6], minutosPorSesion: 30, molestias: [],
    participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
});

async function sembrar(page: Page) {
  await page.addInitScript(([c, v]) => { if (!window.localStorage.getItem(c)) window.localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos())] as const);
}

/** Espera a que el service worker esté activo y controle la página (la primera visita se queda sin controlar). */
async function esperarSW(page: Page) {
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
}

/**
 * Vacía la caché HTTP del navegador. Sin esto, los estáticos con hash (Cache-Control: immutable) se sirven desde
 * ella aunque el service worker no funcione y la prueba no demostraría nada: solo debe salvar la página la
 * caché del service worker.
 */
async function vaciarCacheHttp(page: Page, context: BrowserContext) {
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.clearBrowserCache");
  await cdp.detach();
}

const sinRed = (c: BrowserContext) => c.setOffline(true);
const conRed = (c: BrowserContext) => c.setOffline(false);
const registros = async (page: Page) => (JSON.parse((await page.evaluate((c) => window.localStorage.getItem(c), CLAVE)) ?? "{}").registros ?? []) as { id: string }[];

test("primera visita online: el service worker se instala y la app avisa de que ya funciona sin conexión", async ({ page }) => {
  await page.goto("/");
  await esperarSW(page);
  await expect(page.getByText("Lista para usar sin conexión")).toBeVisible();
  const nombres = await page.evaluate(() => caches.keys());
  expect(nombres.some((c) => c.startsWith("fv-"))).toBe(true);
});

test("la caché lleva la versión del build actual (otro build, otra caché)", async ({ page, baseURL }) => {
  // Lee el BUILD_ID de la compilación local: contra la versión publicada no aplica (2026-12-25).
  test.skip(!/localhost|127\.0\.0\.1/.test(baseURL ?? ""), "Compara con .next/BUILD_ID local");
  const id = readFileSync(".next/BUILD_ID", "utf8").trim();
  await page.goto("/");
  await esperarSW(page);
  const sw = await page.evaluate(async () => (await fetch("/sw.js", { cache: "no-store" })).text());
  expect(sw).toContain(`fv-${id}`);
  expect(await page.evaluate(() => caches.keys())).toContain(`fv-${id}`);
  // Y sw.js nunca se sirve desde la caché HTTP, para que las actualizaciones lleguen.
  const cab = await page.evaluate(async () => (await fetch("/sw.js", { cache: "no-store" })).headers.get("cache-control"));
  expect(cab).toMatch(/no-cache|no-store/);
});

test("segunda visita sin conexión: la app carga y muestra el indicador de conexión", async ({ page, context }) => {
  await page.goto("/");
  await esperarSW(page);
  await vaciarCacheHttp(page, context);
  await sinRed(context);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /Sin conexión/ })).toBeVisible();
  await conRed(context);
});

test("todas las pantallas se abren sin conexión, también al escribir la dirección", async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await esperarSW(page);
  await vaciarCacheHttp(page, context);
  await sinRed(context);
  for (const ruta of RUTAS) {
    await page.goto(ruta);
    await expect(page.getByRole("heading", { level: 1 }), ruta).toBeVisible();
  }
  await page.goto("/biblioteca/mov-activacion");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/mente/respiracion-4-6");
  await expect(page.getByRole("heading", { level: 1, name: "Respiración 4-6 para bajar revoluciones" })).toBeVisible();
  await conRed(context);
});

test("una pantalla que no se descargó muestra una explicación clara, no un error del navegador", async ({ page, context }) => {
  await page.goto("/");
  await esperarSW(page);
  await vaciarCacheHttp(page, context);
  await sinRed(context);
  await page.goto("/biblioteca/ejercicio-que-no-existe");
  await expect(page.getByRole("heading", { level: 1, name: "Esta pantalla no está disponible sin conexión" })).toBeVisible();
  await page.getByRole("link", { name: "Volver al inicio" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await conRed(context);
});

test("entrenar y guardar una sesión sin conexión: el registro persiste, sin duplicarse, y sobrevive a recargas y a reconectar", async ({ page, context }) => {
  await sembrar(page);
  await page.goto("/entrenar");
  await esperarSW(page);
  await sinRed(context);

  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await page.getByRole("checkbox").first().check();
  await page.reload(); // recarga sin red a mitad de la sesión
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
  await page.getByRole("button", { name: "Continuar sesión" }).click();
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByLabel("Notas").fill("Hecha sin conexión");
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión guardada" })).toBeVisible();
  expect((await registros(page)).length).toBe(1);

  await page.reload();
  await page.goto("/calendario");
  await expect(page.getByText("Hecha sin conexión").first()).toBeVisible();
  expect((await registros(page)).length).toBe(1);

  await conRed(context);
  await page.reload();
  await expect(page.getByText("Hecha sin conexión").first()).toBeVisible();
  expect((await registros(page)).length, "reconectar no duplica ni pierde registros").toBe(1);
});

test("al volver la conexión el aviso desaparece, se confirma y la navegación vuelve a ser normal", async ({ page, context }) => {
  await page.goto("/");
  await esperarSW(page);
  await sinRed(context);
  await expect(page.getByRole("status").filter({ hasText: /Sin conexión/ })).toBeVisible();
  await conRed(context);
  await expect(page.getByRole("status").filter({ hasText: /Conexión recuperada/ })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /Sin conexión/ })).toHaveCount(0);
  // Biblioteca vive dentro de Academia (pestaña en móvil, entrada en la barra lateral en escritorio).
  await page.getByRole("link", { name: "Academia", exact: true }).filter({ visible: true }).first().click();
  await page.getByRole("main").getByRole("link", { name: /^Biblioteca/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Biblioteca" })).toBeVisible();
});

test("sin conexión no hay errores de página ni recursos esenciales perdidos", async ({ page, context }) => {
  // Sin red, Next.js intenta precargar (prefetch RSC) las pantallas enlazadas. Ese pedido es opcional: el service
  // worker lo contesta con un error de red limpio y Next pasa a una navegación completa que se sirve desde la
  // caché. Chromium registra cada intento como «Failed to load resource» y Next añade un aviso propio. Eso se
  // tolera de forma explícita y acotada; todo lo demás (errores de página, otros errores de consola, y
  // cualquier petición fallida que no sea RSC, o respuesta ≥ 400 del propio origen) hace fallar la prueba.
  const AVISO_NEXT = /^Failed to fetch RSC payload for .+\. Falling back to browser navigation\./;
  const AVISO_RED = /^Failed to load resource: net::ERR_FAILED$/;
  const esRsc = (url: string) => /[?&]_rsc=|\.rsc(\?|$)/.test(url);
  const errores: string[] = [];
  const fallidas: string[] = [];
  const rechazadas: string[] = [];
  page.on("pageerror", (e) => errores.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !AVISO_NEXT.test(m.text()) && !AVISO_RED.test(m.text())) errores.push(`console: ${m.text()}`); });
  page.on("requestfailed", (r) => { if (!esRsc(r.url())) fallidas.push(`${r.method()} ${r.url()} ${r.failure()?.errorText}`); });
  page.on("response", (r) => { if (r.url().startsWith("http://localhost") && r.status() >= 400) rechazadas.push(`${r.status()} ${r.url()}`); });
  await page.goto("/");
  await esperarSW(page);
  await vaciarCacheHttp(page, context);
  await sinRed(context);
  await page.reload();
  // Enlaces presentes tanto en la barra inferior del móvil como en el menú lateral del escritorio.
  for (const nombre of ["Entrenar", "Academia"]) {
    await page.getByRole("link", { name: nombre, exact: true }).filter({ visible: true }).first().click();
    await expect(page.getByRole("heading", { level: 1, name: nombre })).toBeVisible();
  }
  // Cancha y Biblioteca, desde la Academia (sin conexión también).
  for (const [enlace, titulo] of [[/^Cancha y táctica/, "Cancha táctica"], [/^Biblioteca/, "Biblioteca"]] as const) {
    await page.getByRole("link", { name: "Academia", exact: true }).filter({ visible: true }).first().click();
    await page.getByRole("main").getByRole("link", { name: enlace }).click();
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
  }
  await conRed(context);
  expect(errores).toEqual([]);
  expect(fallidas, "peticiones esenciales fallidas").toEqual([]);
  expect(rechazadas, "respuestas de error").toEqual([]);
});

/**
 * Proxy local que reenvía a la app y, cuando se pide, responde con otro `sw.js` (otro id de build): simula un
 * despliegue nuevo con el mecanismo real de actualización del navegador. Playwright no puede interceptar esa
 * comprobación, y escribir en public/sw.js afectaría a las demás pruebas que corren a la vez. Al ser otro
 * origen (otro puerto), tiene sus propios service worker y cachés.
 */
async function proxyConVersionNueva(baseURL: string, idNuevo: string) {
  let nueva = false;
  const servidor = createServer(async (req, res) => {
    try {
      const respuesta = await fetch(new URL(req.url ?? "/", baseURL), { headers: { accept: String(req.headers.accept ?? "*/*") } });
      let cuerpo = Buffer.from(await respuesta.arrayBuffer());
      if (nueva && req.url === "/sw.js") cuerpo = Buffer.from(cuerpo.toString("utf8").replace(/fv-[A-Za-z0-9_-]+"/, `fv-${idNuevo}"`));
      const cabeceras: Record<string, string> = {};
      respuesta.headers.forEach((v, k) => { if (!["content-encoding", "content-length", "transfer-encoding", "connection"].includes(k)) cabeceras[k] = v; });
      res.writeHead(respuesta.status, { ...cabeceras, "content-length": String(cuerpo.length) });
      res.end(cuerpo);
    } catch {
      res.writeHead(502).end();
    }
  });
  await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok));
  const { port } = servidor.address() as AddressInfo;
  return { origen: `http://localhost:${port}`, publicar: () => { nueva = true; }, cerrar: () => new Promise<void>((ok) => servidor.close(() => ok())) };
}

test("una versión nueva se instala en segundo plano, avisa y solo se activa al pulsar Actualizar (sin perder la sesión en curso)", async ({ page, baseURL }) => {
  test.setTimeout(90_000);
  if (!baseURL) throw new Error("La prueba requiere la dirección base de Playwright.");
  test.skip(!/localhost|127\.0\.0\.1/.test(baseURL), "Compara con .next/BUILD_ID local");
  const id = readFileSync(".next/BUILD_ID", "utf8").trim();
  const proxy = await proxyConVersionNueva(baseURL, "nueva");
  try {
    await sembrar(page);
    await page.goto(`${proxy.origen}/entrenar`);
    await esperarSW(page);
    // Sesión en curso antes de la actualización.
    await page.getByRole("button", { name: "Empezar sesión" }).click();
    await page.getByRole("checkbox").first().check();

    proxy.publicar();
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration())?.update(); });

    // La versión nueva espera: hay aviso, las dos cachés conviven y la sesión sigue ahí, sin recarga.
    await expect(page.getByText(/Hay una versión nueva de Futsal Vision/)).toBeVisible({ timeout: 20_000 });
    expect(await page.evaluate(() => caches.keys())).toEqual(expect.arrayContaining([`fv-${id}`, "fv-nueva"]));
    await expect(page.getByRole("button", { name: "Terminar sesión" })).toBeVisible();

    await Promise.all([page.waitForEvent("load"), page.getByRole("button", { name: "Actualizar" }).click()]);
    await esperarSW(page);
    // Se limpió la caché antigua y la sesión en curso se recupera (el borrador no se tocó).
    await expect.poll(() => page.evaluate(() => caches.keys())).toEqual(["fv-nueva"]);
    await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
    await page.getByRole("button", { name: "Continuar sesión" }).click();
    await expect(page.getByRole("checkbox").first()).toBeChecked();
  } finally {
    await proxy.cerrar();
  }
});

test("el manifiesto permite instalar la app (Android) con iconos reales", async ({ request }) => {
  const r = await request.get("/manifest.webmanifest");
  expect(r.ok()).toBe(true);
  const m = await r.json();
  expect(m.name).toBe("Futsal Vision");
  expect(m.display).toBe("standalone");
  expect(m.lang).toBe("es");
  expect(m.start_url).toBe("/");
  const tamanos = (m.icons as { sizes: string; purpose?: string }[]).map((i) => `${i.sizes}${i.purpose ? `:${i.purpose}` : ""}`);
  expect(tamanos).toEqual(expect.arrayContaining(["192x192:any", "512x512:any", "512x512:maskable"]));
  for (const icono of m.icons as { src: string }[]) {
    const ri = await request.get(icono.src);
    expect(ri.ok(), icono.src).toBe(true);
    expect(ri.headers()["content-type"]).toContain("image/png");
  }
});

test("accesibilidad básica sin conexión: indicador, página de respaldo y pantallas", async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await esperarSW(page);
  await vaciarCacheHttp(page, context);
  await sinRed(context);
  const revisar = async (nombre: string) => {
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${nombre} → ${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${nombre} desborda`).toBe(true);
  };
  await page.reload();
  await expect(page.getByRole("status").filter({ hasText: /Sin conexión/ })).toBeVisible();
  await revisar("inicio sin conexión");
  await page.goto("/entrenar");
  await revisar("entrenar sin conexión");
  await page.goto("/ruta-que-no-existe-offline");
  await expect(page.getByRole("heading", { level: 1, name: "Esta pantalla no está disponible sin conexión" })).toBeVisible();
  await revisar("página de respaldo");
  await conRed(context);
});

test("el Entrenador Futsal Vision responde sin conexión tras recargar, y Gemini se marca como dependiente de la red (lote 95)", async ({ page, context }) => {
  await sembrar(page);
  await page.goto("/");
  await esperarSW(page);
  await page.goto("/entrenador");
  await expect(page.getByLabel("Tu pregunta")).toBeVisible();
  const preguntas: string[] = [];
  page.on("request", (r) => { if (r.url().endsWith("/api/entrenador")) preguntas.push(r.postData() ?? ""); });
  await vaciarCacheHttp(page, context);
  await sinRed(context);
  await page.reload();
  expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await expect(page.locator("[data-modo]")).toHaveAttribute("data-proveedor", "futsal-vision");
  await expect(page.locator("[data-modo]")).toContainText("Sin conexión.");
  await expect(page.locator('[data-disponibilidad="gemini"]')).toHaveText("Necesita conexión");
  const campo = page.getByLabel("Tu pregunta");
  await campo.fill("¿Cómo ataco una defensa zonal?");
  await campo.press("Enter");
  // Desde la expansión de la IA propia responde la ficha de conocimiento (antes, el texto del motor: «Cómo atacarla»).
  await expect(page.locator("[data-respuesta]").last()).toContainText("Cómo atacar a un rival que se cierra en zona");
  // Elegir Gemini sin red: desde la reparación de Gemini (1467df8) su ausencia se muestra como fallo de Gemini y el
  // entrenador propio responde solo si se pide; nunca se intenta una pregunta al servicio.
  await page.getByRole("radio", { name: /^Gemini/ }).check();
  await campo.fill("¿Qué es la basculación?");
  await campo.press("Enter");
  const fallo = page.locator("[data-fallo-gemini]").last();
  await expect(fallo).toContainText("Gemini necesita conexión y ahora no la tienes.");
  await fallo.getByRole("button", { name: "Que responda el Entrenador Futsal Vision" }).click();
  await expect(page.locator("[data-respuesta]").last()).toContainText("bloque defensivo se desplaza");
  expect(preguntas.filter((p) => !p.includes('"estado"'))).toEqual([]);
  await conRed(context);
});

test("IA propia sin conexión tras recargar: biblioteca de preguntas, seguimientos con contexto y ninguna pregunta a la red (2026-12-22)", async ({ page, context }) => {
  await sembrar(page);
  await page.goto("/");
  await esperarSW(page);
  await page.goto("/entrenador");
  await expect(page.getByLabel("Tu pregunta")).toBeVisible();
  const preguntas: string[] = [];
  page.on("request", (r) => { if (/\/api\/entrenador/.test(r.url())) preguntas.push(r.postData() ?? ""); });
  await vaciarCacheHttp(page, context);
  await sinRed(context);
  await page.reload();
  expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  const explorador = page.locator("[data-explorador]");
  await explorador.locator("summary").click();
  await explorador.getByLabel("Categoría").selectOption("porteros");
  await expect(explorador.locator("[data-pregunta]").first()).toBeVisible();
  await explorador.getByLabel("Buscar una pregunta").fill("salir uno contra uno");
  await explorador.locator("[data-pregunta]").first().click();
  const ultima = page.locator("[data-respuesta]").last();
  await expect(ultima).toHaveAttribute("data-respuesta", "explicacion");
  const campo = page.getByLabel("Tu pregunta");
  await campo.fill("¿y los errores?");
  await campo.press("Enter");
  await expect(page.locator("[data-respuesta]")).toHaveCount(2);
  await expect(page.locator("[data-respuesta]").last().locator("[data-seccion] h3").first()).toHaveText("Errores habituales");
  await campo.fill("resúmelo");
  await campo.press("Enter");
  await expect(page.locator("[data-respuesta]").last().locator("[data-seccion] h3").first()).toHaveText("En tres claves");
  expect(preguntas.filter((p) => !p.includes('"estado"'))).toEqual([]);
  await conRed(context);
});

test("sin conexión tras recargar: favoritos, vistos y comparaciones de la biblioteca funcionan (lote 106)", async ({ page, context }) => {
  await sembrar(page);
  await page.goto("/");
  await esperarSW(page);
  await vaciarCacheHttp(page, context);
  await sinRed(context);
  await page.goto("/biblioteca/por-caidas");
  expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await expect(page.locator("[data-comparaciones]")).toContainText("Así sí, así no");
  await page.getByRole("button", { name: /Añadir a favoritos/ }).click();
  await expect(page.getByRole("button", { name: /En favoritos/ })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/biblioteca");
  await expect(page.locator("[data-vistos]").getByRole("link", { name: /Caídas laterales/ })).toBeVisible();
  await page.getByLabel(/Solo mis favoritos/).check();
  await page.getByRole("button", { name: "Añadir portero" }).click();
  await expect(page.locator('a[href="/biblioteca/por-caidas"]').first()).toBeVisible();
  await conRed(context);
});
