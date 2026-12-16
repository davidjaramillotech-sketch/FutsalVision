import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CACHE_MEDIOS } from "@/lib/videos-guardados";
import { FalloImportacion, MAX_BYTES, borrarVideoPropio, hayDuplicado, importarVideo, validarImportacion, videosPropios } from "@/lib/videos-propios";

/** Lote 121: vídeos propios guardados en el dispositivo (caché simulada; sin servidor). */
const almacenes = new Map<string, Map<string, Response>>();
function cachesFalsa() {
  const abrir = (n: string) => {
    if (!almacenes.has(n)) almacenes.set(n, new Map());
    const m = almacenes.get(n)!;
    return {
      put: async (k: string, r: Response) => void m.set(k, r),
      match: async (k: string) => m.get(k)?.clone(),
      delete: async (k: string) => m.delete(k),
    };
  };
  return { open: async (n: string) => abrir(n) };
}

const destino = { tipo: "ejercicio" as const, id: "por-cruz" };
const datos = { destino, titulo: "Mi portero haciendo la cruz", descripcion: "", autor: "Club X", procedencia: "grabado-por-mi" as const, derechos: true };
const archivo = (bytes = 1000, tipo = "video/mp4", nombre = "cruz.mp4") => new File([new Uint8Array(bytes)], nombre, { type: tipo });

beforeEach(() => {
  almacenes.clear();
  vi.stubGlobal("caches", cachesFalsa());
  vi.stubGlobal("navigator", { storage: { estimate: async () => ({ quota: 1e9, usage: 0 }), persist: async () => true } });
});
afterEach(() => vi.unstubAllGlobals());

describe("vídeos propios (lote 121)", () => {
  it("valida tipo, tamaño, datos, derechos y espacio antes de guardar", () => {
    const ok = { titulo: "a", autor: "b", derechos: true };
    expect(validarImportacion({ type: "video/mp4", size: 10 }, ok, null)).toBeNull();
    expect(validarImportacion({ type: "video/webm", size: 10 }, ok, null)).toBeNull();
    expect(validarImportacion({ type: "video/quicktime", size: 10 }, ok, null)).toBe("tipo");
    expect(validarImportacion({ type: "video/mp4", size: MAX_BYTES + 1 }, ok, null)).toBe("tamano");
    expect(validarImportacion({ type: "video/mp4", size: 10 }, { ...ok, titulo: " " }, null)).toBe("datos");
    expect(validarImportacion({ type: "video/mp4", size: 10 }, { ...ok, autor: "" }, null)).toBe("datos");
    expect(validarImportacion({ type: "video/mp4", size: 10 }, { ...ok, derechos: false }, null)).toBe("derechos");
    expect(validarImportacion({ type: "video/mp4", size: 1000 }, ok, 1050)).toBe("espacio");
  });

  it("guarda el archivo y su ficha juntos en la caché de vídeos, con la confirmación de derechos", async () => {
    const v = await importarVideo(archivo(), datos);
    expect(v).toMatchObject({ derechosConfirmados: true, bytes: 1000, tipo: "video/mp4", titulo: "Mi portero haciendo la cruz", ruta: `/media-propio/${v.id}` });
    const cache = almacenes.get(CACHE_MEDIOS)!;
    expect((await cache.get(v.ruta)!.clone().blob()).size).toBe(1000);
    expect(await videosPropios(destino)).toHaveLength(1);
    expect(await videosPropios({ tipo: "leccion", id: "por-cruz" })).toHaveLength(0);
  });

  it("sin confirmar derechos o sin espacio no guarda nada", async () => {
    await expect(importarVideo(archivo(), { ...datos, derechos: false })).rejects.toBeInstanceOf(FalloImportacion);
    vi.stubGlobal("navigator", { storage: { estimate: async () => ({ quota: 1000, usage: 500 }) } });
    await expect(importarVideo(archivo(), datos)).rejects.toMatchObject({ tipo: "espacio" });
    expect(await videosPropios()).toEqual([]);
    expect(almacenes.get(CACHE_MEDIOS)?.size ?? 0).toBe(0);
  });

  it("detecta el duplicado (mismo nombre y tamaño en el mismo sitio) y nunca sobrescribe: cada vídeo tiene su id", async () => {
    const a = await importarVideo(archivo(), datos);
    expect(await hayDuplicado(archivo(), destino)).toBe(true);
    expect(await hayDuplicado(archivo(2000), destino)).toBe(false);
    const b = await importarVideo(archivo(), datos);
    expect(b.id).not.toBe(a.id);
    expect(await videosPropios(destino)).toHaveLength(2);
  });

  it("borrar quita el archivo y su ficha, y no toca los demás", async () => {
    const a = await importarVideo(archivo(), datos);
    const b = await importarVideo(archivo(500, "video/webm", "otro.webm"), datos);
    await borrarVideoPropio(a.id);
    expect((await videosPropios(destino)).map((v) => v.id)).toEqual([b.id]);
    expect(almacenes.get(CACHE_MEDIOS)!.has(a.ruta)).toBe(false);
    expect(almacenes.get(CACHE_MEDIOS)!.has(b.ruta)).toBe(true);
  });
});
