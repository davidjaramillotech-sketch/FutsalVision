#!/usr/bin/env node
/**
 * Contraste y distinguibilidad con daltonismo de las fichas de la cancha.
 * Sin dependencias. Uso: node .claude/skills/futsal-visual-design/scripts/contraste-fichas.mjs
 *
 * Mide:
 *  1. Contraste WCAG de cada ficha contra la pista (objeto gráfico: mínimo 3:1, WCAG 1.4.11).
 *  2. Diferencia entre pares de fichas (equipo, rival, portero, balón, cono) en visión normal y
 *     simulando protanopia, deuteranopia y tritanopia (matrices de Machado et al. 2009, severidad 1).
 *     Se usa ΔE76 en CIELAB; por debajo de 20 dos fichas se confunden con facilidad.
 *
 * Los colores salen de src/components/Cancha.tsx y src/app/globals.css (copiados aquí: si cambian,
 * actualiza la tabla). La forma también distingue (portero cuadrado, conos triangulares): este
 * script solo avisa del color. Sale con código 1 si algo incumple.
 */

const PISTA = "#1b5faa";
/** Relleno y contorno tal como se dibujan en Cancha.tsx. */
const DIBUJO = {
  "jugador propio (peto)": { relleno: "#ffc61a", contorno: "#0f2540" },
  "rival": { relleno: "#ffffff", contorno: "#0f2540" },
  "portero": { relleno: "#c63f14", contorno: "#ffffff" },
  "balón": { relleno: "#ffffff", contorno: "#0f2540" },
  "cono": { relleno: "#ffc61a", contorno: "#0f2540" },
};
const FICHAS = Object.fromEntries(Object.entries(DIBUJO).map(([k, v]) => [k, v.relleno]));
/** Pares que el jugador DEBE distinguir solo por color en la cancha. */
const PARES = [
  ["jugador propio (peto)", "rival"],
  ["jugador propio (peto)", "portero"],
  ["rival", "portero"],
];

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const luminancia = (rgb) => {
  const [r, g, b] = rgb.map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const MATRICES = {
  normal: null,
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
function simular(rgb, tipo) {
  const m = MATRICES[tipo];
  if (!m) return rgb;
  const l = rgb.map(lin);
  return m.map((fila) => gam(Math.min(1, Math.max(0, fila[0] * l[0] + fila[1] * l[1] + fila[2] * l[2]))));
}
function lab(rgb) {
  const [r, g, b] = rgb.map(lin);
  const xyz = [
    (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047,
    0.2126 * r + 0.7152 * g + 0.0722 * b,
    (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883,
  ].map((t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116));
  return [116 * xyz[1] - 16, 500 * (xyz[0] - xyz[1]), 200 * (xyz[1] - xyz[2])];
}
const deltaE = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));

let fallos = 0;
console.log(`Contraste contra la pista (${PISTA}). WCAG 1.4.11: 3:1 del relleno o del contorno:`);
for (const [nombre, { relleno, contorno }] of Object.entries(DIBUJO)) {
  const cr = contraste(hex(relleno), hex(PISTA));
  const cc = contraste(hex(contorno), hex(PISTA));
  const ok = cr >= 3 || cc >= 3;
  if (!ok) fallos++;
  const via = cr >= 3 ? "relleno" : cc >= 3 ? "solo por el contorno (vigila su grosor)" : "ninguno";
  console.log(`  ${ok ? "OK   " : "FALLA"} ${nombre.padEnd(22)} relleno ${cr.toFixed(2)}:1, contorno ${cc.toFixed(2)}:1 → ${via}`);
}
console.log("\nDiferencia entre fichas (ΔE76; < 20 se confunden):");
for (const tipo of Object.keys(MATRICES)) {
  for (const [a, b] of PARES) {
    const d = deltaE(simular(hex(FICHAS[a]), tipo), simular(hex(FICHAS[b]), tipo));
    const ok = d >= 20;
    if (!ok) fallos++;
    console.log(`  ${ok ? "OK   " : "FALLA"} ${tipo.padEnd(13)} ${a} / ${b}: ${d.toFixed(1)}`);
  }
}
console.log(fallos ? `\n${fallos} comprobaciones por debajo del umbral.` : "\nTodas las comprobaciones de color superan el umbral.");
process.exit(fallos ? 1 : 0);
