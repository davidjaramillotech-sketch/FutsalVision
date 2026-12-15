import { describe, expect, it } from "vitest";
import { contextoFlujo, esSituacion, sistemaPara, complejidadDe } from "@/domain/entrenador-flujo";
import { fichasNombradas } from "@/domain/ficha-por-titulo";
import { GUIA_TACTICA, ladoFicha, ladoPregunta } from "@/domain/guia-tactica";

/** Lote 119: quién ataca y quién defiende, situaciones de juego y consulta de fichas por título (solo para Gemini). */

describe("lado de la pregunta", () => {
  it("primera persona: defender o atacar", () => {
    expect(ladoPregunta("¿Cómo paramos su contraataque?")).toBe("defensa");
    expect(ladoPregunta("¿Cómo superamos su primera línea?")).toBe("ataque");
  });

  it("el rival como sujeto: si ataca, defendemos; si defiende o presiona, atacamos", () => {
    expect(ladoPregunta("El rival utiliza un 4-0 muy rápido")).toBe("defensa");
    expect(ladoPregunta("Su pívot recibe siempre de espaldas")).toBe("defensa");
    expect(ladoPregunta("Nos presionan en cada saque de banda")).toBe("ataque");
    expect(ladoPregunta("El rival se encierra en su área")).toBe("ataque");
  });

  it("«me defienden» lo dice quien ataca, aunque contenga «defiende»", () => {
    expect(ladoPregunta("Me defienden siempre al hombre")).toBe("ataque");
  });

  it("sin señales claras no fuerza ningún lado", () => {
    expect(ladoPregunta("¿Qué es una pared?")).toBeNull();
    expect(ladoPregunta("Explícame el 2-2")).toBeNull();
  });

  it("todas las fichas tienen lado o son neutrales a propósito, y las de defensa y ataque cuadran con su bloque", () => {
    for (const e of GUIA_TACTICA) {
      const l = ladoFicha(e);
      if (e.bloque === "defensa") expect(l, e.id).toBe("defensa");
      if (e.bloque === "ataque") expect(l, e.id).toBe("ataque");
    }
    expect(GUIA_TACTICA.filter((e) => ladoFicha(e) === null).length).toBeGreaterThan(5);
  });
});

describe("situaciones de juego", () => {
  it("se reconocen y piden desarrollo con la estructura de decisión", () => {
    expect(esSituacion("Vamos ganando de uno y quedan tres minutos")).toBe(true);
    expect(esSituacion("¿Qué es la basculación?")).toBe(false);
    expect(complejidadDe("Vamos ganando de uno y quedan tres minutos")).toBe("desarrollo");
    const s = sistemaPara("desarrollo", { lado: "defensa", situacion: true });
    expect(s).toMatch(/\*\*Qué pasa\*\*/);
    expect(s).toMatch(/\*\*Opciones\*\*.*ventaja.*riesgo.*rival/);
    expect(s).toMatch(/\*\*Qué haría yo\*\*/);
    expect(s).toMatch(/\*\*Si no sale\*\*/);
    expect(s).toMatch(/equipo que defiende/);
  });

  it("si no hay lado claro, se le pide a Gemini el caso habitual y qué cambiaría desde el otro lado", () => {
    expect(sistemaPara("desarrollo", { lado: null })).toMatch(/no deja claro si quien pregunta ataca o defiende/);
    // Sin la opción, las instrucciones son las de siempre (sin línea de lado).
    expect(sistemaPara("breve")).not.toMatch(/Interpretación del servidor/);
  });
});

describe("consulta de fichas por título", () => {
  it("encuentra el ejercicio nombrado y trae su material, errores y progresiones", () => {
    const [f] = fichasNombradas("¿Qué errores evito en pases contra la pared?");
    expect(f).toMatchObject({ tipo: "ejercicio", href: "/biblioteca/" + f.id });
    expect(f.resumen).toMatch(/Material:|No necesita material/);
    expect(f.resumen).toMatch(/Errores frecuentes:/);
  });

  it("no cuenta títulos cortos ni preguntas que no nombran ninguna ficha", () => {
    expect(fichasNombradas("¿Cómo hago una pared?")).toEqual([]);
    expect(fichasNombradas("hola")).toEqual([]);
  });

  it("la ficha nombrada va al contexto de Gemini sin duplicarse", () => {
    const docs = contextoFlujo({ turnos: [{ rol: "usuario", texto: "¿Cómo hago más difícil Pases contra la pared?" }] }, "desarrollo");
    const ej = docs.filter((d) => d.tipo === "ejercicio" && d.titulo === "Pases contra la pared");
    expect(ej).toHaveLength(1);
    expect(ej[0].resumen).toMatch(/Para hacerlo más difícil/);
    expect(docs.map((d) => d.n)).toEqual(docs.map((_, i) => i + 1));
  });
});

describe("contexto sin contaminar", () => {
  it("una pregunta nueva tras una conversación del 4-0 no arrastra las fichas del 4-0", () => {
    const turnos = [
      { rol: "usuario" as const, texto: "Explícame el 4-0" },
      { rol: "entrenador" as const, texto: "Respuesta simulada." },
      { rol: "usuario" as const, texto: "¿Cómo lo defiendo?" },
      { rol: "entrenador" as const, texto: "Respuesta simulada." },
      { rol: "usuario" as const, texto: "¿Cómo entreno la velocidad?" },
    ];
    const ids = contextoFlujo({ turnos }, "desarrollo").map((d) => d.id);
    expect(ids).toContain("guia-ft-resistencia-velocidad");
    expect(ids.filter((x) => x.startsWith("guia-sis") || x === "guia-dm-segun-sistema")).toEqual([]);
  });
});
