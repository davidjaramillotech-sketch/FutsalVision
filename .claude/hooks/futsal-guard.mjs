#!/usr/bin/env node
/**
 * futsal-guard: comprobaciones deportivas de Futsal Vision, consolidadas en un solo script.
 *
 * Sustituye a los ocho mods propuestos (rules-guard, player-count, training-load, tactics-check,
 * video-check, recovery-guard, content-check, calendar-check): se investigó y no existe ningún
 * mod mantenido que los resuelva. Cada «categoría» es un conjunto de pruebas que YA existen en
 * tests/unit (más tests/unit/deportivo-reglas.test.ts); el script solo decide cuáles ejecutar.
 *
 * Dos niveles:
 *   RÁPIDO   (hook PostToolUse tras Edit/Write): lee el JSON del hook por stdin, mira el archivo
 *            tocado y ejecuta solo las pruebas de esa categoría. Sin build, sin navegador.
 *            Silencioso (exit 0) si el archivo no es deportivo. Con fallo: exit 2 y el motivo en stderr.
 *   COMPLETO (manual):  node .claude/hooks/futsal-guard.mjs --completo
 *            Ejecuta la regresión completa (futsal-regression-check) y la revisión multimedia.
 *
 * Seguridad: no escribe en el proyecto, no usa red, tiene tiempo máximo y no se re-lanza a sí mismo.
 * No sustituye la revisión de un entrenador titulado.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TIEMPO_RAPIDO_MS = Number(process.env.FUTSAL_GUARD_TIEMPO_MS) || 90_000;
const TIEMPO_COMPLETO_MS = 900_000;

/** Categoría → archivos de prueba. Los nombres son los del encargo original. */
export const CATEGORIAS = {
  "player-count": ["tests/unit/participantes.test.ts", "tests/unit/deportivo-reglas.test.ts"],
  "content-check": ["tests/unit/biblioteca.test.ts", "tests/unit/participantes.test.ts"],
  "session-check": ["tests/unit/validacion-sesiones.test.ts", "tests/unit/plan-sesion.test.ts", "tests/unit/deportivo-reglas.test.ts"],
  "tactics-check": ["tests/unit/calidad-tactica.test.ts", "tests/unit/biblioteca.test.ts", "tests/unit/deportivo-reglas.test.ts"],
  "calendar-check": ["tests/unit/plan-sesion.test.ts", "tests/unit/deportivo-reglas.test.ts"],
  "persistence-check": ["tests/unit/persistencia-sesion.test.ts", "tests/unit/plan-sesion.test.ts"],
  "backup-check": ["tests/unit/copia-seguridad.test.ts", "tests/unit/respaldo-cifrado.test.ts", "tests/unit/persistencia-sesion.test.ts"],
};

/** Ruta relativa (con «/») → categorías afectadas. El orden importa: la primera coincidencia no corta, se suman. */
export const RUTAS = [
  [/^src\/domain\/(ejercicios|etiquetas|fuentes|conceptos)\.ts$/, ["content-check", "player-count", "session-check"]],
  [/^src\/domain\/participantes\.ts$/, ["player-count", "content-check", "session-check", "tactics-check"]],
  [/^src\/domain\/sesion\.ts$/, ["session-check", "player-count"]],
  [/^src\/domain\/(plan|fechas|entrenador|estadisticas)\.ts$/, ["calendar-check", "session-check"]],
  [/^src\/domain\/escenas\.ts$/, ["tactics-check", "player-count"]],
  [/^src\/(components\/(Cancha|ReproductorEscena)|vistas\/CanchaTactica)\.tsx$/, ["tactics-check"]],
  [/^src\/domain\/(borrador|cronometro|almacenamiento|types)\.ts$/, ["persistence-check", "backup-check"]],
  [/^src\/(domain\/(copia|respaldo)|lib\/cifrado)\.ts$/, ["backup-check"]],
  [/^tests\/unit\/.+\.test\.ts$/, []], // editar una prueba no la re-ejecuta: lo hace la regresión
];

const MULTIMEDIA = /^public\/media\/.+\.(mp4|webm|vtt|srt)$/i;

export function categoriasDe(rel) {
  const r = rel.replaceAll("\\", "/");
  const cats = new Set();
  for (const [patron, lista] of RUTAS) if (patron.test(r)) lista.forEach((c) => cats.add(c));
  return [...cats];
}

export function esMultimedia(rel) {
  return MULTIMEDIA.test(rel.replaceAll("\\", "/"));
}

function relativoAlProyecto(archivo) {
  // Acepta rutas de Git Bash («/c/Users/...») además de las de Windows.
  const msys = /^\/([a-zA-Z])\/(.*)$/.exec(archivo);
  const abs = path.resolve(msys && process.platform === "win32" ? `${msys[1]}:/${msys[2]}` : archivo);
  const rel = path.relative(RAIZ, abs);
  return rel.startsWith("..") || path.isAbsolute(rel) ? null : rel.replaceAll("\\", "/");
}

const sinColor = (t) => t.replace(/\u001b\[[0-9;]*m/g, "");
const ultimas = (t, n) => sinColor(t).split(/\r?\n/).filter((l) => l.trim()).slice(-n).join("\n");

function ejecutar(cmd, args, tiempoMs, extra = {}) {
  const r = spawnSync(cmd, args, {
    cwd: RAIZ,
    encoding: "utf8",
    timeout: tiempoMs,
    windowsHide: true,
    shell: process.platform === "win32" && /^(npx|npm)$/.test(cmd),
    env: { ...process.env, FUTSAL_GUARD_ACTIVO: "1", CI: "1", ...extra },
  });
  return { codigo: r.status, salida: `${r.stdout ?? ""}${r.stderr ?? ""}`, agotado: r.error?.code === "ETIMEDOUT" };
}

function rapido(rel) {
  if (esMultimedia(rel)) {
    const py = process.platform === "win32" ? "python" : "python3";
    const r = ejecutar(py, [".claude/skills/futsal-multimedia-quality/scripts/check_media.py", "public/media"], 60_000);
    if (r.codigo !== 0) {
      console.error(`futsal-guard [video-check] ${rel}: la revisión multimedia ha fallado.\n${ultimas(r.salida, 25)}`);
      return 2;
    }
    return 0;
  }
  const cats = categoriasDe(rel);
  if (cats.length === 0) return 0;
  const archivos = [...new Set(cats.flatMap((c) => CATEGORIAS[c]))].filter((f) => existsSync(path.join(RAIZ, f)));
  const r = ejecutar("npx", ["vitest", "run", ...archivos, "--reporter=dot"], TIEMPO_RAPIDO_MS);
  if (r.agotado) {
    console.error(`futsal-guard: tiempo agotado (${TIEMPO_RAPIDO_MS / 1000} s) comprobando ${rel}. Ejecuta las pruebas a mano: npx vitest run ${archivos.join(" ")}`);
    return 0; // un hook lento nunca debe bloquear la sesión
  }
  if (r.codigo !== 0) {
    console.error(
      `futsal-guard [${cats.join(", ")}] ${rel}: las comprobaciones deportivas han fallado tras este cambio.\n` +
        `Corrige la causa (no el test) o explica por qué cambia la regla.\n${ultimas(r.salida, 40)}`,
    );
    return 2;
  }
  return 0;
}

function completo() {
  const pasos = [];
  const regresion = ejecutar(
    "powershell",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ".claude/skills/futsal-regression-check/scripts/regresion.ps1"],
    TIEMPO_COMPLETO_MS,
  );
  pasos.push(["Regresión completa (deportivas, unitarias, tsc, eslint, build, E2E, axe, seguridad)", regresion.codigo === 0]);
  console.log(ultimas(regresion.salida, 25));
  const multimedia = ejecutar(process.platform === "win32" ? "python" : "python3", [".claude/skills/futsal-multimedia-quality/scripts/check_media.py", "public/media"], 120_000);
  // Sin carpeta public/media el script informa y no es un fallo; solo un código distinto de 0 lo es.
  pasos.push(["Revisión multimedia (video-check)", multimedia.codigo === 0]);
  console.log(ultimas(multimedia.salida, 8));
  console.log("\nfutsal-guard --completo:");
  for (const [n, ok] of pasos) console.log(` ${ok ? "OK    " : "FALLA "} ${n}`);
  return pasos.every(([, ok]) => ok) ? 0 : 1;
}

async function leerStdin() {
  if (process.stdin.isTTY) return "";
  let t = "";
  for await (const c of process.stdin) t += c;
  return t;
}

async function main() {
  if (process.env.FUTSAL_GUARD_ACTIVO === "1") return 0; // sin recursión
  const args = process.argv.slice(2);
  if (args.includes("--completo")) return completo();
  const i = args.indexOf("--archivo");
  let archivo = i >= 0 ? args[i + 1] : null;
  if (!archivo) {
    const crudo = await leerStdin();
    try {
      const j = JSON.parse(crudo || "{}");
      archivo = j.tool_input?.file_path ?? j.tool_response?.filePath ?? null;
    } catch {
      return 0; // entrada ilegible: nunca bloquear
    }
  }
  if (!archivo) return 0;
  const rel = relativoAlProyecto(archivo);
  return rel ? rapido(rel) : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    (c) => process.exit(c),
    (e) => {
      console.error(`futsal-guard: error interno (no bloquea): ${e?.message ?? e}`);
      process.exit(0);
    },
  );
}
