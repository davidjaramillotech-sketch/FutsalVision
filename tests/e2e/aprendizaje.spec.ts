import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Primera experiencia completa de aprendizaje: estudiar una lección, responder, ver la explicación, practicar un
 * ejercicio relacionado, registrar el resultado y que la app conserve el avance y lo tenga en cuenta después.
 * Datos sembrados en el localStorage de la prueba: nunca toca datos reales.
 */

const CLAVE = "futsal-vision:v1";

const datos = {
  version: 1,
  perfil: {
    nombre: "Dani", posicion: "ala", nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false,
    objetivos: ["regate", "tactica"], material: ["balon", "conos", "pared", "porteria"], dias: [0, 1, 2, 3, 4, 5, 6],
    minutosPorSesion: 30, molestias: [], participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false },
};

async function sembrar(page: Page) {
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify(datos)] as const,
  );
}
const guardado = (page: Page) => page.evaluate((c) => JSON.parse(window.localStorage.getItem(c) ?? "null"), CLAVE);

test("estudiar, responder, practicar, registrar y que la siguiente sesión lo recuerde", async ({ page }) => {
  await sembrar(page);

  // 1-3. Estudia, responde (mal a propósito) y recibe la explicación.
  await page.goto("/lecciones/la-pared");
  await page.getByText("Cuando recibe la devolución.", { exact: true }).click();
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "No es esa" })).toBeVisible();
  // Probar otra opción no cambia la puntuación: solo cuenta la primera comprobación de la visita.
  await page.getByText("En cuanto suelta el balón.", { exact: true }).click();
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Correcto" })).toBeVisible();
  const tras = await guardado(page);
  expect(tras.aprendizaje.lecciones).toHaveLength(1);
  expect(tras.aprendizaje.lecciones[0]).toMatchObject({ leccionId: "la-pared", intentos: 1, aciertos: 0, ultimaCorrecta: false });
  // El resto de los datos no se toca.
  expect(tras.perfil.nombre).toBe("Dani");

  // 6. El avance se conserva al recargar y se ve en la lección y en la lista.
  await page.reload();
  await expect(page.getByText(/Tu progreso: Para repasar/)).toBeVisible();
  await page.goto("/lecciones");
  await expect(page.locator('[data-estado-leccion="repasar"]')).toHaveCount(1);

  // Inicio lo propone como siguiente paso (repasar lo fallado).
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tu siguiente paso en la Academia" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Repasar la lección" })).toBeVisible();

  // Vuelve a la lección y responde bien (primera comprobación de esta visita): pasa a «Falta practicarla».
  await page.goto("/lecciones/la-pared");
  await page.getByText("En cuanto suelta el balón.", { exact: true }).click();
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Correcto" })).toBeVisible();
  await expect(page.getByText(/Tu progreso: Falta practicarla · 1 de 2 respuestas correctas/)).toBeVisible();

  // 4. Practica un ejercicio relacionado: la sesión usa los ejercicios de la lección.
  await page.getByRole("link", { name: "Practicar esta lección ahora" }).click();
  await expect(page).toHaveURL(/\/entrenar\?leccion=la-pared/);
  await expect(page.getByText(/Práctica de la lección «La pared: pasa y acelera»/)).toBeVisible();
  await expect(page.getByText(/Practica la lección «La pared: pasa y acelera», que has elegido\./).first()).toBeVisible();
  await page.getByRole("button", { name: "Empezar sesión" }).click();

  // 5. Registra el resultado: marca todas las series de los ejercicios y termina.
  const series = page.getByRole("checkbox");
  const total = await series.count();
  expect(total).toBeGreaterThan(0);
  for (let i = 0; i < total; i++) await series.nth(i).check();
  await expect(page.getByText(`${total} de ${total} series hechas`)).toBeVisible();
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión guardada" })).toBeVisible();
  await expect.poll(async () => (await guardado(page)).registros.length).toBe(1);

  // 7. La lección ya cuenta como practicada.
  await page.goto("/lecciones/la-pared");
  await expect(page.getByText(/Tu progreso: Al día/)).toBeVisible();
});

test("la lección y su lista no tienen problemas de accesibilidad con progreso guardado", async ({ page }) => {
  await sembrar(page);
  await page.goto("/lecciones/la-pared");
  await page.getByRole("radio").first().check({ force: true });
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByText(/Tu progreso:/)).toBeVisible();
  for (const ruta of ["/lecciones/la-pared", "/lecciones", "/entrenar?leccion=la-pared", "/"]) {
    await page.goto(ruta);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(r.violations, ruta).toEqual([]);
  }
});

test("el mapa de competencias de la Academia lee las evidencias, propone el siguiente paso y no cambia nada guardado", async ({ page }) => {
  const conProgreso = {
    ...datos,
    aprendizaje: { lecciones: [{ leccionId: "la-pared", primera: "2026-12-01", ultima: "2026-12-01", intentos: 1, aciertos: 0, racha: 0, ultimaCorrecta: false }] },
  };
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify(conProgreso)] as const,
  );
  await page.goto("/academia");
  const antes = await guardado(page);
  await expect(page.getByRole("heading", { name: "Tus competencias" })).toBeVisible();
  await page.getByText("Táctica ofensiva", { exact: true }).click();
  const apoyos = page.locator('[data-competencia="ata-apoyos"]');
  await expect(apoyos).toHaveAttribute("data-estado", "repasar");
  await expect(apoyos.getByText(/Fallaste la última respuesta de «/)).toBeVisible();
  await expect(apoyos.getByRole("link", { name: "Repasar la lección" })).toHaveAttribute("href", "/lecciones/la-pared");
  // Sin datos no se aparenta progreso, y se avisa de lo que la app no puede saber.
  await expect(page.locator('[data-competencia="ata-pivot"]')).toHaveAttribute("data-estado", "sin-datos");
  await expect(page.getByText(/ningún estado certifica que domines una destreza/)).toBeVisible();

  // Qué practicar: con el perfil sembrado (1 persona y todo el material), ejercicios posibles y enlazados.
  await page.getByText("Técnica", { exact: true }).click();
  const pase = page.locator('[data-competencia="tec-pase"]');
  await pase.getByText("Qué practicar con tus compañeros habituales").click();
  await expect(pase.locator('[data-practica="tec-pase"] a[href^="/biblioteca/"]').first()).toBeVisible();
  // Una competencia colectiva no inventa ejercicios para una persona sola.
  await page.getByText("Táctica defensiva", { exact: true }).click();
  await page.locator('[data-competencia="def-pivot"]').getByText("Qué practicar con tus compañeros habituales").click();
  await expect(page.locator('[data-practica="def-pivot"]')).toContainText("necesitan más participantes");
  await expect(page.locator('[data-practica="def-pivot"]').getByRole("link", { name: "Estudiar la lección" })).toHaveAttribute("href", "/lecciones/defender-pivot");

  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await guardado(page)).toEqual(antes);
});

test("la evaluación por módulos separa los tipos de dato, la autoevaluación no se guarda y las pruebas físicas explican su protocolo", async ({ page }) => {
  await sembrar(page);
  await page.goto("/evaluacion");
  const antes = await guardado(page);
  await expect(page.getByRole("heading", { name: "Evaluación por módulos", level: 1 })).toBeVisible();
  await expect(page.locator('[data-modulo="decisiones"]')).toHaveAttribute("data-tipo", "incompleto");
  await expect(page.locator('[data-modulo="pruebas"]')).toContainText("Ninguna pregunta teórica la sustituye");

  const auto = page.locator('[data-modulo="autopercepcion"]');
  await expect(auto).toHaveAttribute("data-tipo", "incompleto");
  await auto.getByText("Con seguridad").first().click();
  await expect(auto).toHaveAttribute("data-tipo", "autopercepcion");
  await expect(auto).toContainText("la app aún no tiene datos de");

  await page.getByText("Sprint de 10 m", { exact: true }).click();
  await expect(page.getByText(/No la hagas con molestias en isquiotibiales/)).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  expect(await guardado(page)).toEqual(antes);
  await page.reload();
  await expect(page.locator('[data-modulo="autopercepcion"]')).toHaveAttribute("data-tipo", "incompleto");
});
