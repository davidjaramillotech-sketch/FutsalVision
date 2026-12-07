import { expect, test } from "@playwright/test";

/**
 * Comprobaciones de móvil y sin conexión (skill futsal-mobile-performance).
 * Se ejecutan con los viewports pedidos: 360, 390 y 1280 px de ancho.
 */

const ANCHOS = [
  { ancho: 360, alto: 740 },
  { ancho: 390, alto: 844 },
  { ancho: 1280, alto: 900 },
] as const;

const RUTAS = ["/", "/perfil", "/entrenar", "/academia", "/academia/pase", "/biblioteca", "/biblioteca/tac-paralela-diagonal", "/cancha", "/calendario", "/estadisticas", "/conceptos", "/lecciones", "/lecciones/la-pared", "/rutas", "/prueba-inicial", "/evaluacion", "/repaso", "/calentamiento", "/recuperacion", "/ajustes", "/mas"];

for (const { ancho, alto } of ANCHOS) {
  test(`sin desbordamiento horizontal ni controles táctiles pequeños a ${ancho}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: ancho, height: alto });
    for (const ruta of RUTAS) {
      await page.goto(ruta);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const desborda = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(desborda, `${ruta} desborda a ${ancho}px`).toBe(false);
    }
    // Objetivo táctil mínimo de 44 px en pantallas táctiles (menos de 1024 px). En escritorio solo se
    // exige el mínimo de WCAG 2.5.8 (24 px), que ya vigila axe. Observación medida el 2026-11-17: a
    // 1280 px el enlace «Futsal Vision» del lateral mide 31 px de alto (cumple 24, no cumple 44).
    if (ancho >= 1024) return;
    await page.goto("/perfil");
    const pequenos = await page.evaluate(() => {
      const malos: string[] = [];
      document.querySelectorAll<HTMLElement>("button, nav a, select, input:not([type=checkbox]):not([type=radio]):not([type=file])").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0 || getComputedStyle(el).visibility === "hidden") return;
        if (r.height < 43.5 || r.width < 43.5) malos.push(`${el.tagName.toLowerCase()} «${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}» ${Math.round(r.width)}x${Math.round(r.height)}`);
      });
      return malos;
    });
    expect(pequenos, `objetivos táctiles de menos de 44 px a ${ancho}px`).toEqual([]);
  });
}

test("la cancha reproduce con un presupuesto de memoria razonable y sin errores de consola", async ({ page }) => {
  const errores: string[] = [];
  page.on("console", (m) => m.type() === "error" && errores.push(m.text()));
  page.on("pageerror", (e) => errores.push(e.message));
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/cancha");
  await expect(page.getByRole("button", { name: "Reproducir" })).toBeVisible();

  const heapAntes = await page.evaluate(() => (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0);
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: /Reproducir|Continuar/ }).click();
    await expect(page.getByRole("button", { name: "Reproducir" })).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: "Reiniciar" }).click();
  }
  const heapDespues = await page.evaluate(() => (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0);
  expect(errores).toEqual([]);
  if (heapAntes > 0) {
    // Tres reproducciones completas no deberían añadir más de 20 MB de heap (indicio de fuga).
    expect(heapDespues - heapAntes, "crecimiento del heap").toBeLessThan(20 * 1024 * 1024);
  }
});

test("sin conexión, con la app ya cargada, guardar el perfil sigue funcionando (los datos son locales)", async ({ page, context }) => {
  await page.goto("/perfil");
  await expect(page.getByRole("heading", { level: 1, name: "Perfil deportivo" })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Guardar perfil" }).click();
  await expect(page.getByText("Perfil guardado.")).toBeVisible();
  const guardado = await page.evaluate(() => window.localStorage.getItem("futsal-vision:v1"));
  expect(guardado).not.toBeNull();
  await context.setOffline(false);
});

// Estas dos pruebas estaban pendientes mientras la app no tenía service worker. Ahora son reales.
// Detalle y el resto de casos offline (instalación, actualización, persistencia, accesibilidad) en offline.spec.ts.
test("navegar entre pantallas sin conexión es fiable", async ({ page, context }) => {
  await page.goto("/perfil");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 15_000 }).toBe(true);
  // Sin la caché HTTP del navegador, solo la caché del service worker puede servir la página.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.clearBrowserCache");
  await context.setOffline(true);
  await page.getByRole("link", { name: "Entrenar" }).filter({ visible: true }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Entrenar" })).toBeVisible({ timeout: 10_000 });
  await context.setOffline(false);
});

test("recargar la página sin conexión sigue mostrando la app", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 15_000 }).toBe(true);
  // Sin la caché HTTP del navegador, solo la caché del service worker puede servir la página.
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.clearBrowserCache");
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await context.setOffline(false);
});
