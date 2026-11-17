import { defineConfig, devices } from "@playwright/test";

const PUERTO = 3100;

/** Las pruebas corren contra la compilación de producción: ejecuta `npm run build` antes. */
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: 0,
  // Con más workers, el equipo de desarrollo (poca memoria libre) provoca tiempos agotados espurios.
  workers: 2,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PUERTO}`, locale: "es-ES", trace: "retain-on-failure" },
  projects: [
    { name: "movil", use: { ...devices["Pixel 7"] } },
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
  ],
  webServer: {
    command: `npx next start -p ${PUERTO}`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
