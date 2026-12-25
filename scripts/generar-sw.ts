/**
 * Genera public/sw.js a partir de scripts/sw-plantilla.js y del resultado de `next build`.
 * Se ejecuta con `npm run build` (`next build && node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/generar-sw.ts`). Sin dependencias.
 * Las funciones puras se exportan para probarlas sin compilar (tests/unit/service-worker.test.ts).
 */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/** Archivos que Next.js genera para uso interno: no son pantallas navegables. */
const PAGINAS_INTERNAS = new Set(["_not-found", "_global-error", "404", "500"]);

/** Archivos estáticos que no se precargan junto a las páginas (siempre disponibles desde la red). */
const FIJOS = ["/offline.html", "/favicon.ico"];

export function rutasDeHtml(archivos: string[]): string[] {
  return archivos
    .map((f) => f.replaceAll("\\", "/"))
    .filter((f) => f.endsWith(".html"))
    .map((f) => f.slice(0, -".html".length))
    .filter((f) => !PAGINAS_INTERNAS.has(f))
    .map((f) => (f === "index" ? "/" : `/${f}`));
}

/**
 * Rutas prerenderizadas según `.next/prerender-manifest.json` (2026-12-25). Es la fuente estable: la compilación de
 * Next.js en Vercel no deja las páginas como `.next/server/app/*.html`, pero el manifiesto existe siempre y, en local,
 * da exactamente las mismas rutas. Se quitan las internas y los archivos (favicon, manifest), que no son pantallas.
 */
export function rutasDeManifiesto(claves: string[]): string[] {
  return claves.filter((r) => r.startsWith("/") && !r.startsWith("/_next/") && !PAGINAS_INTERNAS.has(r.slice(1)) && !/\.[a-z0-9]+$/i.test(r));
}

export function activosDeBuild(archivosDeStatic: string[]): string[] {
  return archivosDeStatic
    .map((f) => f.replaceAll("\\", "/"))
    .filter((f) => !f.endsWith(".map"))
    // Los nombres de archivo (p. ej. [id]) deben coincidir con la URL que pide el navegador.
    .map((f) => `/_next/static/${f.split("/").map(encodeURIComponent).join("/")}`);
}

export function construirSw(plantilla: string, datos: { id: string; rutas: string[]; assets: string[] }): string {
  // El id acaba dentro de código JavaScript: solo caracteres inocuos.
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(datos.id)) throw new Error(`Id de build no válido para el service worker: ${datos.id}`);
  const precarga = [...new Set([...datos.rutas, ...datos.assets])];
  for (const ruta of precarga) if (!ruta.startsWith("/")) throw new Error(`Ruta de precarga no válida: ${ruta}`);
  const codigo = plantilla.replace("__ID__", datos.id).replace("[/*PRECARGA*/]", JSON.stringify(precarga, null, 2));
  if (codigo.includes("__ID__") || codigo.includes("/*PRECARGA*/")) throw new Error("La plantilla del service worker tiene marcadores repetidos o sin sustituir.");
  return codigo;
}

function listar(base: string): string[] {
  const salida: string[] = [];
  const recorrer = (dir: string) => {
    for (const nombre of readdirSync(dir)) {
      const completa = path.join(dir, nombre);
      if (statSync(completa).isDirectory()) recorrer(completa);
      else salida.push(path.relative(base, completa));
    }
  };
  recorrer(base);
  return salida.sort();
}

function principal() {
  const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const next = path.join(raiz, ".next");
  if (!existsSync(path.join(next, "BUILD_ID"))) throw new Error("No hay .next/BUILD_ID: ejecuta `next build` antes de generar el service worker.");
  const id = readFileSync(path.join(next, "BUILD_ID"), "utf8").trim();
  const manifiesto = path.join(next, "prerender-manifest.json");
  const rutas = existsSync(manifiesto)
    ? rutasDeManifiesto(Object.keys((JSON.parse(readFileSync(manifiesto, "utf8")) as { routes?: Record<string, unknown> }).routes ?? {}))
    : rutasDeHtml(listar(path.join(next, "server", "app")));
  const assets = activosDeBuild(listar(path.join(next, "static")));
  for (const fijo of FIJOS) {
    // Pueden venir de public/ o de una ruta de archivo de Next (src/app/favicon.ico → .next/server/app/favicon.ico.body).
    // La compilación de Next.js en Vercel no deja el `.body` prerenderizado, pero sirve igual la ruta desde
    // src/app/favicon.ico: se acepta también el archivo fuente de la ruta (2026-12-25).
    const enPublic = existsSync(path.join(raiz, "public", fijo));
    const enNext = existsSync(path.join(next, "server", "app", `${fijo.slice(1)}.body`));
    const enApp = existsSync(path.join(raiz, "src", "app", fijo.slice(1)));
    if (!enPublic && !enNext && !enApp) throw new Error(`No se encuentra ${fijo} ni en public/, ni en src/app/, ni en el build: el service worker lo precarga.`);
  }
  if (!rutas.includes("/")) throw new Error("No se encontró la página de inicio prerenderizada (index.html).");
  const plantilla = readFileSync(path.join(raiz, "scripts", "sw-plantilla.js"), "utf8");
  const codigo = construirSw(plantilla, { id, rutas: [...rutas, ...FIJOS], assets });
  writeFileSync(path.join(raiz, "public", "sw.js"), codigo);
  console.log(`service worker generado: build ${id}, ${rutas.length + FIJOS.length} páginas y archivos, ${assets.length} estáticos`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal();
