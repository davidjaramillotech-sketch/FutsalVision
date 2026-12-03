import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { ejercicioPorId } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { FUENTES } from "@/domain/fuentes";
import { FUNDAMENTOS } from "@/domain/fundamentos";
import {
  LECCIONES, NIVELES_LECCION, NOMBRE_TEMA_LECCION, leccionPorId, leccionesDeEjercicio, leccionesDeFundamento, opcionesEnOrden,
  siguienteLeccion,
} from "@/domain/lecciones";

describe("microlecciones: cada una es una experiencia completa", () => {
  it("hay lecciones de los cuatro niveles y de los ocho temas, con ids únicos", () => {
    expect(new Set(LECCIONES.map((l) => l.id)).size).toBe(LECCIONES.length);
    for (const n of NIVELES_LECCION) expect(LECCIONES.filter((l) => l.nivel === n.id).length, n.id).toBeGreaterThanOrEqual(3);
    for (const t of Object.keys(NOMBRE_TEMA_LECCION)) expect(LECCIONES.some((l) => l.tema === t), t).toBe(true);
  });

  it("van ordenadas por nivel, de principiante a experto", () => {
    const orden = NIVELES_LECCION.map((n) => n.id);
    const posiciones = LECCIONES.map((l) => orden.indexOf(l.nivel));
    expect(posiciones).toEqual([...posiciones].sort((a, b) => a - b));
  });

  it.each(LECCIONES.map((l) => [l.id, l] as const))("%s tiene objetivo, explicación, ejemplo, errores, práctica, pregunta y relaciones que existen", (_id, l) => {
    expect(l.objetivo.length).toBeGreaterThan(20);
    expect(l.explicacion.length).toBeGreaterThanOrEqual(2);
    expect(l.ejemplo.length).toBeGreaterThan(20);
    expect(l.errores.length).toBeGreaterThanOrEqual(2);
    expect(l.ejercicios.length).toBeGreaterThanOrEqual(1);
    for (const e of l.ejercicios) expect(ejercicioPorId(e), `${l.id} → ${e}`).toBeDefined();
    expect(l.relacionadas.length).toBeGreaterThanOrEqual(1);
    for (const r of l.relacionadas) {
      expect(leccionPorId(r), `${l.id} → ${r}`).toBeDefined();
      expect(r).not.toBe(l.id);
    }
    expect(l.escenaId && l.demoId, "como mucho una demostración").toBeFalsy();
    if (l.escenaId) expect(escenaPorId(l.escenaId), l.escenaId).toBeDefined();
    if (l.demoId) expect(demoPorId(l.demoId), l.demoId).toBeDefined();
  });

  it.each(LECCIONES.map((l) => [l.id, l] as const))("%s: la pregunta tiene una sola respuesta correcta y todas se razonan", (_id, l) => {
    const o = l.pregunta.opciones;
    expect(o.length).toBe(3);
    expect(o.filter((x) => x.correcta)).toHaveLength(1);
    expect(new Set(o.map((x) => x.texto)).size).toBe(o.length);
    for (const x of o) expect(x.explicacion.length).toBeGreaterThan(10);
    expect([...opcionesEnOrden(l)].sort((a, b) => a.texto.localeCompare(b.texto))).toEqual([...o].sort((a, b) => a.texto.localeCompare(b.texto)));
  });

  it("la respuesta correcta no cae siempre en el mismo sitio", () => {
    const sitios = LECCIONES.map((l) => opcionesEnOrden(l).findIndex((o) => o.correcta));
    for (const i of [0, 1, 2]) expect(sitios.filter((s) => s === i).length, `posición ${i}`).toBeGreaterThanOrEqual(3);
  });

  it("las fuentes existen y ninguna afirma evidencia sin citarla; las reglas citan el reglamento", () => {
    for (const l of LECCIONES) {
      for (const f of l.fuentes) expect(FUENTES[f], `${l.id} cita ${f}`).toBeDefined();
      if (l.nivelEvidencia === "E") expect(l.fuentes.length, l.id).toBeGreaterThan(0);
      if (l.tema === "reglas") expect(l.fuentes, l.id).toContain("S24");
    }
  });

  it("se puede ir de la ficha de un ejercicio y de un fundamento a sus lecciones", () => {
    expect(leccionesDeEjercicio("tac-cobertura").map((l) => l.id)).toContain("presionar-y-cubrir");
    expect(leccionesDeEjercicio("no-existe")).toEqual([]);
    for (const f of FUNDAMENTOS.filter((x) => x.id !== "fisico")) expect(leccionesDeFundamento(f.id).length, f.id).toBeGreaterThan(0);
    // Bajo «Tiro» solo lo que trata de finalizar; portero-jugador también es cosa del portero.
    expect(leccionesDeFundamento("tiro").map((l) => l.id)).toEqual(["elegir-remate", "segundo-palo"]);
    expect(leccionesDeFundamento("portero").map((l) => l.id)).toContain("portero-jugador");
  });

  it("la lección siguiente recorre todas hasta la última", () => {
    let actual: string | undefined = LECCIONES[0].id;
    const vistas: string[] = [];
    while (actual) {
      vistas.push(actual);
      actual = siguienteLeccion(actual)?.id;
    }
    expect(vistas).toEqual(LECCIONES.map((l) => l.id));
    expect(siguienteLeccion("no-existe")).toBeUndefined();
  });
});
