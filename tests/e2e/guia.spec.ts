import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Entrenamiento guiado: fases de trabajo y descanso con temporizador, persistencia y modo cancha.
 * Usa el reloj simulado de Playwright: el tiempo solo avanza cuando la prueba lo dice.
 */

const CLAVE = "futsal-vision:v1";
const CLAVE_BORRADOR = "futsal-vision:sesion-en-curso";
const INICIO = new Date("2026-11-18T10:00:00");

const PERFIL = {
  nombre: "Dani",
  posicion: "ala",
  nivel: "iniciacion",
  experienciaAnios: 1,
  menorDeEdad: false,
  objetivos: ["fuerza"],
  material: [],
  dias: [0, 1, 2, 3, 4, 5, 6],
  minutosPorSesion: 30,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
};

async function preparar(page: Page) {
  await page.clock.install({ time: INICIO });
  const datos = { version: 1, perfil: PERFIL, plan: null, registros: [], evaluaciones: [], ajustes: { reducirMovimiento: false } };
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify(datos)] as const,
  );
}

const leer = (page: Page, clave: string) => page.evaluate((k) => window.localStorage.getItem(k), clave);
const guia = (page: Page, fase: "Trabajo" | "Descanso") => page.getByRole("region", { name: fase, exact: true });

async function empezar(page: Page) {
  await page.goto("/entrenar");
  // Con la página ya cargada se detiene el reloj: desde aquí el tiempo solo avanza con `runFor`.
  await page.clock.pauseAt(new Date(INICIO.getTime() + 60_000));
  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
}

/** Segundos de una cuenta atrás «mm:ss». */
async function segundos(page: Page, nombre: string) {
  const texto = (await page.getByRole("timer", { name: nombre }).textContent()) ?? "";
  const [m, s] = texto.trim().split(":").map(Number);
  return m * 60 + s;
}

test("la activación tiene cuenta atrás y, al terminar, la serie se marca sola y pasa al siguiente ejercicio", async ({ page }) => {
  await preparar(page);
  await empezar(page);
  const trabajo = guia(page, "Trabajo");
  await expect(trabajo).toBeVisible();
  await expect(trabajo.getByText("Activación general", { exact: true })).toBeVisible();
  await expect(trabajo.getByText(/Ejercicio\s*1\s*de/)).toBeVisible();
  const total = await segundos(page, "Tiempo restante de la serie");
  expect(total).toBeGreaterThan(60);

  await page.clock.runFor((total - 5) * 1000);
  expect(await segundos(page, "Tiempo restante de la serie")).toBeLessThanOrEqual(5);
  await expect(page.getByRole("checkbox", { name: /Serie 1 de Activación general/ })).not.toBeChecked();

  await page.clock.runFor(6000);
  await expect(page.getByRole("checkbox", { name: /Serie 1 de Activación general/ })).toBeChecked();
  await expect(trabajo.getByText(/Ejercicio\s*2\s*de/)).toBeVisible();

  // El total de la sesión lo mide un único cronómetro y coincide con el tiempo pasado.
  const [m, s] = ((await page.getByRole("timer", { name: "Tiempo de trabajo" }).textContent()) ?? "").split(":").map(Number);
  expect(m * 60 + s).toBeGreaterThanOrEqual(total);
  expect(m * 60 + s).toBeLessThanOrEqual(total + 2);
});

test("serie hecha → descanso con cuenta atrás; pausa, recarga y reanudación sin contar el tiempo cerrado", async ({ page }) => {
  await preparar(page);
  await empezar(page);
  // Pasa la activación de golpe: «Serie hecha» la marca y, sin descanso en su ficha, sigue el trabajo.
  await guia(page, "Trabajo").getByRole("button", { name: "Serie hecha" }).click();
  await expect(guia(page, "Trabajo").getByText(/Ejercicio\s*2\s*de/)).toBeVisible();
  await guia(page, "Trabajo").getByRole("button", { name: "Serie hecha" }).click();

  const descanso = guia(page, "Descanso");
  await expect(descanso).toBeVisible();
  await expect(descanso.getByText("Ahora viene:")).toBeVisible();
  const inicial = await segundos(page, "Descanso restante");
  expect(inicial).toBeGreaterThan(10);

  await page.clock.runFor(10_000);
  expect(await segundos(page, "Descanso restante")).toBe(inicial - 10);

  // Pausa: el tiempo no avanza.
  await descanso.getByRole("button", { name: "Pausar" }).click();
  await page.clock.runFor(60_000);
  expect(await segundos(page, "Descanso restante")).toBe(inicial - 10);
  const borrador = JSON.parse((await leer(page, CLAVE_BORRADOR))!);
  expect(borrador.guia).toEqual({ fase: "descanso", faseMs: 10_000, descansoMs: inicial * 1000 });

  // Reanuda, deja pasar 5 s y recarga: vuelve en pausa en el mismo punto, sin sumar el tiempo cerrado.
  await descanso.getByRole("button", { name: "Reanudar" }).click();
  await page.clock.runFor(5000);
  await page.reload();
  await page.getByRole("button", { name: "Continuar sesión", exact: true }).click();
  await expect(guia(page, "Descanso")).toBeVisible();
  await expect(guia(page, "Descanso").getByText("En pausa")).toBeVisible();
  const tras = await segundos(page, "Descanso restante");
  expect(tras).toBeLessThanOrEqual(inicial - 15);
  expect(tras).toBeGreaterThanOrEqual(inicial - 16);
  await page.clock.runFor(120_000);
  expect(await segundos(page, "Descanso restante"), "en pausa tras recargar").toBe(tras);

  // Saltar el descanso de forma consciente lleva a la serie siguiente.
  await guia(page, "Descanso").getByRole("button", { name: "Saltar descanso" }).click();
  await expect(guia(page, "Trabajo").getByText(/Serie\s*2\s*de/)).toBeVisible();
});

test("pasar al siguiente ejercicio pide confirmación si quedan series, y el modo cancha deja solo los controles grandes", async ({ page }) => {
  await preparar(page);
  await empezar(page);
  await guia(page, "Trabajo").getByRole("button", { name: "Serie hecha" }).click(); // activación
  await expect(guia(page, "Trabajo").getByText(/Ejercicio\s*2\s*de/)).toBeVisible();

  await guia(page, "Trabajo").getByRole("button", { name: "Pasar al siguiente ejercicio" }).click();
  const dialogo = page.getByRole("dialog");
  await expect(dialogo).toBeVisible();
  await dialogo.getByRole("button", { name: "Cancelar" }).click();
  await expect(guia(page, "Trabajo").getByText(/Ejercicio\s*2\s*de/)).toBeVisible();
  await guia(page, "Trabajo").getByRole("button", { name: "Pasar al siguiente ejercicio" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Pasar al siguiente" }).click();
  await expect(guia(page, "Trabajo").getByText(/Ejercicio\s*3\s*de/)).toBeVisible();

  await page.getByRole("button", { name: /Modo cancha/ }).click();
  await expect(page.getByRole("button", { name: /Modo cancha/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Cómo se hace").first()).toBeHidden();
  await page.getByRole("button", { name: /Modo cancha/ }).click();
  await expect(page.getByText("Cómo se hace").first()).toBeVisible();
});

test("Inicio avisa de la sesión pendiente y lleva a continuarla", async ({ page }) => {
  await preparar(page);
  await empezar(page);
  await guia(page, "Trabajo").getByRole("button", { name: "Serie hecha" }).click();
  await page.goto("/");
  const aviso = page.getByRole("region", { name: "Tienes una sesión sin terminar" });
  await expect(aviso).toBeVisible();
  await expect(aviso.getByText(/1\s*de\s*\d+\s*series hechas/)).toBeVisible();
  await aviso.getByRole("link", { name: "Continuar la sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Entrenar" })).toBeVisible();
});

for (const ancho of [360, 1280]) {
  test(`sesión guiada sin desbordamiento ni infracciones axe a ${ancho}px (normal y modo cancha)`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await preparar(page);
    await empezar(page);
    await guia(page, "Trabajo").getByRole("button", { name: "Serie hecha" }).click();
    await guia(page, "Trabajo").getByRole("button", { name: "Serie hecha" }).click();
    await expect(guia(page, "Descanso")).toBeVisible();
    // axe usa temporizadores propios: con el reloj detenido no terminaría. Aquí el tiempo puede correr.
    await page.clock.resume();
    for (const cancha of [false, true]) {
      if (cancha) await page.getByRole("button", { name: /Modo cancha/ }).click();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  });
}
