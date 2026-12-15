#!/usr/bin/env node
/**
 * Evaluación REAL de las respuestas de Gemini (lote 119). NO se ejecuta en las pruebas ni en la compilación: gasta
 * cuota. Solo corre con `--confirmo` y contra TU servidor local, arrancado con Gemini configurado:
 *
 *   npm run build
 *   $env:FV_IA_PROVEEDOR = "gemini"; $env:GEMINI_API_KEY = "…"; $env:FV_IA_POR_DIA = "40"; npx next start -p 3200
 *   (FV_IA_POR_DIA solo para esta ejecución: la app limita a 30 preguntas al día por persona y aquí hay 38.)
 *   node scripts/evaluar-gemini-real.mjs --confirmo --servidor http://localhost:3200 --salida C:\ruta\evaluacion.json
 *
 * Pregunta la batería ciega del lote 119 (`tests/evaluacion/preguntas-reales.json`): 32 preguntas sueltas y 2
 * conversaciones (6 turnos), es decir, 38 peticiones. Espera 16 s entre peticiones (como mucho 4 por minuto, el límite de la
 * app para Gemini): unos 10 minutos. No guarda la clave (ni la conoce: la usa el servidor). Guarda, por pregunta, el
 * texto, los enlaces citados, los tiempos y los tokens, con columnas vacías para puntuar con la rúbrica de
 * `docs/EVALUACION-GEMINI-REAL.md`.
 */
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const valor = (n) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
if (!args.includes("--confirmo")) {
  console.log("Este script hace preguntas REALES a Gemini a través de tu servidor y gasta cuota. Léelo y vuelve a lanzarlo con --confirmo.");
  process.exit(1);
}
const servidor = valor("--servidor");
const salida = valor("--salida");
if (!servidor || !salida) {
  console.log("Faltan --servidor (por ejemplo http://localhost:3200) y --salida (ruta del JSON de resultados).");
  process.exit(1);
}

const bateria = JSON.parse(readFileSync(new URL("../tests/evaluacion/preguntas-reales.json", import.meta.url), "utf8"));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** Una petición a /api/entrenador/flujo; lee el NDJSON hasta el evento final. */
async function preguntar(turnos) {
  const t0 = performance.now();
  const r = await fetch(`${servidor}/api/entrenador/flujo`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: servidor },
    body: JSON.stringify({ turnos }),
    signal: AbortSignal.timeout(90_000),
  });
  if (!r.ok || !(r.headers.get("content-type") ?? "").includes("ndjson")) {
    const j = await r.json().catch(() => ({}));
    return { estado: r.status, error: j.mensaje ?? "sin respuesta" };
  }
  let texto = "";
  let primer = null;
  let fin = null;
  let error = null;
  let resto = "";
  const dec = new TextDecoder();
  for await (const trozo of r.body) {
    resto += dec.decode(trozo, { stream: true });
    let i;
    while ((i = resto.indexOf("\n")) >= 0) {
      const linea = resto.slice(0, i).trim();
      resto = resto.slice(i + 1);
      if (!linea) continue;
      const ev = JSON.parse(linea);
      if (ev.t === "texto") {
        primer ??= Math.round(performance.now() - t0);
        texto += ev.d;
      } else if (ev.t === "fin") fin = ev;
      else if (ev.t === "error") error = ev.mensaje;
    }
  }
  return {
    estado: r.status,
    error,
    texto: fin?.respuesta?.texto ?? texto,
    enlaces: (fin?.respuesta?.enlaces ?? []).map((e) => `${e.n}: ${e.texto} (${e.href})`),
    modelo: fin?.respuesta?.modelo,
    msPrimerTextoCliente: primer,
    msTotalCliente: Math.round(performance.now() - t0),
    metricasServidor: fin?.metricas,
  };
}

/** Columnas de la rúbrica (0, 1 o 2 cada una), para rellenar a mano. */
const rubrica = { correccion: null, usoDeFichas: null, perspectiva: null, estructura: null, concrecion: null, honestidad: null, continuidad: null, notas: "" };

const resultados = [];
let primera = true;
const turno = async (etiqueta, turnos, extra) => {
  if (!primera) await espera(16_000);
  primera = false;
  const r = await preguntar(turnos);
  resultados.push({ etiqueta, pregunta: turnos.at(-1).texto, ...extra, ...r, rubrica: { ...rubrica } });
  console.log(`${resultados.length}. ${etiqueta}: ${r.error ? `ERROR ${r.error}` : `${r.msTotalCliente} ms`}`);
  if (r.estado === 429) {
    console.log("Límite o cuota agotada (429): se para la evaluación.");
    return false;
  }
  return r;
};

seguir: {
  for (const s of bateria.sueltas) {
    const r = await turno("suelta", [{ rol: "usuario", texto: s.pregunta }], { fichasEsperadas: s.fichasEsperadas });
    if (r === false) break seguir;
  }
  for (const c of bateria.conversaciones) {
    const hilo = [];
    for (const q of c.turnos) {
      hilo.push({ rol: "usuario", texto: q });
      const r = await turno(`conversación «${c.nombre}»`, [...hilo], {});
      if (r === false) break seguir;
      if (r.texto) hilo.push({ rol: "entrenador", texto: r.texto });
    }
  }
}

writeFileSync(salida, JSON.stringify({ fecha: new Date().toISOString(), servidor, resultados }, null, 2));
console.log(`Guardado en ${salida}. Puntúa cada respuesta con la rúbrica de docs/EVALUACION-GEMINI-REAL.md.`);
