import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { EJERCICIOS } from "../../src/domain/ejercicios";
import { TEMAS, areaPrincipal, ejerciciosDeArea, ejerciciosDeTema, temasDeArea } from "../../src/domain/taxonomia";

const CLAVE = "futsal-vision:v1";

const PERFIL = {
  nombre: "Dani",
  posicion: "ala",
  nivel: "avanzado",
  experienciaAnios: 3,
  menorDeEdad: false,
  objetivos: ["regate", "tactica"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [0, 1, 2, 3, 4, 5, 6],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
};

async function sembrar(page: Page) {
  const datos = { version: 1, perfil: PERFIL, plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false } };
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify(datos)] as const,
  );
}

test("Físico muestra sus 16 temas y cada uno tiene ejercicios o lo dice claramente", async ({ page }) => {
  await page.goto("/entrenar/fisico");
  await expect(page.getByRole("heading", { level: 1, name: "Físico" })).toBeVisible();
  const temas = temasDeArea("fisico");
  await expect(page.getByRole("navigation", { name: "Temas de Físico" }).getByRole("link")).toHaveCount(temas.length);
  for (const t of temas) {
    const seccion = page.locator(`section#tema-${t}`);
    await expect(seccion.getByRole("heading", { level: 2, name: TEMAS[t].nombre, exact: true })).toBeVisible();
    const n = ejerciciosDeTema(EJERCICIOS, t).length;
    if (n === 0) await expect(seccion.getByText("Todavía no hay ejercicios dedicados a este tema.")).toBeVisible();
    else await expect(seccion.getByRole("listitem")).toHaveCount(n);
  }
});

test("desde Entrenar se llega a un área y se prepara una sesión solo de esa área", async ({ page }) => {
  await sembrar(page);
  await page.goto("/entrenar");
  const accesos = page.getByRole("region", { name: "Ejercicios por área" });
  await expect(accesos.getByRole("link")).toHaveCount(5);
  await accesos.getByRole("link", { name: /^Tiro al arco/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Tiro al arco" })).toBeVisible();

  await page.getByRole("link", { name: "Preparar una sesión de Tiro al arco" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Entrenar" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Tiro al arco" })).toBeChecked();

  // Con una persona: todos los ejercicios principales son de tiro (los de activación y calma van aparte).
  const lista = page.getByRole("region", { name: /^Tu sesión/ }).getByRole("listitem");
  const titulos = await lista.getByRole("link").allTextContents();
  const tiro = new Set(EJERCICIOS.filter((e) => areaPrincipal(e) === "tiro").map((e) => e.titulo));
  const principales = titulos.filter((t) => t !== "Activación general" && t !== "Vuelta a la calma");
  expect(principales.length).toBeGreaterThan(0);
  for (const t of principales) expect(tiro.has(t), t).toBe(true);

  // Volver al plan quita el enfoque.
  // Los radios son chips: el input es invisible y se pulsa la etiqueta, como en el resto de pruebas.
  await page.locator("label").filter({ hasText: /^Tus objetivos$/ }).click();
  await expect(page.getByRole("radio", { name: "Tus objetivos" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Tiro al arco" })).not.toBeChecked();
  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
});

test("la biblioteca filtra por área y por tema, y la ficha enlaza a sus temas", async ({ page }) => {
  await page.goto("/biblioteca");
  await page.getByLabel("Mostrar solo los que podemos hacer hoy").uncheck();
  // Área, tema y posición van plegados en «Más filtros» para que el móvil no empiece con un formulario.
  await page.getByRole("button", { name: "Más filtros" }).click();
  await page.getByLabel("Área").selectOption({ label: "Habilidad" });
  const n = ejerciciosDeArea(EJERCICIOS, "habilidad").length;
  await expect(page.getByText(n === 1 ? "1 ejercicio" : `${n} ejercicios`, { exact: true })).toBeVisible();

  await page.getByLabel("Tema").selectOption({ label: "Control con suela" });
  const conSuela = ejerciciosDeTema(EJERCICIOS, "hab-suela");
  await expect(page.locator("main ul").first().getByRole("listitem")).toHaveCount(conSuela.length);

  // El buscador encuentra por nombre de tema aunque no aparezca en el título.
  await page.getByLabel("Tema").selectOption({ label: "Todos" });
  await page.getByLabel("Área").selectOption({ label: "Todas" });
  await page.getByLabel("Buscar").fill("pierna menos habil");
  const sinAcentos = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const conPierna = EJERCICIOS.filter((e) =>
    sinAcentos([e.titulo, e.objetivo, ...e.temas.map((t) => TEMAS[t].nombre), ...(e.etiquetas ?? [])].join(" ")).includes("pierna menos habil"),
  );
  expect(conPierna.length, "hay ejercicios etiquetados con la pierna menos hábil").toBeGreaterThan(0);
  await expect(page.locator("main ul").first().getByRole("listitem")).toHaveCount(conPierna.length);

  await page.goto("/biblioteca/fin-pared-tiro");
  await expect(page.getByRole("link", { name: "Tiro al arco" })).toBeVisible();
  await page.getByRole("link", { name: "Paredes y combinaciones" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Habilidad" })).toBeVisible();
  await expect(page.locator("section#tema-hab-paredes").getByRole("link", { name: /Pared y tiro/ })).toBeVisible();
});

for (const ancho of [360, 1280]) {
  test(`áreas sin desbordamiento ni infracciones axe a ${ancho}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: ancho, height: 800 });
    for (const ruta of ["/entrenar/habilidad", "/entrenar/portero", "/entrenar/tactica"]) {
      await page.goto(ruta);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${ruta} → ${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${ruta} desborda`).toBe(true);
    }
  });
}

test("el buscador admite palabras sueltas y conserva los filtros al volver de una ficha", async ({ page }) => {
  await page.goto("/biblioteca");
  await page.getByText("Mostrar solo los que podemos hacer hoy").click();
  await page.getByLabel("Buscar").fill("tiro paredes");
  const ficha = page.getByRole("link", { name: /Pared y tiro/ }).first();
  await ficha.click();
  await expect(page.getByRole("heading", { level: 2, name: "Cómo se hace" })).toBeVisible();
  await page.getByRole("link", { name: "Volver a la biblioteca" }).click();
  await expect(page.getByLabel("Buscar")).toHaveValue("tiro paredes");
  await expect(page.getByLabel("Mostrar solo los que podemos hacer hoy")).not.toBeChecked();
});
