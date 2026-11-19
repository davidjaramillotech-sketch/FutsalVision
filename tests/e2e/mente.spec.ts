import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Mente y Flow: sección, rutina «Prepararme para Flow» y reproductor de guiones (lectura guiada y voz
 * del dispositivo). La voz se simula: en las pruebas no hay voces instaladas y no debe sonar nada.
 */

/** El navegador de las pruebas no tiene voces: se simulan la frase y la síntesis (una voz real no se puede crear). */
function simularUtterance() {
  class Frase extends EventTarget {
    text: string;
    voice: unknown = null;
    lang = "";
    rate = 1;
    onstart: ((e: Event) => void) | null = null;
    onend: ((e: Event) => void) | null = null;
    onerror: ((e: Event) => void) | null = null;
    constructor(texto: string) {
      super();
      this.text = texto;
    }
  }
  Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Frase, configurable: true });
}

/**
 * Simula `speechSynthesis` con una voz local en español. Registra lo que se dice y la prueba decide cuándo
 * termina cada frase con `__terminar()`.
 */
async function conVozSimulada(page: Page) {
  await page.addInitScript(simularUtterance);
  await page.addInitScript(() => {
    const dichas: string[] = [];
    let cancelaciones = 0;
    let actual: SpeechSynthesisUtterance | null = null;
    const voz = { name: "Voz de prueba", lang: "es-ES", localService: true, default: true, voiceURI: "prueba" };
    const sintesis = {
      getVoices: () => [voz],
      speak(u: SpeechSynthesisUtterance) {
        actual = u;
        dichas.push(u.text);
        setTimeout(() => u.onstart?.(new Event("start") as SpeechSynthesisEvent), 0);
      },
      cancel() {
        cancelaciones++;
        actual = null;
      },
      pause() {},
      resume() {},
      addEventListener() {},
      removeEventListener() {},
      get speaking() {
        return actual !== null;
      },
    };
    Object.defineProperty(window, "speechSynthesis", { value: sintesis, configurable: true });
    const w = window as unknown as { __voz: () => { dichas: string[]; cancelaciones: number }; __terminar: () => void };
    w.__voz = () => ({ dichas: [...dichas], cancelaciones });
    w.__terminar = () => {
      const u = actual;
      actual = null;
      u?.onend?.(new Event("end") as SpeechSynthesisEvent);
    };
  });
}

const terminarFrase = (page: Page) => page.evaluate(() => (window as unknown as { __terminar: () => void }).__terminar());

const voz = (page: Page) => page.evaluate(() => (window as unknown as { __voz: () => { dichas: string[]; cancelaciones: number } }).__voz());

test("la sección está en la navegación, avisa de lo que es y no es, y lista guías y podcasts sin audio grabado", async ({ page }) => {
  await page.goto("/mas");
  await page.locator("#contenido").getByRole("link", { name: "Mente y Flow" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Mente y Flow" })).toBeVisible();
  await expect(page.getByText(/ninguna garantiza un estado concreto, tampoco el «flow»/)).toBeVisible();
  await expect(page.getByText(/No sustituyen la ayuda de un profesional/)).toBeVisible();
  const podcasts = page.getByRole("region", { name: "Podcasts" });
  await expect(podcasts.getByRole("link")).toHaveCount(6);
  await expect(podcasts.getByText("Solo guion: sin audio grabado (lectura guiada o voz del dispositivo)")).toHaveCount(6);
});

test("Prepararme para Flow: la rutina cambia con el momento, la duración y el objetivo, y después de entrenar no ofrece activarse", async ({ page }) => {
  await page.goto("/mente");
  const rutina = page.getByRole("region", { name: /Tu rutina/ });
  await page.locator("label").filter({ hasText: /^En el descanso del partido$/ }).click();
  await page.locator("label").filter({ hasText: /^3 minutos$/ }).click();
  await page.locator("label").filter({ hasText: /^Calma$/ }).click();
  await expect(rutina.getByRole("heading")).toHaveText(/Tu rutina: unos 3 minutos/);
  await expect(rutina.getByRole("listitem").first()).toContainText("Respiración 4-6");

  await page.locator("label").filter({ hasText: /^Antes de un partido$/ }).click();
  await expect(rutina.locator("ol > li").last()).toContainText("Tu intención para hoy");

  await page.locator("label").filter({ hasText: /^Después de entrenar o jugar$/ }).click();
  await expect(page.locator("label").filter({ hasText: /^Activación$/ })).toHaveCount(0);
  await expect(page.getByText(/Después de entrenar o jugar no se busca activarse/)).toBeVisible();
  await expect(page.locator("label").filter({ hasText: /^Concentración$/ })).toHaveCount(0);

  // El descanso no ofrece 10 minutos: si estaban elegidos, se queda en 5 y cierra con el plan del descanso.
  await page.locator("label").filter({ hasText: /^Antes de entrenar$/ }).click();
  await page.locator("label").filter({ hasText: /^10 minutos$/ }).click();
  await page.locator("label").filter({ hasText: /^En el descanso del partido$/ }).click();
  await expect(page.locator("label").filter({ hasText: /^10 minutos$/ })).toHaveCount(0);
  await expect(page.getByRole("radio", { name: "5 minutos" })).toBeChecked();
  await expect(rutina.locator("ol > li").last()).toContainText("Una cosa a mantener y una a cambiar");
});

test("lectura guiada: avanza sola frase a frase, respeta los silencios, se pausa y se puede saltar a una frase", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-11-18T10:00:00") });
  await page.goto("/mente/anclaje-pista");
  await page.clock.pauseAt(new Date("2026-11-18T10:01:00"));
  const transcripcion = page.getByRole("region", { name: "Transcripción" });
  const actual = () => transcripcion.locator("[aria-current='step']");
  await expect(page.getByText("Frase 1 de 7")).toBeVisible();

  await page.getByRole("button", { name: "Empezar" }).click();
  await page.clock.runFor(11_000); // primera frase: 23 palabras, unos 10,6 s
  await expect(page.getByText("Frase 2 de 7")).toBeVisible();
  await expect(page.getByText("silencio para hacerlo")).toHaveCount(0);
  await page.clock.runFor(12_000); // lectura de la frase 2 y comienzo de su silencio de 15 s
  await expect(page.getByText(/Frase 2 de 7 · silencio para hacerlo/)).toBeVisible();

  await page.getByRole("button", { name: "Pausar" }).click();
  await page.clock.runFor(60_000);
  await expect(page.getByText(/Frase 2 de 7/)).toBeVisible();

  await transcripcion.getByRole("button", { name: /Y una palabra clave/ }).click();
  await expect(page.getByText("Frase 6 de 7")).toBeVisible();
  await expect(actual()).toContainText("Y una palabra clave");
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.clock.runFor(60_000);
  await expect(page.getByText("Terminada")).toBeVisible();
  await expect(page.getByRole("button", { name: "Empezar de nuevo" })).toBeVisible();
});

test("sin voz en español instalada, la voz no se puede elegir y se explica por qué", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: { getVoices: () => [], speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} },
      configurable: true,
    });
  });
  await page.goto("/mente/respiracion-4-6");
  await expect(page.getByRole("radio", { name: "Voz del dispositivo" })).toBeDisabled();
  await expect(page.getByText(/no tiene una voz en español instalada que funcione sin conexión/)).toBeVisible();
});

test("voz del dispositivo: lee en orden con la voz local; pausada a media frase la repite y pausada en su silencio sigue con la siguiente", async ({ page }) => {
  await conVozSimulada(page);
  await page.goto("/mente/reset-error");
  await expect(page.getByText(/Voz sintética en español instalada en tu dispositivo \(Voz de prueba\)/)).toBeVisible();
  await page.locator("label").filter({ hasText: /^Voz del dispositivo$/ }).click();
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect.poll(async () => (await voz(page)).dichas).toHaveLength(1);
  expect((await voz(page)).dichas[0]).toMatch(/^En fútbol sala la siguiente jugada llega en segundos/);

  // La frase 1 no tiene silencio: al terminar, empieza la 2.
  await terminarFrase(page);
  await expect.poll(async () => (await voz(page)).dichas).toHaveLength(2);
  expect((await voz(page)).dichas[1]).toBe("Tiene tres pasos: reconocer, soltar y volver.");

  // Pausa a media frase: se cancela la voz y, al seguir, la frase vuelve a empezar.
  await page.getByRole("button", { name: "Pausar" }).click();
  expect((await voz(page)).cancelaciones).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect.poll(async () => (await voz(page)).dichas).toHaveLength(3);
  expect((await voz(page)).dichas[2]).toBe("Tiene tres pasos: reconocer, soltar y volver.");

  // La frase 3 tiene un silencio de 5 s: pausada en él, al seguir se pasa a la 4 sin repetir la 3.
  await terminarFrase(page);
  await expect.poll(async () => (await voz(page)).dichas).toHaveLength(4);
  expect((await voz(page)).dichas[3]).toMatch(/^Reconocer:/);
  await terminarFrase(page);
  await expect(page.getByText(/Frase 3 de \d+ · silencio para hacerlo/)).toBeVisible();
  await page.getByRole("button", { name: "Pausar" }).click();
  await expect(page.getByText(/^Frase 4 de \d+$/)).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect.poll(async () => (await voz(page)).dichas).toHaveLength(5);
  expect((await voz(page)).dichas[4]).toMatch(/^Soltar:/);
});

test("si la voz no llega a empezar, se avisa en lugar de quedarse sonando sin sonar", async ({ page }) => {
  await page.addInitScript(simularUtterance);
  await page.addInitScript(() => {
    const voz = { name: "Voz muda", lang: "es-ES", localService: true, default: true, voiceURI: "muda" };
    Object.defineProperty(window, "speechSynthesis", {
      value: { getVoices: () => [voz], speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} },
      configurable: true,
    });
  });
  await page.goto("/mente/reset-error");
  await page.locator("label").filter({ hasText: /^Voz del dispositivo$/ }).click();
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "La voz del dispositivo no ha empezado" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Empezar" })).toBeVisible();
});

test("una voz que no es local nunca se usa: la voz no se ofrece", async ({ page }) => {
  await page.addInitScript(() => {
    const voz = { name: "Voz en la nube", lang: "es-ES", localService: false, default: true, voiceURI: "nube" };
    Object.defineProperty(window, "speechSynthesis", {
      value: { getVoices: () => [voz], speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} },
      configurable: true,
    });
  });
  await page.goto("/mente/reset-error");
  await expect(page.getByRole("radio", { name: "Voz del dispositivo" })).toBeDisabled();
});

test("una práctica guiada se hace sin conexión, con lectura guiada", async ({ page, context }) => {
  await page.goto("/mente");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);
  await context.setOffline(true);
  await page.goto("/mente/confianza-tres-acciones");
  await expect(page.getByRole("heading", { level: 1, name: "Tres acciones bien hechas" })).toBeVisible();
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible();
  await context.setOffline(false);
});

for (const ancho of [360, 1280]) {
  test(`Mente y Flow sin desbordamiento ni infracciones axe a ${ancho}px`, async ({ page }) => {
    // Recorre varias páginas pasando axe en cada una: en el equipo de desarrollo (poca RAM) cada pasada de axe tarda ~4 s.
    test.setTimeout(120_000);
    await page.setViewportSize({ width: ancho, height: 800 });
    for (const ruta of ["/mente", "/mente/podcast-flow-que-es"]) {
      await page.goto(ruta);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${ruta} ${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), ruta).toBe(true);
    }
  });
}
