import "server-only";
import { proveedorAnthropic } from "@/domain/entrenador-proveedores";
import { LIMITES_POR_DEFECTO, LimitadorUso, proveedorSimulado, type ConfigLimites, type ProveedorModelo } from "@/domain/entrenador-servicio";

/**
 * Configuración y proveedor del entrenador generativo (lote 60). SOLO SERVIDOR: la clave vive en variables de
 * entorno del servidor (sin prefijo `NEXT_PUBLIC_`, así Next.js no la incluye nunca en el código del cliente) y
 * `server-only` hace fallar la compilación si alguien importa este archivo desde el cliente.
 *
 * Variables:
 * - `FV_IA_PROVEEDOR`: `anthropic` (Claude) o `simulado` (desarrollo y pruebas; NO es inferencia real). Sin ella, el
 *   entrenador generativo está desactivado y la app usa el offline.
 * - `ANTHROPIC_API_KEY`: clave de la API (solo con `anthropic`).
 * - `FV_IA_MODELO`: modelo; por defecto `claude-opus-5-5`.
 * - `FV_IA_POR_MINUTO`, `FV_IA_POR_DIA`, `FV_IA_GLOBAL_POR_DIA`, `FV_IA_TOKENS_POR_DIA`: límites de uso.
 * - `FV_IA_SECRETO`: sal para anonimizar la clave de cada cliente en los contadores.
 */

const entero = (v: string | undefined, porDefecto: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : porDefecto;
};

export function configLimites(): ConfigLimites {
  return {
    porMinuto: entero(process.env.FV_IA_POR_MINUTO, LIMITES_POR_DEFECTO.porMinuto),
    porDia: entero(process.env.FV_IA_POR_DIA, LIMITES_POR_DEFECTO.porDia),
    globalPorDia: entero(process.env.FV_IA_GLOBAL_POR_DIA, LIMITES_POR_DEFECTO.globalPorDia),
    tokensPorDia: entero(process.env.FV_IA_TOKENS_POR_DIA, LIMITES_POR_DEFECTO.tokensPorDia),
  };
}

/** Proveedor según el entorno, o `null` si el entrenador generativo no está configurado. */
export function proveedorDelEntorno(): ProveedorModelo | null {
  const tipo = process.env.FV_IA_PROVEEDOR;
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

/** Un limitador por proceso del servidor. */
let limitador: LimitadorUso | undefined;
export function limitadorCompartido(): LimitadorUso {
  limitador ??= new LimitadorUso(configLimites());
  return limitador;
}
