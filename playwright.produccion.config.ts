import { defineConfig, devices } from "@playwright/test";

/**
 * Pruebas contra la versión publicada (2026-12-25). Sin servidor local: abre la URL de producción. Úsala solo con las
 * pruebas que no necesitan el servidor simulado ni escriben en servicios externos; cada prueba empieza con un
 * navegador nuevo y datos sembrados, nunca con datos reales.
 *
 *   npx playwright test -c playwright.produccion.config.ts tests/e2e/entrenador-propio.spec.ts --project=movil
 *
 * Por defecto apunta a https://futsal-vision.vercel.app; otra URL con FV_URL_PRODUCCION.
 */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: process.env.FV_URL_PRODUCCION ?? "https://futsal-vision.vercel.app", locale: "es-ES", trace: "retain-on-failure" },
  projects: [
    { name: "movil", use: { ...devices["Pixel 7"] } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
  ],
});
