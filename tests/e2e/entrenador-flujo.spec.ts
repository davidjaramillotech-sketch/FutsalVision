import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Lote 116: Gemini con respuesta progresiva, con el proveedor SIMULADO del servidor (trozos con retraso): NO hay
 * inferencia real. Solo con `FV_IA_PROVEEDOR=simulado` en el entorno del servidor.
 */
test.skip(process.env.FV_IA_PROVEEDOR !== "simulado", "Necesita el servidor con FV_IA_PROVEEDOR=simulado");

const elegirGemini = async (page: Page) => {
  await page.goto("/entrenador");
  await expect(page.locator("[data-modo]")).toHaveAttribute("data-modo", "conectado");
  await page.getByRole("radio", { name: /^Gemini/ }).check();
};
const preguntar = async (page: Page, texto: string) => {
  const campo = page.getByLabel("Tu pregunta");
  await campo.fill(texto);
  await campo.press("Enter");
};

test("la respuesta aparece mientras se escribe, termina con sus enlaces y dice cuánto ha tardado", async ({ page }) => {
  await elegirGemini(page);
  await preguntar(page, "¿Cómo se defiende un bloqueo en un saque de banda?");
  const enCurso = page.locator("[data-respuesta-en-curso]");
  await expect(enCurso).toContainText("Gemini está escribiendo…");
  // Texto parcial visible antes de que termine.
  await expect(enCurso).toContainText("Respuesta SIMULADA");
  await expect(page.getByRole("button", { name: "Detener respuesta" })).toBeVisible();
  const r = page.locator('[data-respuesta="generativo"]').last();
  await expect(r).toBeVisible();
  await expect(enCurso).toHaveCount(0);
  await expect(r.getByRole("link", { name: /^\[1\]/ })).toHaveAttribute("href", /^\/(lecciones|conceptos|cancha|biblioteca)/);
  await expect(r.locator("[data-tiempos]")).toContainText(/primer texto en \d+,\d s · completa en \d+,\d s/);
  // Lote 117: los tiempos del simulado no se presentan como de Gemini, y el estado se anuncia a lectores de pantalla.
  await expect(r.locator("[data-tiempos]")).toContainText("Tiempos del modo de pruebas (no son de Gemini)");
  await expect(page.locator("[data-anuncio]")).toHaveText("Respuesta de Gemini lista.");
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("detener deja el texto parcial marcado como incompleto y no duplica peticiones", async ({ page }) => {
  const peticiones: string[] = [];
  page.on("request", (q) => { if (q.url().endsWith("/api/entrenador/flujo")) peticiones.push(q.url()); });
  await elegirGemini(page);
  await preguntar(page, "¿Qué es una pantalla en fútbol sala?");
  await expect(page.locator("[data-respuesta-en-curso]")).toContainText("Respuesta SIMULADA");
  // Un segundo Enter mientras espera no envía otra pregunta.
  await page.getByLabel("Tu pregunta").fill("otra");
  await page.getByLabel("Tu pregunta").press("Enter");
  await page.getByRole("button", { name: "Detener respuesta" }).click();
  const r = page.locator('[data-respuesta="generativo"]').last();
  await expect(r).toContainText("Has detenido la respuesta");
  // Lote 117: la respuesta a medias sigue diciendo quién la escribe (antes: «Gemini · undefined»).
  await expect(r).toContainText("Respuesta simulada (modo de pruebas)");
  await expect(r).not.toContainText("undefined");
  await expect(page.getByRole("button", { name: "Detener respuesta" })).toHaveCount(0);
  expect(peticiones).toHaveLength(1);
});

test("la ruta con streaming rechaza otros orígenes y cuerpos no válidos", async ({ request }) => {
  expect((await request.post("/api/entrenador/flujo", { headers: { origin: "https://malo.example" }, data: { turnos: [{ rol: "usuario", texto: "x" }] } })).status()).toBe(403);
  expect((await request.post("/api/entrenador/flujo", { data: "{no json", headers: { "content-type": "application/json" } })).status()).toBe(400);
  const bien = await request.post("/api/entrenador/flujo", { data: { turnos: [{ rol: "usuario", texto: "¿Qué es la pared?" }] } });
  expect(bien.headers()["content-type"]).toContain("application/x-ndjson");
  const lineas = (await bien.text()).trim().split("\n").map((l) => JSON.parse(l));
  expect(lineas.at(-1).t).toBe("fin");
  expect(lineas.at(-1).metricas.desdeCache).toBe(false);
});

test("«Nueva conversación» durante una respuesta la cancela y no la mezcla con la conversación nueva (lote 117)", async ({ page }) => {
  await elegirGemini(page);
  await preguntar(page, "¿Qué es una pared?");
  await expect(page.locator('[data-respuesta="generativo"]')).toHaveCount(1);
  await preguntar(page, "¿Y cómo la defiendo?");
  await expect(page.locator("[data-respuesta-en-curso]")).toContainText("Respuesta SIMULADA");
  await page.getByRole("button", { name: "Nueva conversación" }).click();
  await expect(page.locator("[data-respuesta-en-curso]")).toHaveCount(0);
  // Ni la respuesta cancelada ni la anterior aparecen en la conversación nueva, ni siquiera un poco después.
  await page.waitForTimeout(1500);
  await expect(page.locator("[data-respuesta]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Preguntar" })).toBeDisabled();
  await preguntar(page, "¿Qué es una diagonal?");
  await expect(page.locator('[data-respuesta="generativo"]')).toHaveCount(1);
});
