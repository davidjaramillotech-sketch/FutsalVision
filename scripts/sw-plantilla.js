/*
 * Service worker de Futsal Vision. GENERADO a partir de scripts/sw-plantilla.js por
 * scripts/generar-sw.ts al terminar `next build`: no se edita public/sw.js a mano.
 *
 * Qué guarda: SOLO la interfaz (páginas prerenderizadas y archivos estáticos con hash).
 * Qué NO hace: no toca localStorage, no guarda datos del usuario y no sincroniza nada con un
 * servidor. Los entrenamientos y el historial viven en el navegador y funcionan sin conexión
 * con o sin este archivo.
 * Vídeos propios (/media/, lote 120): NO se precargan. Solo se guardan cuando la persona pulsa
 * «Guardar para verlo sin conexión» (lo hace la página, en la caché CACHE_MEDIOS); aquí solo se
 * SIRVEN desde esa caché, también por partes (HTTP Range, para avanzar y retroceder sin red).
 *
 * Estrategias:
 *   - Navegación: red primero (con tiempo máximo) y, si falla, la copia de esa versión; si la
 *     pantalla no se descargó, /offline.html.
 *   - /_next/static/*: caché primero (cada archivo lleva un hash en el nombre).
 *   - Peticiones RSC de Next.js: solo red. Si fallan, Next hace una navegación completa, que
 *     atiende la regla de navegación.
 *   - Resto del mismo origen: caché si está, red si no.
 * Versión: la caché se llama fv-<id del build>. Una versión nueva se instala en segundo plano y
 * NO se activa sola: espera a que la persona pulse «Actualizar» (mensaje SALTAR_ESPERA), para
 * no cambiar de versión a mitad de un entrenamiento.
 */
/* global self, caches, fetch, Request, Response, URL, setTimeout, clearTimeout */
"use strict";

const CACHE = "fv-__ID__";
const PREFIJO = "fv-";
const RESPALDO = "/offline.html";
const ESPERA_RED_MS = 4000;
/** Descargas simultáneas al precargar: las mismas conexiones por servidor que abre Chromium en HTTP/1.1. */
const PRECARGA_SIMULTANEA = 6;
const PRECARGA = [/*PRECARGA*/];
/**
 * Vídeos guardados por la persona. Sin el prefijo de versión (PREFIJO): una actualización de la app no los borra, y no
 * se duplican por versión. Mismo nombre en src/lib/videos-guardados.ts.
 */
const CACHE_MEDIOS = "futsal-medios-v1";

self.addEventListener("install", (evento) => {
  evento.waitUntil(precargar());
});

/**
 * Precarga todo o nada, con pocas descargas a la vez. `cache.addAll` lanzaría las ~120 peticiones
 * de golpe: con poca memoria Chromium rechaza algunas (net::ERR_INSUFFICIENT_RESOURCES) y la
 * instalación entera falla, así que un móvil modesto se quedaría sin modo sin conexión.
 * Si algo falla, se borra lo ya descargado de esta versión y la instalación falla.
 */
async function precargar() {
  const cache = await caches.open(CACHE);
  const pendientes = PRECARGA.slice();
  let fallo = null;
  async function descargar() {
    while (!fallo && pendientes.length > 0) {
      const ruta = pendientes.shift();
      try {
        // `reload` evita copiar una versión antigua desde la caché HTTP del navegador.
        await cache.add(new Request(new URL(ruta, self.location.origin), { cache: "reload" }));
      } catch (error) {
        fallo = fallo || error;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(PRECARGA_SIMULTANEA, pendientes.length) }, descargar));
  if (fallo) {
    await caches.delete(CACHE);
    throw fallo;
  }
}

self.addEventListener("activate", (evento) => {
  evento.waitUntil(limpiarYReclamar());
});

async function limpiarYReclamar() {
  const nombres = await caches.keys();
  await Promise.all(nombres.filter((n) => n.startsWith(PREFIJO) && n !== CACHE).map((n) => caches.delete(n)));
  await self.clients.claim();
}

self.addEventListener("message", (evento) => {
  if (evento.data && evento.data.tipo === "SALTAR_ESPERA") self.skipWaiting();
});

self.addEventListener("fetch", (evento) => {
  const peticion = evento.request;
  if (peticion.method !== "GET") return;
  const url = new URL(peticion.url);
  if (url.origin !== self.location.origin || url.pathname === "/sw.js") return;

  if (url.pathname.startsWith("/media/")) evento.respondWith(medio(peticion, url));
  else if (peticion.mode === "navigate") evento.respondWith(navegacion(peticion, url));
  else if (url.pathname.startsWith("/_next/static/")) evento.respondWith(estatico(peticion));
  else if (esRsc(peticion, url)) evento.respondWith(rsc(peticion));
  else evento.respondWith(generico(peticion));
});

const esRsc = (peticion, url) => url.searchParams.has("_rsc") || peticion.headers.get("RSC") === "1" || url.pathname.endsWith(".rsc");

/** «/entrenar/» y «/entrenar?x=1» se guardan como «/entrenar». */
const clave = (url) => (url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/") || "/";

function conTiempo(promesa, ms) {
  let temporizador;
  const limite = new Promise((_, rechazar) => {
    temporizador = setTimeout(() => rechazar(new Error("tiempo de espera agotado")), ms);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(temporizador));
}

// En ejecución, la caché es opcional. La instalación sigue exigiendo la precarga completa.
async function intentarCache(operacion) {
  try {
    return await operacion();
  } catch {
    return undefined;
  }
}

async function navegacion(peticion, url) {
  const cache = await intentarCache(() => caches.open(CACHE));
  try {
    const respuesta = await conTiempo(fetch(peticion), ESPERA_RED_MS);
    // Solo se guardan páginas correctas; un 404 del servidor se muestra tal cual y no se conserva.
    if (respuesta.ok && cache) await intentarCache(() => cache.put(clave(url), respuesta.clone()));
    return respuesta;
  } catch {
    return (await intentarCache(() => cache?.match(clave(url))))
      || (await intentarCache(() => cache?.match(RESPALDO)))
      || Response.error();
  }
}

async function estatico(peticion) {
  const cache = await intentarCache(() => caches.open(CACHE));
  const guardada = await intentarCache(() => cache?.match(peticion));
  if (guardada) return guardada;
  try {
    const respuesta = await fetch(peticion);
    if (respuesta.ok && cache) await intentarCache(() => cache.put(peticion, respuesta.clone()));
    return respuesta;
  } catch {
    // Un error de red limpio: una página HTML servida como script rompería la app de forma confusa.
    return new Response("", { status: 503, statusText: "Sin conexión" });
  }
}

async function rsc(peticion) {
  try {
    return await fetch(peticion);
  } catch {
    return Response.error();
  }
}

/**
 * Vídeo propio: si está guardado, desde la caché de vídeos (entero o la parte pedida con Range); si no, de la red y sin
 * guardarlo (guardar un vídeo es una decisión de la persona). Sin red y sin copia: error de red, que el reproductor
 * muestra como «no disponible ahora».
 */
async function medio(peticion, url) {
  const guardada = await intentarCache(async () => (await caches.open(CACHE_MEDIOS)).match(url.pathname));
  if (guardada) return trozo(guardada, peticion.headers.get("Range"));
  try {
    return await fetch(peticion);
  } catch {
    return Response.error();
  }
}

/** Respuesta 206 con la parte pedida («bytes=inicio-fin», «bytes=inicio-» o «bytes=-últimos»); sin Range, entera. */
async function trozo(respuesta, rango) {
  if (!rango) return respuesta;
  const datos = await respuesta.blob();
  const total = datos.size;
  const m = /^bytes=(\d*)-(\d*)$/.exec(rango.trim());
  let inicio = m && m[1] !== "" ? Number(m[1]) : NaN;
  let fin = m && m[2] !== "" ? Number(m[2]) : NaN;
  if (m && m[1] === "" && m[2] !== "") {
    inicio = Math.max(0, total - Number(m[2]));
    fin = total - 1;
  }
  if (Number.isNaN(fin) || fin >= total) fin = total - 1;
  if (!m || Number.isNaN(inicio) || inicio > fin || inicio >= total) {
    return new Response("", { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  }
  return new Response(datos.slice(inicio, fin + 1), {
    status: 206,
    headers: {
      "Content-Type": respuesta.headers.get("Content-Type") || "video/mp4",
      "Content-Range": `bytes ${inicio}-${fin}/${total}`,
      "Content-Length": String(fin - inicio + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

async function generico(peticion) {
  const guardada = await intentarCache(async () => (await caches.open(CACHE)).match(peticion));
  if (guardada) return guardada;
  try {
    return await fetch(peticion);
  } catch {
    return Response.error();
  }
}
