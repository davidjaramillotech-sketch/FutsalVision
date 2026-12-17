import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Entrenador generativo de punta a punta (lote 60), con la ruta real `/api/entrenador` y el proveedor SIMULADO del
 * servidor: NO hay inferencia real. Se ejecuta solo con `FV_IA_PROVEEDOR=simulado` en el entorno del servidor.
 */
test.skip(process.env.FV_IA_PROVEEDOR !== "simulado", "Necesita el servidor con FV_IA_PROVEEDOR=simulado");

const CLAVE = "futsal-vision:v1";
const datos = {
  version: 1,
  perfil: {
    nombre: "Dani Privado", posicion: "pivot", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false, objetivos: ["tecnica"],
    material: ["balon"], dias: [1, 3], minutosPorSesion: 30, molestias: ["tobillo"], participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
};
const sembrar = (page: Page) => page.addInitScript(([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos)] as const);
const ultima = (page: Page) => page.locator("[data-respuesta]").last();
const PREGUNTAS = /\/api\/entrenador\/flujo$/;
/** Lote 89: el entrenador propio es el de por defecto; estas pruebas eligen Gemini (simulado) en el selector. */
const elegirGemini = (page: Page) => page.getByRole("radio", { name: /^Gemini/ }).check();
const preguntar = async (page: Page, texto: string) => {
  const campo = page.getByLabel("Tu pregunta");
  await campo.fill(texto);
  await campo.press("Enter");
};

test("conversación de varios turnos con el servicio: dice que es simulado, enlaza contenido real y no envía el perfil", async ({ page }) => {
  const cuerpos: string[] = [];
  // Lote 116: las preguntas van a `/api/entrenador/flujo` (respuesta progresiva); el estado, a `/api/entrenador`.
  page.on("request", (r) => { if (PREGUNTAS.test(r.url()) && r.method() === "POST" && !/"tipo":"estado"/.test(r.postData() ?? "")) cuerpos.push(r.postData() ?? ""); });
  await sembrar(page);
  await page.goto("/entrenador");
  await expect(page.locator("[data-modo]")).toHaveAttribute("data-modo", "conectado");
  await elegirGemini(page);
  await expect(page.locator("[data-modo]")).toContainText("Modo de pruebas");

  await preguntar(page, "¿Qué es el tercer hombre?");
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "generativo");
  await expect(ultima(page)).toContainText("Respuesta simulada (modo de pruebas)");
  await expect(ultima(page)).toContainText("Texto simulado para probar el servicio: no lo ha escrito un modelo.");
  await expect(ultima(page)).not.toContainText("Redactado por un modelo de lenguaje");
  const enlace = ultima(page).getByRole("link", { name: /^\[1\]/ });
  await expect(enlace).toHaveAttribute("href", /^\/(lecciones|conceptos|cancha|biblioteca)/);

  await preguntar(page, "¿Y cómo lo practico?");
  await expect(page.locator('[data-respuesta="generativo"]')).toHaveCount(2);
  const segundo = JSON.parse(cuerpos.at(-1)!);
  expect(segundo.turnos.map((t: { rol: string }) => t.rol)).toEqual(["usuario", "entrenador", "usuario"]);
  expect(cuerpos.join(" ")).not.toMatch(/Dani|tobillo|"perfil":\{/);

  // Con consentimiento, solo posición y nivel.
  await page.getByLabel(/Usar mi posición y mi nivel/).check();
  await preguntar(page, "¿Qué debo mejorar?");
  await expect(page.locator('[data-respuesta="generativo"]')).toHaveCount(3);
  expect(JSON.parse(cuerpos.at(-1)!).perfil).toEqual({ posicion: "pivot", nivel: "intermedio" });

  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("ante el dolor responde la regla fija del servidor, sin modelo", async ({ page }) => {
  await sembrar(page);
  await page.goto("/entrenador");
  await expect(page.locator("[data-modo]")).toHaveAttribute("data-modo", "conectado");
  await elegirGemini(page);
  await preguntar(page, "me duele el tobillo, ¿puedo entrenar?");
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "seguridad");
  await expect(ultima(page)).toContainText("profesional sanitario");
});

test("si el servicio limita, falla o no hay conexión, se dice que ha fallado Gemini y se puede reintentar o preguntar al propio", async ({ page, context }) => {
  await sembrar(page);
  await page.goto("/entrenador");
  await expect(page.locator("[data-modo]")).toHaveAttribute("data-modo", "conectado");
  await elegirGemini(page);
  await page.route(PREGUNTAS, (r) =>
    r.fulfill({ status: 429, json: { estado: "error", codigo: "limite", mensaje: "Demasiadas preguntas seguidas: espera un momento." } }),
  );
  await preguntar(page, "¿Qué es una cobertura?");
  // Reparación de Gemini: el error de Gemini se ve como tal, sin una respuesta del entrenador propio en su lugar.
  const fallo = page.locator("[data-fallo-gemini]").last();
  await expect(fallo).toContainText("Gemini no ha podido responder");
  await expect(fallo).toContainText("Demasiadas preguntas seguidas: espera un momento.");
  await expect(page.getByRole("alert").filter({ hasText: "Gemini no ha podido responder" })).toBeVisible();

  // Reintentar, ya sin el límite: responde Gemini (simulado) en la misma conversación.
  await page.unroute(PREGUNTAS);
  await fallo.getByRole("button", { name: "Volver a preguntar a Gemini" }).click();
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "generativo");

  // Si falla la red, también se dice; y la persona puede pedir la respuesta del entrenador propio.
  await page.route(PREGUNTAS, (r) => r.abort());
  await preguntar(page, "¿Qué es temporizar?");
  const otro = page.locator("[data-fallo-gemini]").last();
  await expect(otro).toContainText("Gemini no ha podido responder");
  await otro.getByRole("button", { name: "Que responda el Entrenador Futsal Vision" }).click();
  await expect(page.getByText(/Gemini no pudo responder \(.*\) Te responde el Entrenador Futsal Vision:/)).toBeVisible();
  await page.unroute(PREGUNTAS);

  await context.setOffline(true);
  await expect(page.locator("[data-modo]")).toContainText("Sin conexión.");
  await preguntar(page, "¿Qué es la basculación?");
  await expect(page.locator("[data-fallo-gemini]").last()).toContainText("Gemini necesita conexión");
  await context.setOffline(false);
});

test("la API rechaza otros orígenes, cuerpos enormes o mal formados y no acepta identificadores del cliente", async ({ request }) => {
  expect((await request.post("/api/entrenador", { headers: { origin: "https://malo.example" }, data: { tipo: "estado" } })).status()).toBe(403);
  expect((await request.post("/api/entrenador", { data: "x".repeat(50_000), headers: { "content-type": "text/plain" } })).status()).toBe(413);
  // Sin Content-Length fiable: se declara pequeño pero el cuerpo es grande; la lectura por trozos lo corta igual.
  expect((await request.post("/api/entrenador", { data: Buffer.from("y".repeat(60_000)), headers: { "content-type": "application/json" } })).status()).toBe(413);
  expect((await request.post("/api/entrenador", { data: "{no json", headers: { "content-type": "application/json" } })).status()).toBe(400);
  const bien = await request.post("/api/entrenador", { data: { turnos: [{ rol: "usuario", texto: "pase" }], usuarioId: "otra-persona" } });
  expect(bien.status()).toBe(200);
  expect(bien.headers()["cache-control"]).toBe("no-store");
  expect(JSON.stringify(await bien.json())).not.toMatch(/otra-persona/);
  expect((await request.get("/api/entrenador")).status()).toBe(405);
});
