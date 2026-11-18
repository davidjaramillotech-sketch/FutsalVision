import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Sesión en curso que sobrevive a una recarga, y duración real de las sesiones cortas.
 * Todo con datos sembrados en localStorage del navegador de la prueba: nunca toca datos reales.
 */

const CLAVE = "futsal-vision:v1";
const CLAVE_BORRADOR = "futsal-vision:sesion-en-curso";

function datos(minutosPorSesion = 15) {
  return {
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
      minutosPorSesion,
      molestias: [],
      participantesHabituales: { total: 1, porteros: 0 },
    },
    plan: null,
    registros: [
      {
        id: "historial-previo",
        fecha: "2026-01-10",
        modo: "normal",
        participantes: { total: 1, porteros: 0 },
        items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: true, reps: 4 }] }],
        rpe: 6,
        fatiga: 2,
        duracionMin: 30,
        nota: "Historial que no debe tocarse",
      },
    ],
    evaluaciones: [],
    ajustes: { reducirMovimiento: false },
  };
}

async function sembrar(page: Page, minutos = 15) {
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify(datos(minutos))] as const,
  );
}

const leer = (page: Page, clave: string) => page.evaluate((c) => window.localStorage.getItem(c), clave);
const registros = async (page: Page) => (JSON.parse((await leer(page, CLAVE)) ?? "{}").registros ?? []) as { id: string; nota?: string }[];
const chip = (page: Page, texto: string) => page.locator("label").filter({ hasText: new RegExp(`^${texto}$`) });

async function empezar(page: Page) {
  await page.goto("/entrenar");
  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
}

const reloj = (page: Page) => page.getByRole("timer", { name: "Tiempo de trabajo" });
const segundos = async (page: Page) => {
  const [m, s] = ((await reloj(page).textContent()) ?? "0:0").trim().split(":").map(Number);
  return m * 60 + s;
};

test("una sesión de 15 minutos dura como máximo 15 minutos en pantalla", async ({ page }) => {
  await sembrar(page, 15);
  await page.goto("/entrenar");
  const titulo = await page.getByRole("heading", { name: /^Tu sesión: unos \d+ minutos$/ }).textContent();
  const minutos = Number(titulo?.match(/\d+/)?.[0]);
  expect(minutos).toBeGreaterThan(0);
  expect(minutos).toBeLessThanOrEqual(15);
  for (const modo of ["Reducido", "Recuperación"]) {
    await chip(page, modo).click();
    const t = await page.getByRole("heading", { name: /^Tu sesión: unos \d+ minutos$/ }).textContent();
    expect(Number(t?.match(/\d+/)?.[0]), modo).toBeLessThanOrEqual(minutos);
  }
});

test("recarga en plena sesión: se ofrece continuar y se recupera todo sin duplicar", async ({ page }) => {
  await sembrar(page);
  await page.goto("/entrenar");
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Añadir persona" }).click();
  await page.getByRole("button", { name: "Añadir portero" }).click();
  await chip(page, "Reducido").click();
  await page.getByRole("button", { name: "Empezar sesión" }).click();

  const series = page.getByRole("checkbox");
  const total = await series.count();
  await series.nth(0).check();
  await series.nth(1).check();
  const reps = page.getByRole("spinbutton").nth(2);
  await reps.fill("7");
  await expect(page.getByText(`2 de ${total} series hechas`)).toBeVisible();
  const antes = await leer(page, CLAVE_BORRADOR);
  expect(antes).not.toBeNull();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
  await expect(page.getByText(new RegExp(`Llevas 2 de ${total} series`))).toBeVisible();
  await expect(page.getByText(/3 jugadores de campo y 1 portero, modo reducido/)).toBeVisible();

  await page.getByRole("button", { name: "Continuar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
  await expect(page.getByText(`2 de ${total} series hechas`)).toBeVisible();
  await expect(page.getByText(/3 jugadores de campo y 1 portero, modo reducido\./)).toBeVisible();
  expect(await page.getByRole("checkbox").count()).toBe(total);
  await expect(page.getByRole("checkbox").nth(0)).toBeChecked();
  await expect(page.getByRole("checkbox").nth(1)).toBeChecked();
  await expect(page.getByRole("checkbox").nth(2)).not.toBeChecked();
  await expect(page.getByRole("spinbutton").nth(2)).toHaveValue("7");
  // El historial anterior sigue intacto y aún no hay nada duplicado.
  expect((await registros(page)).map((r) => r.id)).toEqual(["historial-previo"]);

  // Terminar y guardar: un único registro nuevo, y el borrador desaparece.
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByLabel("Notas").fill("Recuperada tras recargar");
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión guardada" })).toBeVisible();
  const guardados = await registros(page);
  expect(guardados.length).toBe(2);
  expect(guardados[0].nota).toBe("Historial que no debe tocarse");
  expect(await leer(page, CLAVE_BORRADOR)).toBeNull();

  await page.goto("/entrenar");
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Empezar sesión" })).toBeVisible();
  expect((await registros(page)).length).toBe(2);
});

test("el cronómetro vuelve en pausa y no cuenta el tiempo con la página cerrada", async ({ page }) => {
  await sembrar(page);
  await empezar(page);
  await expect.poll(() => segundos(page), { timeout: 8000 }).toBeGreaterThanOrEqual(2);
  await page.getByRole("button", { name: "Pausar cronómetro" }).click();
  const pausado = await segundos(page);
  await page.waitForTimeout(1500);
  expect(await segundos(page)).toBe(pausado);

  await page.reload();
  await page.getByRole("button", { name: "Continuar sesión" }).click();
  await expect(page.getByText(/Sesión recuperada\. El cronómetro está en pausa/)).toBeVisible();
  const recuperado = await segundos(page);
  expect(recuperado).toBe(pausado);
  await page.waitForTimeout(2200);
  expect(await segundos(page)).toBe(recuperado); // sigue en pausa
  await page.getByRole("button", { name: "Reanudar cronómetro" }).click();
  await expect.poll(() => segundos(page), { timeout: 8000 }).toBeGreaterThan(recuperado);
});

test("con el cronómetro en marcha, una recarga conserva el tiempo hasta el último guardado", async ({ page }) => {
  await sembrar(page);
  await empezar(page);
  await expect.poll(() => segundos(page), { timeout: 8000 }).toBeGreaterThanOrEqual(3);
  await page.getByRole("checkbox").first().check(); // fuerza un guardado con el tiempo actual
  const guardado = JSON.parse((await leer(page, CLAVE_BORRADOR)) ?? "{}").acumuladoMs as number;
  expect(guardado).toBeGreaterThanOrEqual(3000);
  await page.reload();
  await page.getByRole("button", { name: "Continuar sesión" }).click();
  const tras = await segundos(page);
  expect(tras).toBeGreaterThanOrEqual(Math.floor(guardado / 1000) - 1);
  expect(tras).toBeLessThanOrEqual(Math.floor(guardado / 1000) + 12); // como mucho un latido de diferencia
});

test("recarga en la pantalla final: conserva esfuerzo, cansancio, duración y notas", async ({ page }) => {
  await sembrar(page);
  await empezar(page);
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByLabel(/Esfuerzo de la sesión/).fill("9");
  await chip(page, "Muy cansado").click();
  await page.getByLabel("Duración (minutos)").fill("23");
  await page.getByLabel("Notas").fill("Tobillo algo cargado");

  await page.reload();
  await page.getByRole("button", { name: "Continuar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "¿Cómo ha ido?" })).toBeVisible();
  await expect(page.getByLabel(/Esfuerzo de la sesión: 9 sobre 10/)).toBeVisible();
  await expect(chip(page, "Muy cansado").locator("input")).toBeChecked();
  await expect(page.getByLabel("Duración (minutos)")).toHaveValue("23");
  await expect(page.getByLabel("Notas")).toHaveValue("Tobillo algo cargado");
});

test("descartar pide confirmación, conserva el historial y no deja rastro", async ({ page }) => {
  await sembrar(page);
  await empezar(page);
  await page.getByRole("checkbox").first().check();
  await page.reload();

  await page.getByRole("button", { name: "Descartar sesión" }).click();
  const dialogo = page.getByRole("dialog", { name: "¿Descartar la sesión en curso?" });
  await expect(dialogo).toBeVisible();
  await dialogo.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
  expect(await leer(page, CLAVE_BORRADOR)).not.toBeNull();

  await page.getByRole("button", { name: "Descartar sesión" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Descartar sesión" }).click();
  await expect(page.getByRole("button", { name: "Empezar sesión" })).toBeVisible();
  expect(await leer(page, CLAVE_BORRADOR)).toBeNull();
  expect((await registros(page)).map((r) => r.id)).toEqual(["historial-previo"]);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toHaveCount(0);
});

test("«Cambiar la sesión» con series hechas pide confirmación y descarta el borrador", async ({ page }) => {
  await sembrar(page);
  await empezar(page);
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: "Cambiar la sesión" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Cancelar" }).click();
  expect(await leer(page, CLAVE_BORRADOR)).not.toBeNull();
  await page.getByRole("button", { name: "Cambiar la sesión" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Descartar y cambiar" }).click();
  await expect(page.getByRole("button", { name: "Empezar sesión" })).toBeVisible();
  expect(await leer(page, CLAVE_BORRADOR)).toBeNull();
});

test("un borrador dañado avisa, no bloquea y se sustituye al empezar de nuevo", async ({ page }) => {
  await sembrar(page);
  await page.addInitScript((c) => {
    if (!window.localStorage.getItem(c)) window.localStorage.setItem(c, "{esto no es json");
  }, CLAVE_BORRADOR);
  await page.goto("/entrenar");
  await expect(page.getByText(/no se ha podido recuperar/)).toBeVisible();
  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
  expect(JSON.parse((await leer(page, CLAVE_BORRADOR)) ?? "null").version).toBe(1);
});

test("un borrador de una versión desconocida no rompe la pantalla", async ({ page }) => {
  await sembrar(page);
  await page.addInitScript((c) => {
    if (!window.localStorage.getItem(c)) window.localStorage.setItem(c, JSON.stringify({ version: 2, id: "x" }));
  }, CLAVE_BORRADOR);
  await page.goto("/entrenar");
  await expect(page.getByText(/versión que esta app no entiende/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Empezar sesión" })).toBeVisible();
});

test("si el borrador ya se guardó como registro, no queda ninguna sesión pendiente", async ({ page }) => {
  await sembrar(page);
  await empezar(page);
  await page.getByRole("checkbox").first().check();
  const borrador = (await leer(page, CLAVE_BORRADOR))!;
  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión guardada" })).toBeVisible();
  // Se simula un cierre justo entre guardar el registro y borrar el borrador.
  await page.evaluate(([c, v]) => window.localStorage.setItem(c, v), [CLAVE_BORRADOR, borrador] as const);
  const antes = (await registros(page)).length;
  await page.goto("/entrenar");
  await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toHaveCount(0);
  expect(await leer(page, CLAVE_BORRADOR)).toBeNull();
  expect((await registros(page)).length).toBe(antes);
});

test("si el navegador no puede guardar el avance, se avisa", async ({ page }) => {
  await sembrar(page);
  await page.addInitScript((c) => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k: string, v: string) {
      if (k === c) throw new DOMException("cuota", "QuotaExceededError");
      return original.call(this, k, v);
    };
  }, CLAVE_BORRADOR);
  await page.goto("/entrenar");
  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /se perderá/ })).toBeVisible();
  // La sesión sigue siendo utilizable.
  await page.getByRole("checkbox").first().check();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
});

test("borrar todos los datos también elimina la sesión en curso", async ({ page }) => {
  await sembrar(page);
  await empezar(page);
  await page.getByRole("checkbox").first().check();
  await page.goto("/ajustes");
  await page.getByRole("button", { name: "Borrar todos mis datos" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Borrar todo" }).click();
  await expect.poll(() => leer(page, CLAVE_BORRADOR)).toBeNull();
});

test("la exportación incluye la sesión en curso, el historial sale igual y no se altera nada", async ({ page }) => {
  // Contrato actualizado en la Fase B: antes la exportación (un DatosApp suelto) dejaba fuera la sesión en curso; ahora la
  // copia versionada la incluye en `sesionPendiente` y el historial va dentro de `datos`. Ver tests/e2e/copias.spec.ts.
  test.setTimeout(90_000); // descarga de archivo: con varios workers supera los 30 s por defecto
  await sembrar(page);
  await empezar(page);
  await page.getByRole("checkbox").first().check();
  await page.goto("/ajustes"); // al salir se guarda el avance (pagehide): se mide después
  const antes = { datos: await leer(page, CLAVE), borrador: await leer(page, CLAVE_BORRADOR) };
  const [descarga] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descargar una copia", exact: true }).click()]);
  const ruta = await descarga.path();
  const contenido = JSON.parse(await (await import("node:fs/promises")).readFile(ruta, "utf8"));
  expect(contenido).toMatchObject({ formato: "futsal-vision-copia", version: 1 });
  expect(contenido.datos.registros.map((r: { id: string }) => r.id)).toEqual(["historial-previo"]);
  expect(contenido.sesionPendiente.items[0].series[0].hecho, "la serie marcada viaja en la copia").toBe(true);
  expect(await leer(page, CLAVE), "exportar no toca el historial").toBe(antes.datos);
  expect(await leer(page, CLAVE_BORRADOR), "ni la sesión en curso").toBe(antes.borrador);
});

for (const ancho of [360, 390, 1280]) {
  test(`pantallas de sesión pendiente y en curso: sin desbordamiento ni infracciones axe a ${ancho}px`, async ({ page }) => {
    test.setTimeout(120_000); // tres análisis axe y capturas, igual que la prueba de accesibilidad de app.spec.ts
    await page.setViewportSize({ width: ancho, height: ancho >= 1024 ? 900 : 780 });
    await sembrar(page);
    await empezar(page);
    await page.getByRole("checkbox").first().check();

    const revisar = async (nombre: string) => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${nombre} desborda a ${ancho}px`).toBe(true);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${nombre} → ${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    };
    await revisar("en curso");
    await page.screenshot({ path: `test-results/pantallas/sesion-en-curso-${ancho}.png`, fullPage: true });
    // Objetivo táctil de 44 px en móvil para los controles nuevos.
    if (ancho < 1024) {
      const pequenos = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("main button")]
          .map((el) => ({ t: (el.textContent ?? "").trim(), r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && (r.height < 43.5 || r.width < 43.5))
          .map(({ t, r }) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`),
      );
      expect(pequenos, "botones pequeños").toEqual([]);
    }

    await page.reload();
    await expect(page.getByRole("heading", { name: "Sesión pendiente" })).toBeVisible();
    await revisar("pendiente");
    await page.screenshot({ path: `test-results/pantallas/sesion-pendiente-${ancho}.png`, fullPage: true });
    await page.getByRole("button", { name: "Descartar sesión" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await revisar("confirmación");
  });
}
