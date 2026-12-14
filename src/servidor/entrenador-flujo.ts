import "server-only";
import { CacheRespuestas, desdeProveedor, proveedorGeminiFlujo, proveedorSimuladoFlujo, type ProveedorFlujo } from "@/domain/entrenador-flujo";
import { MODELO_GEMINI_POR_DEFECTO, MODELOS_GEMINI_GRATUITOS } from "@/domain/entrenador-proveedores";
import { proveedorDelEntorno } from "@/servidor/entrenador-ia";

/**
 * Proveedor con streaming para `/api/entrenador/flujo` (lote 116). SOLO SERVIDOR. Usa las mismas variables que
 * `entrenador-ia.ts` (sin cambiarlo): `FV_IA_PROVEEDOR`, `GEMINI_API_KEY`, `FV_IA_MODELO`. Nueva y OPCIONAL:
 * `FV_IA_MODELO_RAPIDO`, un modelo del nivel gratuito para las preguntas breves (por ejemplo `gemini-3.5-flash-lite`).
 * Desactivada por defecto: no se cambia el modelo de producción sin medir antes (ver `scripts/medir-gemini.mjs`).
 */
export function proveedorFlujoDelEntorno(): ProveedorFlujo | null {
  const tipo = process.env.FV_IA_PROVEEDOR;
  if (tipo === "gemini" && process.env.GEMINI_API_KEY) {
    const modelo = process.env.FV_IA_MODELO || MODELO_GEMINI_POR_DEFECTO;
    if (!MODELOS_GEMINI_GRATUITOS.includes(modelo)) return null;
    return proveedorGeminiFlujo({ clave: process.env.GEMINI_API_KEY, modelo });
  }
  if (tipo === "simulado") {
    // Trozos con un pequeño retraso, para ver el texto llegar poco a poco en desarrollo y en las pruebas.
    return proveedorSimuladoFlujo(
      (_s, m) => {
        const ultima = String(m.at(-1)?.content ?? "");
        return /<documento n="1"/.test(ultima)
          ? "Respuesta SIMULADA (no es un modelo real), que llega por partes para probar el streaming. En la app tienes material sobre esto [1]."
          : "Respuesta SIMULADA (no es un modelo real), que llega por partes para probar el streaming. La app no tiene una ficha específica sobre esto.";
      },
      { trozo: 12, retrasoMs: 60 },
    );
  }
  // Otros proveedores (Claude) sin streaming propio: un solo trozo.
  const otro = proveedorDelEntorno();
  return otro ? desdeProveedor(otro) : null;
}

/** Modelo rápido opcional para preguntas breves; solo si es de los gratuitos. */
export function modeloRapidoDelEntorno(): string | undefined {
  const m = process.env.FV_IA_MODELO_RAPIDO;
  return process.env.FV_IA_PROVEEDOR === "gemini" && m && MODELOS_GEMINI_GRATUITOS.includes(m) ? m : undefined;
}

let cache: CacheRespuestas | undefined;
/** Una caché por proceso del servidor (se pierde al reiniciar: no persiste nada en disco). */
export function cacheCompartida(): CacheRespuestas {
  cache ??= new CacheRespuestas();
  return cache;
}
