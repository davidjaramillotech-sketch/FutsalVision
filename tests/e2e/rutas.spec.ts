import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Rutas de aprendizaje y prueba inicial: se llega desde la Academia, la prueba propone una ruta sin guardar
 * nada y la ruta refleja el progreso real de las lecciones.
 */

const CLAVE = "futsal-vision:v1";
const guardado = (page: import("@playwright/test").Page) => page.evaluate((c) => window.localStorage.getItem(c), CLAVE);

test("la prueba inicial propone una ruta, se puede volver de una lección y no guarda nada", async ({ page }) => {
  await page.goto("/academia");
  await page.getByRole("main").getByRole("link", { name: /Rutas de aprendizaje/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Rutas de aprendizaje" })).toBeVisible();
  const antes = await guardado(page);
  await page.getByRole("link", { name: "Hacer la prueba inicial" }).click();

  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Elige una respuesta" })).toBeVisible();
  for (let i = 1; i <= 10; i++) {
    await expect(page.getByRole("heading", { name: `Pregunta ${i} de 10` })).toBeVisible();
    if (i > 1) await expect(page.getByRole("heading", { name: `Pregunta ${i} de 10` })).toBeFocused();
    await page.getByRole("button", { name: "No lo sé" }).click();
  }
  await expect(page.getByRole("heading", { name: "Tu punto de partida" })).toBeFocused();
  await expect(page.getByText("0 de 10 respuestas correctas")).toBeVisible();
  await expect(page.getByText("Ruta propuesta: Empiezo desde cero")).toBeVisible();
  expect(await guardado(page)).toBe(antes);

  // Ir a una lección y volver conserva el resultado.
  await page.getByRole("link", { name: "Lección: La pared: pasa y acelera" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "La pared: pasa y acelera" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Tu punto de partida" })).toBeVisible();

  await page.getByRole("link", { name: "Ver esta ruta" }).click();
  await expect(page).toHaveURL(/\/rutas#ruta-desde-cero$/);
  await expect(page.getByRole("heading", { level: 2, name: "Empiezo desde cero" })).toBeInViewport();
});

test("la ruta avanza con las lecciones respondidas", async ({ page }) => {
  await page.goto("/rutas");
  const ruta = page.locator("#ruta-desde-cero");
  await expect(ruta.getByText("0 de 7 respondidas · 0 practicadas")).toBeVisible();
  await ruta.getByRole("link", { name: /^Seguir con: Perfílate antes de recibir/ }).click();
  await page.getByText("Miro por encima del hombro y me coloco de lado.", { exact: true }).click();
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Correcto" })).toBeVisible();

  await page.goto("/rutas");
  await expect(ruta.getByText("1 de 7 respondidas · 0 practicadas")).toBeVisible();
  await expect(ruta.getByRole("link", { name: /^Practicar: Perfílate antes de recibir/ })).toBeVisible();
  await ruta.getByText("Ver las 7 lecciones").click();
  await expect(ruta.getByText("· Falta practicarla")).toBeVisible();
});

test("rutas y prueba sin problemas de accesibilidad automáticos ni desbordamiento", async ({ page }) => {
  for (const ruta of ["/rutas", "/prueba-inicial"]) {
    await page.goto(ruta);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (ruta === "/rutas") for (const resumen of await page.locator("summary").all()) await resumen.click();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${ruta} → ${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${ruta} desborda`).toBe(true);
  }
});

test("la lección ofrece las señales y el repaso con tarjetas destapa la respuesta sin guardar nada", async ({ page }) => {
  await page.goto("/lecciones/temporizar");
  await expect(page.getByRole("heading", { name: "De otra forma: si ves esto, haz esto" })).toBeVisible();
  await expect(page.getByText("Defiendes tú solo contra dos.")).toBeVisible();

  await page.goto("/repaso");
  const antes = await guardado(page);
  await page.getByRole("group", { name: "Qué repasar" }).getByText("Portero", { exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tarjeta 1 de 12" })).toBeVisible();
  await expect(page.getByText("El balón se mueve de una zona a otra.")).toBeVisible();
  await expect(page.getByText("Desplázate en arco, sin cruzar los pies.")).toHaveCount(0);
  await page.getByRole("button", { name: "Ver qué hacer" }).click();
  await expect(page.getByText("Desplázate en arco, sin cruzar los pies.")).toBeFocused();
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  for (let i = 1; i < 12; i++) {
    await page.getByRole("button", { name: "Siguiente tarjeta" }).click();
    await expect(page.getByRole("heading", { name: `Tarjeta ${i + 1} de 12` })).toBeFocused();
    await page.getByRole("button", { name: "Ver qué hacer" }).click();
  }
  await page.getByRole("button", { name: "Terminar" }).click();
  await expect(page.getByRole("heading", { name: "Repaso terminado" })).toBeFocused();
  expect(await guardado(page)).toBe(antes);
});

test("las rutas por objetivo llevan a la pista y a decidir (lote 68)", async ({ page }) => {
  await page.goto("/rutas");
  const practica = page.locator('[data-practica-ruta="objetivo-primer-toque"]');
  await practica.locator("summary").click();
  await expect(practica.locator("summary")).toHaveText("Llevarlo a la pista: lo clave de este objetivo");
  await expect(practica.getByRole("link", { name: /^Practicar/ }).first()).toHaveAttribute("href", /^\/biblioteca\//);
});

test("las rutas muestran los casos reales detrás de la lección que los explica, y el enlace abre el caso (lote 77)", async ({ page }) => {
  await page.goto("/rutas");
  const casos = page.locator('[data-casos-ruta="jugar-en-equipo"]');
  await casos.locator("summary").click();
  await expect(casos.getByText(/^Después de «/).first()).toBeVisible();
  await casos.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/cancha\?caso=/);
  await expect(page.locator("[data-casos-reales] details[open]")).toHaveCount(1);
});
