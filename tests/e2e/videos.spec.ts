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
  await expect(bloque.locator("[data-video]")).toHaveCount(2);
  await expect(bloque.locator("[data-video]").first()).toContainText("FIFA · YouTube");
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(externas).toEqual([]);

  await bloque.getByRole("button", { name: "Ver el vídeo" }).first().click();
  const marco = page.locator("iframe");
  await expect(marco).toHaveCount(1);
  await expect(marco).toHaveAttribute("src", /^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}\?rel=0$/);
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
  await page.goto("/biblioteca/rec-cadera-90-90");
  await expect(page.locator("[data-videos-externos]")).toHaveCount(0);
  await expect(page.getByText("Este ejercicio todavía no tiene vídeo")).toBeVisible();
});
