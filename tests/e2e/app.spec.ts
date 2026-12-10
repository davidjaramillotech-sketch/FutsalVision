import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const CLAVE = "futsal-vision:v1";

const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Datos de un jugador que ya tiene perfil y una sesión registrada hoy. */
function datosConPerfil(conRegistro = false) {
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
      minutosPorSesion: 45,
      molestias: [],
      participantesHabituales: { total: 1, porteros: 0 },
    },
    plan: null,
    registros: conRegistro
      ? [
          {
            id: "r1",
            fecha: hoyISO(),
            modo: "normal",
            participantes: { total: 2, porteros: 1 },
            items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: true, reps: 4 }, { hecho: false, reps: 4 }] }],
            rpe: 7,
            fatiga: 2,
            duracionMin: 38,
            nota: "Buenas sensaciones",
          },
        ]
      : [],
    evaluaciones: [],
    ajustes: { reducirMovimiento: false },
  };
}

async function sembrar(page: Page, datos: unknown) {
  await page.addInitScript(
    ([clave, valor]) => {
      if (!window.localStorage.getItem(clave)) window.localStorage.setItem(clave, valor);
    },
    [CLAVE, JSON.stringify(datos)] as const,
  );
}

const chip = (page: Page, texto: string) => page.locator("label").filter({ hasText: new RegExp(`^${texto}$`) });

test("la bienvenida invita a crear el perfil", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Entrena fútbol sala con quien tengas hoy" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Cancha táctica: Paralela y diagonal/ })).toBeVisible();
  await page.getByRole("link", { name: "Crear mi perfil" }).click();
  await expect(page).toHaveURL(/\/perfil$/);
  await expect(page.getByRole("heading", { level: 1, name: "Perfil deportivo" })).toBeVisible();
});

test("crear perfil, plan y registrar una sesión con 4 personas y 1 portero", async ({ page }) => {
  await page.goto("/perfil");
  await page.getByLabel("Nombre").fill("Dani");
  // Hay dos grupos con «Cierre» (posición principal y otras posiciones): se elige la principal.
  await page.getByRole("group", { name: "Posición", exact: true }).locator("label").filter({ hasText: /^Cierre$/ }).click();
  await chip(page, "Intermedio").click();
  await chip(page, "Regate y agilidad").click();
  await chip(page, "Conos").click();
  await chip(page, "Pared o frontón").click();
  await page.getByRole("button", { name: "Guardar perfil" }).click();
  await expect(page.getByText("Perfil guardado.")).toBeVisible();

  await chip(page, "8 semanas").click();
  await page.getByRole("button", { name: "Crear plan de 8 semanas" }).click();
  await expect(page.getByText(/Plan de 8 semanas con 24 sesiones/)).toBeVisible();

  await page.goto("/entrenar");
  await expect(page.getByText("Hoy entrenáis: 1 jugador de campo.")).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Añadir persona" }).click();
  await page.getByRole("button", { name: "Añadir portero" }).click();
  await expect(page.getByText("Hoy entrenáis: 3 jugadores de campo y 1 portero.")).toBeVisible();

  await page.getByRole("button", { name: "Empezar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión en curso" })).toBeVisible();
  await expect(page.getByText("3 jugadores de campo y 1 portero, modo normal.")).toBeVisible();

  const series = page.getByRole("checkbox");
  const total = await series.count();
  expect(total).toBeGreaterThanOrEqual(4);
  await series.nth(0).check();
  await series.nth(1).check();
  await expect(page.getByText(`2 de ${total} series hechas`)).toBeVisible();

  await page.getByRole("button", { name: "Terminar sesión" }).click();
  await page.getByLabel(/Esfuerzo de la sesión/).fill("8");
  await chip(page, "Cansado").click();
  await page.getByLabel("Notas").fill("Me costó el último ejercicio");
  await page.getByRole("button", { name: "Guardar sesión" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sesión guardada" })).toBeVisible();
  await expect(page.getByText(new RegExp(`Has completado 2 de ${total} series`))).toBeVisible();

  // Persiste tras recargar y aparece en inicio, calendario y estadísticas.
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Hola, Dani" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sesión de hoy registrada" })).toBeVisible();
  await page.goto("/calendario");
  await expect(page.getByText("Me costó el último ejercicio").first()).toBeVisible();
  await expect(page.getByText(/con 3 jugadores de campo y 1 portero/).first()).toBeVisible();
  await page.goto("/estadisticas");
  await expect(page.getByText("esfuerzo medio sobre 10")).toBeVisible();
  await expect(page.locator("dd").filter({ hasText: /^8$/ }).first()).toBeVisible();
});

test("la biblioteca solo muestra ejercicios posibles para un portero solo", async ({ page }) => {
  await page.goto("/biblioteca");
  await expect(page.getByRole("link", { name: /1 contra 1 en cuadrado/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Conducción en zigzag/ })).toBeVisible();

  await page.getByRole("button", { name: "Añadir portero" }).click();
  await expect(page.getByText(/para 1 portero$/)).toBeVisible();
  await expect(page.getByRole("link", { name: /Posición base y desplazamientos/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Conducción en zigzag/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Blocajes con lanzador/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Añadir persona" }).click();
  await expect(page.getByText(/para 1 jugador de campo y 1 portero$/)).toBeVisible();
  // Los resultados van de 12 en 12: con portero, el filtro «Solo los que necesitan portero» los reúne.
  await page.getByLabel("Solo los que necesitan portero").check();
  await expect(page.getByRole("link", { name: /Blocajes con lanzador/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Conducción en zigzag/ })).toHaveCount(0);

  await page.getByLabel("Buscar").fill("zzzz");
  await expect(page.getByText("Ningún ejercicio con esos filtros")).toBeVisible();
  await page.getByRole("button", { name: "Quitar filtros" }).click();
  await expect(page.getByLabel("Solo los que necesitan portero")).not.toBeChecked();
  await page.getByLabel("Solo los que necesitan portero").check();
  await page.getByRole("link", { name: /Blocajes con lanzador/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Blocajes con lanzador" })).toBeVisible();
  // Lote 98: ya enlaza los tutoriales de porteros de FIFA (sin reproductor insertado) en lugar del estado vacío.
  await expect(page.locator('[data-video="ftc-goalkeeper-techniques"]')).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("la cancha táctica adapta las jugadas a los participantes y se reproduce", async ({ page }) => {
  await page.goto("/cancha");
  await expect(page.getByText("Hoy entrenáis: 3 jugadores de campo y 1 portero.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Paralela y diagonal" })).toBeVisible();

  const momento = page.getByLabel("Momento de la jugada");
  await expect(momento).toHaveValue("0");
  await page.getByRole("button", { name: "Reproducir" }).click();
  await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible();
  await expect.poll(async () => Number(await momento.inputValue())).toBeGreaterThan(0.5);
  await expect(page.getByRole("button", { name: "Reproducir" })).toBeVisible({ timeout: 15_000 });
  await expect(momento).toHaveValue("4.6");

  // Paso a paso: el botón del paso 2 coloca la jugada en ese instante.
  await page.getByRole("button", { name: /El ala derecha corre en paralela/ }).click();
  await expect(momento).toHaveValue("0.5");

  // Un portero solo: 0 de campo y 1 portero.
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Quitar persona" }).click();
  await expect(page.getByText("Hoy entrenáis: 1 portero.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Desplazamientos del portero" })).toBeVisible();
  await expect(chip(page, "Paralela y diagonal")).toHaveCount(0);

  // 4 personas con 2 porteros: 2 de campo y 2 porteros.
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Añadir persona" }).click();
  await page.getByRole("button", { name: "Añadir portero" }).click();
  await expect(page.getByText("Hoy entrenáis: 2 jugadores de campo y 2 porteros.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "1 contra 1 con dos porteros" })).toBeVisible();
});

test("con movimiento reducido la jugada se recorre paso a paso", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cancha");
  await expect(page.getByRole("button", { name: "Reproducir" })).toHaveCount(0);
  const momento = page.getByLabel("Momento de la jugada");
  await page.getByRole("button", { name: "Paso siguiente" }).click();
  await expect(momento).toHaveValue("0.5");
  await page.getByRole("button", { name: "Paso anterior" }).click();
  await expect(momento).toHaveValue("0");
});

test("ajustes: rechaza una copia no válida y borra los datos tras confirmar", async ({ page }) => {
  await sembrar(page, datosConPerfil(true));
  await page.goto("/ajustes");
  await page.getByLabel("Archivo con una copia de Futsal Vision").setInputFiles({
    name: "copia.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 1, perfil: { posicion: "delantero" } })),
  });
  await expect(page.getByText(/No se ha importado nada/)).toBeVisible();

  const descarga = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar una copia" }).click();
  expect((await descarga).suggestedFilename()).toMatch(/^futsal-vision-\d{4}-\d{2}-\d{2}\.json$/);

  await page.getByRole("button", { name: "Borrar todos mis datos" }).click();
  await expect(page.getByRole("dialog", { name: "¿Borrar todos tus datos?" })).toBeVisible();
  await page.getByRole("button", { name: "Borrar todo", exact: true }).click();
  await expect(page.getByText("Datos borrados.")).toBeVisible();
  expect(await page.evaluate((clave) => window.localStorage.getItem(clave), CLAVE)).toBeNull();
});

test("la navegación lleva a todas las pantallas", async ({ page, isMobile }) => {
  await sembrar(page, datosConPerfil(true));
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" }).filter({ visible: true });
  // Entradas principales (pestañas en móvil): Academia, Entrenar y Progreso.
  for (const [enlace, titulo] of [
    ["Academia", "Academia"],
    ["Entrenar", "Entrenar"],
    [isMobile ? "Progreso" : "Progreso y estadísticas", "Progreso y estadísticas"],
  ] as const) {
    await nav.getByRole("link", { name: enlace, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
    await expect(nav.getByRole("link", { name: enlace, exact: true })).toHaveAttribute("aria-current", "page");
  }
  // Ninguna sección se pierde: en móvil están en «Más»; en escritorio, en la barra lateral.
  for (const [enlace, titulo] of [
    ["Biblioteca", "Biblioteca de ejercicios"],
    ["Cancha y táctica", "Cancha táctica"],
    ["Conceptos", "Conceptos de fútbol sala"],
    ["Mente y Flow", "Mente y Flow"],
    ["Calendario", "Calendario"],
    ["Perfil", "Perfil deportivo"],
    ["Ajustes", "Ajustes"],
  ] as const) {
    if (isMobile) {
      await nav.getByRole("link", { name: "Más" }).click();
      await page.getByRole("main").getByRole("link", { name: enlace, exact: true }).click();
    } else {
      await nav.getByRole("link", { name: enlace, exact: true }).click();
      await expect(nav.getByRole("link", { name: enlace, exact: true })).toHaveAttribute("aria-current", "page");
    }
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
  }
  // En móvil, Biblioteca vive dentro de la pestaña Academia.
  if (isMobile) {
    await page.goto("/biblioteca");
    await expect(nav.getByRole("link", { name: "Academia", exact: true })).toHaveAttribute("aria-current", "page");
  }
});

const RUTAS = ["/", "/perfil", "/entrenar", "/entrenar/fisico", "/entrenar/tiro", "/academia", "/academia/pase", "/biblioteca", "/biblioteca/tac-paralela-diagonal", "/cancha", "/calendario", "/estadisticas", "/conceptos", "/calentamiento", "/rutas", "/prueba-inicial", "/evaluacion", "/repaso", "/recuperacion", "/ajustes", "/mas"];

for (const conDatos of [false, true]) {
  test(`accesibilidad sin infracciones (${conDatos ? "con datos" : "estados vacíos"})`, async ({ page }, info) => {
    // 15 rutas con axe y captura de página completa cada una; en el equipo de desarrollo axe tarda ~4-8 s por pasada.
    test.setTimeout(240_000);
    if (conDatos) await sembrar(page, datosConPerfil(true));
    for (const ruta of RUTAS) {
      await page.goto(ruta);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(
        violations.map((v) => `${ruta} → ${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(" ")}`),
      ).toEqual([]);
      // Sin desbordamiento horizontal.
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${ruta} desborda`).toBe(true);
      await page.screenshot({
        path: `test-results/pantallas/${info.project.name}-${conDatos ? "datos" : "vacio"}${ruta.replaceAll("/", "_") || "_inicio"}.png`,
        fullPage: true,
      });
    }
  });
}
