import { expect, test, type Page } from "@playwright/test";

/**
 * Lote 124: el ciclo de descarga de un vídeo autorizado, en su ficha: progreso, cancelar (no queda nada), fallo de red
 * (no queda nada y se ofrece reintentar), reintento correcto (guardado y comprobado), y borrar.
 * Las rutas se interceptan solo para provocar el corte; el archivo bueno lo sirve la app.
 */
test.use({ serviceWorkers: "block" });
const ID = "local-porteros-paradas-con-la-pierna";
const RUTA = "**/media/porteros-paradas-con-la-pierna.mp4";
const tarjeta = (p: Page) => p.locator(`[data-video="${ID}"]`);
const guardadoEnCache = (p: Page) =>
  p.evaluate(async () => Boolean(await (await caches.open("futsal-medios-v1")).match("/media/porteros-paradas-con-la-pierna.mp4")));

test("descargar con progreso, cancelar, reintentar tras un fallo, comprobar y borrar", async ({ page }) => {
  await page.goto("/biblioteca/por-apertura-x");
  const t = tarjeta(page);
  await expect(t.locator("[data-disponibilidad]")).toHaveAttribute("data-disponibilidad", "necesita-descarga");

  // 1) Cancelar: la respuesta se retiene y se cancela mientras tanto.
  let soltar: () => void = () => undefined;
  await page.route(RUTA, async (r) => {
    await new Promise<void>((ok) => (soltar = ok));
    await r.continue().catch(() => undefined);
  });
  await t.getByRole("button", { name: "Guardar para verlo sin conexión" }).click();
  await expect(t.getByRole("button", { name: /Guardando…/ })).toBeDisabled();
  await t.getByRole("button", { name: "Cancelar la descarga" }).click();
  await expect(t.getByRole("status")).toContainText("Descarga cancelada");
  soltar();
  expect(await guardadoEnCache(page)).toBe(false);
  await page.unroute(RUTA);

  // 2) Fallo de red: no queda nada y se ofrece reintentar.
  await page.route(RUTA, (r) => r.abort("connectionreset"));
  await t.getByRole("button", { name: "Guardar para verlo sin conexión" }).click();
  await expect(t.getByRole("status")).toContainText("La descarga se ha cortado");
  expect(await guardadoEnCache(page)).toBe(false);
  await page.unroute(RUTA);

  // 3) Reintentar: se guarda y se comprueba (tamaño y SHA-256).
  await t.getByRole("button", { name: "Reintentar la descarga" }).click();
  await expect(t.getByRole("status")).toContainText("Guardado y comprobado");
  await expect(t.locator("[data-disponibilidad]")).toHaveAttribute("data-disponibilidad", "sin-conexion");
  expect(await guardadoEnCache(page)).toBe(true);

  // 4) Borrar.
  await t.getByRole("button", { name: "Quitar del dispositivo" }).click();
  await expect(t.locator("[data-disponibilidad]")).toHaveAttribute("data-disponibilidad", "necesita-descarga");
  expect(await guardadoEnCache(page)).toBe(false);
});

test.describe("a 390 px de ancho", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("los controles del reproductor y de descarga caben y se pueden pulsar, sin desbordar la pantalla", async ({ page }) => {
    await page.goto("/biblioteca/por-apertura-x");
    const t = tarjeta(page);
    await t.scrollIntoViewIfNeeded();
    for (const nombre of ["Reproducir", "Retroceder 5 segundos", "Avanzar 5 segundos", "Guardar para verlo sin conexión"]) {
      const b = t.getByRole("button", { name: nombre });
      await expect(b).toBeVisible();
      const caja = (await b.boundingBox())!;
      expect(caja.x, nombre).toBeGreaterThanOrEqual(0);
      expect(caja.x + caja.width, nombre).toBeLessThanOrEqual(390);
      expect(caja.height, nombre).toBeGreaterThanOrEqual(40);
    }
    await expect(t.getByRole("slider", { name: "Posición" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.goto("/biblioteca/videos");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

test("lote 124: un vídeo bloqueado por su titular no ofrece el reproductor, dice por qué y la alternativa va primero", async ({ page }) => {
  await page.goto("/biblioteca/fis-equilibrio-unipodal");
  const tarjetas = page.locator("[data-videos-externos] [data-video]");
  await expect(tarjetas.first()).toHaveAttribute("data-video", "yt-eMpu5GQbF58-275");
  await expect(tarjetas.first().getByRole("button", { name: "Ver el vídeo" })).toBeVisible();
  const bloqueado = page.locator('[data-video="yt-oN15EId6A3U"]');
  await expect(bloqueado.locator("[data-disponibilidad]")).toHaveAttribute("data-disponibilidad", "no-insertable");
  await expect(bloqueado.locator("[data-bloqueo-insercion]")).toContainText("FIFA");
  await expect(bloqueado.getByRole("button", { name: "Ver el vídeo" })).toHaveCount(0);
  await expect(bloqueado.getByRole("link", { name: /Abrir en YouTube/ })).toHaveAttribute("href", /oN15EId6A3U/);
});
