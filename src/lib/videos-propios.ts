"use client";

import { useEffect, useState } from "react";
import { CACHE_MEDIOS } from "@/lib/videos-guardados";

/**
 * Vídeos propios (lote 121): la persona añade a un ejercicio o a una lección un vídeo suyo o autorizado (por ejemplo, su
 * equipo haciendo el ejercicio). Todo se queda en el dispositivo: el archivo y su ficha se guardan en la caché de vídeos
 * del navegador (`futsal-medios-v1`, la misma que los vídeos guardados, que no se borra al actualizar la app); nada se
 * sube a ningún servidor ni se incluye en las copias de seguridad (es un archivo grande que solo vive en este aparato).
 *
 * Reglas: solo MP4 o WebM que el navegador pueda reproducir, como mucho `MAX_BYTES`, con espacio suficiente, con la
 * confirmación de derechos y sin sobrescribir nada (cada vídeo tiene su id; si ya hay uno igual en el mismo sitio, se
 * pregunta antes).
 */
export const MAX_BYTES = 200 * 1024 * 1024;
const INDICE = "/media-propio/indice.json";
export const TIPOS_ADMITIDOS = ["video/mp4", "video/webm"] as const;

export interface DestinoVideo {
  /** Lote 125: también una ficha de la guía táctica (posiciones, sistemas, conceptos y balón parado). */
  tipo: "ejercicio" | "leccion" | "guia";
  id: string;
}

export type Procedencia = "grabado-por-mi" | "cedido-por-su-autor" | "licencia-libre" | "otra";
export const NOMBRE_PROCEDENCIA: Record<Procedencia, string> = {
  "grabado-por-mi": "Lo he grabado yo (o mi equipo)",
  "cedido-por-su-autor": "Me lo ha dado su autor",
  "licencia-libre": "Tiene una licencia libre que lo permite",
  otra: "Otra",
};

export interface VideoPropio {
  id: string;
  destino: DestinoVideo;
  titulo: string;
  descripcion: string;
  autor: string;
  procedencia: Procedencia;
  /** Siempre `true`: sin la confirmación no se guarda. */
  derechosConfirmados: true;
  nombreArchivo: string;
  tipo: string;
  bytes: number;
  /** Ruta interna en la caché de vídeos (no la sirve ningún servidor). */
  ruta: string;
  creado: string;
}

export type ErrorImportacion = "tipo" | "tamano" | "espacio" | "derechos" | "datos" | "sin-soporte" | "no-reproducible";
export const MENSAJE_IMPORTACION: Record<ErrorImportacion, string> = {
  tipo: "Solo se pueden añadir vídeos MP4 o WebM.",
  tamano: `El vídeo es demasiado grande: como mucho ${MAX_BYTES / 1024 / 1024} MB. Recórtalo o grábalo con menos calidad.`,
  espacio: "No hay espacio suficiente en el dispositivo para guardarlo.",
  derechos: "Confirma que tienes derecho a usar este vídeo.",
  datos: "Falta el título o el autor.",
  "sin-soporte": "Este navegador no permite guardar vídeos en el dispositivo.",
  "no-reproducible": "Este navegador no puede reproducir ese archivo: prueba con un MP4 (H.264).",
};

export class FalloImportacion extends Error {
  constructor(readonly tipo: ErrorImportacion) {
    super(MENSAJE_IMPORTACION[tipo]);
  }
}

const hayCache = () => typeof caches !== "undefined";
const avisos = new Set<() => void>();
const avisar = () => avisos.forEach((f) => f());

async function leerIndice(): Promise<VideoPropio[]> {
  if (!hayCache()) return [];
  try {
    const r = await (await caches.open(CACHE_MEDIOS)).match(INDICE);
    const lista = r ? ((await r.json()) as VideoPropio[]) : [];
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

async function escribirIndice(lista: VideoPropio[]) {
  await (await caches.open(CACHE_MEDIOS)).put(INDICE, new Response(JSON.stringify(lista), { headers: { "Content-Type": "application/json" } }));
}

export async function videosPropios(destino?: DestinoVideo): Promise<VideoPropio[]> {
  const lista = await leerIndice();
  return destino ? lista.filter((v) => v.destino.tipo === destino.tipo && v.destino.id === destino.id) : lista;
}

/** ¿Hay ya un vídeo igual (mismo archivo por nombre y tamaño) en ese destino? Para preguntar antes de duplicarlo. */
export async function hayDuplicado(archivo: File, destino: DestinoVideo): Promise<boolean> {
  return (await videosPropios(destino)).some((v) => v.nombreArchivo === archivo.name && v.bytes === archivo.size);
}

/** Espacio libre según el navegador (null si no lo dice). */
export async function espacioLibre(): Promise<number | null> {
  try {
    const e = await navigator.storage?.estimate?.();
    return e?.quota !== undefined && e.usage !== undefined ? e.quota - e.usage : null;
  } catch {
    return null;
  }
}

export function validarImportacion(
  archivo: Pick<File, "type" | "size">,
  datos: { titulo: string; autor: string; derechos: boolean },
  libre: number | null,
): ErrorImportacion | null {
  if (!(TIPOS_ADMITIDOS as readonly string[]).includes(archivo.type)) return "tipo";
  if (archivo.size > MAX_BYTES) return "tamano";
  if (!datos.titulo.trim() || !datos.autor.trim()) return "datos";
  if (!datos.derechos) return "derechos";
  if (libre !== null && libre < archivo.size * 1.1) return "espacio";
  return null;
}

export async function importarVideo(
  archivo: File,
  datos: { destino: DestinoVideo; titulo: string; descripcion: string; autor: string; procedencia: Procedencia; derechos: boolean },
): Promise<VideoPropio> {
  if (!hayCache()) throw new FalloImportacion("sin-soporte");
  const error = validarImportacion(archivo, datos, await espacioLibre());
  if (error) throw new FalloImportacion(error);
  const id = crypto.randomUUID();
  const video: VideoPropio = {
    id,
    destino: datos.destino,
    titulo: datos.titulo.trim().slice(0, 120),
    descripcion: datos.descripcion.trim().slice(0, 500),
    autor: datos.autor.trim().slice(0, 120),
    procedencia: datos.procedencia,
    derechosConfirmados: true,
    nombreArchivo: archivo.name.slice(0, 200),
    tipo: archivo.type,
    bytes: archivo.size,
    ruta: `/media-propio/${id}`,
    creado: new Date().toISOString(),
  };
  const cache = await caches.open(CACHE_MEDIOS);
  try {
    await cache.put(video.ruta, new Response(archivo, { headers: { "Content-Type": archivo.type, "Content-Length": String(archivo.size) } }));
    // Se relee el índice justo antes de escribir: otra pestaña puede haber añadido un vídeo mientras tanto.
    await escribirIndice([...(await leerIndice()), video]);
  } catch {
    await cache.delete(video.ruta).catch(() => false);
    throw new FalloImportacion("espacio");
  }
  await navigator.storage?.persist?.().catch(() => false);
  avisar();
  return video;
}

export async function borrarVideoPropio(id: string): Promise<void> {
  if (!hayCache()) return;
  const lista = await leerIndice();
  const v = lista.find((x) => x.id === id);
  if (!v) return;
  await escribirIndice(lista.filter((x) => x.id !== id));
  await (await caches.open(CACHE_MEDIOS)).delete(v.ruta);
  avisar();
}

/** Vídeos propios de un destino (o todos, lote 123: la videoteca), que se actualizan al añadir o borrar. */
export function useVideosPropios(destino?: DestinoVideo): VideoPropio[] | null {
  const [lista, setLista] = useState<VideoPropio[] | null>(null);
  const clave = destino ? `${destino.tipo}:${destino.id}` : "";
  useEffect(() => {
    let vivo = true;
    const [tipo, id] = clave.split(":") as [DestinoVideo["tipo"], string];
    const cargar = () => void videosPropios(clave ? { tipo, id } : undefined).then((l) => vivo && setLista(l));
    cargar();
    avisos.add(cargar);
    return () => {
      vivo = false;
      avisos.delete(cargar);
    };
  }, [clave]);
  return lista;
}
