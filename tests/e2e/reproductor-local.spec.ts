import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext, type Locator, type Page } from "@playwright/test";

/**
 * Lote 120: el reproductor integrado reproduce de verdad un MP4 alojado por la app (no basta con que aparezca), avanza
 * y retrocede, va a pantalla completa, se guarda para verlo sin conexión y, ya sin red, se reproduce y se puede saltar
 * dentro del vídeo. También: peticiones por partes (HTTP Range) y error con un archivo que no existe.
 */
const ID = "local-porteros-paradas-con-la-pierna";
const RUTA = "/media/porteros-paradas-con-la-pierna.mp4";

const tarjeta = (page: Page) => page.locator(`[data-video="${ID}"]`);
const video = (t: Locator) => t.locator("video");
const tiempo = (t: Locator) => video(t).evaluate((v: HTMLVideoElement) => v.currentTime);

async function reproducirYComprobar(t: Locator) {
  await t.getByRole("button", { name: "Reproducir" }).click();
  await expect.poll(() => tiempo(t), { timeout: 15_000 }).toBeGreaterThan(1);
  const v = await video(t).evaluate((x: HTMLVideoElement) => ({ ancho: x.videoWidth, alto: x.videoHeight, listo: x.readyState, pausa: x.paused }));
  expect(v).toMatchObject({ ancho: 640, alto: 360, pausa: false });
  expect(v.listo).toBeGreaterThanOrEqual(2);
}

async function sinRed(page: Page, context: BrowserContext) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.clearBrowserCache");
  await cdp.detach();
  await context.setOffline(true);
}

test("en la ficha del ejercicio el vídeo se reproduce dentro de la app: avanzar, retroceder, posición, pausa y pantalla completa", async ({ page }) => {
  const parciales: number[] = [];
  page.on("response", (r) => {
    if (r.url().endsWith(RUTA)) parciales.push(r.status());
  });
  await page.goto("/biblioteca/por-apertura-x");
  const t = tarjeta(page);
  await t.scrollIntoViewIfNeeded();
  await expect(t.locator("[data-atribucion]")).toContainText("CC BY 3.0");
  await expect(t.locator("[data-atribucion]")).toContainText("sin el audio original");
  await expect(t.locator("[data-guardado]")).toContainText("Con conexión");
  await reproducirYComprobar(t);
  // El navegador pide el archivo por partes y el servidor responde 206.
  expect(parciales).toContain(206);

  await t.getByRole("button", { name: "Pausar" }).click();
  await expect.poll(() => video(t).evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  const antes = await tiempo(t);
  await t.getByRole("button", { name: "Avanzar 5 segundos" }).click();
  await expect.poll(() => tiempo(t)).toBeGreaterThan(antes + 4);
  await t.getByRole("button", { name: "Retroceder 5 segundos" }).click();
  await expect.poll(() => tiempo(t)).toBeLessThan(antes + 1);
  // Con el teclado, como lo usaría una persona: la flecha avanza un segundo y Fin lleva al final.
  const posicion = t.getByRole("slider", { name: "Posición" });
  const enPosicion = await tiempo(t);
  await posicion.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => tiempo(t)).toBeGreaterThan(enPosicion + 0.5);
  await page.keyboard.press("End");
  await expect.poll(() => tiempo(t)).toBeGreaterThan(10);
  await expect(t.locator("[data-tiempo]")).toContainText("0:12");

  await t.getByRole("button", { name: "Pantalla completa" }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await t.getByRole("button", { name: "Salir de pantalla completa" }).click();
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);

  const r = await new AxeBuilder({ page }).include(`[data-video="${ID}"]`).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("se guarda verificado y, sin conexión y tras recargar, se reproduce y se puede saltar dentro del vídeo", async ({ page, context }) => {
  await page.goto("/biblioteca/por-apertura-x");
  const t = tarjeta(page);
  await t.getByRole("button", { name: "Guardar para verlo sin conexión" }).click();
  await expect(t.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
  await expect(t.locator("[data-guardado]")).toContainText("se ve sin conexión");

  await sinRed(page, context);
  await page.reload();
  const t2 = tarjeta(page);
  await expect(t2.locator("[data-guardado]")).toHaveAttribute("data-guardado", "si");
  await reproducirYComprobar(t2);
  await t2.getByRole("button", { name: "Pausar" }).click();
  await t2.getByRole("slider", { name: "Posición" }).focus();
  await page.keyboard.press("End");
  await expect.poll(() => tiempo(t2)).toBeGreaterThan(10);
  await t2.getByRole("button", { name: "Retroceder 5 segundos" }).click();
  await expect.poll(() => tiempo(t2)).toBeLessThan(8);

  // El service worker también sirve el archivo guardado por partes (HTTP Range) sin red.
  const parte = await page.evaluate(async (ruta) => {
    const r = await fetch(ruta, { headers: { Range: "bytes=0-99" } });
    return { estado: r.status, rango: r.headers.get("Content-Range"), bytes: (await r.arrayBuffer()).byteLength };
  }, RUTA);
  expect(parte).toMatchObject({ estado: 206, bytes: 100 });
  expect(parte.rango).toMatch(/^bytes 0-99\/\d+$/);

  // Quitarlo: sin conexión deja de estar disponible y lo dice.
  await t2.getByRole("button", { name: "Quitar del dispositivo" }).click();
  await expect(t2.locator("[data-guardado]")).toContainText("Sin conexión y sin guardar");
  await context.setOffline(false);
});

test.describe("sin service worker", () => {
  // Con el service worker controlando la página, es él quien pide el archivo y `page.route` no ve esa petición.
  test.use({ serviceWorkers: "block" });
  test("un archivo que no llega muestra el error y deja reintentar; la lección y la videoteca usan el mismo reproductor", async ({ page }) => {
  await page.route(`**${RUTA}`, (r) => r.fulfill({ status: 404, body: "no existe" }));
  await page.goto("/biblioteca/por-apertura-x");
  const t = tarjeta(page);
  // El error llega ya al pedir los datos del vídeo, antes de pulsar nada: no se ofrece reproducir.
  await expect(t.getByText("No se ha podido cargar el vídeo.")).toBeVisible();
  await expect(t.getByRole("button", { name: "Reproducir" })).toBeDisabled();
  await expect(t.getByRole("button", { name: "Reintentar" })).toBeVisible();
  await page.unroute(`**${RUTA}`);

  await page.goto("/lecciones/portero-uno-contra-uno");
  await expect(tarjeta(page).locator("[data-reproductor-local]")).toBeVisible();

  await page.goto("/biblioteca/videos");
  await page.getByText("En la app, también sin conexión", { exact: true }).click();
  await expect(page.locator("[data-reproductor-local]")).toHaveCount(7);
  await expect(page.locator("main")).toContainText("7 vídeos");
});
});
