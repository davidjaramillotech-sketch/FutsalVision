import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CLAVE_TEMA_REVISION, SCRIPT_TEMA, TEMAS_COLOR } from "@/lib/temas";

const css = readFileSync("src/app/globals.css", "utf8");

describe("temas de color", () => {
  it("cada tema declarado tiene su bloque en globals.css («arena» es el valor por defecto)", () => {
    for (const t of TEMAS_COLOR) {
      if (t.id === "arena") continue;
      expect(css, t.id).toContain(`[data-tema="${t.id}"]`);
    }
    // Y no hay bloques de tema que la lista desconozca.
    const enCss = [...css.matchAll(/\[data-tema="([a-z]+)"\]\s*\{/g)].map((m) => m[1]);
    expect(new Set(enCss)).toEqual(new Set(TEMAS_COLOR.map((t) => t.id).filter((id) => id !== "arena")));
  });

  it("todos los temas superan el contraste WCAG AA (texto, bordes, selección, foco y fichas sobre la cancha)", () => {
    // Sale con código 1 si alguna pareja incumple: execFileSync lanzaría entonces una excepción con la tabla de fallos.
    expect(() => execFileSync(process.execPath, ["scripts/contraste-temas.mjs"], { encoding: "utf8" })).not.toThrow();
  });

  it("las fichas de la cancha no cambian con el tema (equipo propio, rival y portero)", () => {
    // Los temas solo redefinen la superficie y el marco de la cancha, nunca las fichas.
    for (const ficha of ["peto", "peto-oscuro", "portero", "blanco"]) {
      const bloques = [...css.matchAll(/\[data-tema="[a-z]+"\]\s*\{([\s\S]*?)\n\}/g)].map((m) => m[1]);
      for (const b of bloques) expect(b, ficha).not.toMatch(new RegExp(`--color-${ficha}:`));
    }
  });

  it("el script de tema solo conoce los temas de la lista y guarda en su propia clave (fuera de los datos de la persona)", () => {
    for (const t of TEMAS_COLOR) expect(SCRIPT_TEMA).toContain(`"${t.id}"`);
    expect(CLAVE_TEMA_REVISION).toBe("fv-revision-tema");
    expect(CLAVE_TEMA_REVISION.startsWith("futsal-vision:")).toBe(false);
  });
});
