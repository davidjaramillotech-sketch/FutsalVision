import { describe, expect, it } from "vitest";
import { registrarRespuesta, type ProgresoAprendizaje } from "@/domain/aprendizaje";
import { LECCIONES, PRERREQUISITOS, leccionPorId } from "@/domain/lecciones";
import { PREGUNTAS_INICIALES, evaluarPrueba } from "@/domain/prueba-inicial";
import { RUTAS_APRENDIZAJE, progresoDeRuta, rutaPorId, rutasDeLeccion } from "@/domain/rutas";
import type { RegistroSesion } from "@/domain/types";

const HOY = "2026-12-05";

describe("rutas de aprendizaje", () => {
  it("solo usa lecciones que existen, sin repetirlas dentro de una ruta", () => {
    for (const r of RUTAS_APRENDIZAJE) {
      expect(r.lecciones.length, r.id).toBeGreaterThanOrEqual(4);
      expect(new Set(r.lecciones).size, r.id).toBe(r.lecciones.length);
      for (const id of r.lecciones) expect(leccionPorId(id), `${r.id}: ${id}`).toBeDefined();
    }
    expect(new Set(RUTAS_APRENDIZAJE.map((r) => r.id)).size).toBe(RUTAS_APRENDIZAJE.length);
  });

  it("ninguna lección queda fuera de las rutas", () => {
    for (const l of LECCIONES) expect(rutasDeLeccion(l.id).length, l.id).toBeGreaterThan(0);
  });

  it("dentro de una ruta, lo que conviene ver antes va antes", () => {
    for (const r of RUTAS_APRENDIZAJE) {
      r.lecciones.forEach((id, i) => {
        for (const previa of PRERREQUISITOS[id] ?? []) {
          const j = r.lecciones.indexOf(previa);
          if (j >= 0) expect(j, `${r.id}: ${previa} antes de ${id}`).toBeLessThan(i);
        }
      });
    }
  });

  it("la ruta desde cero solo tiene lecciones de principiante", () => {
    for (const id of rutaPorId("desde-cero")!.lecciones) expect(leccionPorId(id)!.nivel, id).toBe("principiante");
  });

  it("sin progreso propone la primera lección", () => {
    const ruta = rutaPorId("defender")!;
    const p = progresoDeRuta(ruta, undefined, [], HOY);
    expect(p).toMatchObject({ total: ruta.lecciones.length, respondidas: 0, practicadas: 0 });
    expect(p.siguiente?.leccion.id).toBe(ruta.lecciones[0]);
    expect(p.siguiente?.estado).toBe("nueva");
  });

  it("primero lo fallado, y una lección fallada no cuenta como respondida", () => {
    const ruta = rutaPorId("defender")!;
    let a: ProgresoAprendizaje | undefined = registrarRespuesta(undefined, ruta.lecciones[0], true, HOY);
    a = registrarRespuesta(a, ruta.lecciones[2], false, HOY);
    const p = progresoDeRuta(ruta, a, [], HOY);
    expect(p.respondidas).toBe(1);
    expect(p.siguiente).toMatchObject({ estado: "repasar" });
    expect(p.siguiente?.leccion.id).toBe(ruta.lecciones[2]);
  });

  it("cuenta como practicada cuando hay una sesión posterior con su ejercicio", () => {
    const ruta = rutaPorId("defender")!;
    const primera = leccionPorId(ruta.lecciones[0])!;
    const a = registrarRespuesta(undefined, primera.id, true, HOY);
    const registro = { fecha: HOY, items: [{ ejercicioId: primera.ejercicios[0], series: [{ hecho: true }] }] } as unknown as RegistroSesion;
    const p = progresoDeRuta(ruta, a, [registro], HOY);
    expect(p).toMatchObject({ respondidas: 1, practicadas: 1 });
    expect(p.siguiente?.leccion.id).toBe(ruta.lecciones[1]);
  });
});

describe("prueba inicial", () => {
  const todas = (acierta: (id: string) => boolean) => Object.fromEntries(PREGUNTAS_INICIALES.map((q) => [q.leccionId, acierta(q.leccionId)]));

  it("pregunta por lecciones que existen y pertenecen a la ruta que miden", () => {
    expect(PREGUNTAS_INICIALES.length).toBeGreaterThanOrEqual(8);
    expect(PREGUNTAS_INICIALES.length).toBeLessThanOrEqual(12);
    for (const q of PREGUNTAS_INICIALES) expect(rutaPorId(q.rutaId)!.lecciones, q.leccionId).toContain(q.leccionId);
  });

  it("si fallan las bases propone empezar desde cero", () => {
    const r = evaluarPrueba(todas(() => false), "ala");
    expect(r.ruta.id).toBe("desde-cero");
    expect(r.aciertos).toBe(0);
    expect(r.repasar).toHaveLength(PREGUNTAS_INICIALES.length);
  });

  it("con las bases bien propone el área con más fallos", () => {
    const r = evaluarPrueba(todas((id) => id !== "presionar-y-cubrir" && id !== "temporizar"), "ala");
    expect(r.ruta.id).toBe("defender");
    expect(r.repasar.map((l) => l.id)).toEqual(["presionar-y-cubrir", "temporizar"]);
  });

  it("con todo bien no manda a repetir las bases", () => {
    const r = evaluarPrueba(todas(() => true), "ala");
    expect(r.ruta.id).not.toBe("desde-cero");
    expect(r.repasar).toEqual([]);
    expect(r.aciertos).toBe(PREGUNTAS_INICIALES.length);
  });

  it("al portero le añade su ruta", () => {
    expect(evaluarPrueba(todas(() => true), "portero").ademas?.id).toBe("portero");
    expect(evaluarPrueba(todas(() => true), "ala").ademas).toBeUndefined();
  });

  it("una pregunta sin responder cuenta como fallada", () => {
    const r = evaluarPrueba({}, "ala");
    expect(r.aciertos).toBe(0);
    expect(r.total).toBe(PREGUNTAS_INICIALES.length);
  });
});
