import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";

/**
 * Lote 119: no basta con que las pantallas abran sin conexión (eso lo prueba `offline.spec.ts`): el contenido para
 * aprender tiene que poder usarse. Guía táctica (buscar, abrir una ficha y su situación), cancha (seguir una jugada),
 * lección, y videoteca (avisa de que los vídeos son externos y no se pueden ver, sin un aviso por cada vídeo).
 * Mismo método que `offline.spec.ts`: el service worker controla la página y se vacía la caché HTTP antes de cortar.
 */

async function prepararSinRed(page: Page, context: BrowserContext) {
  await page.goto("/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.clearBrowserCache");
  await cdp.detach();
  await context.setOffline(true);
}

test("sin conexión: la guía táctica se busca, se filtra y abre la ficha con su situación para pensar", async ({ page, context }) => {
  await prepararSinRed(page, context);
  await page.goto("/conceptos#guia-sis-40");
  const ficha = page.locator("#guia-sis-40");
  await expect(ficha.locator(":scope > article > details")).toHaveAttribute("open", "");
  await expect(ficha.locator("[data-escenario]")).toContainText("Piensa la jugada");
  await page.getByLabel("Buscar en la guía táctica").fill("bloque bajo");
  await expect(page.locator("[data-guia]").first()).toBeVisible();
  await expect(page.getByText("Alturas de la defensa: toda la pista, media pista o bloque bajo")).toBeVisible();
  await context.setOffline(false);
});

test("sin conexión: la cancha reproduce una jugada paso a paso y la lección se lee entera", async ({ page, context }) => {
  await prepararSinRed(page, context);
  await page.goto("/cancha");
  await page.getByText("Ver también las que necesitan más gente", { exact: true }).click();
  await page.getByRole("group", { name: "Jugada" }).getByText("Pívot: proteger, girar y tirar", { exact: true }).click();
  const momento = page.getByLabel("Momento de la jugada");
  await expect(momento).toHaveValue("0");
  await page.getByRole("button", { name: /Tiro cruzado a la media vuelta/ }).click();
  expect(Number(await momento.inputValue())).toBeGreaterThan(1.5);

  await page.goto("/lecciones/la-pared");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("main")).toContainText(/pared/i);
  await context.setOffline(false);
});

test("sin conexión: la videoteca se puede consultar, avisa una sola vez y no ofrece ver vídeos externos", async ({ page, context }) => {
  await prepararSinRed(page, context);
  await page.goto("/biblioteca/videos");
  await expect(page.locator("[data-videoteca-sin-red]")).toBeVisible();
  // Los avisos de estado son los de la pantalla (indicador global de conexión, aviso de la videoteca y número de
  // resultados), nunca uno por cada vídeo de la lista: un lector de pantalla los leería todos al perder la conexión.
  await expect(page.locator("li [role='status'], li[role='status']")).toHaveCount(0);
  expect(await page.getByRole("status").count()).toBeLessThanOrEqual(3);
  const verVideo = page.getByRole("button", { name: "Ver el vídeo" });
  if (await verVideo.count()) await expect(verVideo.first()).toBeDisabled();
  // Se puede buscar sin red.
  await page.getByRole("searchbox").first().fill("pívot");
  await expect(page.locator("main")).toContainText(/pívot/i);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
  await context.setOffline(false);
});
