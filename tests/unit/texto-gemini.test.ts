import { describe, expect, it } from "vitest";
import { bloquesGemini, tramos } from "@/domain/texto-gemini";

/** Reparación de Gemini: su Markdown se muestra con formato, sin asteriscos y sin HTML. */
describe("texto de Gemini", () => {
  it("negritas, también sin cerrar", () => {
    expect(tramos("Hola **mundo** y más")).toEqual([
      { texto: "Hola ", negrita: false },
      { texto: "mundo", negrita: true },
      { texto: " y más", negrita: false },
    ]);
    expect(tramos("abre **sin cerrar")).toEqual([
      { texto: "abre ", negrita: false },
      { texto: "**sin cerrar", negrita: false },
    ]);
  });

  it("párrafos, títulos y listas con viñetas o numeradas", () => {
    const b = bloquesGemini("### Claves\n\nIntro [1].\n\n* **Uno:** a\n* Dos\n\n1. Primero\n2. Segundo\nFinal");
    expect(b.map((x) => x.tipo)).toEqual(["titulo", "parrafo", "lista", "lista", "parrafo"]);
    expect(b[2]).toMatchObject({ tipo: "lista", ordenada: false });
    expect((b[2] as { elementos: unknown[] }).elementos).toHaveLength(2);
    expect(b[3]).toMatchObject({ tipo: "lista", ordenada: true });
  });

  it("el HTML llega como texto, nunca como etiquetas", () => {
    const b = bloquesGemini("<img src=x onerror=alert(1)> **ojo**");
    expect(b[0]).toMatchObject({ tipo: "parrafo" });
    expect(JSON.stringify(b)).toContain("<img src=x onerror=alert(1)>");
  });
});
