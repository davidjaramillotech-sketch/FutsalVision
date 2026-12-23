import { describe, expect, it, vi } from "vitest";
import type { ContextoAsistente, Respuesta } from "@/domain/asistente";
import { esRepregunta, memoriaDe, responderPropio } from "@/domain/conversacion-propia";
import type { Perfil } from "@/domain/types";

/** Expansión de la IA propia (2026-12-17): conversación, contexto, aclaraciones y seguridad. */

const ctx: ContextoAsistente = { perfil: null, plan: null, registros: [], evaluaciones: [], aprendizaje: undefined, hoy: "2026-12-17" };
const perfil: Perfil = {
  nombre: "Nombre Privado", posicion: "cierre", nivel: "iniciacion", experienciaAnios: 1, menorDeEdad: false, objetivos: ["tecnica"],
  material: ["balon"], dias: [1], minutosPorSesion: 30, molestias: [], participantesHabituales: { total: 1, porteros: 0 },
};

/** Conversación seguida: cada respuesta da el contexto a la siguiente. */
function conversar(preguntas: string[], c: ContextoAsistente = ctx): Respuesta[] {
  const hist: Respuesta[] = [];
  for (const q of preguntas) hist.push(responderPropio(q, c, { memoria: memoriaDe(hist) }));
  return hist;
}
const titulos = (r: Respuesta) => (r.secciones ?? []).map((s) => s.titulo);

describe("Entrenador Futsal Vision: conversación", () => {
  it("responde por apartados, con enlaces reales, preguntas para seguir y el tema", () => {
    const r = responderPropio("¿Cómo se ejecuta correctamente el sistema 4-0?", ctx);
    expect(r.tema).toBe("guia:sis-40");
    expect(r.origen).toBe("reglas");
    expect(r.texto[0].length).toBeGreaterThan(30);
    expect(r.secciones?.length).toBeGreaterThan(0);
    expect(r.bloques.flatMap((b) => b.enlaces).some((e) => e.href.startsWith("/biblioteca/"))).toBe(true);
    expect(r.sugerencias?.length).toBeGreaterThan(0);
    expect(r.limites.join(" ")).toMatch(/no soy un modelo de lenguaje/);
  });

  it("repreguntas cortas siguen el tema anterior: errores, ejemplo, entrenarlo, más fácil", () => {
    const [a, b, c, d, e] = conversar(["¿Qué hace un buen pívot?", "¿y los errores?", "dame un ejemplo", "¿y cómo lo entreno?", "explícalo más fácil"]);
    for (const r of [a, b, c, d, e]) expect(r.tema).toBe("guia:pos-pivot");
    expect(titulos(b)[0]).toBe("Errores habituales");
    expect(titulos(c)[0]).toBe("Ejemplo práctico");
    expect(titulos(d)[0]).toBe("Ejercicios de la biblioteca para practicarlo");
    expect(b.datosUsados.join(" ")).toMatch(/tema anterior/);
  });

  it("una pregunta nueva y clara cambia de tema aunque haya contexto", () => {
    const [, b] = conversar(["¿Qué hace un buen pívot?", "¿Qué es la basculación?"]);
    expect(b.tema).toBe("guia:dm-basculacion");
  });

  it("conversaciones largas: 150 turnos sin perder el hilo ni encarecerse", () => {
    const preguntas = Array.from({ length: 150 }, (_, i) => (i % 3 === 0 ? "¿Qué hace un buen cierre?" : i % 3 === 1 ? "¿y los errores?" : "dame un ejemplo"));
    const t0 = performance.now();
    const rs = conversar(preguntas);
    expect(rs).toHaveLength(150);
    expect(rs.every((r) => r.tema === "guia:pos-cierre")).toBe(true);
    expect(memoriaDe(rs).temas.length).toBeLessThanOrEqual(6);
    expect(performance.now() - t0).toBeLessThan(5000);
  });

  it("compara dos temas del conocimiento", () => {
    const r = responderPropio("¿Qué diferencia táctica existe entre un sistema 3-1 y un 4-0?", ctx);
    expect(r.tipo).toBe("comparacion");
    expect(titulos(r)).toEqual(["Sistema 3-1", "Sistema 4-0"]);
  });

  it("ajusta la explicación al nivel del perfil y lo dice, sin usar el nombre", () => {
    const r = responderPropio("¿Qué hace un buen cierre?", { ...ctx, perfil });
    expect(r.datosUsados.join(" ")).toMatch(/nivel/);
    expect(JSON.stringify(r)).not.toMatch(/Nombre Privado/);
    const avanzado = responderPropio("¿Qué hace un buen cierre?", { ...ctx, perfil: { ...perfil, nivel: "avanzado" } });
    expect(avanzado.secciones!.length).toBeGreaterThan(r.secciones!.length);
  });

  it("la seguridad va primero: ante el dolor no propone entrenar", () => {
    const r = responderPropio("me duele la rodilla, ¿cómo entreno el tiro?", ctx);
    expect(r.tipo).toBe("seguridad");
    expect(r.bloques.flatMap((b) => b.enlaces).some((e) => e.href.startsWith("/biblioteca/"))).toBe(false);
  });

  it("respeta lo que el motor de siempre hace con tus datos: sesiones, rutas y jugadas", () => {
    expect(responderPropio("¿Qué puedo entrenar solo durante 30 minutos?", ctx).tipo).toBe("sesion");
    expect(responderPropio("¿Qué debo estudiar después?", ctx).tipo).toBe("ruta");
    expect(responderPropio("Muéstrame una jugada para aprender el tercer hombre", ctx).tipo).toBe("jugada");
    expect(responderPropio("¿Qué diferencia hay entre cobertura y temporización?", ctx).tipo).toBe("comparacion");
  });

  it("si no sabe, lo dice y propone preguntas; lo ajeno al fútbol sala no se fuerza", () => {
    const ajena = responderPropio("¿Cuál es la capital de Francia?", ctx);
    expect(ajena.tipo).toBe("sin-resultados");
    expect(ajena.texto[0]).toMatch(/solo sé de fútbol sala/);
    expect(ajena.sugerencias?.length).toBeGreaterThan(0);
    const rara = responderPropio("xqzw plimbo", ctx);
    expect(rara.tipo).toBe("sin-resultados");
    expect(rara.texto[0]).toMatch(/No tengo una respuesta fiable/);
  });

  it("no ha visto partidos: lo dice cuando se le describe uno", () => {
    const r = responderPropio("¿Puedes analizar un partido si te lo describo?", ctx);
    expect(r.tema).toBe("an-descripcion");
    expect(`${r.texto.join(" ")} ${JSON.stringify(r.secciones)}`).toMatch(/no (he visto|veo|puedo ver)/i);
  });

  it("un texto sin sentido después de un tema no se responde con el tema anterior", () => {
    const [, b] = conversar(["¿Qué hace un buen ala?", "xqzw plimbo"]);
    expect(b.tipo).toBe("sin-resultados");
    expect(b.tema).toBeUndefined();
  });

  it("detecta repreguntas y no hace ninguna petición de red", () => {
    const red = vi.spyOn(globalThis, "fetch");
    expect(esRepregunta("¿y los errores?")).toBe(true);
    expect(esRepregunta("¿Cómo se ejecuta el sistema 4-0 contra una presión alta del rival en campo contrario?")).toBe(false);
    conversar(["¿Qué hace un buen ala?", "¿y cuándo conviene?"]);
    expect(red).not.toHaveBeenCalled();
    red.mockRestore();
  });
});

/** Charla larga y realista (2026-12-21): cada turno depende del anterior; los fallos que se encontraron, vigilados. */
describe("Entrenador Futsal Vision: charla larga con contexto", () => {
  const turnos = conversar([
    "hola", // 0
    "quiero mejorar como cierre", // 1
    "¿y en ataque?", // 2
    "¿y los errores?", // 3
    "resúmelo", // 4
    "¿por qué?", // 5
    "dame un ejercicio", // 6
    "otra cosa: ¿cómo defiendo un 4-0?", // 7
    "¿y si juegan 3-1?", // 8
    "¿y con uno menos?", // 9
    "volvamos a lo de antes", // 10
    "gracias", // 11
    "¿cuál es la mejor pierna para tirar?", // 12
    "me duele el tobillo", // 13
    "¿y cuándo vuelvo a entrenar?", // 14
    "¿qué diferencia hay entre un ala y un pívot?", // 15
    "¿y cuál me pega más si soy rápido?", // 16
    "cuéntame más", // 17
    "¿y en defensa?", // 18
    "adiós", // 19
  ]);

  it("saluda y propone por dónde empezar", () => {
    expect(turnos[0].sugerencias?.length).toBeGreaterThan(0);
  });

  it("se centra en el aspecto que se pregunta («¿y en ataque?»)", () => {
    expect(turnos[2].tema).toBe("guia:pos-cierre");
    expect(titulos(turnos[2])[0]).toBe("Lo que tienes que hacer");
    expect(turnos[2].secciones![0].lista!.every((l) => /ataque/i.test(l))).toBe(true);
  });

  it("«¿y los errores?» son los del tema, no la ficha de gestionar errores", () => {
    expect(turnos[3].tema).toBe("guia:pos-cierre");
    expect(titulos(turnos[3])[0]).toBe("Errores habituales");
  });

  it("resume, explica el porqué y da ejercicios reales del tema", () => {
    expect(titulos(turnos[4])).toEqual(["En tres claves"]);
    expect(titulos(turnos[5])[0]).toBe("Por qué importa");
    expect(titulos(turnos[6])[0]).toBe("Ejercicios de la biblioteca para practicarlo");
    for (const t of turnos.slice(2, 7)) expect(t.tema).toBe("guia:pos-cierre");
  });

  it("cambia de tema cuando se pide y mantiene el nuevo como contexto", () => {
    expect(turnos[7].tema).toBe("guia:dm-segun-sistema");
    expect(turnos[8].tema).toBe("guia:dm-segun-sistema");
    expect(turnos[8].secciones![0].lista!.join(" ")).toMatch(/3-1/);
    expect(turnos[9].tema).toBe("guia:dm-superioridad-inferioridad");
    expect(turnos[10].texto[0]).toMatch(/^Volvemos a «Defender según el sistema/);
  });

  it("agradece sin perder el hilo y una pregunta nueva completa no se trata como repregunta", () => {
    expect(turnos[11].tipo).toBe("ayuda");
    expect(turnos[12].tema).toBe("tec-tiro");
  });

  it("después de un dolor, volver a entrenar es prudencia, no un plan", () => {
    expect(turnos[13].tipo).toBe("seguridad");
    expect(turnos[14].tipo).toBe("seguridad");
    expect(JSON.stringify(turnos[14])).toMatch(/profesional sanitario/);
    expect(turnos[14].bloques.flatMap((b) => b.enlaces).some((e) => e.href.startsWith("/biblioteca/"))).toBe(false);
  });

  it("tras comparar, elige con lo que cuentas y sigue con ese tema", () => {
    expect(turnos[15].comparados).toEqual(["guia:pos-ala", "guia:pos-pivot"]);
    expect(turnos[16].tema).toBe("guia:pos-ala");
    expect(turnos[16].texto[0]).toMatch(/encaja más «Ala/);
    expect(turnos[17].tema).toBe("guia:pos-ala");
    expect(turnos[18].secciones![0].lista!.join(" ")).toMatch(/defensa/i);
    expect(turnos[19].texto[0]).toMatch(/Hasta pronto/);
  });

  it("las sugerencias no repiten lo que la respuesta ya ha dado", () => {
    expect(turnos[3].sugerencias).not.toContain("¿Y los errores habituales?");
    expect(turnos[6].sugerencias).not.toContain("¿Cómo lo entreno?");
  });
});
