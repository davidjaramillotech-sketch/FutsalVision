import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Lote 111: «Progreso y estadísticas» muestra también lo aprendido en las lecciones, sin inventar porcentajes. */
const CLAVE = "futsal-vision:v1";
const datos = (lecciones: unknown[]) => ({
  version: 1,
  perfil: {
    nombre: "Dani", posicion: "ala", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false, objetivos: ["tecnica"],
    material: ["balon", "conos"], dias: [1, 3], minutosPorSesion: 30, molestias: [], participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
  aprendizaje: { lecciones },
});
const sembrar = (page: Page, lecciones: unknown[]) =>
  page.addInitScript(([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos(lecciones))] as const);
const hoy = new Date().toISOString().slice(0, 10);

test("con lecciones respondidas y sin sesiones, el progreso muestra lo aprendido y qué repasar", async ({ page }) => {
  await sembrar(page, [
    { leccionId: "la-pared", primera: hoy, ultima: hoy, intentos: 2, aciertos: 1, racha: 1, ultimaCorrecta: true },
    { leccionId: "perfil-corporal", primera: hoy, ultima: hoy, intentos: 1, aciertos: 0, racha: 0, ultimaCorrecta: false },
  ]);
  await page.goto("/estadisticas");
  await expect(page.getByText("Todavía no hay datos")).toHaveCount(0);
  // Sin sesiones, un estado vacío con su acción en lugar de una pared de ceros.
  await expect(page.getByText("Aún no has registrado sesiones")).toBeVisible();
  await expect(page.getByText("Sesiones por semana")).toHaveCount(0);
  const seccion = page.locator("[data-aprendizaje]");
  await expect(seccion).toContainText("2");
  await expect(seccion).toContainText("de 40 lecciones respondidas");
  // Tres respuestas: sin porcentaje, y se explica por qué.
  await expect(page.getByText(/1 de 3 respuestas correctas\. Con menos de cinco respuestas/)).toBeVisible();
  await expect(page.locator("[data-aprendizaje-pendiente]")).toContainText("Para repasar: 1");
  await expect(page.getByRole("link", { name: "Tus competencias y por dónde seguir" })).toHaveAttribute("href", "/academia#por-donde-seguir");
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("con cinco respuestas o más, da el porcentaje", async ({ page }) => {
  await sembrar(page, [{ leccionId: "la-pared", primera: hoy, ultima: hoy, intentos: 5, aciertos: 4, racha: 2, ultimaCorrecta: true }]);
  await page.goto("/estadisticas");
  await expect(page.getByText("4 de 5 respuestas correctas (80 %).")).toBeVisible();
});
