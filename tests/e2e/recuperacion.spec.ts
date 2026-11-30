import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Recuperación (ampliación, lote 1): rutinas de 5 a 20 minutos, aviso de recuperación general (no
 * rehabilitación) con las señales para parar, y adaptación a las molestias del perfil.
 */

const CLAVE = "futsal-vision:v1";
const datos = (molestias: string[] = [], posicion = "ala") => ({
  version: 1,
  perfil: {
    nombre: "Dani", posicion, nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false,
    objetivos: ["regate"], material: ["balon", "conos", "pared"], dias: [1, 3, 5], minutosPorSesion: 30, molestias,
    participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
});

async function sembrar(page: Page, valor: ReturnType<typeof datos>) {
  await page.addInitScript(([c, v]) => window.localStorage.setItem(c, v), [CLAVE, JSON.stringify(valor)] as const);
}

test("se llega desde la Academia y la rutina cambia con el tiempo, el momento y la fatiga", async ({ page }) => {
  await sembrar(page, datos());
  await page.goto("/academia");
  await page.getByRole("link", { name: /Recuperación/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Recuperación" })).toBeVisible();
  await expect(page.getByText("Recuperación, no rehabilitación")).toBeVisible();
  await expect(page.getByText("pide atención urgente")).toBeVisible();

  const rutina = page.locator("ol").first();
  await expect(page.getByRole("heading", { name: /^10 minutos/ })).toBeVisible();
  await page.getByText("5 minutos", { exact: true }).click();
  await expect(page.getByRole("heading", { name: /^5 minutos/ })).toBeVisible();
  // Siempre acaba con la respiración de Mente y Flow, enlazada.
  await expect(rutina.getByRole("listitem").last().getByRole("link")).toHaveAttribute("href", /\/mente\//);

  await page.getByText("El día después", { exact: true }).click();
  await page.getByText("15 minutos", { exact: true }).click();
  await page.getByText("1 · Fresco", { exact: true }).click();
  await expect(rutina.getByRole("link", { name: "Recuperación activa con balón" })).toBeVisible();
  await page.getByText("5 · Agotado", { exact: true }).click();
  await expect(rutina.getByRole("link", { name: "Recuperación activa con balón" })).toHaveCount(0);
  await expect(page.getByText(/Descansar y dormir bien también es recuperar/)).toBeVisible();

  // Un ejercicio de la rutina abre su ficha en la biblioteca.
  await rutina.getByRole("listitem").first().getByRole("link").click();
  await expect(page).toHaveURL(/\/biblioteca\//);
});

test("con molestias de tobillo no propone ejercicios que lo muevan y lo explica sin diagnosticar", async ({ page }) => {
  await sembrar(page, datos(["tobillo"]));
  await page.goto("/recuperacion");
  await page.getByText("20 minutos", { exact: true }).click();
  const rutina = page.locator("ol").first();
  await expect(rutina.getByRole("link", { name: /Tobillo y pie/ })).toHaveCount(0);
  await expect(page.getByText(/no es una valoración médica/)).toBeVisible();
});

test("accesible (WCAG 2.2 AA) y sin desbordamiento", async ({ page }) => {
  test.setTimeout(90_000);
  await sembrar(page, datos([], "portero"));
  await page.goto("/recuperacion");
  await expect(page.getByRole("heading", { level: 1, name: "Recuperación" })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
