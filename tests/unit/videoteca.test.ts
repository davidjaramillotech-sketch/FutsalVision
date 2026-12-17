import { describe, expect, it } from "vitest";
import { LECCIONES, leccionPorId } from "@/domain/lecciones";
import { VIDEOS } from "@/domain/videos";
import {
  BLOQUES_VIDEO,
  clasificacionDe,
  filtrarVideos,
  leccionesDeVideo,
  ordenarVideos,
  recuentoPorBloque,
  videosDeLeccion,
  videosIntegrados,
} from "@/domain/videoteca";


/** Lote 122: recursos nuevos de este lote, comprobados el 2026-12-16. */
const LOTE_122 = new Set(["yt-AGKO9grz0-M-1227", "yt-AGKO9grz0-M-1411", "yt-2BVBmx7tX8Q-1249", "yt-Ave_8m6o8Is", "yt-Lfgt_NbUx6c", "yt-xNSVJQE4G1I", "yt-NIudxW9-7mY", "yt-Hto2SeeYG9E", "yt-jwNZrK_D83k", "yt-L06x0qKd-so", "yt-n42Yzw36xes", "yt-P-V8bUHR6MY", "yt-V-T8OCYhO0U", "yt-k3sM8e6g9TU", "yt-i6vwGPmdPoI", "yt-5w9gzmpdOeU", "yt-STds7mQWTLI", "yt-hbGc3O0mSo0", "yt-JEek2i6GFPI", "yt-7tAQ0ik2yr4", "yt-owoDz7NIjmw", "yt-9YbywW-ycOI", "yt-6Wx4xgovdqI", "yt-V6AOEKb0Abo", "yt-nl_DEVFYh-g", "yt-h0yDwPtKgIo", "yt-X28OoV4XF9A", "yt-NDUuh2i4eLw", "yt-A5BW9TYab3o", "yt-g5ahmHIueJI", "yt-xJ_wVS5L51E", "yt-p4wR_6cqw6g", "yt-rm_fbSfzNFI", "yt-yEHH3VwGtwA", "yt-BYpeRngHevM", "yt--9ggTfHSUzc", "yt-9KE6a_r1bLU", "yt-RaKeFtR94gY", "yt-JoG6lDYAM14", "yt-MG6CpTML72I", "yt-ngKbXpKZ3VU", "yt-F81MIbx3mvY", "yt-t_nBgbrbyAA", "yt-a4mvaQJsBx8", "yt-FaLrF30WB_M"]);
/** Lote 124: alternativas a los vídeos bloqueados, comprobadas el 2026-12-16. */
const LOTE_124 = new Set(["yt-eMpu5GQbF58-30", "yt-eMpu5GQbF58-135", "yt-eMpu5GQbF58-150", "yt-eMpu5GQbF58-225", "yt-eMpu5GQbF58-275", "yt-eMpu5GQbF58-285", "yt-eMpu5GQbF58-330", "yt-eMpu5GQbF58-340", "yt-eMpu5GQbF58-350", "yt-Yb6yPPLXMM8", "yt--4LVK1crLSw", "yt-AzZLYpEc93E", "yt-glnA5hh4EXs", "yt-YiBqolSvDQg", "yt-FX-PGQSDNP8", "yt-Ae82sBA6JGo", "yt-Syvr7sWm3rU"]);
describe("videoteca (lote 107)", () => {
  it("todo vídeo integrado tiene bloque y nivel, y ninguna clasificación apunta a un vídeo que no existe", () => {
    for (const v of videosIntegrados()) expect(clasificacionDe(v), v.id).toBeDefined();
    const ids = new Set(VIDEOS.map((v) => v.id));
    // Las claves explícitas (los del 11+ se clasifican por regla).
    const sinVideo = VIDEOS.filter((v) => !clasificacionDe(v)).map((v) => v.id);
    expect(sinVideo).toEqual([]);
    expect(ids.size).toBe(VIDEOS.length);
  });

  it("cada bloque de la formación tiene al menos tres recursos y hay material de los tres niveles", () => {
    const r = recuentoPorBloque(videosIntegrados());
    for (const b of BLOQUES_VIDEO) expect(r[b.id], b.id).toBeGreaterThanOrEqual(3);
    const niveles = new Set(videosIntegrados().map((v) => clasificacionDe(v)?.nivel));
    expect([...niveles].sort()).toEqual(["avanzado", "iniciacion", "intermedio"]);
  });

  it("los vídeos de una lección salen de su jugada y de sus ejercicios, sin repetirse y con un máximo", () => {
    for (const l of LECCIONES) {
      const lista = videosDeLeccion(l);
      expect(new Set(lista.map((v) => v.id)).size, l.id).toBe(lista.length);
      expect(lista.length, l.id).toBeLessThanOrEqual(4);
      for (const v of lista) {
        const porJugada = l.escenaId ? (v.jugadas ?? []).includes(l.escenaId) : false;
        const porEjercicio = v.ejercicios.some((e) => l.ejercicios.includes(e));
        expect(porJugada || porEjercicio, `${l.id} → ${v.id}`).toBe(true);
        expect(v.estado).toBe("integrado");
      }
    }
    // Al menos una de cada cuatro lecciones ya tiene vídeo relacionado.
    expect(LECCIONES.filter((l) => videosDeLeccion(l).length > 0).length).toBeGreaterThanOrEqual(Math.ceil(LECCIONES.length / 4));
  });

  it("la relación es simétrica: si una lección muestra un vídeo, el vídeo enlaza a esa lección", () => {
    for (const l of LECCIONES) for (const v of videosDeLeccion(l, 99)) expect(leccionesDeVideo(v).map((x) => x.id), `${v.id} ↔ ${l.id}`).toContain(l.id);
  });

  it("filtra por bloque, nivel, modalidad, idioma y texto sin acentos", () => {
    const todos = videosIntegrados();
    expect(filtrarVideos(todos, {})).toHaveLength(todos.length);
    const porteros = filtrarVideos(todos, { bloque: "portero" });
    expect(porteros.length).toBeGreaterThan(0);
    expect(porteros.every((v) => clasificacionDe(v)?.bloque === "portero")).toBe(true);
    // Lote 109: los enlaces son de FIFA, The FA y TikTok; ninguno de YouTube.
    // Lote 124: y los de YouTube cuyo titular bloquea la inserción.
    expect(filtrarVideos(todos, { modalidad: "enlace" }).every((v) => ["fifa-training-centre", "the-fa", "tiktok"].includes(v.plataforma) || v.bloqueoInsercion)).toBe(true);
    // Lote 113: cuatro vídeos más en portugués (BR FUTSAL, Falcão y Filó).
    expect(filtrarVideos(todos, { idioma: "pt" }).map((v) => v.id).sort()).toEqual(["yt-3tnBwiZ41vg", "yt-C3ElUhNr0DU", "yt-SLfGgFWt1yY", "yt-W5vTzDNARx4", "yt-pyEp2yCQJg0"].sort());
    expect(filtrarVideos(todos, { idioma: "pt" }).every((v) => v.idioma === "pt")).toBe(true);
    expect(filtrarVideos(todos, { texto: "pivot" }).length).toBeGreaterThanOrEqual(3);
    expect(filtrarVideos(todos, { texto: "PÍVOT" })).toEqual(filtrarVideos(todos, { texto: "pivot" }));
    expect(filtrarVideos(todos, { texto: "palabra-que-no-existe" })).toEqual([]);
  });

  it("ordena de iniciación a avanzado; a igual nivel, por bloque y, dentro del bloque, del más corto al más largo", () => {
    const orden = ordenarVideos(videosIntegrados());
    const rango = { iniciacion: 0, intermedio: 1, avanzado: 2 } as const;
    const bloque = Object.fromEntries(BLOQUES_VIDEO.map((b, i) => [b.id, i]));
    for (let i = 1; i < orden.length; i++) {
      const a = clasificacionDe(orden[i - 1])!;
      const b = clasificacionDe(orden[i])!;
      expect(rango[a.nivel]).toBeLessThanOrEqual(rango[b.nivel]);
      if (a.nivel !== b.nivel) continue;
      expect(bloque[a.bloque]).toBeLessThanOrEqual(bloque[b.bloque]);
      if (a.bloque === b.bloque) expect(orden[i - 1].duracionSegundos ?? Infinity).toBeLessThanOrEqual(orden[i].duracionSegundos ?? Infinity);
    }
    // La primera página (10 tarjetas) no son solo las partes del calentamiento «11+»: empieza por la técnica.
    expect(clasificacionDe(orden[0])!.bloque).toBe("tecnica");
    expect(orden.slice(0, 10).filter((v) => clasificacionDe(v)!.bloque === "fisico").length).toBeLessThan(5);
  });

  // Lote 110: el manifiesto entero (87 anteriores y 45 nuevos) se volvió a comprobar el 2026-12-13; lote 113: los 140, el 2026-12-14.
  it("lote 109/110: todo el manifiesto se volvió a comprobar el mismo día y el portero-jugador llega a su lección", () => {
    // Externos, comprobados el 2026-12-14; los locales (lotes 120 y 121) y los externos nuevos del lote 121, el 2026-12-15.
    const lote121 = new Set(["GuDv31ql0oo", "iqpHgeGxo40", "cXU7vs_jepY", "8NMpYB6YeX0", "q5QVVnrVuXI", "bxBuV0EOh5w", "muYmJuqr4j0", "WRzv31ikZOs", "GtTN6xrcTSo", "ltrY1K8YbEA"].map((id) => `yt-${id}`));
    // Lote 122: los recursos nuevos, el 2026-12-16.
    // Lote 124: las alternativas nuevas y los bloqueados (vueltos a comprobar en el reproductor insertado), el 2026-12-16.
    const fecha = (v: (typeof VIDEOS)[number]) => (LOTE_122.has(v.id) || LOTE_124.has(v.id) || v.bloqueoInsercion || v.id === "local-futsal-ala-funciones-3-1" ? "2026-12-16" : v.modalidad === "local" || lote121.has(v.id) ? "2026-12-15" : "2026-12-14");
    expect(VIDEOS.filter((v) => v.verificado !== fecha(v)).map((v) => v.id)).toEqual([]);
    const pj = VIDEOS.find((v) => v.id === "yt-4TJWi3H28-E")!;
    for (const l of leccionesDeVideo(pj)) expect(leccionPorId(l.id)).toBeDefined();
  });

  it("lote 109: el buscador encuentra por plataforma y los filtros de bloque, nivel y modalidad suman el total", () => {
    const todos = videosIntegrados();
    const tiktok = filtrarVideos(todos, { texto: "tiktok" });
    expect(tiktok.length).toBeGreaterThanOrEqual(5);
    expect(tiktok.every((v) => v.plataforma === "tiktok")).toBe(true);
    expect(filtrarVideos(todos, { texto: "the fa" }).filter((v) => v.plataforma === "the-fa").length).toBeGreaterThanOrEqual(8);
    const suma = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
    expect(suma(BLOQUES_VIDEO.map((b) => filtrarVideos(todos, { bloque: b.id }).length))).toBe(todos.length);
    expect(suma((["iniciacion", "intermedio", "avanzado"] as const).map((n) => filtrarVideos(todos, { nivel: n }).length))).toBe(todos.length);
    expect(suma((["insercion", "enlace", "local"] as const).map((m) => filtrarVideos(todos, { modalidad: m }).length))).toBe(todos.length);
  });

  it("lote 109: la lección «Pasa a la pierna que toca», que no tenía vídeo, ya lo tiene, y se mantiene el máximo por lección", () => {
    expect(videosDeLeccion(leccionPorId("pase-a-la-pierna")!).length).toBeGreaterThan(0);
    // «Gestionar el final» es de reglamento: sigue sin vídeo (ningún recurso nuevo se cuela por un ejercicio compartido).
    expect(videosDeLeccion(leccionPorId("gestionar-el-final")!)).toEqual([]);
    for (const l of LECCIONES) expect(videosDeLeccion(l).length, l.id).toBeLessThanOrEqual(4);
  });
});
