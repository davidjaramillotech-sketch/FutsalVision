import { expect, test, type Page } from "@playwright/test";

/**
 * Expansión de la IA propia (2026-12-22): biblioteca de preguntas, seguimientos con contexto, conversación larga y
 * sin conexión. El entrenador propio está elegido por defecto; ninguna prueba hace peticiones a Gemini.
 */

const CLAVE = "futsal-vision:v1";
const datos = {
  version: 1,
  perfil: {
    nombre: "Dani", posicion: "cierre", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false, objetivos: ["tecnica"],
    material: ["balon", "conos"], dias: [1, 3], minutosPorSesion: 30, molestias: [], participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
};
const sembrar = (page: Page) =>
  page.addInitScript(([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos)] as const);
const ultima = (page: Page) => page.locator("[data-respuesta]").last();
const preguntar = async (page: Page, q: string) => {
  const n = await page.locator("[data-respuesta]").count();
  const campo = page.getByLabel("Tu pregunta");
  await campo.fill(q);
  await campo.press("Enter");
  await expect(page.locator("[data-respuesta]")).toHaveCount(n + 1);
};
/**
 * Preguntas enviadas al servicio generativo: con el entrenador propio no debe haber ninguna. La pantalla sí comprueba
 * al cargar si el servicio está disponible (`{"tipo":"estado"}`, sin preguntas): esa petición no cuenta.
 */
const vigilarGemini = (page: Page) => {
  const pedidas: string[] = [];
  page.on("request", (r) => {
    if (/\/api\/entrenador/.test(r.url()) && r.method() === "POST" && !/"tipo":"estado"/.test(r.postData() ?? "")) pedidas.push(`${r.url()} ${r.postData()}`);
  });
  return pedidas;
};

test("biblioteca de preguntas: busca sin acentos, filtra por categoría y subcategoría y pregunta al elegir", async ({ page }) => {
  await sembrar(page);
  await page.goto("/entrenador");
  const explorador = page.locator("[data-explorador]");
  await explorador.locator("summary").click();
  await expect(explorador.locator("summary")).toContainText(/Biblioteca de preguntas \(\d{3}\)/);
  // Sin filtros: recomendadas, también por la posición del perfil (cierre).
  await expect(explorador.locator("[data-recuento]")).toHaveText("Recomendadas para empezar");
  await expect(explorador.locator("[data-pregunta]").first()).toBeVisible();

  await explorador.getByLabel("Buscar una pregunta").fill("pivot");
  const conAcento = await explorador.locator("[data-recuento]").textContent();
  await explorador.getByLabel("Buscar una pregunta").fill("pívot");
  await expect(explorador.locator("[data-recuento]")).toHaveText(conAcento!);
  expect(Number(conAcento!.match(/\d+/)![0])).toBeGreaterThan(3);

  await explorador.getByLabel("Buscar una pregunta").fill("");
  await explorador.getByLabel("Categoría").selectOption("reglamento");
  await expect(explorador.getByRole("group", { name: "Subcategoría" })).toBeVisible();
  const sub = explorador.getByRole("group", { name: "Subcategoría" }).getByRole("button", { name: "Faltas y tiros libres", exact: true });
  await sub.click();
  await expect(sub).toHaveAttribute("aria-pressed", "true");
  const primera = explorador.locator("[data-pregunta]").first();
  const texto = (await primera.locator("span").first().textContent())!;
  await primera.click();
  await expect(page.locator("[data-respuesta]").last()).toBeVisible();
  await expect(page.getByText(texto, { exact: true }).first()).toBeVisible();
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "explicacion");
  await expect(ultima(page).locator("[data-seccion]").first()).toBeVisible();
});

test("seguimientos con contexto: «¿y en ataque?», los errores y un ejercicio siguen con el mismo tema, sin pedir nada a Gemini", async ({ page }) => {
  await sembrar(page);
  const pedidas = vigilarGemini(page);
  await page.goto("/entrenador");
  await preguntar(page, "¿Qué hace un buen cierre?");
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "explicacion");

  await preguntar(page, "¿y en ataque?");
  await expect(ultima(page)).toContainText("Sobre «Cierre»");
  await expect(ultima(page).locator("[data-seccion] h3").first()).toHaveText("Lo que tienes que hacer");

  // La respuesta sobre el ataque ya incluye sus errores: esa sugerencia no se repite.
  const sugerencias = ultima(page).locator("[data-sugerencias]");
  await expect(sugerencias.getByRole("button", { name: "¿Y los errores habituales?" })).toHaveCount(0);
  // La sugerencia de seguimiento es un botón que pregunta con el contexto de la conversación.
  await sugerencias.getByRole("button", { name: "¿Me pones un ejemplo?" }).click();
  await expect(page.locator("[data-respuesta]")).toHaveCount(3);
  await expect(ultima(page)).toContainText("Sobre «Cierre»");
  await expect(ultima(page).locator("[data-seccion] h3").first()).toHaveText("Ejemplo práctico");

  await preguntar(page, "¿y los errores?");
  await expect(ultima(page).locator("[data-seccion] h3").first()).toHaveText("Errores habituales");

  await preguntar(page, "dame un ejercicio");
  await expect(ultima(page).locator("[data-seccion] h3").first()).toHaveText("Ejercicios de la biblioteca para practicarlo");
  await expect(ultima(page).getByRole("link").first()).toHaveAttribute("href", /^\/(biblioteca|lecciones|conceptos)/);
  expect(pedidas).toEqual([]);
});

test("conversación larga: cambia de tema, vuelve, elige tras comparar y no pierde el hilo", async ({ page }) => {
  test.setTimeout(90_000);
  await sembrar(page);
  const pedidas = vigilarGemini(page);
  await page.goto("/entrenador");
  const conversacion: [string, RegExp][] = [
    ["¿Cómo defiendo un 4-0?", /./],
    ["¿y si juegan 3-1?", /Defender según el sistema/],
    ["¿y con uno menos?", /uno menos/],
    ["volvamos a lo de antes", /Volvemos a «Defender según el sistema/],
    ["resúmelo", /En tres claves/],
    ["gracias", /De nada/],
    ["me duele el tobillo", /profesional sanitario/],
    ["¿y cuándo vuelvo a entrenar?", /no puedo decirte cuándo/],
    ["¿Qué diferencia hay entre un ala y un pívot?", /La diferencia principal/],
    ["¿y cuál me pega más si soy rápido?", /encaja más «Ala/],
    ["¿y en defensa?", /Sobre «Ala \(derecha e izquierda\)»: En defensa, esto es lo esencial/],
    ["xqzw plimbo", /No tengo una respuesta fiable/],
    ["¿Cómo se ejecuta el sistema 4-0?", /./],
    ["¿y los errores?", /Sobre «Sistema 4-0»/],
  ];
  for (const [q, esperado] of conversacion) {
    await preguntar(page, q);
    await expect(ultima(page)).toContainText(esperado);
  }
  await expect(page.locator("[data-respuesta]")).toHaveCount(conversacion.length);
  expect(pedidas).toEqual([]);
});

test("en el móvil la biblioteca y las respuestas largas no desbordan la pantalla", async ({ page }) => {
  await sembrar(page);
  await page.goto("/entrenador");
  await page.locator("[data-explorador] summary").click();
  await page.locator("[data-explorador]").getByLabel("Categoría").selectOption("tactica");
  await preguntar(page, "¿Qué diferencia táctica existe entre un sistema 3-1 y un 4-0?");
  await preguntar(page, "Defender según el sistema rival: 3-1, 4-0 y 2-2 a fondo");
  const desborde = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(desborde).toBeLessThanOrEqual(1);
  // Los botones de la biblioteca y las sugerencias tienen al menos 44 px de alto (dedo).
  const alturas = await page.locator("[data-explorador] [data-pregunta], [data-sugerencias] button").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
  expect(alturas.length).toBeGreaterThan(0);
  expect(Math.min(...alturas)).toBeGreaterThanOrEqual(44);
});

test("sin conexión: la biblioteca y los seguimientos siguen funcionando en el dispositivo", async ({ page, context }) => {
  await sembrar(page);
  await page.goto("/entrenador");
  await expect(page.locator("[data-modo]")).toBeVisible();
  await context.setOffline(true);
  await page.locator("[data-explorador] summary").click();
  await page.locator("[data-explorador]").getByLabel("Buscar una pregunta").fill("portero salir uno contra uno");
  await page.locator("[data-explorador] [data-pregunta]").first().click();
  await expect(page.locator("[data-respuesta]")).toHaveCount(1);
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "explicacion");
  await preguntar(page, "¿y cómo lo entreno?");
  await expect(ultima(page).locator("[data-seccion] h3").first()).toHaveText("Ejercicios de la biblioteca para practicarlo");
  await context.setOffline(false);
});
