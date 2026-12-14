import { describe, expect, it } from "vitest";
import { responder, type ContextoAsistente } from "@/domain/asistente";
import { LECCIONES } from "@/domain/lecciones";
import { SITUACIONES } from "@/domain/decisiones";

/** Lote 111: posiciones, por dónde empezar, paradas del portero y los conceptos nuevos. */
const ctx: ContextoAsistente = { perfil: null, plan: null, registros: [], evaluaciones: [], aprendizaje: undefined, hoy: "2026-12-14" };
const r = (q: string) => responder(q, ctx);
const hrefs = (q: string) => r(q).bloques.flatMap((b) => b.enlaces.map((e) => e.href));

describe("entrenador propio (lote 111)", () => {
  it("explica cada posición con su ruta y lecciones que existen", () => {
    for (const [q, ruta] of [["¿cómo juega el cierre?", "cierre"], ["¿qué hace el pívot?", "pivot"], ["funciones del ala", "ala"], ["¿qué hace el portero?", "portero"]] as const) {
      expect(hrefs(q), q).toContain(`/rutas#ruta-${ruta}`);
      for (const h of hrefs(q).filter((x) => x.startsWith("/lecciones/"))) expect(LECCIONES.some((l) => `/lecciones/${l.id}` === h), h).toBe(true);
    }
    expect(r("¿cómo juega el cierre?").texto[0]).toMatch(/último jugador de campo/);
  });

  it("no quita su respuesta a las preguntas concretas de una posición", () => {
    expect(r("¿qué hace el portero en el portero-jugador?").texto.join(" ")).toMatch(/quinto jugador de campo/);
    expect(r("quiero jugar de pivot").tipo).toBe("ruta");
  });

  it("desde cero lleva a la primera lección de la ruta de principiante y a la prueba inicial", () => {
    for (const q of ["¿qué lección hago primero?", "empiezo desde cero", "nunca he jugado"]) {
      expect(hrefs(q), q).toContain("/lecciones/perfil-corporal");
      expect(hrefs(q), q).toContain("/prueba-inicial");
    }
  });

  it("parar un tiro lleva a las figuras del portero y a las situaciones de portero; desde cerca, primero la cruz", () => {
    const cerca = hrefs("¿cómo paro un tiro desde muy cerca?");
    expect(cerca).toContain("/conceptos#figuras-portero");
    expect(cerca.find((h) => h.includes("situacion="))).toContain("decide-portero-cruz");
    for (const h of hrefs("¿cómo parar un remate?").filter((x) => x.includes("situacion="))) {
      expect(SITUACIONES.some((s) => h.endsWith(encodeURIComponent(s.id))), h).toBe(true);
    }
  });

  it("bloqueo y pantalla llevan al concepto nuevo", () => {
    for (const q of ["¿qué es un bloqueo?", "¿qué es una pantalla?"]) expect(hrefs(q), q).toContain("/conceptos#bloqueo-pantalla");
  });
});

describe("entrenador propio: temas concretos (lote 115)", () => {
  it("cada pregunta lleva a su lección, ejercicios y situación, no a un concepto que solo comparte una palabra", () => {
    const casos: [string, string, string][] = [
      ["¿cómo protejo el balón?", "/lecciones/pivot-proteger-girar", "/biblioteca/hab-proteccion-espaldas-puertas"],
      ["¿a qué pie paso al pívot?", "/lecciones/pase-a-la-pierna", "/cancha?situacion=decide-pase-pierna"],
      ["¿cómo controlo un balón alto?", "/biblioteca/hab-control-aereo-pared", "/biblioteca/tiro-control-pecho-y-tiro"],
      ["¿cómo se defiende un saque de banda?", "/cancha?jugada=defender-banda-pantalla", "/conceptos#bloqueo-pantalla"],
      ["¿cómo defender una pantalla?", "/cancha?jugada=defender-banda-pantalla", "/biblioteca/def-cambio-marca"],
    ];
    for (const [q, a, b] of casos) {
      expect(hrefs(q), q).toContain(a);
      expect(hrefs(q), q).toContain(b);
    }
    expect(r("¿cómo protejo el balón?").texto.join(" ")).not.toMatch(/^El balón: Más pequeño/);
    expect(r("¿cómo se defiende un saque de banda?").texto.join(" ")).not.toMatch(/no tiene todavía una jugada/);
  });

  it("no captura preguntas que ya tenían su respuesta", () => {
    expect(r("ejercicios de protección").tipo).toBe("ejercicios");
    expect(r("¿qué es una pantalla?").texto.join(" ")).toMatch(/Bloqueo o pantalla/);
    expect(r("¿qué hace el portero en el portero-jugador?").texto.join(" ")).toMatch(/quinto jugador de campo/);
  });
});
