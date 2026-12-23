import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Entrenador offline (lote 57): reglas y catálogo real, sin modelo de lenguaje. Datos sembrados; no escribe nada. */

const CLAVE = "futsal-vision:v1";
const datos = {
  version: 1,
  perfil: {
    nombre: "Dani", posicion: "pivot", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false, objetivos: ["tecnica"],
    material: ["balon", "conos", "pared"], dias: [1, 3], minutosPorSesion: 30, molestias: [], participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
};
const sembrar = (page: Page) =>
  page.addInitScript(([c, v]) => { if (!localStorage.getItem(c)) localStorage.setItem(c, v); }, [CLAVE, JSON.stringify(datos)] as const);
const ultima = (page: Page) => page.locator("[data-respuesta]").last();

test("responde con el catálogo real, dice que no es un modelo de lenguaje y no guarda nada", async ({ page }) => {
  await sembrar(page);
  await page.goto("/entrenador");
  const antes = await page.evaluate((c) => localStorage.getItem(c), CLAVE);
  // Lote 60: el aviso de modo sustituye a la línea «Modelo generativo: no configurado». Sin proveedor en el servidor:
  const modo = page.locator("[data-modo]");
  await expect(modo).toHaveAttribute("data-modo", "no-configurado");
  // Lote 89: por defecto habla el entrenador propio, que se presenta por su nombre.
  await expect(modo).toHaveAttribute("data-proveedor", "futsal-vision");
  await expect(modo).toContainText("Entrenador Futsal Vision");
  await expect(modo).toContainText("no es un modelo de lenguaje");

  await page.getByRole("button", { name: "¿Qué diferencia hay entre cobertura y temporización?" }).click();
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "comparacion");
  await expect(ultima(page).getByRole("link", { name: "Cobertura" })).toHaveAttribute("href", "/conceptos#cobertura");

  const campo = page.getByLabel("Tu pregunta");
  await campo.fill("¿Qué puedo entrenar solo durante 30 minutos?");
  await campo.press("Enter");
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "sesion");
  await expect(ultima(page).getByRole("link").first()).toHaveAttribute("href", /^\/biblioteca\//);
  await expect(campo).toBeFocused();

  await ultima(page).getByText("Por qué te respondo esto y qué no sé").click();
  await expect(ultima(page)).toContainText("Los 30 minutos que has pedido.");

  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
  const desborda = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(desborda).toBeLessThanOrEqual(0);
  expect(await page.evaluate((c) => localStorage.getItem(c), CLAVE)).toBe(antes);

  await page.getByRole("button", { name: "Nueva conversación" }).click();
  await expect(page.locator("[data-respuesta]")).toHaveCount(0);
});

test("ante el dolor no propone entrenar, y las jugadas llevan a la cancha real", async ({ page }) => {
  await sembrar(page);
  await page.goto("/entrenador");
  const campo = page.getByLabel("Tu pregunta");
  await campo.fill("me duele la rodilla, ¿qué ejercicios hago?");
  await page.getByRole("button", { name: "Preguntar" }).click();
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "seguridad");
  await expect(ultima(page).locator('a[href^="/biblioteca/"]')).toHaveCount(0);

  await campo.fill("Muéstrame una jugada para aprender el tercer hombre");
  await campo.press("Enter");
  await ultima(page).getByRole("link", { name: "El tercer hombre" }).first().click();
  await expect(page).toHaveURL(/\/cancha\?jugada=tercer-hombre$/);
  await expect(page.locator("#jugada").getByRole("heading", { name: "El tercer hombre" })).toBeVisible();
});

test("sin conexión sigue respondiendo y lo dice", async ({ page, context }) => {
  await sembrar(page);
  await page.goto("/entrenador");
  await expect(page.getByLabel("Tu pregunta")).toBeVisible();
  await context.setOffline(true);
  await expect(page.locator("[data-modo]")).toContainText("Sin conexión.");
  await page.getByRole("button", { name: "¿Qué debo estudiar después?" }).click();
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "ruta");
  await context.setOffline(false);
});

test("modelo local opcional (simulado): solo con consentimiento, sin enviar el perfil y marcado como redacción del modelo", async ({ page }) => {
  // Servidor local SIMULADO: no hay inferencia real en esta prueba.
  const cuerpos: string[] = [];
  await page.route("http://localhost:11434/api/tags", (r) => r.fulfill({ json: { models: [{ name: "modelo-pequeno" }] } }));
  await page.route("http://localhost:11434/api/chat", (r) => {
    cuerpos.push(r.request().postData() ?? "");
    return r.fulfill({ json: { message: { content: "Empieza por la lección de control orientado. Más en https://malo.example" } } });
  });
  await sembrar(page);
  await page.goto("/entrenador");
  await page.getByRole("button", { name: "¿Cómo puedo mejorar mi primer toque?" }).click();
  // Sin configurar, no hay botón de redactar.
  await expect(page.getByRole("button", { name: "Redactarlo con el modelo local" })).toHaveCount(0);

  const panel = page.locator("[data-modelo-local]");
  await panel.getByText("Modelo de lenguaje local (opcional, avanzado)").click();
  await panel.getByRole("button", { name: "Probar conexión" }).click();
  await expect(panel.getByRole("status")).toHaveText("Conectado: 1 modelo instalado.");
  await expect(panel.getByText("Inactivo.")).toBeVisible();
  await panel.getByLabel("Acepto enviar mi pregunta y la respuesta verificada a este servidor local.").check();
  await expect(panel.getByText(/^Activo: cada respuesta tendrá el botón/)).toBeVisible();

  await page.getByRole("button", { name: "Redactarlo con el modelo local" }).click();
  await expect(page.getByText(/^Redactado por Modelo local \(modelo-pequeno\)/)).toBeVisible();
  await expect(ultima(page)).toContainText("Empieza por la lección de control orientado.");
  await expect(ultima(page)).not.toContainText("malo.example");
  expect(cuerpos).toHaveLength(1);
  // Nada del perfil: ni el nombre ni sus campos. («pared» ya no sirve de indicador: la respuesta verificada nombra
  // ejercicios del catálogo como «Control en el suelo contra la pared» desde la expansión de la IA propia.)
  expect(cuerpos[0]).not.toMatch(/Dani|"posicion"|"material"|"nombre"|experienciaAnios|minutosPorSesion/);
  expect(cuerpos[0]).toContain("RESPUESTA VERIFICADA");
});

test("modelo local: si no hay servidor lo explica y todo sigue funcionando sin él", async ({ page }) => {
  await page.route("http://localhost:11434/**", (r) => r.abort());
  await sembrar(page);
  await page.goto("/entrenador");
  const panel = page.locator("[data-modelo-local]");
  await panel.getByText("Modelo de lenguaje local (opcional, avanzado)").click();
  await panel.getByRole("button", { name: "Probar conexión" }).click();
  await expect(panel.getByRole("status")).toHaveText("No responde. ¿Está instalado y abierto Ollama en este equipo?");
  await page.getByRole("button", { name: "¿Qué debo estudiar después?" }).click();
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "ruta");
});

test("con Gemini en el nivel gratuito avisa de que Google puede usar las preguntas (estado SIMULADO, sin petición real)", async ({ page }) => {
  await page.route("**/api/entrenador", (r) =>
    JSON.parse(r.request().postData() ?? "{}").tipo === "estado"
      ? r.fulfill({ json: { disponible: true, simulado: false, modelo: "gemini-3.8-flash", usaLosDatos: true } })
      : r.fulfill({ status: 503, json: { estado: "error", codigo: "no-disponible", mensaje: "Prueba." } }),
  );
  await sembrar(page);
  await page.goto("/entrenador");
  await page.getByRole("radio", { name: /^Gemini/ }).check();
  await expect(page.locator("[data-modo]")).toContainText("IA generativa conectada");
  await expect(page.locator("[data-modo]")).toContainText("gemini-3.8-flash");
  await expect(page.getByText(/Google puede usar las preguntas para mejorar sus productos, así que no escribas datos personales/)).toBeVisible();
});

test("selector de entrenador: el propio nunca pregunta a Gemini, la elección se recuerda y cambiar no borra la conversación (Gemini SIMULADO)", async ({ page }) => {
  // Servicio SIMULADO con page.route: no hay ninguna petición real a Gemini.
  const preguntas: { turnos: { rol: string; texto: string }[] }[] = [];
  // Lote 116: las preguntas van a `/api/entrenador/flujo`; una respuesta JSON normal también vale.
  await page.route(/\/api\/entrenador(\/flujo)?$/, (r) => {
    const cuerpo = JSON.parse(r.request().postData() ?? "{}");
    if (cuerpo.tipo === "estado") return r.fulfill({ json: { disponible: true, simulado: false, modelo: "gemini-3.8-flash", usaLosDatos: true } });
    preguntas.push(cuerpo);
    return r.fulfill({ json: { estado: "ok", modo: "generativo", texto: "Texto de prueba de Gemini.", enlaces: [], relacionados: [], modelo: "gemini-3.8-flash" } });
  });
  await sembrar(page);
  await page.goto("/entrenador");
  const selector = page.locator("[data-selector-entrenador]");
  await expect(selector.getByRole("radio", { name: /^Entrenador Futsal Vision/ })).toBeChecked();
  await expect(selector.locator('[data-disponibilidad="gemini"]')).toHaveText("Disponible con conexión");

  const campo = page.getByLabel("Tu pregunta");
  await campo.fill("¿Qué es el tercer hombre?");
  await campo.press("Enter");
  await expect(ultima(page)).not.toHaveAttribute("data-respuesta", "generativo");
  await expect(ultima(page).locator('[data-autor="futsal-vision"]')).toHaveText(/Entrenador Futsal Vision/);
  expect(preguntas).toHaveLength(0);

  // Con Gemini: el hilo incluye lo que respondió el entrenador propio, pero nunca el perfil.
  await selector.getByRole("radio", { name: /^Gemini/ }).check();
  await expect(page.locator("[data-modo]")).toHaveAttribute("data-proveedor", "gemini");
  await campo.fill("¿Y cómo lo practico?");
  await campo.press("Enter");
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "generativo");
  await expect(ultima(page)).toContainText("Gemini · gemini-3.8-flash");
  expect(preguntas).toHaveLength(1);
  expect(preguntas[0].turnos.map((t) => t.rol)).toEqual(["usuario", "entrenador", "usuario"]);
  expect(preguntas[0].turnos[0].texto).toBe("¿Qué es el tercer hombre?");
  // La respuesta del propio puede usar el perfil: no viaja, solo un marcador neutro.
  expect(preguntas[0].turnos[1].texto).toMatch(/su respuesta no se comparte/);
  expect(JSON.stringify(preguntas[0])).not.toMatch(/Dani|"perfil":\{/);
  await expect(page.locator("[data-respuesta]")).toHaveCount(2);

  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

  // La elección se recuerda al volver; los datos de la persona no cambian.
  const antes = await page.evaluate((c) => localStorage.getItem(c), CLAVE);
  await page.reload();
  await expect(page.locator("[data-selector-entrenador]").getByRole("radio", { name: /^Gemini/ })).toBeChecked();
  expect(await page.evaluate((c) => localStorage.getItem(c), CLAVE)).toBe(antes);

  // De vuelta al propio: responde en el dispositivo y no hay más preguntas al servicio.
  await page.locator("[data-selector-entrenador]").getByRole("radio", { name: /^Entrenador Futsal Vision/ }).check();
  await campo.fill("¿Qué es una cobertura?");
  await campo.press("Enter");
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "explicacion");
  expect(preguntas).toHaveLength(1);
});

test("con Gemini elegido pero no activado en el servidor, se dice que Gemini no puede y el propio responde solo si se pide", async ({ page }) => {
  await sembrar(page);
  await page.addInitScript(() => localStorage.setItem("fv-entrenador-proveedor", "gemini"));
  await page.goto("/entrenador");
  await expect(page.locator("[data-modo]")).toHaveAttribute("data-modo", "no-configurado");
  await expect(page.locator("[data-modo]")).toContainText("Gemini no está activado");
  await expect(page.locator('[data-disponibilidad="gemini"]')).toHaveText("No activado en este servidor");
  await page.getByRole("button", { name: "¿Qué debo estudiar después?" }).click();
  // Reparación de Gemini: el fallo es de Gemini y se dice; el entrenador propio no se hace pasar por él.
  const fallo = page.locator("[data-fallo-gemini]").last();
  await expect(fallo).toContainText("Gemini no ha podido responder");
  await expect(fallo).toContainText("Gemini no está activado en este servidor.");
  await expect(page.locator("[data-respuesta]")).toHaveCount(0);
  await fallo.getByRole("button", { name: "Que responda el Entrenador Futsal Vision" }).click();
  await expect(page.getByText(/Gemini no pudo responder \(Gemini no está activado en este servidor\.\) Te responde el Entrenador Futsal Vision:/)).toBeVisible();
  await expect(ultima(page)).toHaveAttribute("data-respuesta", "ruta");
});
