import { GUIA_TACTICA } from "@/domain/guia-tactica";
import { readdirSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { FUENTES } from "@/domain/fuentes";
import { NOMBRE_PLATAFORMA, VIDEOS, duracionLegible, urlInsercion, videosDeEjercicio } from "@/domain/videos";

const IDS = new Set(EJERCICIOS.map((e) => e.id));

const GUIAS = new Set(GUIA_TACTICA.map((e) => e.id));
describe("manifiesto audiovisual (lotes 90–91)", () => {
  it("ids únicos y cada vídeo acompaña a ejercicios que existen", () => {
    expect(new Set(VIDEOS.map((v) => v.id)).size).toBe(VIDEOS.length);
    for (const v of VIDEOS) {
      // Lote 122: o una ficha de la guía táctica que exista (los tiros desde 10 metros no tienen ejercicio).
      expect(v.ejercicios.length + (v.jugadas?.length ?? 0) + (v.guias?.length ?? 0), v.id).toBeGreaterThan(0);
      for (const g of v.guias ?? []) expect(GUIAS.has(g), `${v.id} → ${g}`).toBe(true);
      for (const e of v.ejercicios) expect(IDS.has(e), `${v.id} → ${e}`).toBe(true);
      for (const j of v.jugadas ?? []) expect(escenaPorId(j), `${v.id} → ${j}`).toBeDefined();
    }
  });

  it("todo registro dice quién lo publica, con qué licencia, qué permiso lo respalda, cuándo se comprobó y sus restricciones", () => {
    for (const v of VIDEOS) {
      for (const campo of [v.titulo, v.autor, v.canal, v.licencia, v.evidenciaPermiso, v.atribucion, v.queVer]) expect(campo.trim().length, v.id).toBeGreaterThan(3);
      expect(v.verificado, v.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(v.restricciones.length, v.id).toBeGreaterThan(0);
      expect(v.url, v.id).toMatch(/^https:\/\//);
      if (v.plataforma === "youtube") {
        expect(v.urlCanal, v.id).toMatch(/^https:\/\/www\.youtube\.com\/@/);
        expect(v.duracionSegundos, v.id).toBeGreaterThan(0);
      }
    }
  });

  it("los de YouTube se insertan con el reproductor oficial sin cookies, nunca se alojan ni se descargan", () => {
    for (const v of VIDEOS.filter((x) => x.plataforma === "youtube")) {
      expect(v.modalidad, v.id).not.toBe("local");
      // Lote 124: si su titular bloquea la inserción, es un enlace y nunca se ofrece el reproductor.
      if (v.bloqueoInsercion) {
        expect(v.modalidad, v.id).toBe("enlace");
        expect(urlInsercion(v), v.id).toBeNull();
        continue;
      }
      expect(v.idPlataforma, v.id).toMatch(/^[\w-]{11}$/);
      // Lote 122: un fragmento de un programa largo empieza en su segundo, en el reproductor y en el enlace.
      const t = v.inicioSegundos;
      expect(v.url).toBe(`https://www.youtube.com/watch?v=${v.idPlataforma}${t ? `&t=${t}s` : ""}`);
      expect(urlInsercion(v)).toBe(`https://www.youtube-nocookie.com/embed/${v.idPlataforma}?rel=0${t ? `&start=${t}` : ""}`);
      if (t) expect(t, v.id).toBeLessThan(v.duracionSegundos!);
      expect(v.restricciones.join(" ")).toMatch(/No descargar/);
    }
  });

  it("no hay ningún vídeo alojado sin autorización: la carpeta de medios solo tiene los vídeos locales registrados (lote 120), todos con licencia libre", () => {
    const locales = VIDEOS.filter((v) => v.modalidad === "local");
    for (const v of locales) {
      expect(v.licencia, v.id).toMatch(/^(CC BY(-SA)? [234]\.\d|CC0|Dominio público)/);
      expect(v.archivo, v.id).toBeDefined();
    }
    const carpeta = "public/media";
    const archivos = existsSync(carpeta) ? readdirSync(carpeta, { recursive: true }).map(String) : [];
    expect(archivos.filter((a) => /\.(mp4|webm|mov|mkv)$/i.test(a)).map((a) => `/media/${a.replaceAll("\\", "/")}`).sort()).toEqual(locales.map((v) => v.archivo!.ruta).sort());
  });

  it("si el vídeo era ya una fuente, el registro apunta a la misma dirección que la fuente", () => {
    for (const v of VIDEOS.filter((x) => x.fuente && x.plataforma === "youtube")) {
      expect(FUENTES[v.fuente!], v.id).toBeDefined();
      expect(FUENTES[v.fuente!].url, v.id).toBe(v.url);
    }
  });

  it("ninguno se presenta como la demostración exacta del ejercicio sin haberlo revisado", () => {
    // Las imágenes no las ha revisado nadie del proyecto: hoy todos son «tema».
    expect(VIDEOS.filter((v) => v.correspondencia === "exacta")).toEqual([]);
  });

  it("la ficha solo muestra los integrados", () => {
    const conVideo = EJERCICIOS.filter((e) => videosDeEjercicio(e.id).length);
    expect(conVideo.length).toBeGreaterThanOrEqual(20);
    for (const e of conVideo) for (const v of videosDeEjercicio(e.id)) expect(v.estado).toBe("integrado");
    expect(videosDeEjercicio("no-existe")).toEqual([]);
  });

  it("duración legible", () => {
    expect(duracionLegible(76)).toBe("1 min 16 s");
    expect(duracionLegible(120)).toBe("2 min");
    expect(duracionLegible(45)).toBe("45 s");
  });

  it("lote 98: los del FIFA Training Centre solo se enlazan a la web oficial, nunca se insertan", () => {
    const ftc = VIDEOS.filter((v) => v.plataforma === "fifa-training-centre");
    expect(ftc.length).toBeGreaterThanOrEqual(6);
    for (const v of ftc) {
      expect(v.modalidad, v.id).toBe("enlace");
      expect(urlInsercion(v), v.id).toBeNull();
      expect(v.url, v.id).toMatch(/^https:\/\/www\.fifatrainingcentre\.com\/en\/practice\/futsal\/.+\.php$/);
      expect(v.restricciones.join(" "), v.id).toMatch(/Solo enlace/);
      if (v.fuente) expect(FUENTES[v.fuente], v.id).toBeDefined();
    }
  });

  it("lote 109: los de The FA solo enlazan la página oficial de la federación, nunca se insertan", () => {
    const fa = VIDEOS.filter((v) => v.plataforma === "the-fa");
    expect(fa.length).toBeGreaterThanOrEqual(8);
    for (const v of fa) {
      expect(v.modalidad, v.id).toBe("enlace");
      expect(urlInsercion(v), v.id).toBeNull();
      expect(v.url, v.id).toMatch(/^https:\/\/www\.thefa\.com\/bootroom\/resources\/coaching\/[a-z0-9-]+$/);
      expect(v.id, v.id).toBe(`fa-${v.url.split("/").at(-1)}`);
      expect(v.restricciones.join(" "), v.id).toMatch(/Solo enlace/);
      expect(v.autor, v.id).toMatch(/^The FA \(sesión de .+\)$/);
    }
  });

  it("lote 109: los de TikTok solo se enlazan, avisan de que pueden desaparecer y no se cargan hasta abrirlos fuera", () => {
    const tt = VIDEOS.filter((v) => v.plataforma === "tiktok");
    expect(tt.length).toBeGreaterThanOrEqual(5);
    for (const v of tt) {
      expect(v.modalidad, v.id).toBe("enlace");
      expect(urlInsercion(v), v.id).toBeNull();
      expect(v.puedeCaducar, v.id).toBe(true);
      expect(v.idPlataforma, v.id).toMatch(/^\d{19}$/);
      expect(v.id).toBe(`tt-${v.idPlataforma}`);
      expect(v.url, v.id).toMatch(new RegExp(`^https://www\\.tiktok\\.com/@[\\w.]+/video/${v.idPlataforma}$`));
      expect(v.urlCanal, v.id).toBe(v.url.replace(/\/video\/\d+$/, ""));
      expect(v.duracionSegundos, v.id).toBeGreaterThan(0);
      expect(v.restricciones.join(" "), v.id).toMatch(/puede dejar de estar disponible/);
    }
    // Solo las publicaciones de redes sociales se marcan como enlaces que pueden caducar.
    expect(VIDEOS.filter((v) => v.puedeCaducar && v.plataforma !== "tiktok")).toEqual([]);
  });

  it("lote 109: ninguna dirección repetida, toda plataforma tiene nombre visible y ningún vídeo externo se presenta como disponible sin conexión", () => {
    expect(new Set(VIDEOS.map((v) => v.url)).size).toBe(VIDEOS.length);
    for (const v of VIDEOS) {
      expect(NOMBRE_PLATAFORMA[v.plataforma], v.id).toBeTruthy();
      // Solo es local (se ve sin conexión) lo que la app aloja con licencia libre (lote 120); lo externo, nunca.
      if (v.modalidad === "local") expect(["propia", "wikimedia-commons"], v.id).toContain(v.plataforma);
      else expect(v.archivo, v.id).toBeUndefined();
      expect(v.restricciones.join(" "), v.id).toMatch(/conexión|reproductor oficial/);
    }
  });
});
