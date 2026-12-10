import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { EJERCICIOS } from "../../src/domain/ejercicios";
import { videosDeEjercicio } from "../../src/domain/videos";

/**
 * Demostraciones de ejercicios (esquemas vistos desde arriba) en la ficha de la biblioteca: se
 * reproducen, se recorren paso a paso con movimiento reducido, dicen qué son y no desbordan.
 */

const CON_DEMO = EJERCICIOS.filter((e) => (e.multimedia.demos ?? []).length > 0);

test("cada ficha con demostración la muestra, dice qué es y aclara que no es un vídeo", async ({ page }) => {
  // Recorre todas las fichas con demostración (más de 40 páginas).
  test.setTimeout(120_000);
  for (const e of CON_DEMO) {
    await page.goto(`/biblioteca/${e.id}`);
    const seccion = page.getByRole("region", { name: "Demostración" });
    await expect(seccion, e.id).toBeVisible();
    await expect(seccion.getByText("No es un vídeo ni una demostración revisada por un entrenador titulado.", { exact: false })).toBeVisible();
    // Cada demostración dice qué es: esquema desde arriba o ilustración del gesto (lateral o frontal).
    const n = (e.multimedia.demos ?? []).length;
    await expect(seccion.getByText(/^(Esquema del ejercicio · vista desde arriba|Ilustración del gesto · vista (lateral|frontal))$/), e.id).toHaveCount(n);
    await expect(seccion.getByRole("img", { name: /^(Esquema del ejercicio, visto desde arriba|Ilustración del gesto, vista (lateral|frontal)):/ }), e.id).toHaveCount(n);
    // Lote 91: si tiene vídeos externos, la sección «Vídeo» los muestra (sin cargarlos) en lugar del estado vacío.
    if (videosDeEjercicio(e.id).length) await expect(page.locator("[data-videos-externos]"), e.id).toBeVisible();
    else await expect(page.getByText("Mientras tanto, sigue la demostración animada y la explicación paso a paso.")).toBeVisible();
  }
});

test("la demostración se reproduce y termina, y los pasos llevan a su momento", async ({ page }) => {
  await page.goto("/biblioteca/agi-t");
  const seccion = page.getByRole("region", { name: "Desplazamientos en T" });
  const momento = seccion.getByLabel("Momento de la demostración");
  await expect(momento).toHaveValue("0");
  await seccion.getByRole("button", { name: "Reproducir" }).click();
  await expect(seccion.getByRole("button", { name: "Pausar" })).toBeVisible();
  await expect.poll(async () => Number(await momento.inputValue())).toBeGreaterThan(0.5);
  await expect(seccion.getByRole("button", { name: "Reproducir" })).toBeVisible({ timeout: 15_000 });
  await expect(momento).toHaveValue("8");

  await seccion.getByRole("button", { name: /regresa de espaldas al inicio/ }).click();
  await expect(momento).toHaveValue("5.8");
  await expect(seccion.getByRole("button", { name: /regresa de espaldas/ })).toHaveAttribute("aria-current", "step");
});

test("con movimiento reducido no hay reproducción automática: se avanza paso a paso", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/biblioteca/tec-rondo");
  const seccion = page.getByRole("region", { name: "Rondo 3 contra 1" });
  await expect(seccion.getByRole("button", { name: "Reproducir" })).toHaveCount(0);
  const momento = seccion.getByLabel("Momento de la demostración");
  await seccion.getByRole("button", { name: "Paso siguiente" }).click();
  await expect(momento).toHaveValue("0.95");
  // El paso nuevo se anuncia a los lectores de pantalla.
  await expect(seccion.getByText("Paso 2 de 5: Como mucho dos toques: control orientado y pase.")).toBeAttached();
  // Al llegar al final, el botón queda inactivo sin perder el foco.
  const siguiente = seccion.getByRole("button", { name: "Paso siguiente" });
  // Del paso 2 al 5 y al final: cuatro pulsaciones. Después Playwright ya lo trata como inactivo.
  for (let i = 0; i < 4; i++) await siguiente.click();
  await expect(siguiente).toHaveAttribute("aria-disabled", "true");
  await expect(siguiente).toBeFocused();
});

test("en móvil, la cancha táctica en vertical se gira sin reflejarse: la banda izquierda de quien ataca queda a la izquierda", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/biblioteca/tac-paralela-diagonal");
  // En la escena, las fichas se dibujan en orden: cierre, ala derecha (empieza en −y), ala izquierda (+y), portero.
  const cancha = page.getByRole("img", { name: /^Cancha táctica: Paralela y diagonal/ });
  const fichas = cancha.locator("text");
  await expect(fichas).toHaveCount(4);
  const derecha = (await fichas.nth(1).boundingBox())!;
  const izquierda = (await fichas.nth(2).boundingBox())!;
  expect(izquierda.x).toBeLessThan(derecha.x);
  // Y ataca hacia arriba: el portero rival queda por encima del cierre.
  expect((await fichas.nth(3).boundingBox())!.y).toBeLessThan((await fichas.nth(0).boundingBox())!.y);
});

test("las ilustraciones del gesto se reproducen y, en el blocaje, avisan de quien queda fuera de la imagen", async ({ page }) => {
  await page.goto("/biblioteca/fue-basico");
  for (const titulo of ["Sentadilla", "Zancada atrás", "Plancha frontal sobre los antebrazos"]) {
    await expect(page.getByRole("region", { name: titulo })).toBeVisible();
  }
  const sentadilla = page.getByRole("region", { name: "Sentadilla" });
  await sentadilla.getByRole("button", { name: "Reproducir" }).click();
  await expect(sentadilla.getByRole("button", { name: "Reproducir" })).toBeVisible({ timeout: 15_000 });
  await expect(sentadilla.getByLabel("Momento de la demostración")).toHaveValue("3.8");
  await expect(sentadilla.getByText(/Vista de lado: el brazo y la pierna más cercanos/)).toBeVisible();

  await page.goto("/biblioteca/por-blocaje");
  const blocaje = page.getByRole("region", { name: "Blocajes: raso y a media altura" });
  await expect(blocaje.getByRole("button", { name: /fuera de la imagen/ })).toBeVisible();
});

test("el control de pecho dibuja la altura real, marca la superficie de contacto y dice qué no muestra", async ({ page }) => {
  await page.goto("/biblioteca/tiro-control-pecho-y-tiro");
  const gesto = page.getByRole("region", { name: "Control con el pecho: amortiguar y dejar el balón a los pies" });
  await expect(gesto.getByRole("img", { name: /^Ilustración del gesto, vista lateral:/ })).toBeVisible();
  await expect(gesto.getByText("2 m", { exact: true })).toBeVisible();
  await expect(gesto.getByText("Lo que muestra el dibujo")).toBeVisible();
  await expect(gesto.getByText("Lo que no muestra (solo en el texto)")).toBeVisible();
  await expect(gesto.getByText(/la apertura de los brazos/i)).toBeVisible();

  // Antes del contacto no hay marca; en el paso del contacto aparece el anillo con «Pecho».
  await expect(gesto.getByText("Pecho", { exact: true })).toHaveCount(0);
  await gesto.getByRole("button", { name: /^4 Contacto con el pecho/ }).click();
  await expect(gesto.getByLabel("Momento de la demostración")).toHaveValue("1.35");
  await expect(gesto.getByText("Pecho", { exact: true })).toBeVisible();
});

test("en el móvil la cámara sigue la acción y agranda a la persona; se puede volver a la escena entera", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/biblioteca/tiro-control-pecho-y-tiro");
  const gesto = page.getByRole("region", { name: "Control con el pecho: amortiguar y dejar el balón a los pies" });
  const dibujo = gesto.getByRole("img", { name: /^Ilustración del gesto, vista lateral:/ });
  const seguir = gesto.getByRole("button", { name: "Seguir la acción" });
  const anchoVisible = async () => Number((await dibujo.getAttribute("viewBox"))!.split(" ")[2]);
  const altoDibujo = async () => (await dibujo.boundingBox())!.height;

  await expect(seguir).toHaveAttribute("aria-pressed", "true");
  expect(await anchoVisible()).toBeCloseTo(3.9, 1);
  const cerca = await altoDibujo();
  await seguir.click();
  await expect(seguir).toHaveAttribute("aria-pressed", "false");
  expect(await anchoVisible()).toBeCloseTo(6.9, 1);
  // La altura real no se recorta: se agranda todo el dibujo, no se corta la cabeza.
  expect(cerca / (await altoDibujo())).toBeGreaterThan(1.6);
  // En pleno vuelo no se ve a nadie: el borde dice hacia dónde quedan quien recibe y quien lanza.
  await seguir.click();
  await gesto.getByLabel("Momento de la demostración").fill("0.95");
  await expect(gesto.getByText("◀ Tú", { exact: true })).toBeVisible();
  await expect(gesto.getByText("Lanza ▶", { exact: true })).toBeVisible();
  // En el contacto, con la cámara siguiendo, el anillo del pecho se ve dentro del dibujo.
  await gesto.getByRole("button", { name: /^4 Contacto con el pecho/ }).click();
  const marca = (await gesto.getByText("Pecho", { exact: true }).boundingBox())!;
  const caja = (await dibujo.boundingBox())!;
  expect(marca.x).toBeGreaterThanOrEqual(caja.x);
  expect(marca.x + marca.width).toBeLessThanOrEqual(caja.x + caja.width);
});

test("las tres alturas dejan dibujado cada tiro con su nombre y marcan el punto del balón que se golpea", async ({ page }) => {
  await page.goto("/biblioteca/tiro-tres-alturas");
  const gesto = page.getByRole("region", { name: /^Tres alturas: dónde golpea el empeine/ });
  await expect(gesto.getByRole("img", { name: /^Ilustración del gesto, vista lateral:/ })).toBeVisible();
  await expect(gesto.getByText("Rasa", { exact: true })).toHaveCount(0);
  await gesto.getByRole("button", { name: /^2 Rasa:/ }).click();
  await expect(gesto.getByText("Empeine", { exact: true })).toBeVisible();
  await gesto.getByRole("button", { name: /^5 Compara los tres recorridos/ }).click();
  for (const nombre of ["Rasa", "Media", "Alta"]) await expect(gesto.getByText(nombre, { exact: true })).toBeVisible();
  await expect(gesto.getByText(/a 8 metros pasaría a 1,\d m, por debajo del larguero/)).toBeVisible();
  await expect(gesto.getByText(/recorrido de cada tiro, con su nombre/)).toBeVisible();
});

test("en el escritorio la escena se ve entera y la cámara es opcional", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/biblioteca/tiro-control-pecho-y-tiro");
  const gesto = page.getByRole("region", { name: "Control con el pecho: amortiguar y dejar el balón a los pies" });
  await expect(gesto.getByRole("button", { name: "Seguir la acción" })).toHaveAttribute("aria-pressed", "false");
  // Los gestos sin cámara no ofrecen el botón.
  await page.goto("/biblioteca/hab-control-aereo-pared");
  await expect(page.getByRole("button", { name: "Seguir la acción" })).toHaveCount(0);
});

for (const ancho of [360, 1280]) {
  test(`demostraciones sin desbordamiento ni infracciones axe a ${ancho}px`, async ({ page }) => {
    // Recorre varias páginas pasando axe en cada una: en el equipo de desarrollo (poca RAM) cada pasada de axe tarda ~4 s.
    test.setTimeout(120_000);
    await page.setViewportSize({ width: ancho, height: 800 });
    for (const id of ["tec-rondo", "reg-zigzag", "por-pies-pared", "res-2v2", "fue-basico", "mov-vuelta-calma", "reg-suela", "por-blocaje", "tiro-control-pecho-y-tiro", "tiro-tres-alturas"]) {
      await page.goto(`/biblioteca/${id}`);
      await expect(page.getByRole("region", { name: "Demostración" })).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${id} ${v.id}: ${v.help} ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), id).toBe(true);
    }
  });
}
