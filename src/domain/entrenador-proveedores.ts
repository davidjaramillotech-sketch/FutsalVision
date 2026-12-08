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


// ───────── Google Gemini (lote 62) ─────────

const URL_GEMINI = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Modelos de texto con nivel gratuito en la API de Gemini, según la página oficial de precios consultada el
 * 2026-12-08 (columna «Free Tier»: «Free of charge»). Cualquier otro modelo se rechaza: así un error de configuración
 * no puede apuntar a un modelo solo de pago. Ojo: si el proyecto de Google tiene facturación activada, incluso estos
 * modelos se cobran; la garantía de gasto cero es mantener el proyecto SIN facturación.
 */
export const MODELOS_GEMINI_GRATUITOS: readonly string[] = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
export const MODELO_GEMINI_POR_DEFECTO = "gemini-3.8-flash";

interface RespuestaGemini {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { totalTokenCount?: number; promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  modelVersion?: string;
  error?: { status?: string; message?: string };
}

/** Motivos de parada de Gemini que significan que el modelo no responde por seguridad o política. */
const BLOQUEOS = new Set(["SAFETY", "RECITATION", "BLOCKLIST", "PROHIBITED_CONTENT", "SPII", "IMAGE_SAFETY", "LANGUAGE"]);

/**
 * Gemini por `generateContent` (HTTP documentado, sin SDK). Conversación: papeles `user` y `model`; reglas en
 * `system_instruction`. Razonamiento `low` (chat: menos espera) y salida acotada (incluye los tokens de razonamiento).
 * Nunca reintenta ni cambia de modelo: ante cuota agotada o acceso denegado, error, y la app usa el entrenador offline.
 */
export function proveedorGemini(o: { clave: string; modelo: string; fetch?: Fetch }): ProveedorModelo {
  if (!MODELOS_GEMINI_GRATUITOS.includes(o.modelo)) throw new Error("Modelo de Gemini no permitido: solo modelos con nivel gratuito.");
  const f = o.fetch ?? fetch;
  return {
    nombre: o.modelo,
    simulado: false,
    async generar(sistema, mensajes, senal) {
      const r = await f(`${URL_GEMINI}/${o.modelo}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": o.clave },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: sistema }] },
          contents: mensajes.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          generationConfig: { maxOutputTokens: 4096, thinkingConfig: { thinkingLevel: "low" } },
        }),
        signal: senal,
      });
      const j = (await r.json().catch(() => ({}))) as RespuestaGemini;
      if (r.status === 429) throw new ErrorProveedor("cuota", "Gemini respondió 429 (cuota agotada).");
      if (r.status === 400 && /billing|FAILED_PRECONDITION|location/i.test(`${j.error?.status} ${j.error?.message}`)) throw new ErrorProveedor("configuracion", "Gemini: acceso no permitido (facturación o región).");
      if (r.status === 401 || r.status === 403 || r.status === 404 || r.status === 400) throw new ErrorProveedor("configuracion", `Gemini respondió ${r.status}.`);
      if (r.status === 503 || r.status === 500) throw new ErrorProveedor("saturado", `Gemini respondió ${r.status}.`);
      if (!r.ok) throw new ErrorProveedor("no-disponible", `Gemini respondió ${r.status}.`);
      const c = j.candidates?.[0];
      const motivo = c?.finishReason ?? "";
      const texto = (c?.content?.parts ?? []).filter((p) => !p.thought && typeof p.text === "string").map((p) => p.text).join("").trim();
      const u = j.usageMetadata ?? {};
      return {
        texto,
        rechazo: Boolean(j.promptFeedback?.blockReason) || BLOQUEOS.has(motivo),
        truncado: motivo === "MAX_TOKENS",
        tokens: u.totalTokenCount ?? (u.promptTokenCount ?? 0) + (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0),
        modelo: j.modelVersion ?? o.modelo,
      };
    },
  };
}
