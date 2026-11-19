import { expect, test, type Page } from "@playwright/test";

/**
 * Casos que salieron de la revisión independiente de la sesión en curso. Cada prueba
 * reproduce un fallo concreto: primero se vio fallar y luego se corrigió.
 */

const CLAVE = "futsal-vision:v1";
const CLAVE_BORRADOR = "futsal-vision:sesion-en-curso";

const datos = (minutos = 30) => ({
  version: 1,
  perfil: {
    nombre: "Dani",
    posicion: "ala",
    nivel: "intermedio",
    experienciaAnios: 3,
    menorDeEdad: false,
    objetivos: ["regate", "tactica"],
    material: ["balon", "conos", "pared", "porteria"],
    dias: [0, 1, 2, 3, 4, 5, 6],
    minutosPorSesion: minutos,
    molestias: [],
    participantesHabituales: { total: 1, porteros: 0 },
  },
  plan: null,
  registros: [],
  evaluaciones: [],
  ajustes: { reducirMovimiento: false },
});

async function sembrar(page: Page, minutos = 30) {
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify(datos(minutos))] as const,
  );
}

const leer = (page: Page, clave: string) => page.evaluate((c) => window.localStorage.getItem(c), clave);

async function empezar(page: Page) {
  await page.goto("/entrenar");
  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
}

test("1. teclear más de 999 repeticiones se acota y no invalida ni el borrador ni el historial", async ({ page }) => {
  await sembrar(page);
  await empezar(page);
  // Por nombre accesible y no por posición: el orden de los ejercicios depende de la biblioteca.
  const reps = page.getByRole("spinbutton", { name: /^repeticiones en la serie/ }).first();
  await reps.fill("1500");
  await expect(reps).toHaveValue("999");
  const segundos = page.getByRole("spinbutton", { name: /^segundos en la serie/ }).first();
  await segundos.fill("99999");
  await expect(segundos).toHaveValue("7200");
  await page.getByRole("checkbox").first().check();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
  await page.getByRole("button", { name: "Continuar sesión" }).click();
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión guardada" })).toBeVisible();
  await page.reload();
  // El perfil sigue ahí: los datos no se han invalidado.
  await page.goto("/entrenar");
  await expect(page.getByRole("button", { name: "Empezar sesión" })).toBeVisible();
  expect(JSON.parse((await leer(page, CLAVE)) ?? "{}").perfil?.nombre).toBe("Dani");
});

test("2. cambiar de día con la página abierta no pierde ni revierte la sesión en curso", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 17, 23, 50, 0) });
  await sembrar(page);
  await empezar(page);
  const checks = page.getByRole("checkbox");
  await checks.nth(0).check();
  await checks.nth(1).check();
  const total = await checks.count();

  // Pasa la medianoche y se vuelve a la pestaña.
  await page.clock.setFixedTime(new Date(2026, 10, 18, 0, 5, 0));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));

  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
  await expect(page.getByText(`2 de ${total} series hechas`)).toBeVisible();
  await checks.nth(2).check();
  await expect(page.getByText(`3 de ${total} series hechas`)).toBeVisible();
  const guardado = JSON.parse((await leer(page, CLAVE_BORRADOR)) ?? "{}");
  expect(guardado.fecha).toBe("2026-11-17"); // la sesión conserva el día en que empezó
  expect(guardado.items.flatMap((i: { series: { hecho: boolean }[] }) => i.series).filter((s: { hecho: boolean }) => s.hecho).length).toBe(3);
});

test("3. si el historial no se puede escribir, volver a Entrenar sin recargar conserva el borrador", async ({ page, isMobile }) => {
  await sembrar(page);
  await empezar(page);
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.evaluate((c) => {
    const original = Storage.prototype.setItem;
    (window as unknown as { __original: typeof original }).__original = original;
    Storage.prototype.setItem = function (k: string, v: string) {
      if (k === c) throw new DOMException("cuota", "QuotaExceededError");
      return original.call(this, k, v);
    };
  }, CLAVE);
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /No se ha podido guardar la sesión en el historial/ })).toBeVisible();
  expect(await leer(page, CLAVE_BORRADOR)).not.toBeNull();

  // Navegación dentro de la app, sin recargar: el estado en memoria cree que el registro existe.
  const nav = page.getByRole("navigation", { name: "Principal" }).filter({ visible: true });
  await nav.getByRole("link", { name: "Inicio" }).click();
  // Esperar a Inicio de verdad: «hay un h1» ya se cumplía en Entrenar y provocaba una carrera.
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Hola, Dani" })).toBeVisible();
  await nav.getByRole("link", { name: "Entrenar" }).click();
  await expect(page).toHaveURL(/\/entrenar$/);
  void isMobile;
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
  expect(await leer(page, CLAVE_BORRADOR), "el borrador no debe borrarse").not.toBeNull();
});

test("4. dos pestañas con la misma sesión: la que no es la última avisa en vez de pisar datos", async ({ context }) => {
  const a = await context.newPage();
  await sembrar(a);
  await empezar(a);
  await a.getByRole("checkbox").first().check();

  const b = await context.newPage();
  await b.goto("/entrenar");
  await expect(b.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
  await b.getByRole("button", { name: "Continuar sesión" }).click();
  await b.getByRole("checkbox").nth(1).check(); // B escribe en el borrador

  // A se entera de que otra pestaña ha tocado la sesión y deja de escribir.
  // El evento «storage» cruza procesos del navegador: con mucha carga tarda más de 5 s en llegar.
  await expect(a.getByRole("alert").filter({ hasText: /otra pestaña/ })).toBeVisible({ timeout: 15_000 });
  const antes = await leer(a, CLAVE_BORRADOR);
  await a.getByRole("checkbox").nth(2).check();
  expect(await leer(a, CLAVE_BORRADOR), "A no debe pisar lo de B mientras haya conflicto").toBe(antes);
  // Y puede decidir quedarse con lo suyo.
  await a.getByRole("button", { name: "Seguir en esta pestaña" }).click();
  await expect(a.getByRole("alert").filter({ hasText: /otra pestaña/ })).toHaveCount(0);
  await a.getByRole("checkbox").nth(2).uncheck();
  expect(await leer(a, CLAVE_BORRADOR)).not.toBe(antes);
});

test("4b. si otra pestaña termina la sesión, esta no resucita el borrador", async ({ context }) => {
  const a = await context.newPage();
  await sembrar(a);
  await empezar(a);
  await a.getByRole("checkbox").first().check();
  const b = await context.newPage();
  await b.goto("/entrenar");
  await b.getByRole("button", { name: "Continuar sesión" }).click();
  await b.getByRole("button", { name: "Terminar sesión" }).click();
  await b.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(b.getByRole("heading", { level: 1, name: "Sesión guardada" })).toBeVisible();
  await expect(a.getByRole("alert").filter({ hasText: /otra pestaña/ })).toBeVisible({ timeout: 15_000 });
  await a.getByRole("checkbox").nth(1).check();
  expect(await leer(a, CLAVE_BORRADOR)).toBeNull();
});

test("5. una activación acortada no muestra «no se recorta» y explica la versión corta", async ({ page }) => {
  await sembrar(page, 15);
  await empezar(page);
  const primero = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: /1\. Activación general/ }) }).first();
  await primero.getByText("Cómo se hace").click();
  await expect(primero.getByText(/Mantén la activación completa aunque acortes/)).toHaveCount(0);
  await expect(primero.getByText(/Versión corta/)).toBeVisible();
});
