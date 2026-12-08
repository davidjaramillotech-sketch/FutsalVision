import { describe, expect, it } from "vitest";
import { MODELO_GEMINI_POR_DEFECTO, MODELOS_GEMINI_GRATUITOS, proveedorGemini } from "@/domain/entrenador-proveedores";
import { LimitadorUso, atenderPeticion, type ProveedorModelo } from "@/domain/entrenador-servicio";

/**
 * Proveedor Gemini (lote 62). TODAS estas pruebas usan un `fetch` FALSO: comprueban el contrato de la API documentada
 * (generateContent), los errores y la garantía de no pasar a modelos de pago. No hay inferencia real.
 */

const senal = () => new AbortController().signal;
const responde = (status: number, cuerpo: unknown) => (async () => new Response(JSON.stringify(cuerpo), { status })) as unknown as typeof fetch;
const ok = (texto: string, extra: Record<string, unknown> = {}) =>
  responde(200, { candidates: [{ content: { parts: [{ text: texto }], role: "model" }, finishReason: "STOP" }], usageMetadata: { totalTokenCount: 321 }, modelVersion: "gemini-3.8-flash", ...extra });

describe("proveedor Gemini: contrato de generateContent", () => {
  it("envía la clave solo en la cabecera, las reglas en system_instruction, la conversación con papeles user/model y razonamiento bajo", async () => {
    let peticion: { url: string; init: RequestInit } | undefined;
    const f = (async (url: string, init: RequestInit) => {
      peticion = { url, init };
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: "El 3-1…" }] }, finishReason: "STOP" }], usageMetadata: { totalTokenCount: 100 } }));
    }) as unknown as typeof fetch;
    const p = proveedorGemini({ clave: "clave-de-prueba", modelo: "gemini-3.8-flash", fetch: f });
    const s = await p.generar("reglas", [{ role: "user", content: "¿3-1?" }, { role: "assistant", content: "Tres y uno." }, { role: "user", content: "¿Y el pívot?" }], senal());
    expect(s).toEqual({ texto: "El 3-1…", rechazo: false, truncado: false, tokens: 100, modelo: "gemini-3.8-flash" });
    expect(peticion!.url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent");
    expect((peticion!.init.headers as Record<string, string>)["x-goog-api-key"]).toBe("clave-de-prueba");
    expect(peticion!.url).not.toMatch(/clave-de-prueba|key=/);
    const cuerpo = JSON.parse(String(peticion!.init.body));
    expect(String(peticion!.init.body)).not.toMatch(/clave-de-prueba/);
    expect(cuerpo.system_instruction).toEqual({ parts: [{ text: "reglas" }] });
    expect(cuerpo.contents.map((c: { role: string }) => c.role)).toEqual(["user", "model", "user"]);
    expect(cuerpo.generationConfig).toEqual({ maxOutputTokens: 4096, thinkingConfig: { thinkingLevel: "low" } });
  });

  it("no muestra el razonamiento interno, y marca bloqueos y respuestas cortadas", async () => {
    const pensado = proveedorGemini({ clave: "k", modelo: "gemini-3.8-flash", fetch: responde(200, { candidates: [{ content: { parts: [{ text: "pensando…", thought: true }, { text: "Respuesta." }] }, finishReason: "STOP" }] }) });
    expect((await pensado.generar("s", [{ role: "user", content: "x" }], senal())).texto).toBe("Respuesta.");
    const bloqueado = proveedorGemini({ clave: "k", modelo: "gemini-3.8-flash", fetch: responde(200, { promptFeedback: { blockReason: "SAFETY" } }) });
    expect((await bloqueado.generar("s", [{ role: "user", content: "x" }], senal())).rechazo).toBe(true);
    const cortado = proveedorGemini({ clave: "k", modelo: "gemini-3.8-flash", fetch: ok("medio", { candidates: [{ content: { parts: [{ text: "medio" }] }, finishReason: "MAX_TOKENS" }] }) });
    expect((await cortado.generar("s", [{ role: "user", content: "x" }], senal())).truncado).toBe(true);
  });
});

describe("gasto cero: solo modelos gratuitos y ningún respaldo de pago", () => {
  it("rechaza modelos que no están en la lista del nivel gratuito", () => {
    expect(MODELOS_GEMINI_GRATUITOS).toContain(MODELO_GEMINI_POR_DEFECTO);
    for (const m of ["gemini-3.1-pro-preview", "gemini-4-carbon", "gemini-4-neon", "gemini-4-argon", "claude-opus-5-5", ""]) {
      expect(() => proveedorGemini({ clave: "k", modelo: m, fetch: ok("x") }), m).toThrow(/nivel gratuito/);
    }
  });

  it("traduce 429 (cuota), 403, facturación y modelo no encontrado, sin reintentar ni cambiar de modelo", async () => {
    let llamadas = 0;
    const contar = (status: number, cuerpo: unknown) =>
      (async () => {
        llamadas++;
        return new Response(JSON.stringify(cuerpo), { status });
      }) as unknown as typeof fetch;
    const con = (status: number, cuerpo: unknown = {}) => proveedorGemini({ clave: "k", modelo: "gemini-3.8-flash", fetch: contar(status, cuerpo) }).generar("s", [{ role: "user", content: "x" }], senal());
    await expect(con(429, { error: { status: "RESOURCE_EXHAUSTED" } })).rejects.toMatchObject({ tipo: "cuota" });
    await expect(con(403, { error: { status: "PERMISSION_DENIED" } })).rejects.toMatchObject({ tipo: "configuracion" });
    await expect(con(400, { error: { status: "FAILED_PRECONDITION", message: "billing required" } })).rejects.toMatchObject({ tipo: "configuracion", message: /facturación/ });
    await expect(con(404, { error: { status: "NOT_FOUND" } })).rejects.toMatchObject({ tipo: "configuracion" });
    await expect(con(503)).rejects.toMatchObject({ tipo: "saturado" });
    expect(llamadas).toBe(5);
  });

  it("con la cuota agotada, el servicio lo dice y no consulta a ningún otro proveedor (la app responde sin conexión)", async () => {
    let otros = 0;
    const gemini: ProveedorModelo = proveedorGemini({ clave: "k", modelo: "gemini-3.8-flash", fetch: responde(429, { error: { status: "RESOURCE_EXHAUSTED" } }) });
    const espia: ProveedorModelo = { ...gemini, generar: (...a) => gemini.generar(...a).finally(() => otros++) };
    const r = await atenderPeticion({ turnos: [{ rol: "usuario", texto: "¿Qué es el 3-1?" }] }, "a", { proveedor: espia, limitador: new LimitadorUso({ porMinuto: 5, porDia: 5, globalPorDia: 5, tokensPorDia: 1e6 }), ahora: () => Date.now() });
    expect(r).toMatchObject({ estado: "error", codigo: "no-disponible", mensaje: /cuota gratuita/ });
    expect(otros).toBe(1);
  });
});
