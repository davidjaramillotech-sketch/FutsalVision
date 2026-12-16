import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { ESCENAS } from "@/domain/escenas";
import { LECCIONES } from "@/domain/lecciones";
import { VIDEOS } from "@/domain/videos";
import { clasificacionDe, videosDeLeccion, videosIntegrados } from "@/domain/videoteca";

/** Lote 110: 45 vídeos nuevos para ejercicios y jugadas que no tenían ninguno. */
const IDS_110 = [
  "siJcgZzQAoI", "TnopVf6skKA", "dKsjSQ3ICzs", "umsyKz_zAlk", "IIeZ_Kbf-vg", "UAqifUL3gKw", "zAfsPt4nPD4", "PYOMxVeVbSk",
  "9XvnbiSCRII", "gYufcG9Tbv4", "u5-HcEuaQIw", "kZETEl8f9A0", "_EvCoG4DQ-0", "sbTmK4Ju_2o", "81RwxAkBNBw", "XdaWbUyo-lU",
  "oXeFSkwqcfk", "9I91nnjDqrU", "WWDAUXx9H5g", "_wnjuNRjfTM", "hvihHzJUaKI", "YJXzl130S28", "mGwzgcbmzFk", "WT1xKC8I9lk",
  "SX4bvVi_DzA", "JmLqqiLcUZ8", "po5MWI5vpts", "D1CeyfvT7QQ", "222MKZX4mA4", "vdFfYVp5bhc", "X1Hd2nyEzF4", "_IWT-pWSDdQ",
  "ue1GHuv826s", "h-Zdk8hBKVM", "rD8B1XnK-fI", "ZuddTLknWXY", "rPugh9vf9Hg", "-qLxW9S1CoM", "q_4OC5tUCro", "ougbplWKXYM",
  "GFS-DzHk_nQ", "Ot6EsGs1Wj8", "VNdqiNQyG8Q", "4YdMfn-OiT8", "CUDKXcI5X1o",
];

describe("vídeos del lote 110", () => {
  const nuevos = IDS_110.map((id) => VIDEOS.find((v) => v.idPlataforma === id));

  it("están todos, una sola vez, como vídeos de YouTube insertables y comprobados de nuevo el 2026-12-14 (lote 113)", () => {
    expect(IDS_110).toHaveLength(45);
    expect(nuevos.filter(Boolean)).toHaveLength(45);
    for (const [i, v] of nuevos.entries()) {
      expect(v, IDS_110[i]).toBeDefined();
      expect(VIDEOS.filter((x) => x.idPlataforma === IDS_110[i]).length, IDS_110[i]).toBe(1);
      // Lote 124: salvo los que su titular bloquea en el reproductor insertado (enlace, comprobado el 2026-12-16).
      expect(v!.modalidad).toBe(v!.bloqueoInsercion ? "enlace" : "insercion");
      expect(v!.estado).toBe("integrado");
      expect(v!.verificado).toBe(v!.bloqueoInsercion ? "2026-12-16" : "2026-12-14");
      expect(v!.duracionSegundos, v!.id).toBeGreaterThan(0);
      expect(v!.correspondencia, v!.id).toBe("tema");
      expect(v!.queVer.length, v!.id).toBeGreaterThan(30);
      expect(clasificacionDe(v!), v!.id).toBeDefined();
    }
  });

  it("acompañan a ejercicios o jugadas que existen", () => {
    const ej = new Set(EJERCICIOS.map((e) => e.id));
    const ju = new Set(ESCENAS.map((e) => e.id));
    for (const v of nuevos) {
      expect(v!.ejercicios.length + (v!.jugadas ?? []).length, v!.id).toBeGreaterThan(0);
      for (const id of v!.ejercicios) expect(ej.has(id), `${v!.id} → ${id}`).toBe(true);
      for (const id of v!.jugadas ?? []) expect(ju.has(id), `${v!.id} → ${id}`).toBe(true);
    }
  });

  it("«Gestionar el final» (reglamento) sigue sin vídeo y las demás lecciones tienen alguno", () => {
    const sin = LECCIONES.filter((l) => videosDeLeccion(l).length === 0).map((l) => l.id);
    expect(sin).toEqual(["gestionar-el-final"]);
  });

  it("los que no son de futsal lo dicen en «Qué mirar»", () => {
    for (const id of ["ougbplWKXYM", "GFS-DzHk_nQ", "Ot6EsGs1Wj8"]) expect(VIDEOS.find((v) => v.idPlataforma === id)!.queVer, id).toMatch(/no (es|de) .*futsal|No es específico de futsal|no de futsal/i);
  });

  it("la videoteca los muestra: 216 recursos en total (8 más del lote 113, 2 locales del lote 120, 5 locales y 10 externos del 121; en el 122, 3 locales de partido pasan a inserción)", () => {
    expect(videosIntegrados().length).toBe(216);
  });
});
