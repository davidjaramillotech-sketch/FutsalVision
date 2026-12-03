import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Microlecciones (ampliación, lote 4): se llega desde la Academia, se filtran por nivel y tema, la
 * pregunta se comprueba con explicación y la lección enlaza práctica y siguiente lección.
 */

test("se llega desde la Academia y el filtro por nivel y tema deja solo lo pedido", async ({ page }) => {
  await page.goto("/academia");
  await page.getByRole("main").getByRole("link", { name: /Lecciones/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Lecciones" })).toBeVisible();
  await page.getByRole("group", { name: "Nivel" }).getByText("Experto", { exact: true }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Experto" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Principiante" })).toHaveCount(0);
  await page.getByRole("group", { name: "Tema" }).getByText("Reglamento", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "1 lección" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Gestionar el final/ })).toBeVisible();
});

test("la pregunta pide una respuesta, corrige con explicación y enlaza la práctica", async ({ page }) => {
  await page.goto("/lecciones/la-pared");
  await expect(page.getByRole("heading", { level: 1, name: "La pared: pasa y acelera" })).toBeVisible();

  await page.getByRole("button", { name: "Comprobar" }).click();
  // El anunciador de rutas de Next también es un «alert»: se pide el de la pregunta por su texto.
  await expect(page.getByRole("alert").filter({ hasText: "Elige una respuesta" })).toBeVisible();

  await page.getByText("Cuando recibe la devolución.", { exact: true }).click();
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "No es esa" })).toBeVisible();

  await page.getByText("En cuanto suelta el balón.", { exact: true }).click();
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Correcto" })).toBeVisible();

  await expect(page.getByRole("link", { name: /Pared y desmarque/ })).toBeVisible();
  await page.getByRole("link", { name: /^Siguiente lección/ }).click();
  await expect(page).toHaveURL(/\/lecciones\/paralela-y-diagonal$/);
});

test("la ficha de un ejercicio lleva a la lección que lo explica", async ({ page }) => {
  await page.goto("/biblioteca/tac-cobertura");
  await page.getByRole("link", { name: /Presionar y cubrir/ }).click();
  await expect(page).toHaveURL(/\/lecciones\/presionar-y-cubrir$/);
});

test("lista y lección sin problemas de accesibilidad automáticos", async ({ page }) => {
  for (const ruta of ["/lecciones", "/lecciones/saques-cuatro-segundos"]) {
    await page.goto(ruta);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (ruta !== "/lecciones") {
      await page.getByRole("radio").first().check({ force: true });
      await page.getByRole("button", { name: "Comprobar" }).click();
    }
    const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(resultado.violations, ruta).toEqual([]);
  }
});

test("una lección avanzada dice qué conviene ver antes y recuerda lo ya respondido", async ({ page }) => {
  await page.goto("/lecciones/uno-contra-uno-defensivo");
  const antes = page.getByRole("navigation", { name: "Antes conviene ver" });
  await expect(antes.getByRole("link", { name: /Defender: entre el balón/ })).toBeVisible();
  await expect(antes.getByText("ya la has respondido")).toHaveCount(0);

  await antes.getByRole("link", { name: /Defender: entre el balón/ }).click();
  await expect(page).toHaveURL(/\/lecciones\/entre-balon-y-porteria$/);
  await page.getByText("Hacia la banda.", { exact: true }).click();
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Correcto" })).toBeVisible();

  await page.goto("/lecciones/uno-contra-uno-defensivo");
  await expect(antes.getByText("ya la has respondido")).toBeVisible();
  const resultado = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(resultado.violations).toEqual([]);
});
