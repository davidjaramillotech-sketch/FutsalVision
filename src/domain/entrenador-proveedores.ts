import { ErrorProveedor, type ProveedorModelo } from "./entrenador-servicio";

/**
 * Proveedor de Claude para el entrenador generativo (lote 60). Puro: recibe la clave y `fetch` (solo el servidor
 * los tiene). Usa HTTP directo en lugar del SDK oficial `@anthropic-ai/sdk` porque las normas del proyecto no
 * permiten descargar dependencias sin autorización; si se autoriza, conviene pasar al SDK.
 */

const URL_API = "https://api.anthropic.com/v1/messages";
const VERSION_API = "2026-10-21";
/** Modelos con recambio automático del servidor si el principal se niega (parámetro `fallbacks`). */
const CON_RECAMBIO = new Set(["claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5", "claude-fable-5-1", "claude-fable-5-2"]);

type Fetch = typeof fetch;

/** Claude por la API de Mensajes. Respuestas cortas de chat: esfuerzo bajo y salida acotada. */
export function proveedorAnthropic(o: { clave: string; modelo: string; fetch?: Fetch }): ProveedorModelo {
  const f = o.fetch ?? fetch;
  return {
    nombre: o.modelo,
    simulado: false,
    async generar(sistema, mensajes, senal) {
      const recambio = CON_RECAMBIO.has(o.modelo);
      const r = await f(URL_API, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": o.clave,
          "anthropic-version": VERSION_API,
          ...(recambio ? { "anthropic-beta": "server-side-fallback-2026-07-01" } : {}),
        },
        body: JSON.stringify({
          model: o.modelo,
          max_tokens: 4096,
          // Las reglas no cambian entre peticiones: se guardan en la caché del proveedor.
          system: [{ type: "text", text: sistema, cache_control: { type: "ephemeral" } }],
          messages: mensajes,
          output_config: { effort: "low" },
          ...(recambio ? { fallbacks: "default" } : {}),
        }),
        signal: senal,
      });
      if (r.status === 429 || r.status === 529) throw new ErrorProveedor("saturado", `El proveedor respondió ${r.status}.`);
      if (r.status === 401 || r.status === 403 || r.status === 404 || r.status === 400) throw new ErrorProveedor("configuracion", `El proveedor respondió ${r.status}.`);
      if (!r.ok) throw new ErrorProveedor("no-disponible", `El proveedor respondió ${r.status}.`);
      const j = (await r.json()) as {
        model?: string;
        stop_reason?: string;
        content?: { type: string; text?: string }[];
        usage?: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number };
      };
      const texto = (j.content ?? []).filter((b) => b.type === "text" && typeof b.text === "string").map((b) => b.text).join("\n").trim();
      const u = j.usage ?? {};
      return {
        texto,
        rechazo: j.stop_reason === "refusal",
        truncado: j.stop_reason === "max_tokens",
        tokens: (u.input_tokens ?? 0) + (u.output_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0),
        modelo: j.model ?? o.modelo,
      };
    },
  };
}

