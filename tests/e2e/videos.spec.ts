import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Vídeos externos en las fichas (lote 91). YouTube se intercepta: ninguna petición sale a internet en la prueba.
 * Se comprueba que abrir la ficha no pide nada a YouTube, que solo se carga un reproductor y que sin conexión se dice.
 */
test("la ficha muestra vídeos externos sin contactar con YouTube hasta que se pide, uno a la vez y avisando sin conexión", async ({ page, context }) => {
  const externas: string[] = [];
  await context.route(/youtube|ytimg|googlevideo/, (r) => {
    externas.push(r.request().url());
    return r.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>reproductor simulado</title><p>simulado</p>" });
  });
  await page.goto("/biblioteca/fis-prevencion-aterrizajes");
  const bloque = page.locator("[data-videos-externos]");
  await expect(bloque).toBeVisible();
  await expect(bloque).toContainText("No son la demostración");
  // Lote 124: los dos del «11+» de FIFA están bloqueados en la app; van al final y antes, sus dos alternativas.
  await expect(bloque.locator("[data-video]")).toHaveCount(4);
  await expect(bloque.locator("[data-video]").first()).toContainText("The Jackson Clinics Physical Therapy · YouTube");
  await expect(bloque.locator('[data-disponibilidad="no-insertable"]')).toHaveCount(2);
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(externas).toEqual([]);

  await bloque.getByRole("button", { name: "Ver el vídeo" }).first().click();
  const marco = page.locator("iframe");
  await expect(marco).toHaveCount(1);
  await expect(marco).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?rel=0(&start=\d+)?$/);
  await expect(marco).toHaveAttribute("title", /^Vídeo de YouTube: /);
  // Abrir el segundo cierra el primero.
  await bloque.locator("[data-video]").nth(1).getByRole("button", { name: "Ver el vídeo" }).click();
  await expect(page.locator("iframe")).toHaveCount(1);
  await expect(bloque.getByRole("link", { name: /Abrir en YouTube/ }).first()).toHaveAttribute("rel", "noopener noreferrer");

  const r = await new AxeBuilder({ page }).include("[data-videos-externos]").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

  await context.setOffline(true);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(bloque.getByRole("button", { name: "Ver el vídeo" }).first()).toBeDisabled();
  await expect(bloque.getByText(/Sin conexión: este vídeo no está disponible/).first()).toBeVisible();
  await context.setOffline(false);
});

test("una ficha sin vídeos sigue mostrando el estado vacío de siempre", async ({ page }) => {
  // Lote 110: la cadera 90/90 ya tiene vídeo; la movilidad de columna sigue sin él.
  await page.goto("/biblioteca/rec-movilidad-columna");
  await expect(page.locator("[data-videos-externos]")).toHaveCount(0);
  await expect(page.getByText("Este ejercicio todavía no tiene vídeo")).toBeVisible();
});

test("lote 98: guía para aprender con el vídeo, enlaces a la web de FIFA y filtro «Con vídeo»", async ({ page, context }) => {
  await context.route(/youtube|ytimg|googlevideo|fifatrainingcentre/, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "simulado" }));
  await page.goto("/biblioteca/fis-prevencion-aterrizajes");
  const guia = page.locator("[data-guia-video]");
  await expect(guia).toContainText("Errores que debes saber reconocer");
  await expect(guia).toContainText("Cómo saber si lo haces bien:");

  await page.goto("/biblioteca/por-borde-area-tres-segundos");
  const tarjeta = page.locator('[data-video="ftc-defending-the-edge-of-the-penalty-area"]');
  await expect(tarjeta).toContainText("FIFA Training Centre · enlace a su web");
  await expect(tarjeta.getByRole("button", { name: "Ver el vídeo" })).toHaveCount(0);
  await expect(tarjeta.getByRole("link", { name: /Ver en FIFA Training Centre/ })).toHaveAttribute("href", /^https:\/\/www\.fifatrainingcentre\.com\//);
  await expect(page.locator("iframe")).toHaveCount(0);

  await page.goto("/biblioteca");
  await page.getByRole("button", { name: "Más filtros" }).click();
  await page.getByLabel("Con vídeo o enlace a vídeo").check();
  const primero = page.locator('a[href^="/biblioteca/"]').first();
  await expect(primero).toBeVisible();
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("lote 103: la ficha compara así sí / así no, presentado como explicación escrita", async ({ page }) => {
  await page.goto("/biblioteca/por-caidas");
  const bloque = page.locator("[data-comparaciones]");
  await expect(bloque.getByRole("heading", { name: "Así sí, así no" })).toBeVisible();
  await expect(bloque).toContainText("Explicación escrita, no un vídeo");
  await expect(bloque).toContainText("Cómo corregirlo:");
  const r = await new AxeBuilder({ page }).include("[data-comparaciones]").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/biblioteca/fis-core-planchas");
  await expect(page.locator("[data-comparaciones]")).toHaveCount(0);
});
