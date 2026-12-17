import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Lote 116: la guía táctica en Conceptos — buscar, filtrar, desplegar y seguir los enlaces a lo que existe. */
test("la guía táctica busca, filtra, despliega y lleva a la cancha, a «Decide tú» y a la biblioteca", async ({ page }) => {
  await page.goto("/conceptos#guia");
  const guia = page.locator("[data-guia-tactica]");
  await expect(page.getByRole("heading", { level: 2, name: "Guía táctica" })).toBeVisible();

  await guia.getByRole("searchbox", { name: "Buscar en la guía táctica" }).fill("pantalla");
  const ficha = guia.locator('[data-guia="dm-cambio-marca"]');
  await expect(ficha).toBeVisible();
  await ficha.getByText("Ver a fondo").click();
  await expect(ficha.getByText("Errores y cómo corregirlos")).toBeVisible();
  await expect(ficha.getByRole("link", { name: "Defender un saque de banda: cambio de marca en la pantalla" })).toHaveAttribute("href", "/cancha?jugada=defender-banda-pantalla");
  await expect(ficha.getByRole("link", { name: "Cambio de marca en los cruces" })).toHaveAttribute("href", "/biblioteca/def-cambio-marca");

  // Un tema relacionado quita los filtros y se despliega.
  await ficha.getByRole("link", { name: "Bloqueos y pantallas en ataque" }).click();
  await expect(guia.getByRole("searchbox", { name: "Buscar en la guía táctica" })).toHaveValue("");
  await expect(guia.locator('[data-guia="at-bloqueos"]').getByText("Ocultar")).toBeVisible();

  // Filtros por bloque y nivel; sin resultados, estado vacío con salida.
  await guia.locator("label").filter({ hasText: /^Porteros/ }).click();
  for (const t of await guia.locator("[data-guia]").allTextContents()) expect(t).toMatch(/^Porteros/);
  await guia.getByRole("searchbox", { name: "Buscar en la guía táctica" }).fill("zzzz");
  await expect(guia.getByText("Ningún tema con esos filtros")).toBeVisible();
  await guia.getByRole("button", { name: "Quitar filtros" }).click();
  await expect(guia.locator("[data-guia]").first()).toBeVisible();

  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

  // Un enlace lleva a una situación de «Decide tú» que existe.
  await guia.getByRole("searchbox", { name: "Buscar en la guía táctica" }).fill("cierre");
  const cierre = guia.locator('[data-guia="pos-cierre"]');
  await cierre.getByText("Ver a fondo").click();
  await cierre.getByRole("link", { name: "Eres el último y te presionan: ¿regatear o pasar?" }).click();
  await expect(page).toHaveURL(/situacion=decide-regatear-ultimo/);
  await expect(page.getByText(/eres el último jugador de campo/)).toBeVisible();
});

test("un enlace con ancla a la guía (como las citas de Gemini) abre esa ficha", async ({ page }) => {
  await page.goto("/conceptos#guia-dm-cambio-marca");
  const ficha = page.locator("#guia-dm-cambio-marca");
  await expect(ficha.locator(":scope > article > details")).toHaveAttribute("open", "");
  await expect(ficha).toBeInViewport();
});

test("la situación para pensar se abre con teclado, cuelga del título de su ficha y no tiene fallos de accesibilidad (lote 118)", async ({ page }) => {
  await page.goto("/conceptos#guia");
  const ficha = page.locator("#guia-sis-40");
  await ficha.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(ficha.locator(":scope > article > details")).toHaveAttribute("open", "");
  const escenario = ficha.locator("[data-escenario]");
  await expect(escenario.getByRole("heading", { level: 4, name: "Piensa la jugada" })).toBeVisible();
  await expect(ficha.getByRole("heading", { level: 3 })).toHaveCount(1);
  await expect(escenario.getByRole("listitem")).toHaveCount(6); // 3 cosas que mirar + 3 opciones
  const r = await new AxeBuilder({ page }).include("#guia-sis-40").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("desde la ficha se llega a un vídeo relacionado de la videoteca, avisando de que necesita conexión (lote 119)", async ({ page }) => {
  await page.goto("/conceptos#guia-sis-40");
  const ficha = page.locator("#guia-sis-40");
  await expect(ficha.locator(":scope > article > details")).toHaveAttribute("open", "");
  await expect(ficha.getByText("En vídeo (necesita conexión)")).toBeVisible();
  const enlace = ficha.locator('a[href^="/biblioteca/videos?q="]').first();
  const titulo = (await enlace.textContent())!.trim();
  await enlace.click();
  await expect(page).toHaveURL(/\/biblioteca\/videos\?q=/);
  await expect(page.locator("main")).toContainText(titulo);
});

test("lote 122: la ficha del tiro desde 10 metros enlaza sus vídeos aunque no tenga ejercicio, y la videoteca dice qué derechos tiene cada uno", async ({ page }) => {
  await page.goto("/conceptos#guia-abp-sin-barrera");
  const ficha = page.locator("#guia-abp-sin-barrera");
  await expect(ficha.locator(":scope > article > details")).toHaveAttribute("open", "");
  const enlace = ficha.getByRole("link", { name: "Cómo lanzar desde los 10 metros (el antiguo doble penalti)" });
  await expect(enlace).toBeVisible();
  await enlace.click();
  await expect(page).toHaveURL(/\/biblioteca\/videos\?q=/);
  const tarjeta = page.locator('[data-video="yt-V-T8OCYhO0U"]');
  await expect(tarjeta).toBeVisible();
  await expect(tarjeta.locator("[data-derechos]")).toHaveAttribute("data-derechos", "reproduccion-oficial");
  await expect(tarjeta.locator("[data-correspondencia]")).toContainText("Demostración parcial");
});
