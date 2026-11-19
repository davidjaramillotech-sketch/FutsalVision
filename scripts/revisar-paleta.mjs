/**
 * Arranca Futsal Vision con el selector de paletas (solo para revisar colores en local).
 *   npm run revisar:paleta       → compila de producción y sirve en http://localhost:3100
 *   npm run revisar:paleta:dev   → modo desarrollo en http://localhost:3100
 * Pone NEXT_PUBLIC_REVISION_TEMA=1 solo para este proceso: no crea archivos ni cambia la configuración. Una
 * compilación normal (`npm run build`) no incluye el selector.
 * También se puede abrir una paleta directamente: http://localhost:3100/?tema=elite|pro|academy|premium|arena
 */
import { spawnSync } from "node:child_process";

const env = { ...process.env, NEXT_PUBLIC_REVISION_TEMA: "1" };
const ejecutar = (orden) => {
  const r = spawnSync(orden, { shell: true, stdio: "inherit", env });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

if (process.argv[2] === "dev") {
  ejecutar("npx next dev -p 3100");
} else {
  ejecutar("npx next build");
  ejecutar("node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/generar-sw.ts");
  console.log("\nPaletas: abre http://localhost:3100 y usa el botón «Paleta» (abajo a la derecha).\n");
  ejecutar("npx next start -p 3100");
}
