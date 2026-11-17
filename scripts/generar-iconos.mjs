/**
 * Genera los iconos de la app (public/icons/*.png) dibujando un SVG con Chromium (Playwright,
 * que ya es dependencia de desarrollo). Se ejecuta a mano cuando cambie el diseño:
 *   node scripts/generar-iconos.mjs
 * Los PNG resultantes sí se guardan en el repositorio.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const salida = path.join(raiz, "public", "icons");
mkdirSync(salida, { recursive: true });

/** Cancha vista desde arriba con una ficha amarilla (peto) y el balón: colores de docs/DISENO.md. */
const dibujo = (escala) => `
  <g transform="translate(256 256) scale(${escala}) translate(-256 -256)">
    <rect x="76" y="136" width="360" height="240" rx="14" fill="#1b5faa" stroke="#ffffff" stroke-width="12"/>
    <line x1="256" y1="136" x2="256" y2="376" stroke="#ffffff" stroke-width="12"/>
    <circle cx="256" cy="256" r="48" fill="none" stroke="#ffffff" stroke-width="12"/>
    <circle cx="190" cy="226" r="34" fill="#ffc61a" stroke="#0f2540" stroke-width="10"/>
    <circle cx="326" cy="290" r="15" fill="#ffffff" stroke="#0f2540" stroke-width="8"/>
  </g>`;
const svg = (escala) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#144a86"/>${dibujo(escala)}</svg>`;

const ICONOS = [
  { archivo: "icon-192.png", tam: 192, escala: 1 },
  { archivo: "icon-512.png", tam: 512, escala: 1 },
  // Maskable: el sistema recorta hasta un 20 % por cada lado; el dibujo se queda en el 80 % central.
  { archivo: "icon-maskable-512.png", tam: 512, escala: 0.72 },
  { archivo: "apple-touch-icon.png", tam: 180, escala: 0.9 },
];

const navegador = await chromium.launch();
try {
  for (const { archivo, tam, escala } of ICONOS) {
    const pagina = await navegador.newPage({ viewport: { width: tam, height: tam } });
    await pagina.setContent(`<style>html,body{margin:0;background:#144a86}svg{display:block;width:${tam}px;height:${tam}px}</style>${svg(escala)}`);
    await pagina.screenshot({ path: path.join(salida, archivo), omitBackground: false });
    await pagina.close();
    console.log(`public/icons/${archivo} (${tam}×${tam})`);
  }
} finally {
  await navegador.close();
}
