import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * «Por dónde seguir» en la Academia (lote 48): sugerencias en orden, con su motivo y su acción, según los datos y
 * la posición. Datos sembrados en el localStorage de la prueba: nunca toca datos reales ni escribe nada.
 */

const CLAVE = "futsal-vision:v1";
const perfil = (posicion: string) => ({
  nombre: "Dani", posicion, nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false,
  objetivos: ["tactica"], material: ["balon", "conos", "pared", "porteria"], dias: [1, 3],
  minutosPorSesion: 30, molestias: [], participantesHabituales: { total: 1, porteros: 0 },
});

async function sembrar(page: Page, datos: object) {
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify({ version: 1, plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false }, ...datos })] as const,
  );
}

test("un pívot sin datos empieza por la base y una pregunta fallada pasa a ser lo primero, sin cambiar nada guardado", async ({ page }) => {
  await sembrar(page, {
    perfil: perfil("pivot"),
    aprendizaje: { lecciones: [{ leccionId: "pivot-proteger-girar", primera: "2026-12-01", ultima: "2026-12-01", intentos: 1, aciertos: 0, racha: 0, ultimaCorrecta: false }] },
  });
  await page.goto("/academia");
  const antes = await page.evaluate((c) => window.localStorage.getItem(c), CLAVE);
  const seguir = page.getByRole("region", { name: "Por dónde seguir" });
  const items = seguir.getByRole("listitem");
  await expect(items).toHaveCount(3);
  await expect(items.nth(0)).toContainText("Repasar: Protección del balón");
  await expect(items.nth(0)).toContainText("Fallaste la última vez la pregunta de su lección");
  await expect(seguir.locator('[data-sugerencia="base"]').first()).toContainText("Control y dominio del balón");
  await expect(seguir).toContainText("clave para un pívot");
  await expect(items.nth(2)).toContainText("Para cualquier posición: Pase");
  await expect(seguir).toContainText("No sustituye a tu entrenador");
  await expect(items.nth(0).getByRole("link")).toHaveAttribute("href", /\/lecciones\//);
  expect(await page.evaluate((c) => window.localStorage.getItem(c), CLAVE)).toBe(antes);
  const r = await new AxeBuilder({ page }).include('section[aria-labelledby="por-donde-seguir"]').withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("sin perfil, propone competencias comunes y pide la posición para ajustarse", async ({ page }) => {
  await sembrar(page, { perfil: null });
  await page.goto("/academia");
  const seguir = page.getByRole("region", { name: "Por dónde seguir" });
  await expect(seguir.getByRole("listitem")).toHaveCount(3);
  await expect(seguir).toContainText("cualquier posición");
  await expect(seguir).toContainText("con tu posición en el perfil se ajusta a ella");
});
