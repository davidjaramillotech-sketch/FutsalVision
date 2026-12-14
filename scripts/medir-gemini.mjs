#!/usr/bin/env node
/**
 * Medición REAL de latencia de Gemini (lote 116). NO se ejecuta en las pruebas ni en la compilación: gasta cuota de la
 * clave que indiques, así que solo corre con `--confirmo` y con la clave en la variable de entorno (nunca en un archivo
 * del repositorio). No imprime la clave, ni la guarda, ni la manda a otro sitio que la API de Google.
 *
 * Qué mide, por pregunta y modelo:
 *   - clásico (`generateContent`): tiempo total hasta tener la respuesta entera;
 *   - streaming (`streamGenerateContent?alt=sse`): tiempo hasta el primer texto y total;
 *   - tokens de entrada, salida y razonamiento según `usageMetadata`.
 * Espera 16 s entre llamadas para no pasar de 4 por minuto (el límite que usa la app para el nivel gratuito).
 *
 * Uso (PowerShell):
 *   $env:GEMINI_API_KEY = "…"; node scripts/medir-gemini.mjs --confirmo [--modelos gemini-3.8-flash,gemini-3.5-flash-lite] [--repeticiones 2]
 * Resultado: tabla en la consola y `registros-validacion/medicion-gemini-<fecha>.json` (sin la clave ni las respuestas).
 *
 * Con 2 modelos, 4 preguntas, 2 modos y 2 repeticiones son 32 llamadas (unos 9 minutos). Ajusta antes de lanzarlo.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const valor = (n, d) => {
  const i = args.indexOf(n);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
const PERMITIDOS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const modelos = valor("--modelos", "gemini-3.8-flash").split(",").filter(Boolean);
const repeticiones = Math.max(1, Math.min(5, Number(valor("--repeticiones", "1")) || 1));
const clave = process.env.GEMINI_API_KEY;

if (!args.includes("--confirmo")) {
  console.log("Este script hace llamadas REALES a Gemini y gasta cuota. Léelo y vuelve a lanzarlo con --confirmo.");
  process.exit(1);
}
if (!clave) {
  console.log("Falta GEMINI_API_KEY en el entorno.");
  process.exit(1);
}
const noPermitidos = modelos.filter((m) => !PERMITIDOS.includes(m));
if (noPermitidos.length) {
  console.log(`Modelos no permitidos (solo los de nivel gratuito): ${noPermitidos.join(", ")}`);
  process.exit(1);
}

// Preguntas fijas, sin datos personales: dos breves y dos de desarrollo, como las que clasifica la app.
const PREGUNTAS = [
  { tipo: "breve", texto: "¿Qué es una pantalla en fútbol sala?" },
  { tipo: "breve", texto: "¿Cuántas faltas acumuladas hacen falta para el doble penalti?" },
  { tipo: "desarrollo", texto: "¿Cómo defiendo un 3-1 cuando el pívot rival es muy fuerte de espaldas?" },
  { tipo: "desarrollo", texto: "Explícame paso a paso cómo atacar una defensa en zona con el 4-0." },
];
const SISTEMA = "Eres un entrenador de fútbol sala. Responde en español, claro y concreto.";
const URL = "https://generativelanguage.googleapis.com/v1beta/models";
const cuerpo = (texto) =>
  JSON.stringify({
    system_instruction: { parts: [{ text: SISTEMA }] },
    contents: [{ role: "user", parts: [{ text: texto }] }],
    generationConfig: { maxOutputTokens: 4096, thinkingConfig: { thinkingLevel: "low" } },
  });
const cabeceras = { "content-type": "application/json", "x-goog-api-key": clave };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function clasico(modelo, texto) {
  const t0 = performance.now();
  const r = await fetch(`${URL}/${modelo}:generateContent`, { method: "POST", headers: cabeceras, body: cuerpo(texto), signal: AbortSignal.timeout(60_000) });
  const j = await r.json().catch(() => ({}));
  const total = performance.now() - t0;
  const u = j.usageMetadata ?? {};
  return { estado: r.status, msPrimerTexto: null, msTotal: Math.round(total), entrada: u.promptTokenCount, salida: u.candidatesTokenCount, razonamiento: u.thoughtsTokenCount };
}

async function streaming(modelo, texto) {
  const t0 = performance.now();
  const r = await fetch(`${URL}/${modelo}:streamGenerateContent?alt=sse`, { method: "POST", headers: cabeceras, body: cuerpo(texto), signal: AbortSignal.timeout(60_000) });
  if (!r.ok || !r.body) return { estado: r.status, msPrimerTexto: null, msTotal: Math.round(performance.now() - t0) };
  let primer = null;
  let u = {};
  let resto = "";
  const dec = new TextDecoder();
  for await (const trozo of r.body) {
    resto += dec.decode(trozo, { stream: true });
    let i;
    while ((i = resto.search(/\r?\n\r?\n/)) >= 0) {
      const bloque = resto.slice(0, i);
      resto = resto.slice(i).replace(/^\r?\n\r?\n/, "");
      const datos = bloque.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
      if (!datos) continue;
      try {
        const ev = JSON.parse(datos);
        const hayTexto = (ev.candidates?.[0]?.content?.parts ?? []).some((p) => !p.thought && p.text);
        if (hayTexto && primer === null) primer = performance.now() - t0;
        if (ev.usageMetadata) u = ev.usageMetadata;
      } catch {
        /* evento incompleto */
      }
    }
  }
  return { estado: r.status, msPrimerTexto: primer === null ? null : Math.round(primer), msTotal: Math.round(performance.now() - t0), entrada: u.promptTokenCount, salida: u.candidatesTokenCount, razonamiento: u.thoughtsTokenCount };
}

const filas = [];
let primera = true;
for (let rep = 1; rep <= repeticiones; rep++) {
  for (const modelo of modelos) {
    for (const p of PREGUNTAS) {
      for (const [modo, fn] of [["clasico", clasico], ["streaming", streaming]]) {
        if (!primera) await espera(16_000);
        primera = false;
        let fila;
        try {
          fila = { modelo, modo, tipo: p.tipo, pregunta: p.texto.slice(0, 40), rep, ...(await fn(modelo, p.texto)) };
        } catch (e) {
          fila = { modelo, modo, tipo: p.tipo, pregunta: p.texto.slice(0, 40), rep, estado: "error", detalle: String(e?.name ?? "error") };
        }
        filas.push(fila);
        console.log(JSON.stringify(fila));
        if (fila.estado === 429) {
          console.log("Cuota agotada (429): se para la medición.");
          rep = repeticiones + 1;
          break;
        }
      }
    }
  }
}

const mediana = (xs) => {
  const v = xs.filter((x) => typeof x === "number").sort((a, b) => a - b);
  return v.length ? v[Math.floor((v.length - 1) / 2)] : null;
};
const resumen = [];
for (const modelo of modelos)
  for (const modo of ["clasico", "streaming"])
    for (const tipo of ["breve", "desarrollo"]) {
      const f = filas.filter((x) => x.modelo === modelo && x.modo === modo && x.tipo === tipo && x.estado === 200);
      if (f.length) resumen.push({ modelo, modo, tipo, n: f.length, medianaPrimerTextoMs: mediana(f.map((x) => x.msPrimerTexto)), medianaTotalMs: mediana(f.map((x) => x.msTotal)), medianaSalida: mediana(f.map((x) => x.salida)) });
    }
console.table(resumen);
mkdirSync("registros-validacion", { recursive: true });
const archivo = `registros-validacion/medicion-gemini-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
writeFileSync(archivo, JSON.stringify({ fecha: new Date().toISOString(), modelos, repeticiones, filas, resumen }, null, 2));
console.log(`Guardado en ${archivo} (sin la clave ni el texto de las respuestas).`);
