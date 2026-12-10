import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Favoritos, vistos y «última vez que lo hiciste» en la biblioteca (lote 101). Datos sembrados; nada externo. */
const CLAVE = "futsal-vision:v1";
const HECHO = "fis-core-planchas";
const datos = {
  version: 1,
  perfil: null,
  plan: null,
  registros: [
    {
      id: "r-1", fecha: "2026-12-01", modo: "normal", participantes: { total: 1, porteros: 0 }, rpe: 5, fatiga: 2, duracionMin: 30,
      items: [{ ejercicioId: HECHO, series: [{ hecho: true }] }],
    },
  ],
  evaluaciones: [],
  ajustes: { reducirMovimiento: false },
};
const sembrar = (page: Page) => page.addInitScript(([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos)] as const);
const guardado = (page: Page) => page.evaluate((c) => JSON.parse(localStorage.getItem(c)!), CLAVE);

test("favoritos y vistos persisten, recargar no duplica nada y hecho solo sale de las sesiones registradas", async ({ page }) => {
  await sembrar(page);
  await page.goto(`/biblioteca/${HECHO}`);
  const marcas = page.locator("[data-marcas-ejercicio]");
  await expect(marcas.locator("[data-ultima-vez]")).toContainText("Lo has hecho en 1 sesión");
  await expect.poll(async () => (await guardado(page)).biblioteca?.vistos?.[0]?.ejercicioId).toBe(HECHO);

  const boton = marcas.getByRole("button", { name: /Añadir a favoritos/ });
  await boton.click();
  await expect(marcas.getByRole("button", { name: /En favoritos/ })).toHaveAttribute("aria-pressed", "true");

  // Recargar la misma ficha no escribe ni repite el visto.
  const antes = await page.evaluate((c) => localStorage.getItem(c), CLAVE);
  await page.reload();
  await expect(page.locator("[data-marcas-ejercicio]").getByRole("button", { name: /En favoritos/ })).toBeVisible();
  expect(await page.evaluate((c) => localStorage.getItem(c), CLAVE)).toBe(antes);

  // Ver otra ficha no la marca como hecha.
  await page.goto("/biblioteca/por-caidas");
  await expect(page.locator("[data-ultima-vez]")).toHaveText("Todavía no lo has hecho en ninguna sesión registrada.");
  await expect.poll(async () => (await guardado(page)).biblioteca.vistos.map((v: { ejercicioId: string }) => v.ejercicioId)).toEqual(["por-caidas", HECHO]);
  const d = await guardado(page);
  expect(d.registros).toHaveLength(1);
  expect(d.biblioteca.favoritos.map((f: { ejercicioId: string }) => f.ejercicioId)).toEqual([HECHO]);

  // En la biblioteca: vistos hace poco y filtro de favoritos.
  await page.goto("/biblioteca");
  const vistos = page.locator("[data-vistos]");
  await expect(vistos.getByRole("link")).toHaveCount(2);
  await expect(vistos.getByRole("link").first()).toHaveAttribute("href", "/biblioteca/por-caidas");
  await page.getByLabel(/Solo mis favoritos/).check();
  await expect(page.getByText("1 ejercicio", { exact: false }).first()).toBeVisible();
  await expect(page.locator(`a[href="/biblioteca/${HECHO}"]`).first()).toBeVisible();
  await expect(page.locator('a[href="/biblioteca/por-caidas"]')).toHaveCount(0);

  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("sin conexión se puede marcar y desmarcar un favorito", async ({ page, context }) => {
  await sembrar(page);
  await page.goto("/biblioteca/por-caidas");
  await expect(page.locator("[data-marcas-ejercicio]")).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: /Añadir a favoritos/ }).click();
  await expect(page.getByRole("button", { name: /En favoritos/ })).toBeVisible();
  expect((await guardado(page)).biblioteca.favoritos).toHaveLength(1);
  await page.getByRole("button", { name: /En favoritos/ }).click();
  expect((await guardado(page)).biblioteca.favoritos).toHaveLength(0);
  await context.setOffline(false);
});

test("desde una sesión en curso, la ficha ofrece volver a la sesión sin perderla (lote 105)", async ({ page }) => {
  const perfil = {
    nombre: "Dani", posicion: "ala", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false, objetivos: ["regate"],
    material: ["balon", "conos", "pared", "porteria"], dias: [0, 1, 2, 3, 4, 5, 6], minutosPorSesion: 15, molestias: [],
    participantesHabituales: { total: 1, porteros: 0 },
  };
  await page.addInitScript(([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); }, [CLAVE, JSON.stringify({ ...datos, perfil })] as const);
  await page.goto("/entrenar");
  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
  const borrador = await page.evaluate(() => localStorage.getItem("futsal-vision:sesion-en-curso"));
  const id = JSON.parse(borrador!).items[0].ejercicioId as string;

  await page.goto(`/biblioteca/${id}`);
  const aviso = page.locator("[data-volver-sesion]");
  await expect(aviso).toContainText("Este ejercicio está en tu sesión sin terminar.");
  await aviso.getByRole("link", { name: "Volver a la sesión" }).click();
  // Entrenar protege la sesión: la ofrece como pendiente y se continúa con un toque, sin perder nada.
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
  await page.getByRole("button", { name: "Continuar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("futsal-vision:sesion-en-curso"))).not.toBeNull();

  // Un ejercicio que no está en la sesión no muestra el aviso.
  const otro = (await page.evaluate(() => JSON.parse(localStorage.getItem("futsal-vision:sesion-en-curso")!).items.map((i: { ejercicioId: string }) => i.ejercicioId))) as string[];
  await page.goto(`/biblioteca/${["fis-core-planchas", "por-caidas", "rec-cadera-90-90"].find((x) => !otro.includes(x))}`);
  await expect(page.locator("[data-marcas-ejercicio]")).toBeVisible();
  await expect(page.locator("[data-volver-sesion]")).toHaveCount(0);
});
