import { describe, expect, it } from "vitest";
import { registrarRespuesta } from "@/domain/aprendizaje";
import { LECCIONES, leccionPorId } from "@/domain/lecciones";
import { leccionesParaRepasar, tarjetasDeRepaso } from "@/domain/repaso";
import { rutaPorId } from "@/domain/rutas";
import { SENALES, senalesDe } from "@/domain/senales";

const HOY = "2026-12-05";

describe("señales de cada lección", () => {
  it("todas las lecciones tienen dos o tres, y no sobra ninguna", () => {
    for (const l of LECCIONES) {
      expect(senalesDe(l.id).length, l.id).toBeGreaterThanOrEqual(2);
      expect(senalesDe(l.id).length, l.id).toBeLessThanOrEqual(3);
    }
    for (const id of Object.keys(SENALES)) expect(leccionPorId(id), id).toBeDefined();
  });

  it("son frases completas, cortas y sin situaciones repetidas", () => {
    const todas = Object.values(SENALES).flat();
    for (const { si, haz } of todas) {
      for (const t of [si, haz]) {
        expect(t, t).toMatch(/[.?»]$/);
        expect(t.length, t).toBeLessThanOrEqual(110);
      }
    }
    expect(new Set(todas.map((x) => x.si)).size).toBe(todas.length);
  });
});

describe("repaso con tarjetas", () => {
  it("sin nada estudiado no inventa un repaso propio", () => {
    expect(leccionesParaRepasar(undefined, [], HOY)).toEqual([]);
  });

  it("pone primero lo fallado y después lo demás estudiado", () => {
    let a = registrarRespuesta(undefined, "perfil-corporal", true, HOY);
    a = registrarRespuesta(a, "la-pared", false, HOY);
    expect(leccionesParaRepasar(a, [], HOY).map((l) => l.id)).toEqual(["la-pared", "perfil-corporal"]);
  });

  it("intercala las lecciones: primero una tarjeta de cada una", () => {
    const lecciones = ["la-pared", "temporizar"].map((id) => leccionPorId(id)!);
    const t = tarjetasDeRepaso(lecciones);
    expect(t).toHaveLength(6);
    expect(t.slice(0, 4).map((x) => x.leccion.id)).toEqual(["la-pared", "temporizar", "la-pared", "temporizar"]);
  });

  it("como mucho 12 tarjetas, aunque la ruta sea larga", () => {
    const lecciones = rutaPorId("defender")!.lecciones.map((id) => leccionPorId(id)!);
    const t = tarjetasDeRepaso(lecciones);
    expect(t).toHaveLength(12);
    expect(new Set(t.map((x) => x.leccion.id)).size).toBe(lecciones.length);
  });
});
