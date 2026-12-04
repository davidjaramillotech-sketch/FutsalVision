import { expect, test } from "@playwright/test";

/** Calentamiento suelto (lote 25). Axe y desbordamiento de la ruta: app.spec y responsive.spec. */

test("el calentamiento cambia con el tiempo y el puesto, y se detiene con una señal de alarma", async ({ page }) => {
  await page.goto("/calentamiento");
  await expect(page.getByRole("heading", { level: 1, name: "Calentamiento" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: /^10 minutos/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Activación general" })).toBeVisible();

  await page.getByText("5 minutos", { exact: true }).click();
  await expect(page.getByRole("heading", { level: 3, name: "5 minutos · 2 pasos" })).toBeVisible();

  await page.getByText("20 minutos", { exact: true }).click();
  await expect(page.getByRole("heading", { level: 3, name: /^20 minutos/ })).toBeVisible();
  const hombros = page.getByRole("link", { name: /Hombros y espalda alta/ });
  await expect(hombros).toHaveCount(0);
  await page.getByText("Portero", { exact: true }).click();
  await expect(hombros).toBeVisible();

  await page.getByLabel(/Dolor agudo o punzante/).check();
  await expect(page.getByText("Hoy no hagas la rutina ni entrenes")).toBeVisible();
  await expect(page.getByRole("link", { name: "Activación general" })).toHaveCount(0);
});

test("se llega al calentamiento desde la Academia y sus pasos abren la ficha", async ({ page }) => {
  await page.goto("/academia");
  await page.getByRole("main").getByRole("link", { name: /Calentamiento/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Calentamiento" })).toBeVisible();
  await page.getByRole("link", { name: "Activación general" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Activación general" })).toBeVisible();
});

test("el calentamiento se abre sin conexión", async ({ page, context }) => {
  await page.goto("/calentamiento");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.clearBrowserCache");
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Calentamiento" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Activación general" })).toBeVisible();
});
