import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { activosDeBuild, construirSw, rutasDeHtml, rutasDeManifiesto } from "../../scripts/generar-sw";

/**
 * Service worker sin navegador: se ejecuta el código generado en un contexto aislado con un
 * `self`, un `caches` y un `fetch` simulados. Comprueba las estrategias de caché, la versión
 * y la limpieza de cachés antiguas.
 */

const PLANTILLA = readFileSync("scripts/sw-plantilla.js", "utf8");
const ORIGEN = "https://futsal.test";

type Manejador = (e: unknown) => void;

function entorno(opciones: { id?: string; rutas?: string[]; assets?: string[]; red?: "ok" | "caida" | "404"; fallaEn?: string } = {}) {
  const id = opciones.id ?? "build-A";
  const rutas = opciones.rutas ?? ["/", "/entrenar", "/offline.html"];
  const assets = opciones.assets ?? ["/_next/static/chunks/a.js"];
  const codigo = construirSw(PLANTILLA, { id, rutas, assets });

  const almacenes = new Map<string, Map<string, Response>>();
  const clave = (r: Request | string) => new URL(typeof r === "string" ? r : r.url, ORIGEN).pathname + new URL(typeof r === "string" ? r : r.url, ORIGEN).search;
  let falloCache: "abrir" | "leer" | "escribir" | undefined;
  const abrir = (nombre: string) => {
    if (falloCache === "abrir") throw new DOMException("Caché no disponible", "InvalidStateError");
    if (!almacenes.has(nombre)) almacenes.set(nombre, new Map());
    const m = almacenes.get(nombre)!;
    return {
      async put(r: Request | string, resp: Response) {
        if (falloCache === "escribir") throw new DOMException("Caché llena", "QuotaExceededError");
        m.set(clave(r), resp);
      },
      async match(r: Request | string) {
        if (falloCache === "leer") throw new DOMException("Caché no disponible", "InvalidStateError");
        return m.get(clave(r))?.clone();
      },
      async addAll(peticiones: (Request | string)[]) {
        const nuevas: [string, Response][] = [];
        for (const p of peticiones) {
          const req = typeof p === "string" ? new Request(new URL(p, ORIGEN)) : p;
          const resp = await red(req);
          if (!resp.ok) throw new Error(`precarga fallida: ${req.url}`);
          nuevas.push([clave(req), resp]);
        }
        for (const [k, v] of nuevas) m.set(k, v); // atómico, como Cache.addAll
      },
      async add(p: Request | string) {
        const req = typeof p === "string" ? new Request(new URL(p, ORIGEN)) : p;
        const resp = await red(req);
        if (!resp.ok) throw new TypeError(`precarga fallida: ${req.url}`); // como Cache.add
        m.set(clave(req), resp);
      },
    };
  };
  const llamadasRed: string[] = [];
  let estadoRed = opciones.red ?? "ok";
  let enVuelo = 0;
  let maximoEnVuelo = 0;
  async function red(req: Request): Promise<Response> {
    const ruta = new URL(req.url).pathname;
    llamadasRed.push(ruta);
    enVuelo++;
    maximoEnVuelo = Math.max(maximoEnVuelo, enVuelo);
    try {
      await new Promise((r) => setTimeout(r, 1)); // la red tarda: deja ver cuántas peticiones se solapan
      if (estadoRed === "caida") throw new TypeError("Failed to fetch");
      if (estadoRed === "404" || opciones.fallaEn === ruta) return new Response("no existe", { status: 404 });
      return new Response(`red:${ruta}`, { status: 200 });
    } finally {
      enVuelo--;
    }
  }
  const manejadores: Record<string, Manejador> = {};
  let saltado = false;
  let reclamado = false;
  const self = {
    location: { origin: ORIGEN },
    addEventListener: (tipo: string, fn: Manejador) => { manejadores[tipo] = fn; },
    skipWaiting: () => { saltado = true; return Promise.resolve(); },
    clients: { claim: () => { reclamado = true; return Promise.resolve(); } },
  };
  const caches = {
    open: async (n: string) => abrir(n),
    keys: async () => [...almacenes.keys()],
    delete: async (n: string) => almacenes.delete(n),
    match: async (r: Request | string) => {
      for (const m of almacenes.values()) { const v = m.get(clave(r)); if (v) return v.clone(); }
      return undefined;
    },
  };
  runInNewContext(codigo, { self, caches, fetch: red, URL, Request, Response, Promise, console, setTimeout, clearTimeout });

  /** Dispara un evento `extendable` y espera a `waitUntil`/`respondWith`. */
  async function disparar(tipo: string, datos: Record<string, unknown> = {}) {
    let promesa: Promise<unknown> = Promise.resolve();
    let respondio = false;
    const evento = {
      ...datos,
      waitUntil: (p: Promise<unknown>) => { promesa = p; },
      respondWith: (p: Promise<Response> | Response) => { respondio = true; promesa = Promise.resolve(p); },
    };
    manejadores[tipo]?.(evento);
    const valor = await promesa;
    return { respondio, valor };
  }
  const pedir = (ruta: string, init: { modo?: RequestMode; metodo?: string; origen?: string; cabeceras?: Record<string, string> } = {}) => {
    const req = new Request(new URL(ruta, init.origen ?? ORIGEN), { method: init.metodo ?? "GET", headers: init.cabeceras });
    Object.defineProperty(req, "mode", { value: init.modo ?? "no-cors" });
    return disparar("fetch", { request: req });
  };
  return {
    almacenes, llamadasRed, disparar, pedir, manejadores,
    estado: () => ({ saltado, reclamado }),
    maximoEnVuelo: () => maximoEnVuelo,
    ponerRed: (e: "ok" | "caida" | "404") => { estadoRed = e; },
    ponerFalloCache: (fallo: typeof falloCache) => { falloCache = fallo; },
  };
}

describe("generación del service worker", () => {
  it("toma las rutas del manifiesto de prerenderizado de Next.js, sin internas ni archivos (compilación de Vercel)", () => {
    expect(
      rutasDeManifiesto(["/", "/ajustes", "/biblioteca/mov-activacion", "/_not-found", "/_global-error", "/404", "/500", "/favicon.ico", "/manifest.webmanifest", "/_next/data/x"]),
    ).toEqual(["/", "/ajustes", "/biblioteca/mov-activacion"]);
  });

  it("convierte los HTML prerenderizados en rutas y descarta las páginas internas", () => {
    expect(
      rutasDeHtml(["index.html", "ajustes.html", "biblioteca/mov-activacion.html", "_not-found.html", "_global-error.html", "404.html", "500.html", "ajustes.rsc"]),
    ).toEqual(["/", "/ajustes", "/biblioteca/mov-activacion"]);
  });

  it("de .next/static solo precarga archivos útiles, con prefijo y sin mapas de depuración", () => {
    expect(activosDeBuild(["chunks/a.js", "chunks/a.js.map", "css/b.css", "media/f.woff2", "build-id/_buildManifest.js"])).toEqual([
      "/_next/static/chunks/a.js", "/_next/static/css/b.css", "/_next/static/media/f.woff2", "/_next/static/build-id/_buildManifest.js",
    ]);
  });

  it("el código generado lleva el id del build: otro build, otra caché", () => {
    const a = construirSw(PLANTILLA, { id: "uno", rutas: ["/"], assets: [] });
    const b = construirSw(PLANTILLA, { id: "dos", rutas: ["/"], assets: [] });
    expect(a).toContain("fv-uno");
    expect(a).not.toBe(b);
    expect(a).not.toContain("__ID__");
  });

  it("rechaza un id con caracteres peligrosos", () => {
    expect(() => construirSw(PLANTILLA, { id: 'x"; alert(1); "', rutas: [], assets: [] })).toThrow();
  });
});

describe("service worker: instalación y actualización", () => {
  it("al instalar precarga rutas y estáticos en la caché de su versión, sin saltarse la espera", async () => {
    const sw = entorno();
    await sw.disparar("install");
    const nombre = [...sw.almacenes.keys()][0];
    expect(nombre).toBe("fv-build-A");
    expect([...sw.almacenes.get(nombre)!.keys()].sort()).toEqual(["/", "/_next/static/chunks/a.js", "/entrenar", "/offline.html"].sort());
    expect(sw.estado().saltado).toBe(false);
  });

  it("si una precarga falla, la instalación falla entera y no queda una caché a medias usable", async () => {
    const sw = entorno({ red: "404" });
    await expect(sw.disparar("install")).rejects.toThrow();
    expect(sw.almacenes.has("fv-build-A")).toBe(false);
  });

  it("si falla una sola página entre muchas, se borra lo ya precargado de esa versión", async () => {
    const rutas = Array.from({ length: 40 }, (_, i) => `/pagina-${i}`);
    const sw = entorno({ rutas, fallaEn: "/pagina-25" });
    await expect(sw.disparar("install")).rejects.toThrow();
    expect(sw.almacenes.has("fv-build-A")).toBe(false);
  });

  it("precarga con pocas peticiones a la vez, para no agotar los recursos del navegador en un móvil modesto", async () => {
    const rutas = Array.from({ length: 120 }, (_, i) => `/pagina-${i}`);
    const sw = entorno({ rutas });
    await sw.disparar("install");
    expect(sw.almacenes.get("fv-build-A")!.size).toBe(121); // 120 páginas + 1 estático
    expect(sw.maximoEnVuelo()).toBeGreaterThan(1); // sigue habiendo paralelismo
    expect(sw.maximoEnVuelo()).toBeLessThanOrEqual(6);
  });

  it("al activar borra las cachés de otras versiones, y solo las suyas (prefijo fv-)", async () => {
    const sw = entorno({ id: "nueva" });
    sw.almacenes.set("fv-vieja", new Map());
    sw.almacenes.set("fv-nueva", new Map());
    sw.almacenes.set("otra-app", new Map());
    await sw.disparar("activate");
    expect([...sw.almacenes.keys()].sort()).toEqual(["fv-nueva", "otra-app"]);
    expect(sw.estado().reclamado).toBe(true);
  });

  it("solo salta la espera cuando la página lo pide", async () => {
    const sw = entorno();
    await sw.disparar("message", { data: { tipo: "OTRA_COSA" } });
    expect(sw.estado().saltado).toBe(false);
    await sw.disparar("message", { data: { tipo: "SALTAR_ESPERA" } });
    expect(sw.estado().saltado).toBe(true);
  });
});

describe("service worker: estrategias de red", () => {
  it.each(["abrir", "escribir"] as const)("sirve el HTML de red aunque falle %s en caché", async (fallo) => {
    const sw = entorno();
    await sw.disparar("install");
    sw.almacenes.get("fv-build-A")!.set("/entrenar", new Response("HTML antiguo"));
    sw.ponerFalloCache(fallo);
    const { valor } = await sw.pedir("/entrenar", { modo: "navigate" });
    expect(await (valor as Response).text()).toBe("red:/entrenar");
    expect(await sw.almacenes.get("fv-build-A")!.get("/entrenar")!.text()).toBe("HTML antiguo");
  });

  it.each(["abrir", "leer", "escribir"] as const)("sirve un estático nuevo de red aunque falle %s en caché", async (fallo) => {
    const sw = entorno();
    await sw.disparar("install");
    sw.ponerFalloCache(fallo);
    const { valor } = await sw.pedir("/_next/static/chunks/nuevo.js");
    expect((valor as Response).status).toBe(200);
    expect(await (valor as Response).text()).toBe("red:/_next/static/chunks/nuevo.js");
  });

  it("usa la red si falla una lectura en caché para otro recurso local", async () => {
    const sw = entorno();
    sw.ponerFalloCache("leer");
    const { valor } = await sw.pedir("/icon.svg");
    expect(await (valor as Response).text()).toBe("red:/icon.svg");
  });

  it("devuelve un error de red limpio si fallan la caché y la red", async () => {
    const sw = entorno({ red: "caida" });
    sw.ponerFalloCache("leer");
    const pagina = await sw.pedir("/entrenar", { modo: "navigate" });
    const estatico = await sw.pedir("/_next/static/chunks/nuevo.js");
    expect((pagina.valor as Response).type).toBe("error");
    expect((estatico.valor as Response).status).toBe(503);
  });

  it("navegación con conexión: sirve la red y guarda la copia fresca", async () => {
    const sw = entorno();
    await sw.disparar("install");
    const r = await sw.pedir("/entrenar", { modo: "navigate" });
    expect(await (r.valor as Response).text()).toBe("red:/entrenar");
    const guardada = await sw.almacenes.get("fv-build-A")!.get("/entrenar")!.text();
    expect(guardada).toBe("red:/entrenar");
  });

  it("navegación sin conexión: sirve la copia guardada", async () => {
    const sw = entorno();
    await sw.disparar("install");
    sw.ponerRed("caida");
    const r = await sw.pedir("/entrenar", { modo: "navigate" });
    expect(await (r.valor as Response).text()).toBe("red:/entrenar");
  });

  it("navegación sin conexión a una ruta no guardada: página de respaldo, nunca un error del navegador", async () => {
    const sw = entorno();
    await sw.disparar("install");
    sw.ponerRed("caida");
    const r = await sw.pedir("/biblioteca/otra", { modo: "navigate" });
    expect(await (r.valor as Response).text()).toBe("red:/offline.html");
  });

  it("navegación con conexión a una ruta inexistente: se respeta la respuesta 404 del servidor", async () => {
    const sw = entorno();
    await sw.disparar("install");
    sw.ponerRed("404");
    const r = await sw.pedir("/no-existe", { modo: "navigate" });
    expect((r.valor as Response).status).toBe(404);
  });

  it("la barra final y los parámetros no impiden encontrar la copia", async () => {
    const sw = entorno();
    await sw.disparar("install");
    sw.ponerRed("caida");
    const r = await sw.pedir("/entrenar/?utm=1", { modo: "navigate" });
    expect(await (r.valor as Response).text()).toBe("red:/entrenar");
  });

  it("estáticos con hash: caché primero, sin tocar la red", async () => {
    const sw = entorno();
    await sw.disparar("install");
    sw.llamadasRed.length = 0;
    const r = await sw.pedir("/_next/static/chunks/a.js");
    expect(await (r.valor as Response).text()).toBe("red:/_next/static/chunks/a.js");
    expect(sw.llamadasRed).toEqual([]);
  });

  it("encuentra sin red el JavaScript de una ruta dinámica que el navegador pide con corchetes codificados", async () => {
    const ruta = "/_next/static/chunks/app/mente/%5Bid%5D/page-123.js";
    const sw = entorno({ assets: activosDeBuild(["chunks\\app\\mente\\[id]\\page-123.js"]) });
    await sw.disparar("install");
    sw.ponerRed("caida");
    const { valor } = await sw.pedir(ruta);
    expect((valor as Response).status).toBe(200);
    expect(await (valor as Response).text()).toBe(`red:${ruta}`);
  });

  it("estático que falta y sin red: error de red limpio (no una página HTML disfrazada de script)", async () => {
    const sw = entorno();
    await sw.disparar("install");
    sw.ponerRed("caida");
    const r = await sw.pedir("/_next/static/chunks/otro.js");
    expect((r.valor as Response).status).toBe(503);
  });

  it("peticiones RSC sin conexión y sin copia: fallan para que Next navegue de forma completa", async () => {
    const sw = entorno();
    await sw.disparar("install");
    sw.ponerRed("caida");
    const r = await sw.pedir("/calendario?_rsc=abc", { cabeceras: { RSC: "1" } });
    expect((r.valor as Response).type).toBe("error");
  });

  it("no intercepta métodos distintos de GET ni otros orígenes", async () => {
    const sw = entorno();
    await sw.disparar("install");
    expect((await sw.pedir("/entrenar", { metodo: "POST" })).respondio).toBe(false);
    expect((await sw.pedir("/x.js", { origen: "https://otro.test" })).respondio).toBe(false);
  });

  it("no guarda en caché respuestas de error ni de otro origen", async () => {
    const sw = entorno();
    await sw.disparar("install");
    sw.ponerRed("404");
    await sw.pedir("/no-existe", { modo: "navigate" });
    expect(sw.almacenes.get("fv-build-A")!.has("/no-existe")).toBe(false);
  });
});
