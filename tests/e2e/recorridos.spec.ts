import { expect, test, type Page } from "@playwright/test";
import { EJERCICIOS } from "../../src/domain/ejercicios";
import { modalidad, requierePortero } from "../../src/domain/fundamentos";
import { encaja } from "../../src/domain/participantes";

/**
 * Recorridos de usuario del rediseño (Arena): cómo encuentra cada persona lo que necesita.
 * 1. Usuario nuevo → Pases → un ejercicio. 3. Quien entrena solo. 4. Con portero.
 * 5. Un concepto → volver a entrenar. 8. Navegación con teclado.
 * (2, 6 y 7 los cubren app.spec, guia.spec, sesion-persistente.spec y sesion-robustez.spec.)
 */

const CLAVE = "futsal-vision:v1";
const datos = () => ({
  version: 1,
  perfil: {
    nombre: "Dani", posicion: "ala", nivel: "avanzado", experienciaAnios: 3, menorDeEdad: false,
    objetivos: ["regate", "tactica"], material: ["balon", "conos", "pared", "porteria"],
    dias: [0, 1, 2, 3, 4, 5, 6], minutosPorSesion: 30, molestias: [],
    participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
});

async function sembrar(page: Page) {
  await page.addInitScript(([c, v]) => { if (!window.localStorage.getItem(c)) window.localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos())] as const);
}

test("1. usuario nuevo: desde la bienvenida encuentra Pases y abre un ejercicio", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Entrena fútbol sala/ })).toBeVisible();
  await page.getByRole("link", { name: /^Pase\b/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pase" })).toBeVisible();
  await page.getByRole("link", { name: /^Pases contra la pared/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pases contra la pared" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Dosis" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Demostración" })).toBeVisible();
});

test("3. quien entrena solo ve solo ejercicios que puede hacer solo", async ({ page }) => {
  await sembrar(page);
  await page.goto("/biblioteca");
  await page.locator("label").filter({ hasText: /^Solo$/ }).click();
  const esperados = EJERCICIOS.filter((e) => modalidad(e) === "solo" && encaja(e.participantes, { total: 1, porteros: 0, campo: 1 }));
  await expect(page.getByText(`${esperados.length} ejercicios para 1 jugador de campo`, { exact: true })).toBeVisible();
  const tarjetas = page.locator("main ul").first().getByRole("listitem");
  const n = await tarjetas.count();
  expect(n).toBe(Math.min(12, esperados.length));
  for (let i = 0; i < n; i++) await expect(tarjetas.nth(i)).toContainText("Solo");
});

test("4. con portero identifica los ejercicios que lo necesitan", async ({ page }) => {
  await sembrar(page);
  await page.goto("/biblioteca");
  await page.getByRole("button", { name: "Añadir persona" }).click();
  await page.getByRole("button", { name: "Añadir portero" }).click();
  await page.getByLabel("Solo los que necesitan portero").check();
  const esperados = EJERCICIOS.filter((e) => requierePortero(e) && encaja(e.participantes, { total: 2, porteros: 1, campo: 1 }));
  expect(esperados.length).toBeGreaterThan(0);
  const tarjetas = page.locator("main ul").first().getByRole("listitem");
  await expect(tarjetas).toHaveCount(Math.min(12, esperados.length));
  for (let i = 0; i < (await tarjetas.count()); i++) await expect(tarjetas.nth(i)).toContainText("Con portero");
});

test("5. de un concepto se llega a practicarlo y a entrenar", async ({ page }) => {
  await sembrar(page);
  await page.goto("/conceptos");
  const pared = page.getByRole("article", { name: "Pared" });
  await expect(pared).toBeVisible();
  await pared.getByRole("link", { name: "Pase" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pase" })).toBeVisible();
  await page.getByRole("link", { name: "Preparar una sesión de Pase" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Entrenar" })).toBeVisible();
  // La sesión es solo de Pase (decisión 1): el fundamento queda elegido como enfoque, y ninguna área.
  await expect(page.getByRole("radio", { name: /^Pase/ })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Habilidad" })).not.toBeChecked();
  await expect(page.getByRole("button", { name: "Empezar sesión" })).toBeEnabled();
});

test("8. se navega con el teclado: saltar al contenido y llegar a la Academia", async ({ page, isMobile }) => {
  test.skip(isMobile, "El teclado se prueba en escritorio; en móvil se navega con la barra inferior.");
  await sembrar(page);
  await page.goto("/");
  await page.keyboard.press("Tab");
  const saltar = page.getByRole("link", { name: "Saltar al contenido" });
  await expect(saltar).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#contenido")).toBeFocused();
  // Desde el principio, con Tab se alcanza «Academia» en la barra lateral y se abre con Intro.
  await page.goto("/");
  const academia = page.getByRole("navigation", { name: "Principal" }).filter({ visible: true }).getByRole("link", { name: "Academia", exact: true });
  for (let i = 0; i < 12 && !(await academia.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(academia).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Academia" })).toBeVisible();
  // El foco se ve: el anillo de foco no es «none».
  await page.keyboard.press("Tab");
  const contorno = await page.evaluate(() => getComputedStyle(document.activeElement as Element).outlineStyle);
  expect(contorno).not.toBe("none");
});
