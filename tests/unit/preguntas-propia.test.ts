import { describe, expect, it } from "vitest";
import { SUGERENCIAS_INICIALES } from "@/domain/asistente";
import { PREGUNTAS, alAzar, buscarPreguntas, recomendadas, recuentoPorArea, relacionadas, subcategorias } from "@/domain/preguntas-propia";
import { buscarSaber, esFuerte, fichaSaber, normalizarSaber } from "@/domain/saber";
import { AREAS_SABER } from "@/domain/saber-tipos";

/** Expansión de la IA propia (2026-12-17): biblioteca de preguntas predeterminadas. */
describe("biblioteca de preguntas", () => {
  it("tiene entre 300 y 500 preguntas, sin repetir, en todas las categorías", () => {
    expect(PREGUNTAS.length).toBeGreaterThanOrEqual(300);
    expect(PREGUNTAS.length).toBeLessThanOrEqual(500);
    expect(new Set(PREGUNTAS.map((p) => normalizarSaber(p.texto))).size).toBe(PREGUNTAS.length);
    expect(new Set(PREGUNTAS.map((p) => p.id)).size).toBe(PREGUNTAS.length);
    const r = recuentoPorArea();
    for (const a of AREAS_SABER) expect(r[a.id], a.id).toBeGreaterThanOrEqual(5);
  });

  it("cada pregunta tiene categoría, subcategoría, objetivo y etiquetas, y su ficha existe", () => {
    for (const p of PREGUNTAS) {
      expect(p.sub && p.objetivo && p.etiquetas.length, p.texto).toBeTruthy();
      expect(fichaSaber(p.ficha), p.texto).toBeDefined();
    }
  });

  it("cada pregunta lleva, con la búsqueda real, a su propia ficha", () => {
    const mal = PREGUNTAS.filter((p) => {
      const [c] = buscarSaber(p.texto, 1);
      return c?.ficha.id !== p.ficha || !esFuerte(c);
    }).map((p) => `${p.texto} → ${buscarSaber(p.texto, 1)[0]?.ficha.id}`);
    expect(mal).toEqual([]);
  });

  it("conserva las sugerencias de siempre que tienen ficha", () => {
    const textos = new Set(PREGUNTAS.map((p) => p.texto));
    expect(SUGERENCIAS_INICIALES.filter((s) => textos.has(s)).length).toBeGreaterThan(0);
  });

  it("busca sin acentos, filtra por categoría y da subcategorías", () => {
    expect(buscarPreguntas("pivot").length).toBeGreaterThan(3);
    expect(buscarPreguntas("pívot").length).toBe(buscarPreguntas("pivot").length);
    expect(buscarPreguntas("", "porteros").every((p) => p.area === "porteros")).toBe(true);
    expect(buscarPreguntas("zzzz")).toEqual([]);
    expect(subcategorias("tactica").length).toBeGreaterThan(3);
  });

  it("relacionadas, recomendadas y al azar", () => {
    const rel = relacionadas("guia:pos-pivot", ["¿Qué hace un buen pívot?"]);
    expect(rel.length).toBeGreaterThan(0);
    expect(rel.map((p) => p.texto)).not.toContain("¿Qué hace un buen pívot?");
    expect(recomendadas({ posicion: "pivot", nivel: "intermedio" }).some((p) => /pivot/i.test(normalizarSaber(p.texto + p.etiquetas.join(" "))))).toBe(true);
    expect(recomendadas(null).length).toBeGreaterThan(3);
    expect(alAzar(() => 0)).toBe(PREGUNTAS[0]);
    expect(alAzar(() => 0.9999, "historia").area).toBe("historia");
  });
});
