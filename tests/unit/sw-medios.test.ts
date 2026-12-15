import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { construirSw } from "../../scripts/generar-sw";

/**
 * Lote 120: vídeos propios en el service worker (sin navegador, como `service-worker.test.ts`). Se sirven desde la
 * caché de vídeos guardados, por partes (HTTP Range); lo no guardado va a la red y nunca se guarda solo; y una
 * actualización de la app no borra los vídeos guardados.
 */
const ORIGEN = "https://futsal.test";
const VIDEO = "/media/prueba.mp4";
const BYTES = new Uint8Array(Array.from({ length: 1000 }, (_, i) => i % 256));

function entorno(red: "ok" | "caida" = "ok") {
  const codigo = construirSw(readFileSync("scripts/sw-plantilla.js", "utf8"), { id: "build-B", rutas: ["/", "/offline.html"], assets: [] });
  const almacenes = new Map<string, Map<string, Response>>();
  const ruta = (r: Request | string) => new URL(typeof r === "string" ? r : r.url, ORIGEN).pathname;
  const abrir = (n: string) => {
    if (!almacenes.has(n)) almacenes.set(n, new Map());
    const m = almacenes.get(n)!;
    return {
      async put(r: Request | string, resp: Response) {
        m.set(ruta(r), resp);
      },
      async match(r: Request | string) {
        return m.get(ruta(r))?.clone();
      },
      async add() {},
    };
  };
  const llamadas: { ruta: string; rango: string | null }[] = [];
  let estado = red;
  async function fetchSimulado(req: Request) {
    llamadas.push({ ruta: new URL(req.url).pathname, rango: req.headers.get("Range") });
    if (estado === "caida") throw new TypeError("Failed to fetch");
    return new Response("red", { status: 206 });
  }
  const manejadores: Record<string, (e: unknown) => void> = {};
  const self = {
    location: { origin: ORIGEN },
    addEventListener: (t: string, fn: (e: unknown) => void) => (manejadores[t] = fn),
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
  };
  const caches = {
    open: async (n: string) => abrir(n),
    keys: async () => [...almacenes.keys()],
    delete: async (n: string) => almacenes.delete(n),
  };
  runInNewContext(codigo, { self, caches, fetch: fetchSimulado, URL, Request, Response, Promise, console, setTimeout, clearTimeout });
  const pedir = async (cabeceras: Record<string, string> = {}) => {
    let promesa: Promise<Response> = Promise.resolve(new Response(""));
    let respondio = false;
    const request = new Request(new URL(VIDEO, ORIGEN), { headers: cabeceras });
    Object.defineProperty(request, "mode", { value: "no-cors" });
    manejadores.fetch({ request, respondWith: (p: Promise<Response>) => ((respondio = true), (promesa = Promise.resolve(p))) });
    return { respondio, respuesta: await promesa };
  };
  const guardar = () =>
    abrir("futsal-medios-v1").put(VIDEO, new Response(BYTES, { headers: { "Content-Type": "video/mp4", "Content-Length": String(BYTES.length) } }));
  const activar = async () => {
    let p: Promise<unknown> = Promise.resolve();
    manejadores.activate({ waitUntil: (x: Promise<unknown>) => (p = x) });
    await p;
  };
  return { pedir, guardar, activar, almacenes, llamadas, ponerRed: (e: "ok" | "caida") => (estado = e) };
}

const bytes = async (r: Response) => new Uint8Array(await r.arrayBuffer());

describe("service worker: vídeos propios (lote 120)", () => {
  it("guardado: sin Range lo sirve entero, sin tocar la red", async () => {
    const e = entorno("caida");
    await e.guardar();
    const { respuesta } = await e.pedir();
    expect(respuesta.status).toBe(200);
    expect((await bytes(respuesta)).length).toBe(1000);
    expect(e.llamadas).toEqual([]);
  });

  it("guardado: con Range devuelve 206 y justo la parte pedida (para avanzar y retroceder sin red)", async () => {
    const e = entorno("caida");
    await e.guardar();
    const { respuesta } = await e.pedir({ Range: "bytes=100-199" });
    expect(respuesta.status).toBe(206);
    expect(respuesta.headers.get("Content-Range")).toBe("bytes 100-199/1000");
    expect(respuesta.headers.get("Content-Length")).toBe("100");
    expect(respuesta.headers.get("Content-Type")).toBe("video/mp4");
    expect(Array.from(await bytes(respuesta))).toEqual(Array.from(BYTES.slice(100, 200)));
  });

  it("rangos abiertos, por el final y fuera del archivo", async () => {
    const e = entorno("caida");
    await e.guardar();
    const abierto = (await e.pedir({ Range: "bytes=900-" })).respuesta;
    expect(abierto.headers.get("Content-Range")).toBe("bytes 900-999/1000");
    const final = (await e.pedir({ Range: "bytes=-10" })).respuesta;
    expect(final.headers.get("Content-Range")).toBe("bytes 990-999/1000");
    expect((await bytes(final)).length).toBe(10);
    const largo = (await e.pedir({ Range: "bytes=950-5000" })).respuesta;
    expect(largo.headers.get("Content-Range")).toBe("bytes 950-999/1000");
    const imposible = (await e.pedir({ Range: "bytes=2000-3000" })).respuesta;
    expect(imposible.status).toBe(416);
    expect(imposible.headers.get("Content-Range")).toBe("bytes */1000");
  });

  it("no guardado: va a la red con su Range y no lo guarda", async () => {
    const e = entorno("ok");
    const { respuesta } = await e.pedir({ Range: "bytes=0-" });
    expect(respuesta.status).toBe(206);
    expect(e.llamadas).toEqual([{ ruta: VIDEO, rango: "bytes=0-" }]);
    expect(e.almacenes.get("futsal-medios-v1")?.size ?? 0).toBe(0);
    for (const [nombre, m] of e.almacenes) if (nombre.startsWith("fv-")) expect([...m.keys()]).not.toContain(VIDEO);
  });

  it("no guardado y sin red: error de red (el reproductor dice «no disponible ahora»), nunca una página HTML", async () => {
    const e = entorno("caida");
    const { respuesta } = await e.pedir();
    expect(respuesta.type).toBe("error");
  });

  it("una versión nueva de la app no borra los vídeos guardados (su caché no lleva el prefijo de versión)", async () => {
    const e = entorno("caida");
    await e.guardar();
    e.almacenes.set("fv-build-A", new Map());
    await e.activar();
    expect(e.almacenes.has("fv-build-A")).toBe(false);
    expect(e.almacenes.has("futsal-medios-v1")).toBe(true);
    expect((await e.pedir()).respuesta.status).toBe(200);
  });
});
