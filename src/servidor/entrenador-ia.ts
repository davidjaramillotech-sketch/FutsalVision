import "server-only";
import { MODELO_GEMINI_POR_DEFECTO, MODELOS_GEMINI_GRATUITOS, proveedorAnthropic, proveedorGemini } from "@/domain/entrenador-proveedores";
import { LIMITES_POR_DEFECTO, LimitadorUso, proveedorSimulado, type ConfigLimites, type ProveedorModelo } from "@/domain/entrenador-servicio";

/**
 * Configuración y proveedor del entrenador generativo (lotes 60 y 62). SOLO SERVIDOR: las claves viven en variables
 * de entorno del servidor (sin prefijo `NEXT_PUBLIC_`, así Next.js no las incluye nunca en el código del cliente) y
 * `server-only` hace fallar la compilación si alguien importa este archivo desde el cliente.
 *
 * Variables:
 * - `FV_IA_PROVEEDOR`: `gemini` (principal: Google Gemini, nivel gratuito), `anthropic` (Claude, de pago: desactivado
 *   salvo que se elija a propósito) o `simulado` (desarrollo y pruebas; NO es inferencia real). Sin ella, el
 *   entrenador generativo está desactivado y la app usa el offline. Solo hay un proveedor activo: nunca se pasa a otro
 *   ante un error (un respaldo de pago podría generar cargos); el respaldo es el entrenador offline.
 * - `GEMINI_API_KEY` / `ANTHROPIC_API_KEY`: claves (en `.env.local` o en el panel del alojamiento).
 * - `FV_IA_MODELO`: modelo. Con Gemini, solo uno de `MODELOS_GEMINI_GRATUITOS` (si no, el servicio queda desactivado);
 *   por defecto `gemini-3.8-flash`. Con Claude, por defecto `claude-opus-5-5`.
 * - `FV_IA_POR_MINUTO`, `FV_IA_POR_DIA`, `FV_IA_GLOBAL_POR_DIA`, `FV_IA_TOKENS_POR_DIA`: límites de uso.
 * - `FV_IA_SECRETO`, `FV_IA_SALTOS_PROXY`: ver la ruta.
 */

/**
 * Límites de partida con Gemini: más bajos que los generales. Google no publica las cifras del nivel gratuito (se
 * ven en AI Studio y dependen del proyecto): ajústalos por debajo de las que muestre el proyecto.
 */
export const LIMITES_GEMINI: ConfigLimites = { porMinuto: 4, porDia: 30, globalPorDia: 200, tokensPorDia: 1_000_000 };

const entero = (v: string | undefined, porDefecto: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : porDefecto;
};

export function configLimites(): ConfigLimites {
  const base = process.env.FV_IA_PROVEEDOR === "gemini" ? LIMITES_GEMINI : LIMITES_POR_DEFECTO;
  return {
    porMinuto: entero(process.env.FV_IA_POR_MINUTO, base.porMinuto),
    porDia: entero(process.env.FV_IA_POR_DIA, base.porDia),
    globalPorDia: entero(process.env.FV_IA_GLOBAL_POR_DIA, base.globalPorDia),
    tokensPorDia: entero(process.env.FV_IA_TOKENS_POR_DIA, base.tokensPorDia),
  };
}

/** Proveedor según el entorno, o `null` si el entrenador generativo no está configurado (o el modelo no es gratuito). */
export function proveedorDelEntorno(): ProveedorModelo | null {
  const tipo = process.env.FV_IA_PROVEEDOR;
  if (tipo === "gemini" && process.env.GEMINI_API_KEY) {
    const modelo = process.env.FV_IA_MODELO || MODELO_GEMINI_POR_DEFECTO;
    if (!MODELOS_GEMINI_GRATUITOS.includes(modelo)) return null;
    return proveedorGemini({ clave: process.env.GEMINI_API_KEY, modelo });
  }
  if (tipo === "anthropic" && process.env.ANTHROPIC_API_KEY) {
    return proveedorAnthropic({ clave: process.env.ANTHROPIC_API_KEY, modelo: process.env.FV_IA_MODELO || "claude-opus-5-5" });
  }
  if (tipo === "simulado") {
    return proveedorSimulado((_s, m) => {
      const ultima = String(m.at(-1)?.content ?? "");
      const hay = /<documento n="1"/.test(ultima);
      return hay
        ? "Respuesta SIMULADA (no es un modelo real). En la app tienes material sobre esto [1]."
        : "Respuesta SIMULADA (no es un modelo real). La app no tiene una ficha específica sobre esto.";
    });
  }
  return null;
}

/**
 * ¿El proveedor puede usar las preguntas para mejorar sus productos? En el nivel gratuito de Gemini, sí (página de
 * precios, fila «Used to improve our products»): la app lo avisa para que nadie escriba datos personales.
 */
export function proveedorUsaLosDatos(): boolean {
  return process.env.FV_IA_PROVEEDOR === "gemini";
}

/** Un limitador por proceso del servidor. */
let limitador: LimitadorUso | undefined;
export function limitadorCompartido(): LimitadorUso {
  limitador ??= new LimitadorUso(configLimites());
  return limitador;
}
