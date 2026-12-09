import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Lote 55: de la competencia a la cancha, la jugada y «Decide tú» con enlaces directos. Datos sembrados; no escribe nada. */

const CLAVE = "futsal-vision:v1";
const datos = {
  version: 1,
  perfil: {
    nombre: "Dani", posicion: "cierre", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false, objetivos: ["tactica"],
    material: ["balon", "conos", "porteria"], dias: [1, 3], minutosPorSesion: 45, molestias: [], participantesHabituales: { total: 4, porteros: 1 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
};
const sembrar = (page: Page) =>
  page.addInitScript(([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos)] as const);

test("desde «Defensa del pívot»: entender, verlo en la cancha, practicarlo y decidir en una situación concreta", async ({ page }) => {
  await sembrar(page);
  await page.goto("/academia");
  await page.getByText("Táctica defensiva", { exact: true }).click();
  const ficha = page.locator('[data-competencia="def-pivot"]');
  await ficha.getByText("Recorrido: entender, ver, practicar, decidir y evaluar").click();
  const recorrido = ficha.locator('[data-recorrido="def-pivot"]');
  await expect(recorrido.getByRole("link", { name: /\(iniciación\)$/ }).first()).toHaveAttribute("href", "/biblioteca/piv-def-marcar-espaldas");
  const r = await new AxeBuilder({ page }).include('[data-recorrido="def-pivot"]').withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);

  // Decidir: abre la situación concreta en la cancha.
  await recorrido.getByRole("link", { name: "Defiendes al pívot" }).click();
  await expect(page).toHaveURL(/\/cancha\?situacion=decide-defender-pivot$/);
  await expect(page.getByLabel("Situación", { exact: true })).toHaveValue("decide-defender-pivot");
  await expect(page.getByRole("img", { name: /Defiendes al pívot: ¿qué haces\?/ }).first()).toBeVisible();
});

test("una jugada enlazada se abre aunque necesite más gente y lista los ejercicios que la usan como demostración", async ({ page }) => {
  await sembrar(page);
  await page.goto("/cancha?jugada=tercer-hombre");
  const jugada = page.locator("#jugada");
  await expect(jugada.getByRole("heading", { name: "El tercer hombre" })).toBeVisible();
  await expect(page.getByText("Hoy no sois suficientes para practicarla, pero puedes estudiarla.")).toBeVisible();
  await expect(jugada.getByRole("link", { name: /Defender al tercer hombre/ })).toBeVisible();
  // Un id que no existe se ignora: la página funciona igual.
  await page.goto("/cancha?jugada=no-existe&situacion=tampoco");
  await expect(page.getByLabel("Situación", { exact: true })).toHaveValue("");
});

test("en Rutas, la de tu posición sale primero y lleva a la pista con un ejercicio y una situación por competencia clave", async ({ page }) => {
  await page.addInitScript(
    ([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); },
    [CLAVE, JSON.stringify({ ...datos, perfil: { ...datos.perfil, posicion: "pivot" } })] as const,
  );
  await page.goto("/rutas");
  const primera = page.locator("section[id^='ruta-']").first();
  await expect(primera).toHaveAttribute("id", "ruta-pivot");
  await expect(primera.getByText("Para tu posición")).toBeVisible();
  await primera.getByText("Llevarlo a la pista: lo clave de la posición").click();
  const practica = primera.locator('[data-practica-ruta="pivot"]');
  await expect(practica.getByRole("link", { name: /^Practicar: Pívot en parejas/ })).toHaveAttribute("href", "/biblioteca/piv-espaldas-descarga");
  await expect(practica.getByRole("link", { name: /^Decidir: / }).first()).toHaveAttribute("href", /^\/cancha\?situacion=/);
  const r = await new AxeBuilder({ page }).include("#ruta-pivot").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("el recorrido de «Rotaciones y sistemas» incluye un equipo real antes de practicar (lote 77)", async ({ page }) => {
  await sembrar(page);
  await page.goto("/academia");
  await page.getByText("Táctica ofensiva", { exact: true }).click();
  const ficha = page.locator('[data-competencia="ata-rotaciones"]');
  await ficha.getByText("Recorrido: entender, ver, practicar, decidir y evaluar").click();
  const recorrido = ficha.locator('[data-recorrido="ata-rotaciones"]');
  await expect(recorrido.getByText("Un equipo real")).toBeVisible();
  await expect(recorrido.locator('a[href^="/cancha?caso="]').first()).toBeVisible();
  const r = await new AxeBuilder({ page }).include('[data-recorrido="ata-rotaciones"]').withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});
