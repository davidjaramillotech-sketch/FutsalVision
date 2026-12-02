import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Personalización: posiciones secundarias en el perfil y sesión que explica de dónde sale cada motivo.
 * Datos sembrados en el localStorage de la prueba.
 */

const CLAVE = "futsal-vision:v1";
const datos = (extra: object = {}) => ({
  version: 1,
  perfil: {
    nombre: "Dani", posicion: "ala", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false,
    objetivos: ["regate", "tactica"], material: ["balon", "conos", "pared", "porteria"], dias: [0, 1, 2, 3, 4, 5, 6],
    minutosPorSesion: 30, molestias: [], participantesHabituales: { total: 1, porteros: 0 }, ...extra,
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
});
async function sembrar(page: Page, d = datos()) {
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify(d)] as const,
  );
}
const guardado = (page: Page) => page.evaluate((c) => JSON.parse(window.localStorage.getItem(c) ?? "null"), CLAVE);

test("las posiciones secundarias se guardan, no incluyen la principal y sobreviven a recargar", async ({ page }) => {
  await sembrar(page);
  await page.goto("/perfil");
  const otras = page.getByRole("group", { name: "Otras posiciones que juegas" });
  await expect(otras.getByText("Ala", { exact: true })).toHaveCount(0);
  await otras.getByText("Cierre", { exact: true }).click();
  await page.getByRole("button", { name: "Guardar perfil" }).click();
  await expect.poll(async () => (await guardado(page)).perfil.posicionesSecundarias).toEqual(["cierre"]);
  await page.reload();
  await expect(page.getByRole("group", { name: "Otras posiciones que juegas" }).getByRole("checkbox", { name: "Cierre" })).toBeChecked();

  // Cambiar la principal a la secundaria la saca de la lista secundaria.
  await page.getByRole("group", { name: "Posición", exact: true }).getByText("Cierre", { exact: true }).click();
  await page.getByRole("button", { name: "Guardar perfil" }).click();
  await expect.poll(async () => (await guardado(page)).perfil.posicion).toBe("cierre");
  expect((await guardado(page)).perfil.posicionesSecundarias).toBeUndefined();
});

test("la sesión dice qué datos usa y de dónde sale cada motivo", async ({ page }) => {
  await sembrar(page, datos({ posicionesSecundarias: ["pivot"] }));
  await page.goto("/entrenar");
  await expect(page.getByRole("heading", { name: /Tu sesión: unos/ })).toBeVisible();
  const resumen = page.getByText("Cómo se ha preparado esta sesión");
  await resumen.click();
  await expect(page.getByText(/Tu perfil: posición ala y otras/)).toBeVisible();
  await expect(page.getByText(/Aún no hay sesiones registradas/)).toBeVisible();
  await expect(page.getByText(/dos evaluaciones o más/)).toBeVisible();
  // Cada «Por qué» nombra su fuente.
  const motivos = page.getByText(/Por qué:/);
  expect(await motivos.count()).toBeGreaterThan(2);
  await expect(page.getByText(/\(tu perfil\)|\(criterio general\)|\(tu elección de hoy\)/).first()).toBeVisible();
});

test("tras una sesión muy cansada la sesión lo dice y avisa de los datos usados", async ({ page }) => {
  const ayer = new Date(Date.now() - 24 * 3600 * 1000);
  const fecha = `${ayer.getFullYear()}-${String(ayer.getMonth() + 1).padStart(2, "0")}-${String(ayer.getDate()).padStart(2, "0")}`;
  const d = datos();
  (d as { registros: unknown[] }).registros = [
    { id: "r1", fecha, modo: "normal", participantes: { total: 1, porteros: 0 }, items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: true, reps: 4 }] }], rpe: 9, fatiga: 5, duracionMin: 40 },
  ];
  await sembrar(page, d);
  await page.goto("/entrenar");
  await page.getByText("Cómo se ha preparado esta sesión").click();
  await expect(page.getByText(/Tu carga reciente: una sesión de hace 1 día con fatiga 5 de 5/)).toBeVisible();
  await expect(page.getByText(/Tu historial: 1 sesión registrada/)).toBeVisible();
});

test("perfil y sesión sin infracciones de accesibilidad", async ({ page }) => {
  await sembrar(page);
  for (const ruta of ["/perfil", "/entrenar"]) {
    await page.goto(ruta);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations, ruta).toEqual([]);
  }
});
