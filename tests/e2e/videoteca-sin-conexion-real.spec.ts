import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test, type BrowserContext, type Locator, type Page } from "@playwright/test";

/**
 * Lote 123: el escenario real, con un perfil de navegador en disco (como una persona que usa la app instalada):
 * 1) con Internet, se guarda un vídeo autorizado y se añade un vídeo propio; 2) se CIERRA el navegador entero; 3) se abre
 * otro navegador con el mismo perfil y SIN red desde el primer momento; 4) la videoteca abre (la sirve el service worker),
 * dice qué hay guardado, y los dos vídeos se reproducen, se pausan y se avanzan.
 * No hay rutas simuladas: todo lo sirve la app compilada o la caché del dispositivo.
 */
const ID = "local-porteros-paradas-con-la-pierna";
// Lote 124: se guardan todos los vídeos autorizados (5 desde el lote 125), no solo uno.
const LOCALES = ["local-porteros-paradas-con-la-pierna", "local-porteros-estiradas-y-recolocarse", "local-futsal-pivot-funciones-3-1", "local-futsal-sistema-1-1-2-1-cierre", "local-futsal-ala-funciones-3-1"];
const FIXTURE = "tests/fixtures/video-con-sonido.mp4";

const tiempo = (t: Locator) => t.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime);
const pausado = (t: Locator) => t.locator("video").evaluate((v: HTMLVideoElement) => v.paused);

async function controlada(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)))) await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
}

async function reproducirPausarAvanzar(t: Locator) {
  await t.getByRole("button", { name: "Reproducir" }).click();
  await expect.poll(() => tiempo(t), { timeout: 15_000 }).toBeGreaterThan(0.5);
  await t.getByRole("button", { name: "Pausar" }).click();
  await expect.poll(() => pausado(t)).toBe(true);
  const antes = await tiempo(t);
  await t.getByRole("button", { name: "Avanzar 5 segundos" }).click();
  await expect.poll(() => tiempo(t)).toBeGreaterThan(Math.min(antes + 1, (await t.locator("video").evaluate((v: HTMLVideoElement) => v.duration)) - 0.5));
  await t.getByRole("button", { name: "Retroceder 5 segundos" }).click();
  await expect.poll(() => tiempo(t)).toBeLessThan(antes + 4);
}

test.describe.configure({ mode: "serial" });

test("guardar un vídeo y añadir uno propio, cerrar el navegador, abrirlo sin Internet y verlos en la videoteca", async ({ playwright }, info) => {
  test.setTimeout(120_000);
  const base = info.project.use.baseURL!;
  const perfil = mkdtempSync(join(tmpdir(), "futsal-perfil-"));
  const opciones = { ...info.project.use, baseURL: base } as Parameters<typeof playwright.chromium.launchPersistentContext>[1];
  let ctx: BrowserContext | null = null;
  try {
    // 1) Con Internet.
    ctx = await playwright.chromium.launchPersistentContext(perfil, opciones);
    const page = ctx.pages()[0] ?? (await ctx.newPage());
    page.on("dialog", (d) => void d.accept());
    await page.goto("/biblioteca/videos");
    await controlada(page);
    await page.getByText("Se pueden descargar", { exact: true }).click();
    const t = page.locator(`[data-video="${ID}"]`);
    await t.scrollIntoViewIfNeeded();
    await expect(t.locator("[data-disponibilidad]")).toHaveAttribute("data-disponibilidad", "necesita-descarga");
    for (const id of LOCALES) {
      const x = page.locator(`[data-video="${id}"]`);
      await x.getByRole("button", { name: "Guardar para verlo sin conexión" }).click();
      await expect(x.locator("[data-disponibilidad]")).toHaveAttribute("data-disponibilidad", "sin-conexion", { timeout: 30_000 });
    }
    // Los de YouTube nunca se ofrecen sin conexión.
    await page.getByText("Necesitan Internet", { exact: true }).click();
    await expect(page.locator("[data-disponibilidad]").first()).toHaveAttribute("data-disponibilidad", "necesita-internet");
    await expect(page.locator('[data-disponibilidad="sin-conexion"], [data-disponibilidad="necesita-descarga"]')).toHaveCount(0);

    await page.goto("/biblioteca/por-cruz");
    const zona = page.locator("[data-mis-videos]");
    await zona.getByText("Añadir un vídeo tuyo").click();
    await zona.getByLabel("Vídeo", { exact: true }).setInputFiles(FIXTURE);
    await zona.getByLabel("Título", { exact: true }).fill("Mi entrenamiento de la cruz");
    await zona.getByLabel("Autor", { exact: true }).fill("Mi club");
    await zona.getByLabel(/Confirmo que tengo derecho/).check();
    await zona.getByRole("button", { name: "Guardar el vídeo" }).click();
    await expect(zona.getByText("Guardado en este dispositivo")).toBeVisible();
    // La caché HTTP fuera: lo que se vea después tiene que salir del service worker y de la caché de vídeos.
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.clearBrowserCache");
    await cdp.detach();
    // 2) Cerrar la aplicación (el navegador entero).
    await ctx.close();
    ctx = null;

    // 3) Abrirla otra vez, sin Internet desde el principio.
    ctx = await playwright.chromium.launchPersistentContext(perfil, { ...opciones, offline: true });
    const p2 = ctx.pages()[0] ?? (await ctx.newPage());
    p2.on("dialog", (d) => void d.accept());
    await p2.goto("/biblioteca/videos");
    await expect(p2.locator("[data-videoteca-sin-red]")).toContainText("guardados en este dispositivo (5)");
    await expect(p2.locator("[data-resumen-sin-red]")).toContainText("5 de 5 vídeos de la app guardados");
    await expect(p2.locator("[data-resumen-sin-red]")).toContainText("1 vídeos tuyos");

    // 4) El vídeo descargado, desde el filtro de guardados.
    await p2.getByText("Guardados, sin conexión (5)", { exact: true }).click();
    for (const id of [ID, "local-futsal-ala-funciones-3-1"]) {
      const t2 = p2.locator(`[data-video="${id}"]`);
      await expect(t2.locator("[data-disponibilidad]")).toHaveAttribute("data-disponibilidad", "sin-conexion");
      await reproducirPausarAvanzar(t2);
    }

    // Y el propio, en «En este dispositivo», con volumen (tiene sonido).
    const propio = p2.locator("[data-todos-mis-videos] [data-video-propio]");
    await expect(propio).toHaveCount(1);
    await expect(propio).toContainText("Mi entrenamiento de la cruz");
    await reproducirPausarAvanzar(propio);
    await expect(propio.getByRole("slider", { name: "Volumen" })).toBeVisible();
    // El audio está y suena: pista de audio decodificada, sin silenciar y con volumen.
    const audio = await propio.locator("video").evaluate((v: HTMLVideoElement & { webkitAudioDecodedByteCount?: number }) => ({
      silenciado: v.muted,
      volumen: v.volume,
      bytesAudio: v.webkitAudioDecodedByteCount ?? -1,
    }));
    expect(audio.silenciado).toBe(false);
    expect(audio.volumen).toBeGreaterThan(0);
    expect(audio.bytesAudio).toBeGreaterThan(0);

    // Se puede borrar sin conexión, con confirmación, y deja de contarse.
    await propio.getByRole("button", { name: "Eliminar este vídeo" }).click();
    await expect(p2.locator("[data-resumen-sin-red]")).toContainText("0 vídeos tuyos");
  } finally {
    await ctx?.close().catch(() => undefined);
    rmSync(perfil, { recursive: true, force: true });
  }
});
