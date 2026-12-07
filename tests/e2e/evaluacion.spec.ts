import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Evaluación por módulos (lote 49): cada prueba física se adapta al perfil. Datos sembrados; no escribe nada. */

const CLAVE = "futsal-vision:v1";

test("con una molestia en la rodilla y siendo menor, las pruebas de piernas no se recomiendan hoy y avisan de la supervisión", async ({ page }) => {
  const datos = {
    version: 1,
    perfil: {
      nombre: "Leo", posicion: "ala", nivel: "iniciacion", experienciaAnios: 1, menorDeEdad: true, objetivos: ["tecnica"],
      material: ["balon", "conos"], dias: [1, 3], minutosPorSesion: 30, molestias: ["rodilla"], participantesHabituales: { total: 1, porteros: 0 },
    },
    plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
  };
  await page.addInitScript(([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos)] as const);
  await page.goto("/evaluacion");
  const antes = await page.evaluate((c) => localStorage.getItem(c), CLAVE);
  for (const c of ["sprint10m", "zigzagBalon", "saltoVertical"]) {
    await expect(page.locator(`[data-prueba="${c}"]`)).toHaveAttribute("data-recomendada", "false");
    await expect(page.locator(`[data-prueba="${c}"] summary`)).toContainText("No recomendada hoy");
  }
  const toques = page.locator('[data-prueba="toques"]');
  await expect(toques).toHaveAttribute("data-recomendada", "true");
  const salto = page.locator('[data-prueba="saltoVertical"]');
  await salto.locator("summary").click();
  await expect(salto).toContainText("Para ti, según tu perfil");
  await expect(salto).toContainText("molestia en la rodilla, que esta prueba carga");
  await expect(salto).toContainText("Eres menor de edad: hazla con un adulto que supervise");
  await expect(salto).toContainText("Si empiezas, practica antes 3 o 4 aterrizajes suaves");
  expect(await page.evaluate((c) => localStorage.getItem(c), CLAVE)).toBe(antes);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});
