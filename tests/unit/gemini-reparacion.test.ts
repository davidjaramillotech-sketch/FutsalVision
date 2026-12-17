import { describe, expect, it } from "vitest";
import { proveedorGeminiFlujo } from "@/domain/entrenador-flujo";

/**
 * Reparación de Gemini (2026-12-17). Pruebas con un `fetch` SIMULADO: comprueban la lógica de respaldo entre modelos
 * gratuitos, no a Google. La prueba real está documentada en `docs/REPARACION-GEMINI.md`.
 */
const flujo = (texto: string) =>
  new Response(
    new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: texto }] }, finishReason: "STOP" }], modelVersion: "x" })}\r\n\r\n`));
        c.close();
      },
    }),
    { status: 200 },
  );
const leer = async <T,>(g: AsyncIterable<T>) => {
  const r: T[] = [];
  for await (const x of g) r.push(x);
  return r;
};
const modeloDe = (url: string) => /models\/([^:]+):/.exec(url)![1];

describe("Gemini: respaldo entre modelos del nivel gratuito (reparación)", () => {
  it("si el principal sigue saturado tras su reintento, responde el primer respaldo", async () => {
    const pedidos: string[] = [];
    const f = (async (url: string) => (pedidos.push(modeloDe(url)), modeloDe(url) === "gemini-3.8-flash" ? new Response("{}", { status: 503 }) : flujo("respuesta"))) as unknown as typeof fetch;
    const p = proveedorGeminiFlujo({ clave: "c", modelo: "gemini-3.8-flash", fetch: f, esperaReintentoMs: 1, respaldo: ["gemini-3.1-flash-lite", "gemini-3.6-flash"] });
    const evs = await leer(p.generarFlujo("s", [{ role: "user", content: "x" }], new AbortController().signal));
    expect(pedidos).toEqual(["gemini-3.8-flash", "gemini-3.8-flash", "gemini-3.1-flash-lite"]);
    expect(evs.at(-1)).toMatchObject({ tipo: "fin", reintentos: 2 });
  });

  it("una petición colgada no se come todo el tiempo: pasa al siguiente modelo", async () => {
    const pedidos: string[] = [];
    const f = ((url: string, init: RequestInit) => {
      pedidos.push(modeloDe(url));
      if (modeloDe(url) === "gemini-3.8-flash") return new Promise((_, mal) => init.signal!.addEventListener("abort", () => mal(new Error("abortada"))));
      return Promise.resolve(flujo("ok"));
    }) as unknown as typeof fetch;
    const p = proveedorGeminiFlujo({ clave: "c", modelo: "gemini-3.8-flash", fetch: f, respaldo: ["gemini-3.1-flash-lite"], msCabeceras: 20 });
    const evs = await leer(p.generarFlujo("s", [], new AbortController().signal));
    expect(pedidos).toEqual(["gemini-3.8-flash", "gemini-3.1-flash-lite"]);
    expect(evs.filter((e) => e.tipo === "texto")).toHaveLength(1);
  });

  it("sin cuota (429) en uno, prueba el siguiente; un error de configuración (400) no cambia de modelo", async () => {
    const pedidos: string[] = [];
    const cuota = (async (url: string) => (pedidos.push(modeloDe(url)), modeloDe(url) === "gemini-3.8-flash" ? new Response("{}", { status: 429 }) : flujo("ok"))) as unknown as typeof fetch;
    await leer(proveedorGeminiFlujo({ clave: "c", modelo: "gemini-3.8-flash", fetch: cuota, respaldo: ["gemini-3.6-flash"] }).generarFlujo("s", [], new AbortController().signal));
    expect(pedidos).toEqual(["gemini-3.8-flash", "gemini-3.6-flash"]);

    let n = 0;
    const malo = (async () => (n++, new Response("{}", { status: 400 }))) as unknown as typeof fetch;
    await expect(leer(proveedorGeminiFlujo({ clave: "c", modelo: "gemini-3.8-flash", fetch: malo, respaldo: ["gemini-3.6-flash"] }).generarFlujo("s", [], new AbortController().signal))).rejects.toMatchObject({ tipo: "configuracion" });
    expect(n).toBe(1);
  });

  it("si todos fallan, el error es claro; nunca se usa un modelo que no sea del nivel gratuito", async () => {
    const pedidos: string[] = [];
    const f = (async (url: string) => (pedidos.push(modeloDe(url)), new Response("{}", { status: 503 }))) as unknown as typeof fetch;
    await expect(leer(proveedorGeminiFlujo({ clave: "c", modelo: "gemini-3.8-flash", fetch: f, esperaReintentoMs: 1, respaldo: ["gemini-3.1-pro-preview", "gemini-3.5-flash-lite"] }).generarFlujo("s", [], new AbortController().signal))).rejects.toMatchObject({ tipo: "saturado" });
    expect(pedidos).toEqual(["gemini-3.8-flash", "gemini-3.8-flash", "gemini-3.5-flash-lite"]);
  });

  it("si la persona cancela, no se prueba ningún otro modelo", async () => {
    const c = new AbortController();
    const pedidos: string[] = [];
    const f = ((url: string, init: RequestInit) => {
      pedidos.push(modeloDe(url));
      return new Promise((_, mal) => init.signal!.addEventListener("abort", () => mal(new Error("abortada"))));
    }) as unknown as typeof fetch;
    const g = leer(proveedorGeminiFlujo({ clave: "c", modelo: "gemini-3.8-flash", fetch: f, respaldo: ["gemini-3.1-flash-lite"], msCabeceras: 5000 }).generarFlujo("s", [], c.signal));
    setTimeout(() => c.abort(), 10);
    await expect(g).rejects.toBeTruthy();
    expect(pedidos).toEqual(["gemini-3.8-flash"]);
  });
});

describe("Gemini: memoria de modelos saturados (reparación)", () => {
  it("la siguiente pregunta empieza por el modelo que respondió y vuelve al principal cuando caduca la marca", async () => {
    const saturados = new Map<string, number>();
    let t = 1_000;
    const pedidos: string[] = [];
    let principalCaido = true;
    const f = (async (url: string) => {
      const m = modeloDe(url);
      pedidos.push(m);
      return m === "gemini-3.8-flash" && principalCaido ? new Response("{}", { status: 503 }) : flujo("ok");
    }) as unknown as typeof fetch;
    const p = () => proveedorGeminiFlujo({ clave: "c", modelo: "gemini-3.8-flash", fetch: f, esperaReintentoMs: 1, respaldo: ["gemini-3.1-flash-lite"], saturados, ahora: () => t, msMemoria: 60_000 });
    await leer(p().generarFlujo("s", [], new AbortController().signal));
    expect(pedidos.splice(0)).toEqual(["gemini-3.8-flash", "gemini-3.8-flash", "gemini-3.1-flash-lite"]);
    await leer(p().generarFlujo("s", [], new AbortController().signal));
    expect(pedidos.splice(0)).toEqual(["gemini-3.1-flash-lite"]);
    t += 61_000;
    principalCaido = false;
    await leer(p().generarFlujo("s", [], new AbortController().signal));
    expect(pedidos.splice(0)).toEqual(["gemini-3.8-flash"]);
    expect(saturados.has("gemini-3.8-flash")).toBe(false);
  });
});
