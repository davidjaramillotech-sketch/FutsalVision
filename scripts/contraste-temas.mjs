/**
 * Comprueba el contraste (WCAG 2.2 AA) de cada tema de color de Futsal Vision leyendo los valores de
 * `src/app/globals.css`: el tema por defecto (`@theme`) y los bloques `[data-tema="…"]`.
 *   node scripts/contraste-temas.mjs        → tabla de fallos y resumen (sale con 1 si algo incumple)
 *   node scripts/contraste-temas.mjs --todo → muestra también las parejas que pasan
 * Sin dependencias. Las parejas son las que la interfaz usa de verdad (ver los comentarios de globals.css).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(path.join(raiz, "src", "app", "globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

function variables(bloque) {
  const salida = {};
  for (const m of bloque.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) salida[m[1]] = m[2].toLowerCase();
  return salida;
}

const base = variables(css.match(/@theme\s*\{([\s\S]*?)\n\}/)[1]);
const TEMAS = { arena: base };
for (const m of css.matchAll(/\[data-tema="([a-z]+)"\]\s*\{([\s\S]*?)\n\}/g)) TEMAS[m[1]] = { ...base, ...variables(m[2]) };

const canal = (h, i) => parseInt(h.slice(i, i + 2), 16);
const lineal = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luz = (h) => 0.2126 * lineal(canal(h, 1)) + 0.7152 * lineal(canal(h, 3)) + 0.0722 * lineal(canal(h, 5));
const ratio = (a, b) => {
  const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** Color de `frente` con opacidad `alfa` sobre `fondo`. */
const mezcla = (frente, fondo, alfa) =>
  "#" + [1, 3, 5].map((i) => Math.round(canal(frente, i) * alfa + canal(fondo, i) * (1 - alfa)).toString(16).padStart(2, "0")).join("");

const FIJOS = { blanco: "#ffffff", "pared-objeto": "#d7dde5", portero: "#c63f14", peto: "#ffc61a" };

/** [frente, fondos, mínimo, motivo]. Un frente «x/90» es el token x al 90 % sobre el fondo. */
const PAREJAS = [
  ["grada", ["pared", "linea", "pista-clara", "ok-clara", "alerta-clara", "aviso-clara", "barra"], 4.5, "texto principal"],
  ["grada-suave", ["pared", "linea", "pista-clara", "barra"], 4.5, "texto secundario"],
  ["enlace", ["pared", "linea", "pista-clara"], 4.5, "enlaces y cifras"],
  ["alerta", ["pared", "linea", "alerta-clara"], 4.5, "texto de error"],
  ["aviso", ["pared", "linea", "aviso-clara"], 4.5, "texto de aviso"],
  ["marca", ["pared", "barra"], 4.5, "rótulo de marca"],
  ["destaque", ["pista-oscura", "noche"], 4.5, "cifras sobre paneles oscuros"],
  ["blanco", ["pista", "ok", "alerta-fuerte", "pista-oscura", "noche"], 4.5, "texto blanco sobre relleno"],
  ["blanco/90", ["pista-oscura"], 4.5, "texto de entrada sobre panel"],
  ["blanco/85", ["pista-oscura", "noche"], 4.5, "etiquetas sobre panel"],
  ["sobre-accion", ["accion", "accion-hover"], 4.5, "texto del botón principal"],
  ["sobre-seleccion", ["seleccion"], 4.5, "texto de lo seleccionado"],
  ["sobre-peto", ["peto"], 4.5, "número sobre la ficha amarilla"],
  ["borde-control", ["pared", "linea"], 3, "borde de campos y botones"],
  ["pista", ["pared", "linea"], 3, "borde de lo seleccionado"],
  ["accion", ["pared", "linea"], 3, "botón principal sobre el fondo"],
  ["trazo", ["pared", "linea"], 3, "líneas fuertes"],
  ["peto", ["cancha"], 3, "ficha propia sobre la cancha"],
  ["blanco", ["cancha", "cancha-marco"], 3, "líneas y rival sobre la cancha"],
  ["pared-objeto", ["cancha"], 3, "pared y objetos sobre la cancha"],
];

const nombre = (t, k) => TEMAS[t][k] ?? FIJOS[k];
function valor(t, ref, fondo) {
  if (ref.includes("/")) {
    const [k, pct] = ref.split("/");
    return mezcla(nombre(t, k), fondo, Number(pct) / 100);
  }
  return nombre(t, ref);
}

const todo = process.argv.includes("--todo");
let fallos = 0;
for (const t of Object.keys(TEMAS)) {
  const filas = [];
  for (const [frente, fondos, min, motivo] of PAREJAS) {
    for (const f of fondos) {
      const bg = nombre(t, f);
      const r = ratio(valor(t, frente, bg), bg);
      const ok = r >= min;
      if (!ok) fallos++;
      if (!ok || todo) filas.push(`  ${ok ? "ok   " : "FALLA"} ${frente} sobre ${f}: ${r.toFixed(2)} (mín ${min}) · ${motivo}`);
    }
  }
  // Foco de dos tonos: sobre cada superficie basta que el anillo exterior o el interior contraste 3:1.
  for (const s of ["pared", "linea", "pista-oscura", "accion", "pista", "noche"]) {
    const bg = nombre(t, s);
    const mejor = Math.max(ratio(nombre(t, "foco"), bg), ratio(nombre(t, "foco-gap"), bg));
    const ok = mejor >= 3;
    if (!ok) fallos++;
    if (!ok || todo) filas.push(`  ${ok ? "ok   " : "FALLA"} foco sobre ${s}: ${mejor.toFixed(2)} (mín 3) · anillo de foco`);
  }
  const par = ratio(nombre(t, "foco"), nombre(t, "foco-gap"));
  if (par < 3) { fallos++; filas.push(`  FALLA foco / foco-gap: ${par.toFixed(2)} (mín 3) · los dos tonos del anillo se confunden`); }
  const mar = ratio(nombre(t, "cancha"), nombre(t, "cancha-marco"));
  if (mar < 1.2) { fallos++; filas.push(`  FALLA cancha / cancha-marco: ${mar.toFixed(2)} (mín 1,2) · el marco no se distingue`); }
  const n = filas.filter((x) => x.includes("FALLA")).length;
  console.log(`\n== ${t}: ${n === 0 ? "todo correcto" : `${n} fallo(s)`}`);
  for (const x of filas) console.log(x);
}
console.log(`\n${fallos === 0 ? "Todos los temas superan el contraste." : `Fallos de contraste: ${fallos}`}`);
process.exit(fallos === 0 ? 0 : 1);
