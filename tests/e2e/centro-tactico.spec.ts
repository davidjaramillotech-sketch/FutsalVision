import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Centro táctico (lote 13): jugadas de sistemas con su ficha y la situación «Decide tú» del pívot.
 */

test("las jugadas de sistemas se estudian con su ficha, el paso a paso y las claves para decidir", async ({ page }) => {
  await page.goto("/cancha");
  await page.getByText("Ver también las que necesitan más gente", { exact: true }).click();
  for (const [titulo, clave, ultimoPaso] of [
    ["Pívot: proteger, girar y tirar", /Girar hacia el lado por el que el defensor no puede cerrar/, /Tiro cruzado a la media vuelta/],
    ["Contra marcaje al hombre: vaciar el centro y entrar", /El pase va al hueco/, /Remate de primera, antes de que su marca/],
  ] as const) {
    await page.getByRole("group", { name: "Jugada" }).getByText(titulo, { exact: true }).click();
    await expect(page.getByRole("heading", { level: 2, name: titulo })).toBeVisible();
    await expect(page.getByText(clave)).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Errores habituales" })).toBeVisible();
    // Paso a paso: el último paso coloca la jugada hacia su final.
    const momento = page.getByLabel("Momento de la jugada");
    await expect(momento).toHaveValue("0");
    await page.getByRole("button", { name: ultimoPaso }).click();
    expect(Number(await momento.inputValue())).toBeGreaterThan(1.5);
  }
  await expect(page.getByText(/Hoy no sois suficientes para practicarla/)).toBeVisible();
});

test("«Decide tú»: el pívot de espaldas explica cada decisión y la correcta se reconoce", async ({ page }) => {
  await page.goto("/cancha");
  await page.getByLabel("Situación", { exact: true }).selectOption({ label: "Pívot de espaldas" });
  await expect(page.getByText(/Recibes de espaldas con el defensor pegado/)).toBeVisible();

  await page.getByText("Girar de golpe", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hay una opción mejor" })).toContainText("que está pegado, se lo lleva");
  await page.getByText("Tirar de espaldas", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hay una opción mejor" })).toContainText("lo bloquea");
  await page.getByText("Proteger y descargar al cierre que llega", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Buena decisión" })).toContainText("tira con ventaja");
  await page.getByRole("button", { name: "Volver a la situación" }).click();
  await expect(page.getByText("Mira la jugada y elige. Después verás la consecuencia.")).toBeVisible();
});

test("la cancha táctica con las jugadas nuevas no tiene infracciones de accesibilidad", async ({ page }) => {
  await page.goto("/cancha");
  await page.getByText("Ver también las que necesitan más gente", { exact: true }).click();
  await page.getByRole("group", { name: "Jugada" }).getByText("Pívot: proteger, girar y tirar", { exact: true }).click();
  await page.getByLabel("Situación", { exact: true }).selectOption({ label: "Pívot de espaldas" });
  await expect(page.getByRole("heading", { level: 1, name: "Cancha táctica" })).toBeVisible();
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("las jugadas defensivas se filtran por tipo y «Decide tú» explica el lado lejano", async ({ page }) => {
  await page.goto("/cancha");
  await page.getByText("Ver también las que necesitan más gente", { exact: true }).click();
  await page.getByRole("group", { name: "Qué quieres ver" }).getByText("Defensa", { exact: true }).click();
  for (const titulo of ["Defender en bloque: bascular con el balón", "1 contra 2: temporizar y empujar fuera"]) {
    await page.getByRole("group", { name: "Jugada" }).getByText(titulo, { exact: true }).click();
    await expect(page.getByRole("heading", { level: 2, name: titulo })).toBeVisible();
  }

  await page.getByLabel("Situación", { exact: true }).selectOption({ label: "Defiendes lejos del balón" });
  await page.getByText("Quedarme pegado a mi marca", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hay una opción mejor" })).toContainText("nadie cubre el centro");
  await page.getByText("Cerrarme hacia el centro viendo balón y marca", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Buena decisión" })).toContainText("llegas a cubrir");
});

test("«Decide tú»: cada consecuencia dice qué haría cambiar la decisión, y se puede decidir contra el portero-jugador", async ({ page }) => {
  await page.goto("/cancha");
  await page.getByLabel("Situación", { exact: true }).selectOption({ label: "Contraataque 3 contra 2" });
  await page.getByText("Seguir hasta que uno salga y pasar al libre", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Buena decisión" })).toContainText("Cuándo cambiaría: Si un defensor sale pronto");

  await page.getByLabel("Situación", { exact: true }).selectOption({ label: "Defiendes al portero-jugador" });
  await page.getByText("Ir dos a por el balón", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hay una opción mejor" })).toContainText("rematan solos");
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("las situaciones se agrupan por momento del juego y se eligen solo con el teclado", async ({ page }) => {
  await page.goto("/cancha");
  const lista = page.getByLabel("Situación", { exact: true });
  await expect(lista.locator("optgroup")).toHaveCount(3);
  await expect(lista.locator("optgroup").first()).toHaveAttribute("label", "Atacando");
  await expect(lista).toHaveValue("");
  await lista.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByText("El defensor ha salido a por ti y tu compañero está libre a tu derecha")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "Pasar ahora a tu compañero" })).toBeAttached();
});

test("las jugadas se presentan por categorías y se puede ir y volver entre la lista y la elegida", async ({ page }) => {
  await page.goto("/cancha");
  await page.getByText("Ver también las que necesitan más gente", { exact: true }).click();
  const lista = page.getByRole("group", { name: "Jugada" });
  for (const nombre of [/^Ataque \(\d+\)$/, /^Defensa \(\d+\)$/, /^Sistemas \(4\)$/, /^Transiciones \(\d+\)$/, /^Balón parado \(\d+\)$/, /^Portero \(1\)$/]) {
    await expect(lista.getByRole("group", { name: nombre })).toBeVisible();
  }

  const filtro = page.getByRole("group", { name: "Qué quieres ver" });
  await filtro.getByText("Sistemas", { exact: true }).click();
  await expect(lista.getByRole("radio")).toHaveCount(4);
  await lista.getByText("2-2: cortar en diagonal y equilibrar", { exact: true }).click();

  await page.getByRole("link", { name: "Ver la jugada elegida" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "2-2: cortar en diagonal y equilibrar" })).toBeInViewport();
  await page.getByRole("link", { name: "Volver a la lista de jugadas" }).click();
  await expect(lista.getByText("2-2: cortar en diagonal y equilibrar", { exact: true })).toBeInViewport();

  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("«Decide tú» con contexto: el mismo pase con y sin cobertura cambia la mejor opción, y se salta a la gemela sin perder el foco", async ({ page }) => {
  await page.goto("/cancha");
  const lista = page.getByLabel("Situación", { exact: true });
  await lista.selectOption({ label: "Anticipar al pívot, con cobertura" });
  await expect(page.getByText("¿Tienes un compañero en cobertura detrás de ti?")).toBeVisible();
  await page.getByText("Adelantarte a cortar el pase por delante del pívot", { exact: true }).click();
  const estado = page.getByRole("status").filter({ hasText: "Buena decisión" });
  await expect(estado).toContainText("Qué información importa: Quién hay detrás de ti.");
  await expect(estado).toContainText("Alternativa razonable:");
  await expect(estado).toContainText("Error a evitar:");

  await page.getByRole("button", { name: "La misma jugada: sin cobertura" }).click();
  await expect(lista).toHaveValue("decide-anticipar-pivot-sin-cobertura");
  await expect(page.locator("p:has([data-contexto-valor])")).toBeFocused();
  await page.getByText("Adelantarte a cortar el pase por delante del pívot", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hay una opción mejor" })).toContainText("se queda solo ante el portero");
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
});

test("«Decide tú» 1 contra 2: con el balón pegado se retrocede y, en la gemela del toque largo, se sale a robar", async ({ page }) => {
  await page.goto("/cancha");
  const lista = page.getByLabel("Situación", { exact: true });
  await lista.selectOption({ label: "Defender 1 contra 2" });
  await expect(page.getByText("¿El poseedor lleva el balón pegado al pie?")).toBeVisible();
  await page.getByText("Salir a quitarle el balón", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Hay una opción mejor" })).toContainText("Error a evitar:");
  await page.getByRole("button", { name: "La misma jugada: toque largo" }).click();
  await expect(lista).toHaveValue("decide-defensa-1v2-toque-largo");
  await page.getByText("Salir a quitarle el balón", { exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Buena decisión" })).toContainText("Qué información importa: La distancia entre el balón y el poseedor.");
});

test("la ficha de un sistema lo explica entero y sigue siendo accesible (lote 69)", async ({ page }) => {
  await page.goto("/cancha?jugada=sistema-31");
  const s = page.locator("[data-sistema]");
  await expect(s.getByRole("heading", { name: "El sistema, entero" })).toBeVisible();
  for (const t of ["Qué hace cada uno", "Ventajas", "Desventajas", "Cómo atacar con él", "Cómo defenderlo si lo usa el rival"]) {
    await expect(s.getByRole("heading", { name: t, exact: true })).toBeVisible();
  }
  await expect(s).toContainText("Pívot: fija a los defensores");
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("casos de equipos reales en la cancha: filtro, enlace directo y hechos separados de análisis (lote T3)", async ({ page }) => {
  await page.goto("/cancha");
  const lista = page.locator("[data-lista-casos] li");
  await expect(lista.first()).toBeVisible();
  const total = await lista.count();
  expect(total).toBeGreaterThanOrEqual(8);
  await page.getByLabel("Ver", { exact: true }).selectOption({ label: "Argentina" });
  // Filtrar deja solo casos de ese equipo (lote 74: Argentina ya tiene más de uno).
  expect(await lista.count()).toBeLessThan(total);
  for (const item of await lista.all()) await expect(item).toContainText("Argentina");
  await page.getByLabel("Ver", { exact: true }).selectOption({ label: "Solo errores y su corrección" });
  expect(await lista.count()).toBeLessThan(total);

  await page.goto("/cancha?caso=argentina-2024-presion-portero-jugador");
  const caso = page.locator("#caso-argentina-2024-presion-portero-jugador details");
  await expect(caso).toHaveAttribute("open", "");
  await expect(caso.locator('[data-tipo-afirmacion="hecho"]').first()).toContainText("Hecho documentado");
  await expect(caso.locator('[data-tipo-afirmacion="hipotesis"]').first()).toContainText("Corrección hipotética");
  await expect(caso.getByRole("link", { name: /Argentina: Countering/ })).toBeVisible();
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("la ficha de un ejercicio enlaza los casos reales que lo enseñan (lote T6)", async ({ page }) => {
  await page.goto("/biblioteca/jue-portero-jugador");
  const casos = page.locator("[data-casos-ejercicio] a");
  expect(await casos.count()).toBeGreaterThanOrEqual(2);
  await casos.first().click();
  await expect(page).toHaveURL(/\/cancha\?caso=/);
  await expect(page.locator("[data-casos-reales] details[open]")).toHaveCount(1);
});

test("una situación inspirada en un caso real lo dice y enlaza el caso (lote 72)", async ({ page }) => {
  await page.goto("/cancha?situacion=decide-presion-portero-jugador");
  const aviso = page.locator("[data-caso-real]");
  await expect(aviso).toContainText("no una reconstrucción del partido");
  await page.getByText("Cerrar el pase por dentro y saltar todos a la señal", { exact: true }).click();
  await expect(page.getByText(/el rival no llega a la zona de remate/)).toBeVisible();
  await aviso.getByRole("link").click();
  await expect(page).toHaveURL(/\/cancha\?caso=argentina-2024-presion-portero-jugador/);
});

test("la ficha del 3-1 enseña variantes, cambios de sistema y adaptación sin cargar la vista (lote 73)", async ({ page }) => {
  await page.goto("/cancha?jugada=sistema-31");
  const mas = page.locator("[data-sistema-ampliado]");
  await mas.getByText("Variantes y dibujos").click();
  await expect(mas.getByText("Disposición momentánea").first()).toBeVisible();
  await mas.getByText("Cambiar a otro sistema durante la jugada").click();
  await expect(mas.getByText("Hacia 4-0")).toBeVisible();
  await mas.getByText("Si el rival cambia").click();
  await expect(mas.getByText(/^Si niegan el pase al pívot/)).toBeVisible();
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});

test("los conceptos nuevos de táctica se pueden abrir desde Conceptos (lote 73)", async ({ page }) => {
  await page.goto("/conceptos#individual-zonal-mixta");
  await expect(page.getByRole("heading", { name: "Defensa individual, zonal y mixta" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sistema, variante y disposición" })).toBeVisible();
});

test("«¿Seguir en 4-0 o meter un pívot?» muestra la consecuencia y enlaza el caso que la inspira (lote 76)", async ({ page }) => {
  await page.goto("/cancha?situacion=decide-4-0-o-pivot");
  await expect(page.locator("[data-caso-real]")).toContainText("Portugal");
  await page.getByText("Que un compañero entre como pívot entre los defensores", { exact: true }).click();
  await expect(page.getByText(/tiras con espacio/i).first()).toBeVisible();
});

test("las organizaciones defensivas tienen ficha en Conceptos y la cancha las enlaza (lote 78)", async ({ page }) => {
  await page.goto("/cancha?jugada=basculacion-bloque");
  const enlace = page.locator("[data-defensas-jugada] a", { hasText: "Defensa zonal" });
  await expect(enlace).toHaveAttribute("href", "/conceptos#defensa-zonal");
  await page.goto("/conceptos#defensa-zonal");
  const ficha = page.locator('[data-defensa="zonal"]');
  await expect(ficha.getByRole("heading", { name: "Defensa zonal" })).toBeVisible();
  await ficha.getByText("Desde el otro lado: cómo atacarla, y cómo se adapta la defensa").click();
  await expect(ficha.getByText("Mover el balón rápido de lado a lado: la zona tarda en bascular.")).toBeVisible();
  await expect(page.locator('[data-defensa="presion-alta"]').getByText("Variante: altura de la defensa")).toBeVisible();
  const r = await new AxeBuilder({ page }).include("#defensas").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("los cambios de sistema enlazan su animación y la pérdida con portero-jugador se ve en la cancha (lote 79)", async ({ page }) => {
  await page.goto("/cancha?jugada=rotacion-40");
  const mas = page.locator("[data-sistema-ampliado]");
  await mas.getByText("Cambiar a otro sistema durante la jugada").click();
  await expect(mas.getByRole("link", { name: "Verlo animado" })).toHaveAttribute("href", "/cancha?jugada=corte-se-queda-de-pivot");
  await page.goto("/cancha?jugada=perdida-portero-jugador");
  await expect(page.getByRole("heading", { name: /Pérdida con portero-jugador/ })).toBeVisible();
  await expect(page.getByText(/Simulación didáctica, no la recreación de un partido/).first()).toBeVisible();
});

test("«El regateador te gana los duelos»: la ayuda en zona tiene su consecuencia y enlaza el caso de Paraguay (lote 82)", async ({ page }) => {
  await page.goto("/cancha?situacion=decide-regateador-ayuda");
  await expect(page.locator("[data-caso-real]")).toContainText("Paraguay");
  await page.getByText("Que un compañero venga a ayudar y otro cubra su zona", { exact: true }).click();
  await expect(page.getByText(/tiene que jugar atrás/).first()).toBeVisible();
});

test("las transiciones 2-2 → 3-1 y robo → contraataque se estudian en la cancha (lote 83)", async ({ page }) => {
  await page.goto("/cancha?jugada=sistema-22");
  const mas = page.locator("[data-sistema-ampliado]");
  await mas.getByText("Cambiar a otro sistema durante la jugada").click();
  await expect(mas.getByRole("link", { name: "Verlo animado" })).toHaveAttribute("href", "/cancha?jugada=de-2-2-a-3-1");
  await page.goto("/cancha?jugada=robo-y-contraataque");
  await expect(page.getByRole("heading", { name: /Robo y contraataque/ })).toBeVisible();
  await page.getByRole("button", { name: "Reproducir" }).click();
  await expect(page.getByText(/Simulación didáctica, no la recreación de un partido/).first()).toBeVisible();
});

test("los casos reales también aparecen en Conceptos, en «Decide tú» y en las fichas defensivas (lote 84)", async ({ page }) => {
  await page.goto("/conceptos#sistemas");
  await expect(page.locator("#sistemas [data-casos-concepto] a").first()).toHaveAttribute("href", /\/cancha\?caso=/);
  await page.locator('[data-defensa="zonal"]').getByText("Ventajas, riesgos y práctica").click();
  await expect(page.locator('[data-defensa="zonal"]').getByRole("link", { name: /^Equipo real:/ }).first()).toBeVisible();
  await page.goto("/cancha?situacion=decide-pivot");
  await page.getByText("Proteger y descargar al cierre que llega", { exact: true }).click();
  await expect(page.locator("[data-casos-situacion] a").first()).toHaveAttribute("href", /\/cancha\?caso=/);
});

test("«Portero: atrapas con el rival descolocado»: el saque rápido tiene su consecuencia (lote 86)", async ({ page }) => {
  await page.goto("/cancha?situacion=decide-portero-saque");
  await page.getByText("Saque rápido con la mano al ala que arranca", { exact: true }).click();
  await expect(page.getByText(/contraataque con ventaja/).first()).toBeVisible();
  await expect(page.getByText(/cuatro segundos/).first()).toBeVisible();
});

test("«Portero: el ala tira desde la banda»: cerrar el primer palo y cuándo cambiaría (lote 93)", async ({ page }) => {
  await page.goto("/cancha?situacion=decide-portero-banda");
  await page.getByText("Dar un paso al primer palo y cerrar el ángulo", { exact: true }).click();
  await expect(page.getByText(/tira donde estás y lo atajas/).first()).toBeVisible();
  await expect(page.getByText(/el peligro pasa a ser el pase atrás/).first()).toBeVisible();
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("la jugada del pívot enlaza la sesión oficial de FIFA sin insertar nada (lote 99)", async ({ page, context }) => {
  await context.route(/fifatrainingcentre|youtube/, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "simulado" }));
  await page.goto("/cancha?jugada=pivot-girar-y-tirar");
  const tarjeta = page.locator('[data-video="ftc-3-1-system-role-of-the-pivot"]');
  await expect(tarjeta).toBeVisible();
  await expect(tarjeta.getByRole("link", { name: /Ver en FIFA Training Centre/ })).toHaveAttribute("href", /3-1-system-role-of-the-pivot\.php$/);
  await expect(page.locator("iframe")).toHaveCount(0);
});
