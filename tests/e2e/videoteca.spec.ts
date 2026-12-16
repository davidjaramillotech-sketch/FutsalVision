import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Lote 107: videoteca y vídeos en las lecciones. YouTube y FIFA se interceptan: ninguna petición sale a internet.
 */
const WCAG = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];
/** Lote 109: también TikTok, The FA y Vimeo (donde The FA aloja sus vídeos). */
const EXTERNAS = /youtube|ytimg|googlevideo|fifatrainingcentre|tiktok|thefa\.com|vimeo/;

test("la videoteca filtra por bloque, nivel y texto, enlaza lecciones y ejercicios y no contacta con YouTube hasta pedirlo", async ({ page, context }) => {
  const externas: string[] = [];
  await context.route(EXTERNAS, (r) => {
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
  await context.route(EXTERNAS, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "simulado" }));
  await page.goto("/biblioteca/videos");
  await expect(page.locator("[data-videoteca] [data-video]").first()).toBeVisible();
  await context.setOffline(true);
  await expect(page.locator("[data-videoteca-sin-red]")).toBeVisible();
  await expect(page.getByRole("button", { name: "Ver el vídeo" }).first()).toBeDisabled();
  await expect(page.getByText(/Lo que enseña y sus lecciones y ejercicios sí/).first()).toBeVisible();
  await context.setOffline(false);
});

test("la lección muestra los vídeos de su jugada y sus ejercicios, y la que no tiene solo ofrece añadir uno propio", async ({ page, context }) => {
  const externas: string[] = [];
  await context.route(EXTERNAS, (r) => {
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
  // Lote 121: sin vídeos de la app la sección queda solo para añadir uno propio.
  await expect(page.locator("[data-videos-leccion] [data-video]")).toHaveCount(0);
  await expect(page.locator("[data-videos-leccion] [data-importar-video]")).toBeVisible();
});

test("lote 109: las tarjetas de TikTok y The FA dicen su plataforma, solo enlazan y abren la publicación en otra pestaña", async ({ page, context }, info) => {
  const externas: string[] = [];
  await context.route(EXTERNAS, (r) => {
    externas.push(r.request().url());
    return r.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>simulado</title>" });
  });
  await page.goto("/biblioteca/videos");
  const lista = page.locator("[data-videoteca]");
  const buscar = page.getByRole("searchbox", { name: "Buscar vídeos" });

  await buscar.fill("tiktok");
  const tt = lista.locator('[data-video="tt-7485542729821326610"]');
  await expect(tt).toBeVisible();
  await expect(tt).toContainText("André Caro (@andrecarofutsal) · enlace a TikTok");
  await expect(tt.locator("[data-puede-caducar]")).toContainText("puede dejar de estar disponible");
  await expect(tt.getByRole("button", { name: "Ver el vídeo" })).toHaveCount(0);
  const enlace = tt.getByRole("link", { name: /Ver en TikTok/ });
  await expect(enlace).toHaveAttribute("href", "https://www.tiktok.com/@andrecarofutsal/video/7485542729821326610");
  await expect(enlace).toHaveAttribute("target", "_blank");
  await expect(enlace).toHaveAttribute("rel", "noopener noreferrer");
  // Nada se pide a TikTok hasta que la persona pulsa el enlace, y entonces se abre en otra pestaña.
  expect(externas).toEqual([]);
  const [nueva] = await Promise.all([context.waitForEvent("page"), enlace.click()]);
  await expect(nueva).toHaveURL(/tiktok\.com\/@andrecarofutsal\/video\/7485542729821326610/);
  await nueva.close();
  await expect(page).toHaveURL(/\/biblioteca\/videos$/);

  await buscar.fill("the fa portero");
  const fa = lista.locator('[data-video="fa-futsal-goalkeeping-fundamentals"]');
  await expect(fa).toBeVisible();
  await expect(fa).toContainText("The FA · enlace a su web");
  await expect(fa.getByRole("link", { name: /Ver en The FA/ })).toHaveAttribute("href", "https://www.thefa.com/bootroom/resources/coaching/futsal-goalkeeping-fundamentals");
  await expect(page.locator("iframe")).toHaveCount(0);

  const r = await new AxeBuilder({ page }).include("[data-videoteca]").withTags(WCAG).analyze();
  expect(r.violations).toEqual([]);
  const desborde = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await desborde()).toBeLessThanOrEqual(0);
  if (info.project.name === "movil") {
    await page.setViewportSize({ width: 390, height: 844 });
    await buscar.fill("");
    await expect(lista.locator("[data-video]")).toHaveCount(10);
    expect(await desborde()).toBeLessThanOrEqual(0);
  }
});

test("lote 110: el entrenador lleva a la videoteca ya buscando y la búsqueda de la dirección se puede cambiar", async ({ page, context }) => {
  const externas: string[] = [];
  await context.route(EXTERNAS, (r) => {
    externas.push(r.request().url());
    return r.fulfill({ status: 200, contentType: "text/html", body: "simulado" });
  });
  await page.goto("/entrenador");
  const campo = page.getByLabel("Tu pregunta");
  await campo.fill("dame un vídeo de tiro");
  await campo.press("Enter");
  const respuesta = page.locator("[data-respuesta]").last();
  await expect(respuesta).toContainText("otros autores");
  // Navegación interna de Next: la búsqueda llega aunque la dirección aún no haya cambiado al dibujar.
  await respuesta.getByRole("link", { name: "Abrir la videoteca" }).click();
  await expect(page).toHaveURL(/\/biblioteca\/videos\?q=tiro$/);
  const buscador = page.getByRole("searchbox", { name: "Buscar vídeos" });
  await expect(buscador).toHaveValue("tiro");
  const tarjetas = page.locator("[data-videoteca] [data-video]");
  await expect(tarjetas.first()).toBeVisible();
  for (const t of (await tarjetas.allTextContents()).slice(0, 10)) expect(t.toLowerCase()).toMatch(/tir|chut|shoot|disparo/);
  // Se puede cambiar la búsqueda que vino en la dirección.
  await buscador.fill("rondo");
  await expect(page.locator('[data-video="yt-siJcgZzQAoI"]')).toBeVisible();
  expect(externas).toEqual([]);
});

test("lote 110: una dirección con búsqueda abre la videoteca filtrada", async ({ page, context }) => {
  await context.route(EXTERNAS, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "simulado" }));
  await page.goto("/biblioteca/videos?q=copenhague");
  await expect(page.getByRole("searchbox", { name: "Buscar vídeos" })).toHaveValue("copenhague");
  await expect(page.locator('[data-video="yt-ougbplWKXYM"]')).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /vídeos?$/ })).toHaveText(/^[1-3] vídeos?$/);
  // Sin conexión, con el service worker: offline.spec.ts.
});

test("lote 110: sin conexión, con el service worker, la videoteca abre con la búsqueda de la dirección", async ({ page, context }) => {
  test.setTimeout(90_000);
  await context.route(EXTERNAS, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "simulado" }));
  await page.goto("/");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
  // Sin la caché HTTP, solo la del service worker puede salvar la página (mismo método que offline.spec.ts).
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.clearBrowserCache");
  await cdp.detach();
  await context.setOffline(true);
  await page.goto("/biblioteca/videos?q=split");
  await expect(page.getByRole("heading", { level: 1, name: "Videoteca" })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Buscar vídeos" })).toHaveValue("split");
  await expect(page.locator('[data-video="yt-vdFfYVp5bhc"]')).toBeVisible();
  await expect(page.locator("[data-videoteca-sin-red]")).toBeVisible();
  await context.setOffline(false);
});
