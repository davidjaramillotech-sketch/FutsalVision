import { describe, expect, it } from "vitest";
import { SISTEMA_ENTRENADOR, recuperarContexto } from "@/domain/entrenador-servicio";

/** Lote 63: lo que el servicio entrega al modelo para preguntas de posición, de aprendizaje y de comparación. */
const docs = (texto: string, anterior?: string) =>
  recuperarContexto([...(anterior ? [{ rol: "usuario" as const, texto: anterior }, { rol: "entrenador" as const, texto: "…" }] : []), { rol: "usuario", texto }]);
const hrefs = (texto: string, anterior?: string) => docs(texto, anterior).map((d) => d.href);

describe("recuperación del entrenador: posiciones, rutas y diferencias con el fútbol 11", () => {
  it("«Quiero aprender a jugar de pívot» empieza por la ruta del pívot y trae lecciones, cancha y ejercicios del pívot", () => {
    const d = docs("Quiero aprender a jugar de pívot");
    expect(d[0].href).toBe("/rutas#ruta-pivot");
    const tipos = new Set(d.map((x) => x.tipo));
    for (const t of ["ruta", "leccion", "jugada", "ejercicio"] as const) expect(tipos, t).toContain(t);
  });

  it.each([
    ["Soy cierre, ¿qué debo mejorar?", "/rutas#ruta-cierre"],
    ["Juego de ala y quiero mejorar", "/rutas#ruta-ala"],
    ["Soy arquero, ¿por dónde empiezo?", "/rutas#ruta-portero"],
    ["Empiezo desde cero, nunca he jugado", "/rutas#ruta-desde-cero"],
  ])("«%s» ofrece primero %s", (q, ruta) => {
    expect(hrefs(q)[0]).toBe(ruta);
  });

  it("un portero que quiere mejorar sus salidas recibe material de portero, no la salida de presión de los jugadores de campo", () => {
    const d = docs("Soy portero y quiero mejorar las salidas");
    const ejercicios = d.filter((x) => x.tipo === "ejercicio");
    expect(ejercicios.length).toBeGreaterThan(0);
    for (const e of ejercicios) expect(e.titulo + e.resumen, e.id).toMatch(/portero|porter|arquero|guardameta|1 contra|uno contra|salir|remat/i);
    expect(d.map((x) => x.href)).not.toContain("/cancha?situacion=decide-salida");
  });

  it("la diferencia entre fútbol sala y fútbol 11 se apoya en los conceptos de reglas de la app", () => {
    const h = hrefs("¿Qué diferencia hay entre el futsal y el fútbol 11?");
    expect(h.length).toBeGreaterThanOrEqual(3);
    for (const c of ["/conceptos#jugadores", "/conceptos#balon"]) expect(h).toContain(c);
  });

  it("una pregunta de sistemas sigue trayendo su ficha y su jugada (no la tapan las rutas)", () => {
    const h = hrefs("Explica cómo funciona el sistema 3-1 en fútbol sala, qué responsabilidades tiene el pívot y cómo puede defenderlo el equipo rival");
    expect(h).toContain("/cancha?jugada=sistema-31");
    expect(h.some((x) => x.startsWith("/lecciones/") || x.startsWith("/conceptos#"))).toBe(true);
  });

  it("con un sistema, el modelo recibe la organización, los papeles y cómo defenderlo (lote 69)", () => {
    const d = docs("Explica cómo funciona el sistema 3-1 en fútbol sala, qué responsabilidades tiene el pívot y cómo puede defenderlo el equipo rival");
    const s31 = d.find((x) => x.href === "/cancha?jugada=sistema-31")!;
    expect(s31.resumen).toMatch(/Pívot: fija a los defensores/);
    expect(s31.resumen).toMatch(/Para defenderlo: /);
  });

  it("si se nombra un equipo con casos, el caso documentado va primero y su resumen separa hechos de análisis (lote T9)", () => {
    const d = docs("¿Cómo defendía Argentina el portero-jugador?");
    expect(d[0].href).toBe("/cancha?caso=argentina-2024-presion-portero-jugador");
    expect(d[0].resumen).toMatch(/Hecho documentado: /);
    expect(d[0].resumen).toMatch(/Límites: /);
  });

  it("un equipo sin casos no recibe casos de otros equipos como si fueran suyos", () => {
    expect(docs("¿Cómo juega Irán el 4-0?").filter((x) => x.tipo === "caso")).toEqual([]);
  });

  it("una pregunta de principio sin equipo puede traer un caso, pero no desplaza a la lección y la jugada", () => {
    const d = docs("¿Cómo se defiende el portero-jugador?");
    expect(d.some((x) => x.tipo === "leccion" || x.tipo === "concepto")).toBe(true);
    expect(d.some((x) => x.tipo === "jugada")).toBe(true);
  });

  it("«Enséñame una transición del 3-1 al 4-0» trae la jugada animada del cambio y la ficha del sistema (lote 75)", () => {
    const h = hrefs("Enséñame una transición del 3-1 al 4-0");
    expect(h).toContain("/cancha?jugada=pivot-baja-y-ruptura");
  });

  it("Gemini recibe la ficha defensiva con cómo atacarla (lote 78)", () => {
    const d = docs("¿Cómo atacar una defensa mixta?");
    const f = d.find((x) => x.href === "/conceptos#defensa-mixta")!;
    expect(f).toBeDefined();
    expect(f.resumen).toMatch(/Cómo atacarla: /);
  });

  it("«Enséñame una transición del 4-0 al 3-1» llega a Gemini con su jugada animada (lote 79)", () => {
    expect(hrefs("Enséñame una transición del 4-0 al 3-1")).toContain("/cancha?jugada=corte-se-queda-de-pivot");
  });

  it("todos los enlaces son internos y no se repiten", () => {
    for (const q of ["Quiero aprender a jugar de pívot", "Soy portero y quiero mejorar las salidas", "¿Qué diferencia hay entre el futsal y el fútbol 11?", "Soy cierre"]) {
      const h = hrefs(q);
      expect(new Set(h).size, q).toBe(h.length);
      for (const x of h) expect(x, q).toMatch(/^\/[a-z]/);
    }
  });
});

describe("reglas del sistema", () => {
  it("piden reconocer la incertidumbre, no inventar datos de la persona e invitar a abrir el material citado", () => {
    expect(SISTEMA_ENTRENADOR).toMatch(/depende/i);
    expect(SISTEMA_ENTRENADOR).toMatch(/no inventes .*(resultados|datos) de la persona|no sabes nada de la persona/i);
    expect(SISTEMA_ENTRENADOR).toMatch(/abrir/i);
    expect(SISTEMA_ENTRENADOR).toMatch(/ataque y (en )?defensa/i);
    expect(SISTEMA_ENTRENADOR).toMatch(/Caso de equipo real/);
    expect(SISTEMA_ENTRENADOR).toMatch(/no tiene un caso documentado/);
  });
});
