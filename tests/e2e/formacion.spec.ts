import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Lote 111: correcciones en las lecciones, conceptos conectados, «Decide tú» de portero y balón parado nuevo. */
const WCAG = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];
const sinDesbordar = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

test("la lección dice cómo corregir cada error y cuándo aparece en el partido", async ({ page }) => {
  await page.goto("/lecciones/la-pared");
  await expect(page.getByRole("heading", { name: "Errores habituales y cómo corregirlos" })).toBeVisible();
  const errores = page.locator("[data-errores-leccion] li");
  await expect(errores).toHaveCount(3);
  for (const li of await errores.all()) await expect(li).toContainText("Corrígelo:");
  await expect(page.locator("[data-en-partido]")).toContainText("La señal");
  expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
  await sinDesbordar(page);
});

test("los conceptos llevan a sus lecciones y ejercicios, y hay bloqueo o pantalla y figuras del portero", async ({ page }) => {
  await page.goto("/conceptos#bloqueo-pantalla");
  const bloqueo = page.locator("article#bloqueo-pantalla");
  await expect(bloqueo).toContainText("sin empujar ni agarrar");
  await expect(bloqueo.getByRole("link", { name: "Córner: acordar, arrastrar y llegar" })).toHaveAttribute("href", "/lecciones/corner-ensayado");
  await expect(bloqueo.getByRole("link", { name: "Cambio de marca en los cruces" })).toHaveAttribute("href", "/biblioteca/def-cambio-marca");
  const figuras = page.locator("article#figuras-portero");
  await expect(figuras.getByRole("link", { name: "La cruz: tapar el tiro cercano" })).toBeVisible();
  await figuras.getByRole("link", { name: "Portero: atrapar, desviar y caer sin hacerte daño" }).click();
  await expect(page).toHaveURL(/\/lecciones\/portero-blocar-desviar$/);
  await page.goto("/conceptos");
  expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
  await sinDesbordar(page);
});

test("«Decide tú» de portero: el remate cercano explica cada opción y reconoce la cruz", async ({ page }) => {
  await page.goto("/cancha?situacion=decide-portero-cruz");
  await expect(page.getByText(/remata de primeras a unos cuatro metros de ti/)).toBeVisible();
  await page.getByText("Estirarte hacia un lado", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hay una opción mejor" })).toContainText("no hay tiempo de adivinar");
  await page.getByText("Bajar a la cruz en el momento del golpeo", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Buena decisión" })).toContainText("hueco entre las piernas cerrado");
  expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
  await sinDesbordar(page);
});

test("la cancha tiene la falta ensayada y la defensa del saque de banda, con su ficha y su ejercicio", async ({ page }) => {
  await page.goto("/cancha?jugada=falta-amago-suela");
  await expect(page.getByRole("heading", { level: 2, name: "Falta ensayada: amago y toque de suela al lado" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Falta ensayada: amago y toque de suela al lado/ }).last()).toHaveAttribute("href", "/biblioteca/bp-falta-amago-suela");
  await page.goto("/cancha?jugada=defender-banda-pantalla");
  await expect(page.getByRole("heading", { level: 2, name: "Defender un saque de banda: cambio de marca en la pantalla" })).toBeVisible();
  await expect(page.getByText("Quien ve venir la pantalla avisa en voz alta («¡cambio!»).")).toBeVisible();
  await sinDesbordar(page);
});

test("el ejercicio nuevo de protección tiene su demostración y está en su lección", async ({ page }) => {
  await page.goto("/biblioteca/hab-proteccion-espaldas-puertas");
  await expect(page.getByRole("heading", { level: 1, name: "Proteger de espaldas ante un defensor y salir por una puerta" })).toBeVisible();
  await expect(page.getByText("Proteger de espaldas y salir por la puerta libre").first()).toBeVisible();
  await page.goto("/lecciones/pivot-proteger-girar");
  await expect(page.getByRole("link", { name: /Proteger de espaldas ante un defensor/ }).first()).toBeVisible();
});

test("lote 113: «Decide tú» de reglas — con cinco faltas, la falta regala un tiro sin barrera", async ({ page }) => {
  await page.goto("/cancha?situacion=decide-cinco-faltas");
  await expect(page.getByText(/Tu equipo lleva cinco faltas en este tiempo/)).toBeVisible();
  await page.getByText("Cortarlo con una falta", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hay una opción mejor" })).toContainText("sexta falta acumulada");
  await page.getByText("Acompañarle sin entrar, cerrando el centro", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Buena decisión" })).toContainText("Sin falta, sin tiro libre");
  expect((await new AxeBuilder({ page }).withTags(WCAG).analyze()).violations).toEqual([]);
  await sinDesbordar(page);
});
