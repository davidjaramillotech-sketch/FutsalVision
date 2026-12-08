import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Prueba REAL con Gemini (una sola petición por ejecución). Nunca forma parte de `npm test`: solo se ejecuta con
 * `npm run prueba:gemini-real`, a propósito y con autorización, porque consume cuota del nivel gratuito.
 */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["tests/real/**/*.test.ts"], environment: "node", testTimeout: 120_000 },
});
