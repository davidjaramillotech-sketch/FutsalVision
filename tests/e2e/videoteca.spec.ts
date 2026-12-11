import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Lote 107: videoteca y vídeos en las lecciones. YouTube y FIFA se interceptan: ninguna petición sale a internet.
 */
const WCAG = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

test("la videoteca filtra por bloque, nivel y texto, enlaza lecciones y ejercicios y no contacta con YouTube hasta pedirlo", async ({ page, context }) => {
  const externas: string[] = [];
  await context.route(/youtube|ytimg|googlevideo|fifatrainingcentre/, (r) => {
    externas.push(r.request().url());
    return r.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>simulado</title>" });
  });
  await page.goto("/biblioteca");
  await page.getByRole("link", { name: /Videoteca: todos los vídeos/ }).click();
  await expect(page).toHaveURL(/\/biblioteca\/videos$/);
  await expect(page.getByRole("heading", { level: 1, name: "Videoteca" })).toBeVisible();

  const lista = page.locator("[data-videoteca]");
  // Diez por página.
  await expect(lista.locator("[data-video]")).toHaveCount(10);
  await expect(page.locator("iframe")).toHaveCount(0);
  expect(externas).toEqual([]);

  await page.locator("label").filter({ hasText: /^Porteros/ }).click();
  await expect(page.getByRole("status").filter({ hasText: /vídeos?$/ })).toHaveText(/^\d+ vídeos$/);
  await expect(lista.locator("[data-video]").first()).toBeVisible();
  for (const t of await lista.locator("[data-relaciones]").allTextContents()) expect(t).toContain("Porteros");

  await page.getByRole("searchbox", { name: "Buscar vídeos" }).fill("cruz");
  const cruz = lista.locator('[data-video="yt-45AQkdPB6n4"]');
  await expect(cruz).toBeVisible();
  await expect(cruz.getByRole("link", { name: "La cruz: tapar el tiro cercano" })).toHaveAttribute("href", "/biblioteca/por-cruz");

  await cruz.getByRole("button", { name: "Ver el vídeo" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/45AQkdPB6n4?rel=0");

  const r = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(r.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

  // Sin resultados: estado vacío con un botón que lo arregla.
  await page.getByRole("searchbox", { name: "Buscar vídeos" }).fill("zzzz");
  await expect(page.getByText("Ningún vídeo con esos filtros")).toBeVisible();
  await page.getByRole("button", { name: "Quitar filtros" }).click();
  await expect(lista.locator("[data-video]")).toHaveCount(10);
});

test("sin conexión la videoteca se puede leer, avisa y no ofrece reproducir", async ({ page, context }) => {
  await context.route(/youtube|ytimg|googlevideo|fifatrainingcentre/, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "simulado" }));
  await page.goto("/biblioteca/videos");
  await expect(page.locator("[data-videoteca] [data-video]").first()).toBeVisible();
  await context.setOffline(true);
  await expect(page.locator("[data-videoteca-sin-red]")).toBeVisible();
  await expect(page.getByRole("button", { name: "Ver el vídeo" }).first()).toBeDisabled();
  await expect(page.getByText(/Lo que enseña y sus lecciones y ejercicios sí/).first()).toBeVisible();
  await context.setOffline(false);
});

test("la lección muestra los vídeos de su jugada y sus ejercicios, y la que no tiene no muestra la sección", async ({ page, context }) => {
  const externas: string[] = [];
  await context.route(/youtube|ytimg|googlevideo|fifatrainingcentre/, (r) => {
    externas.push(r.request().url());
    return r.fulfill({ status: 200, contentType: "text/html", body: "simulado" });
  });
  await page.goto("/lecciones/portero-jugador");
  const bloque = page.locator("[data-videos-leccion]");
  await expect(page.getByRole("heading", { name: "Míralo en vídeo" })).toBeVisible();
  await expect(bloque.locator('[data-video="yt-4TJWi3H28-E"]')).toBeVisible();
  await expect(bloque).toContainText("sigue la explicación de la lección");
  await expect(bloque.getByRole("link", { name: "Más vídeos en la videoteca" })).toHaveAttribute("href", "/biblioteca/videos");
  // La lección también lleva ya a su jugada animada.
  await expect(page.getByRole("heading", { name: "Velo en la pista" })).toBeVisible();
  expect(externas).toEqual([]);
  const r = await new AxeBuilder({ page }).include("[data-videos-leccion]").withTags(WCAG).analyze();
  expect(r.violations).toEqual([]);

  await page.goto("/lecciones/gestionar-el-final");
  await expect(page.getByRole("heading", { name: "Compruébalo" })).toBeVisible();
  await expect(page.locator("[data-videos-leccion]")).toHaveCount(0);
});
