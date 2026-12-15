import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { VIDEOS, videosDeEjercicio } from "@/domain/videos";
import { clasificacionDe, filtrarVideos, leccionesDeVideo, videosDeLeccion, videosIntegrados } from "@/domain/videoteca";

/**
 * Lote 120: vídeos alojados por la app (modalidad `local`). Solo con licencia libre y atribución; el archivo real coincide
 * con el registro (tamaño y SHA-256, lo que también comprueba la app antes de guardarlo sin conexión); y no hay ningún
 * archivo de vídeo sin su registro.
 */
const LOCALES = VIDEOS.filter((v) => v.modalidad === "local");
const LICENCIAS_LIBRES = /^(CC BY(-SA)? [234]\.\d|CC0|Dominio público)/;

describe("vídeos locales (lote 120)", () => {
  it("hay vídeos locales y todos son de Wikimedia Commons con licencia libre, atribución y la modificación declarada", () => {
    expect(LOCALES.length).toBeGreaterThan(0);
    for (const v of LOCALES) {
      expect(v.plataforma, v.id).toBe("wikimedia-commons");
      expect(v.licencia, v.id).toMatch(LICENCIAS_LIBRES);
      expect(v.licenciaUrl, v.id).toMatch(/^https:\/\/(creativecommons\.org|commons\.wikimedia\.org)\//);
      expect(v.url, v.id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(v.atribucion, v.id).toContain(v.autor);
      expect(v.modificacion, v.id).toMatch(/convertido/i);
      expect(v.restricciones.join(" "), v.id).toMatch(/conexión/);
    }
  });

  it("el archivo existe y coincide con su registro (tamaño, huella, formato), con póster y subtítulos", () => {
    for (const v of LOCALES) {
      const a = v.archivo!;
      expect(a.ruta, v.id).toMatch(/^\/media\/[a-z0-9-]+\.mp4$/);
      const ruta = `public${a.ruta}`;
      expect(existsSync(ruta), ruta).toBe(true);
      const datos = readFileSync(ruta);
      expect(datos.length, v.id).toBe(a.bytes);
      expect(createHash("sha256").update(datos).digest("hex"), v.id).toBe(a.sha256);
      // Contenedor MP4 con el índice al principio (faststart): empieza a verse antes de descargarse entero.
      expect(datos.subarray(4, 8).toString("latin1"), v.id).toBe("ftyp");
      expect(datos.subarray(0, 4096).includes(Buffer.from("moov")), `${v.id}: faststart`).toBe(true);
      expect(a.bytes, `${v.id}: archivo ligero`).toBeLessThan(15e6);
      for (const extra of [a.poster, a.subtitulos]) {
        expect(extra, v.id).toBeTruthy();
        expect(existsSync(`public${extra}`), extra).toBe(true);
      }
      expect(readFileSync(`public${a.subtitulos}`, "utf8").startsWith("WEBVTT"), v.id).toBe(true);
    }
  });

  it("no hay ningún vídeo en public sin su registro (nada se aloja sin licencia comprobada)", () => {
    const listar = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(`${d}/${n}`).isDirectory() ? listar(`${d}/${n}`) : [`${d}/${n}`]));
    const videos = listar("public").filter((f) => /\.(mp4|webm|mov|mkv|ogv)$/i.test(f)).map((f) => f.replace(/^public/, ""));
    expect(videos.sort()).toEqual(LOCALES.map((v) => v.archivo!.ruta).sort());
  });

  it("cada vídeo local se relaciona con ejercicios o jugadas que existen, tiene clasificación y aparece en su ficha", () => {
    const ids = new Set(EJERCICIOS.map((e) => e.id));
    for (const v of LOCALES) {
      expect(clasificacionDe(v), v.id).toBeDefined();
      for (const e of v.ejercicios) {
        expect(ids.has(e), `${v.id} → ${e}`).toBe(true);
        expect(videosDeEjercicio(e).map((x) => x.id), e).toContain(v.id);
      }
      for (const j of v.jugadas ?? []) expect(escenaPorId(j), `${v.id} → ${j}`).toBeDefined();
    }
  });

  it("la videoteca los encuentra con el filtro «también sin conexión» y no repite ningún archivo", () => {
    expect(filtrarVideos(videosIntegrados(), { modalidad: "local" }).map((v) => v.id).sort()).toEqual(LOCALES.map((v) => v.id).sort());
    expect(new Set(LOCALES.map((v) => v.archivo!.sha256)).size).toBe(LOCALES.length);
  });

  it("las lecciones que estudian lo mismo los muestran primero (se ven sin conexión), dentro de su máximo de tres", () => {
    for (const v of LOCALES)
      for (const l of leccionesDeVideo(v)) expect(videosDeLeccion(l, 3).map((x) => x.id), `${v.id} en ${l.id}`).toContain(v.id);
  });
});
