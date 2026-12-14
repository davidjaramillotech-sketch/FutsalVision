import "server-only";

/**
 * Comprobaciones de entrada de la API del entrenador (lote 116), las mismas que hace `/api/entrenador` en su propio
 * archivo (que no se toca porque también lo modifica la rama D).
 */
export const mismoOrigen = (origen: string, url: string) => {
  try {
    return new URL(origen).host === new URL(url).host;
  } catch {
    return false;
  }
};

/** Lee el cuerpo como texto contando bytes; `null` si pasa de `max` (y deja de leer). */
export async function leerConLimite(request: Request, max: number): Promise<string | null> {
  if (!request.body) return "";
  const lector = request.body.getReader();
  const trozos: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await lector.cancel();
      return null;
    }
    trozos.push(value);
  }
  const todo = new Uint8Array(total);
  let i = 0;
  for (const t of trozos) {
    todo.set(t, i);
    i += t.byteLength;
  }
  return new TextDecoder().decode(todo);
}
