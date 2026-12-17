import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Lote 121: añadir un vídeo propio a un ejercicio, verlo dentro de la app (con volumen, porque tiene sonido), verlo sin
 * conexión tras recargar y eliminarlo con confirmación. El archivo de prueba lo genera el proyecto (patrón de color y
 * un tono): no es material de terceros.
 */
const FIXTURE = "tests/fixtures/video-con-sonido.mp4";

async function sinRed(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.clearBrowserCache");
  await cdp.detach();
  await page.context().setOffline(true);
}

test("añadir un vídeo propio, reproducirlo con volumen, verlo sin conexión y eliminarlo", async ({ page }) => {
  page.on("dialog", (d) => void d.accept());
  await page.goto("/biblioteca/por-cruz");
  const zona = page.locator("[data-mis-videos]");
  await zona.getByText("Añadir un vídeo tuyo").click();
  await zona.getByLabel("Vídeo", { exact: true }).setInputFiles(FIXTURE);
  await zona.getByLabel("Título", { exact: true }).fill("Nuestro portero haciendo la cruz");
  await zona.getByLabel("Autor", { exact: true }).fill("Club de prueba");
  // Sin confirmar derechos no se guarda.
  await zona.getByRole("button", { name: "Guardar el vídeo" }).click();
  await expect(zona.getByRole("status").last()).toContainText("Confirma que tienes derecho");
  await zona.getByLabel(/Confirmo que tengo derecho/).check();
  await zona.getByRole("button", { name: "Guardar el vídeo" }).click();
  await expect(zona.getByText("Guardado en este dispositivo")).toBeVisible();

  const tarjeta = zona.locator("[data-video-propio]");
  await expect(tarjeta).toHaveCount(1);
  await expect(tarjeta).toContainText("Club de prueba");
  await expect(tarjeta).toContainText("solo en este dispositivo");
  // Ya está en el dispositivo: no se ofrece guardarlo ni quitarlo desde el reproductor.
  await expect(tarjeta.getByRole("button", { name: "Guardar para verlo sin conexión" })).toHaveCount(0);

  const video = tarjeta.locator("video");
  await tarjeta.getByRole("button", { name: "Reproducir" }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 15_000 }).toBeGreaterThan(0.5);
  // Con sonido, el reproductor ofrece volumen y lo aplica al vídeo.
  const volumen = tarjeta.getByRole("slider", { name: "Volumen" });
  await expect(volumen).toBeVisible();
  await volumen.focus();
  await page.keyboard.press("Home");
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.muted || v.volume === 0)).toBe(true);

  const r = await new AxeBuilder({ page }).include("[data-mis-videos]").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);

  await sinRed(page);
  await page.reload();
  const t2 = page.locator("[data-video-propio]");
  await expect(t2).toHaveCount(1);
  await t2.getByRole("button", { name: "Reproducir" }).click();
  await expect.poll(() => t2.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 15_000 }).toBeGreaterThan(0.5);

  await t2.getByRole("button", { name: "Eliminar este vídeo" }).click();
  await expect(page.locator("[data-video-propio]")).toHaveCount(0);
  await page.context().setOffline(false);
});

test("la lección también deja añadir un vídeo propio, aunque no tenga vídeos de la app", async ({ page }) => {
  await page.goto("/lecciones/la-pared");
  await expect(page.locator("[data-videos-leccion] [data-importar-video]")).toBeVisible();
});

test("lote 125: un vídeo propio también se une a una posición o sistema de la guía y la videoteca dice dónde está", async ({ page }) => {
  page.on("dialog", (d) => void d.accept());
  await page.goto("/conceptos#guia-pos-pivot");
  const ficha = page.locator("#guia-pos-pivot");
  await expect(ficha.locator(":scope > article > details")).toHaveAttribute("open", "");
  const zona = ficha.locator("[data-mis-videos]");
  await zona.getByText("Añadir un vídeo tuyo").click();
  await zona.getByLabel("Vídeo", { exact: true }).setInputFiles(FIXTURE);
  await zona.getByLabel("Título", { exact: true }).fill("Nuestro pívot de espaldas");
  await zona.getByLabel("Autor", { exact: true }).fill("Club de prueba");
  await zona.getByLabel(/Confirmo que tengo derecho/).check();
  await zona.getByRole("button", { name: "Guardar el vídeo" }).click();
  await expect(zona.locator("[data-video-propio]")).toHaveCount(1);

  await page.goto("/biblioteca/videos");
  const propio = page.locator("[data-todos-mis-videos] [data-video-propio]");
  await expect(propio).toHaveCount(1);
  await expect(propio.locator("[data-destino-propio] a")).toHaveAttribute("href", "/conceptos#guia-pos-pivot");
  await expect(propio.locator("[data-destino-propio]")).toContainText("Guía táctica:");
  await propio.getByRole("button", { name: "Eliminar este vídeo" }).click();
  await expect(page.locator("[data-todos-mis-videos] [data-video-propio]")).toHaveCount(0);
});
