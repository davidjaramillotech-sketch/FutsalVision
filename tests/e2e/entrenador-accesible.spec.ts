import { expect, test, type Page } from "@playwright/test";

/**
 * Lote 118: accesibilidad del entrenador con Gemini SIMULADO (sin inferencia real). Va en su propio archivo porque el
 * modo simulado admite 6 preguntas por minuto y `entrenador-flujo.spec.ts` ya hace siete en su recorrido.
 */
test.skip(process.env.FV_IA_PROVEEDOR !== "simulado", "Necesita el servidor con FV_IA_PROVEEDOR=simulado");

const elegirGemini = async (page: Page) => {
  await page.goto("/entrenador");
  await expect(page.locator("[data-modo]")).toHaveAttribute("data-modo", "conectado");
  await page.getByRole("radio", { name: /^Gemini/ }).check();
};

test("con teclado y lector de pantalla: estado anunciado, «Detener» justo después del campo y sin texto leído trozo a trozo (lote 118)", async ({ page }) => {
  await elegirGemini(page);
  const campo = page.getByLabel("Tu pregunta");
  await campo.focus();
  await page.keyboard.type("¿Qué es una pantalla?");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Detener respuesta" }).waitFor();
  // En un solo paso (la respuesta simulada dura menos de un segundo): el siguiente elemento enfocable tras el campo es
  // «Detener», hay una sola región de estado con la espera y la burbuja que crece no es una región viva.
  const estado = await page.evaluate(() => {
    const enfocables = [...document.querySelectorAll<HTMLElement>("a[href], button, input, textarea, select, summary")].filter(
      (e) => !(e as HTMLButtonElement).disabled && e.offsetParent !== null,
    );
    const campo = document.querySelector("textarea")!;
    return {
      siguiente: enfocables[enfocables.indexOf(campo) + 1]?.textContent?.trim(),
      estados: [...document.querySelectorAll('[role="status"]')].map((e) => e.textContent?.trim()).filter(Boolean),
      vivasEnBurbuja: document.querySelectorAll("[data-respuesta-en-curso] [aria-live], [data-respuesta-en-curso][aria-live]").length,
    };
  });
  expect(estado.siguiente).toBe("Detener respuesta");
  expect(estado.estados.filter((t) => /Esperando a Gemini|Gemini está escribiendo/.test(t!))).toHaveLength(1);
  expect(estado.vivasEnBurbuja).toBe(0);
  await expect(page.getByRole("status").filter({ hasText: "Respuesta de Gemini lista." })).toHaveCount(1);
});
