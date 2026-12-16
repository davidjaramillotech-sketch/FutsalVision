"use client";

import { useEffect, useState } from "react";

/**
 * Vídeos propios guardados para verlos sin conexión (lote 120). Solo archivos de la app (`/media/…`) con licencia que
 * permite copiarlos, y solo cuando la persona lo pide. Se guardan en la caché `futsal-medios-v1` (la misma que lee el
 * service worker, `scripts/sw-plantilla.js`), sin el prefijo de versión: una actualización de la app no los borra.
 *
 * Nada se da por guardado sin comprobarlo: se descarga entero, se verifica el tamaño y la huella SHA-256 del registro y
 * solo entonces se guarda. Si la descarga se corta, no queda nada a medias. La reproducción de un vídeo guardado usa un
 * Blob local (avanzar y retroceder funcionan sin red aunque el service worker aún no controle la página).
 */
export const CACHE_MEDIOS = "futsal-medios-v1";

export interface ArchivoVerificable {
  ruta: string;
  bytes: number;
  sha256: string;
  tipo: string;
}

export type ErrorGuardado = "espacio" | "interrumpida" | "corrupto" | "no-disponible" | "sin-soporte" | "cancelada";

export const MENSAJE_ERROR_GUARDADO: Record<ErrorGuardado, string> = {
  espacio: "No hay espacio suficiente en el dispositivo para guardarlo.",
  interrumpida: "La descarga se ha cortado. No se ha guardado nada: vuelve a intentarlo con conexión.",
  corrupto: "El archivo descargado no coincide con el original. No se ha guardado.",
  "no-disponible": "El vídeo no está disponible ahora mismo.",
  "sin-soporte": "Este navegador no permite guardar vídeos para verlos sin conexión.",
  cancelada: "Descarga cancelada. No se ha guardado nada.",
};

export class FalloGuardado extends Error {
  constructor(readonly tipo: ErrorGuardado) {
    super(MENSAJE_ERROR_GUARDADO[tipo]);
  }
}

const hayCache = () => typeof caches !== "undefined";
const avisos = new Set<() => void>();
const avisar = () => avisos.forEach((f) => f());

/** ¿Está guardado y completo? (comprueba el tamaño de lo guardado, no solo que exista). */
export async function estaGuardado(a: ArchivoVerificable): Promise<boolean> {
  if (!hayCache()) return false;
  try {
    const r = await (await caches.open(CACHE_MEDIOS)).match(a.ruta);
    if (!r) return false;
    return (await r.clone().blob()).size === a.bytes;
  } catch {
    return false;
  }
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

/** Descarga, verifica y guarda. Llama a `progreso` con la fracción descargada (0–1). */
export async function guardarVideo(a: ArchivoVerificable, progreso?: (f: number) => void, senal?: AbortSignal): Promise<void> {
  if (!hayCache() || typeof crypto === "undefined" || !crypto.subtle) throw new FalloGuardado("sin-soporte");
  try {
    const estimacion = await navigator.storage?.estimate?.();
    if (estimacion?.quota !== undefined && estimacion.usage !== undefined && estimacion.quota - estimacion.usage < a.bytes * 1.2) throw new FalloGuardado("espacio");
  } catch (e) {
    if (e instanceof FalloGuardado) throw e;
  }
  let respuesta: Response;
  try {
    respuesta = await fetch(a.ruta, { cache: "no-store", signal: senal });
  } catch {
    throw new FalloGuardado(senal?.aborted ? "cancelada" : "interrumpida");
  }
  if (!respuesta.ok || !respuesta.body) throw new FalloGuardado("no-disponible");
  const partes: Uint8Array[] = [];
  let recibidos = 0;
  try {
    const lector = respuesta.body.getReader();
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      partes.push(value);
      recibidos += value.byteLength;
      progreso?.(Math.min(1, recibidos / a.bytes));
    }
  } catch {
    // Lote 124: cancelar a mano no es un fallo de la red.
    throw new FalloGuardado(senal?.aborted ? "cancelada" : "interrumpida");
  }
  if (senal?.aborted) throw new FalloGuardado("cancelada");
  const datos = new Blob(partes as BlobPart[], { type: a.tipo });
  if (datos.size !== a.bytes) throw new FalloGuardado(datos.size < a.bytes ? "interrumpida" : "corrupto");
  if (hex(await crypto.subtle.digest("SHA-256", await datos.arrayBuffer())) !== a.sha256) throw new FalloGuardado("corrupto");
  try {
    await (await caches.open(CACHE_MEDIOS)).put(a.ruta, new Response(datos, { headers: { "Content-Type": a.tipo, "Content-Length": String(a.bytes) } }));
  } catch {
    throw new FalloGuardado("espacio");
  }
  // Que el navegador no lo borre por falta de espacio sin preguntar (si lo permite).
  await navigator.storage?.persist?.().catch(() => false);
  avisar();
}

export async function borrarVideo(a: ArchivoVerificable): Promise<void> {
  if (!hayCache()) return;
  await (await caches.open(CACHE_MEDIOS)).delete(a.ruta);
  avisar();
}

/** URL para el `<video>`: el Blob guardado si lo está (sin red) o la del servidor. Quien la recibe revoca la de Blob. */
export async function urlParaReproducir(a: ArchivoVerificable): Promise<{ url: string; local: boolean }> {
  if (hayCache()) {
    try {
      const r = await (await caches.open(CACHE_MEDIOS)).match(a.ruta);
      const b = r && (await r.blob());
      if (b && b.size === a.bytes) return { url: URL.createObjectURL(b), local: true };
    } catch {
      // sin caché: se usa el servidor
    }
  }
  return { url: a.ruta, local: false };
}

/**
 * Lote 123: rutas de los vídeos de la app guardados en el dispositivo, con su tamaño real (para la videoteca: qué se
 * puede ver ahora sin conexión y cuánto ocupa). Los vídeos propios (`/media-propio/`) no entran aquí.
 */
export async function videosGuardados(): Promise<Map<string, number>> {
  const r = new Map<string, number>();
  if (!hayCache()) return r;
  try {
    const cache = await caches.open(CACHE_MEDIOS);
    for (const req of await cache.keys()) {
      const ruta = new URL(req.url).pathname;
      if (!ruta.startsWith("/media/")) continue;
      const res = await cache.match(req);
      if (res) r.set(ruta, (await res.blob()).size);
    }
  } catch {
    // sin caché: nada guardado
  }
  return r;
}

export function useVideosGuardados(): Map<string, number> | null {
  const [mapa, setMapa] = useState<Map<string, number> | null>(null);
  useEffect(() => {
    let vivo = true;
    const cargar = () => void videosGuardados().then((m) => vivo && setMapa(m));
    cargar();
    avisos.add(cargar);
    return () => {
      vivo = false;
      avisos.delete(cargar);
    };
  }, []);
  return mapa;
}

/** Estado de guardado de un archivo, que se actualiza al guardar o borrar cualquier vídeo. */
export function useVideoGuardado(a: ArchivoVerificable | null): boolean | null {
  const [guardado, setGuardado] = useState<boolean | null>(null);
  useEffect(() => {
    if (!a) return;
    let vivo = true;
    const comprobar = () => void estaGuardado(a).then((g) => vivo && setGuardado(g));
    comprobar();
    avisos.add(comprobar);
    return () => {
      vivo = false;
      avisos.delete(comprobar);
    };
  }, [a]);
  return guardado;
}

export const tamanoLegible = (bytes: number) => (bytes < 1e6 ? `${Math.round(bytes / 1e3)} KB` : `${(bytes / 1e6).toFixed(1).replace(".", ",")} MB`);
