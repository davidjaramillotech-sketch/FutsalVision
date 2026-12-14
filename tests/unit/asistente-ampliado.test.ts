import { describe, expect, it } from "vitest";
import { responder, type ContextoAsistente } from "@/domain/asistente";
import { EJERCICIOS } from "@/domain/ejercicios";
import { ESCENAS } from "@/domain/escenas";
import { SITUACIONES } from "@/domain/decisiones";
import { CONCEPTOS } from "@/domain/conceptos";

/** Lote 92: preguntas del encargo que el entrenador propio respondía mal. Cada caso es un fallo demostrado. */
const ctx: ContextoAsistente = { perfil: null, plan: null, registros: [], evaluaciones: [], aprendizaje: undefined, hoy: "2026-12-09" };
const r = (q: string) => responder(q, ctx);
const texto = (q: string) => r(q).texto.join(" ");
const enlaces = (q: string) => r(q).bloques.flatMap((b) => b.enlaces);

describe("entrenador propio: preguntas de partido, sistemas y portero (lote 92)", () => {
  it("no inventa resultados ni campeones, y no confunde las estadísticas propias", () => {
    for (const q of ["¿Quién ganó el Mundial de 2032?", "¿Cuál fue el resultado de la final?", "¿Cuántos goles marcó Ferrão?"]) {
      expect(r(q).tipo, q).toBe("sin-resultados");
      expect(texto(q), q).toMatch(/No tengo resultados/);
      expect(texto(q), q).not.toMatch(/Argentina|Brasil|España/);
    }
    expect(texto("¿Cuántos goles hay que marcar para ganar?")).not.toMatch(/No tengo resultados/);
    expect(texto("¿Dónde veo mis estadísticas?")).not.toMatch(/No tengo resultados/);
  });

  it("el rombo es una disposición del 3-1, no otro sistema; defender en rombo sigue yendo a la defensa", () => {
    for (const q of ["¿Qué es el rombo?", "¿Diferencia entre 3-1 y rombo?", "¿El 1-2-1 es un sistema?"]) {
      expect(texto(q), q).toMatch(/no es un sistema distinto del 3-1/);
      expect(enlaces(q).map((e) => e.href)).toContain("/conceptos#sistema-variante-disposicion");
    }
    expect(texto("¿Cómo defiendo en rombo contra el portero-jugador?")).not.toMatch(/no es un sistema distinto/);
  });

  it("qué sistema elegir: depende del equipo, con cuándo usar y cuándo evitar cada uno; contra una presión sigue el «Cómo atacarla»", () => {
    const t = texto("¿Qué sistema me recomiendas para mi equipo?");
    expect(t).toMatch(/No hay un sistema mejor para todos/);
    expect(t).toMatch(/3-1: .*4-0: .*2-2: /);
    expect(r("¿Qué sistema me recomiendas para mi equipo?").limites.join(" ")).toMatch(/No conozco a tu equipo/);
    expect(texto("¿Qué sistema uso contra una presión alta?")).toMatch(/Cómo atacarla/);
  });

  it("cuándo conviene un pívot: lo explica con la ficha del 3-1 y enlaza la decisión", () => {
    const q = "¿Cuándo conviene utilizar un pívot?";
    expect(texto(q)).toMatch(/Conviene jugar con pívot/);
    expect(texto(q)).toMatch(/Mejor sin pívot fijo/);
    expect(enlaces(q).some((e) => /decide-4-0-o-pivot/.test(e.href))).toBe(true);
  });

  it("el portero tras recuperar el balón: táctica (saque rápido o asegurar), no recuperación física", () => {
    const q = "¿Cómo debe reaccionar el portero después de recuperar el balón?";
    expect(r(q).tipo).not.toBe("carga");
    expect(texto(q)).toMatch(/saque rápido/);
    expect(texto(q)).toMatch(/cuatro segundos/);
    expect(enlaces(q).some((e) => /decide-portero-saque/.test(e.href))).toBe(true);
    // La recuperación física sigue respondiendo como siempre.
    expect(r("Estoy muy cansado, ¿cómo me recupero?").tipo).toBe("carga");
  });

  it("«posesión» no es «sesión»: organizar la defensa al perder el balón lleva a transición y repliegue", () => {
    const q = "¿Cómo organizar la defensa cuando perdemos la posesión?";
    expect(r(q).tipo).not.toBe("sesion");
    expect(JSON.stringify(r(q))).toMatch(/[Rr]epliegue|[Tt]ransici/);
  });

  it("atacar con uno más: crear, reconocer y no regalar la ventaja, y el otro lado", () => {
    const q = "¿Cómo atacar con un jugador más?";
    expect(texto(q)).toMatch(/Con uno más sobra un atacante/);
    expect(texto(q)).toMatch(/dos minutos o hasta que el equipo con uno más marca/);
    expect(r(q).bloques.map((b) => b.titulo)).toContain("Desde el otro lado");
    expect(texto("¿Cómo defendemos en inferioridad?")).not.toMatch(/Con uno más sobra/);
  });

  it("potencia de salto y movilidad: ejercicios de verdad, sin lecciones que no tocan", () => {
    const salto = r("¿Cómo mejoro la potencia de salto?");
    expect(salto.tipo).toBe("ejercicios");
    expect(salto.bloques[0].enlaces.map((e) => e.href)).toContain("/biblioteca/fis-potencia-saltos-horizontales");
    const mov = r("¿Qué ejercicios de movilidad hago antes de jugar?");
    expect(mov.bloques.flatMap((b) => b.enlaces).map((e) => e.texto)).not.toContain("Jugar con el pívot");
  });

  it("recuperarse después de un partido lleva a la recuperación, no a prepararlo", () => {
    const q = "¿Qué hago para recuperarme después de un partido?";
    expect(texto(q)).not.toMatch(/Para preparar un partido/);
    expect(enlaces(q).map((e) => e.href)).toContain("/recuperacion");
  });

  it("saluda y explica qué sabe hacer, sin decir que es un modelo de lenguaje", () => {
    expect(r("Hola").tipo).toBe("ayuda");
    expect(texto("¡Hola!")).toMatch(/Soy el Entrenador Futsal Vision/);
    expect(r("Hola").limites.join(" ")).toMatch(/no soy un modelo de lenguaje/);
  });

  it("todos los enlaces de las respuestas nuevas apuntan a contenido que existe", () => {
    const ids = {
      jugada: new Set(ESCENAS.map((e) => e.id)),
      situacion: new Set(SITUACIONES.map((s) => s.id)),
      ejercicio: new Set(EJERCICIOS.map((e) => e.id)),
      concepto: new Set(CONCEPTOS.map((c) => c.id)),
    };
    const preguntas = [
      "¿Qué es el rombo?", "¿Qué sistema me recomiendas para mi equipo?", "¿Cuándo conviene utilizar un pívot?",
      "¿Cómo debe reaccionar el portero después de recuperar el balón?", "¿Cómo atacar con un jugador más?", "¿Quién ganó el Mundial?",
    ];
    for (const q of preguntas)
      for (const e of enlaces(q)) {
        const u = new URL(e.href, "https://x");
        if (u.searchParams.get("jugada")) expect(ids.jugada.has(u.searchParams.get("jugada")!), e.href).toBe(true);
        if (u.searchParams.get("situacion")) expect(ids.situacion.has(u.searchParams.get("situacion")!), e.href).toBe(true);
        if (u.pathname.startsWith("/biblioteca/")) expect(ids.ejercicio.has(u.pathname.slice(12)), e.href).toBe(true);
        if (u.pathname === "/conceptos") expect(ids.concepto.has(u.hash.slice(1)), e.href).toBe(true);
        expect(e.texto, e.href).not.toBe(u.searchParams.get("jugada"));
      }
  });
});

describe("respuestas de ejercicios con guía (lote 96)", () => {
  it("dan la idea, por dónde empezar, errores frecuentes y cómo comprobar el progreso, con datos de la app", () => {
    const t = r("¿Cómo puedo mejorar mi primer toque?").texto;
    expect(t[0]).toMatch(/encaja/);
    expect(t.join(" ")).toMatch(/La idea: .*primer toque/);
    expect(t.join(" ")).toMatch(/Empieza por «.+»: /);
    expect(t.join(" ")).toMatch(/Errores frecuentes: /);
    expect(t.join(" ")).toMatch(/Cómo comprobar tu progreso: /);
  });

  it("no enlaza una idea que no toca: la potencia de salto no es la defensa zonal, ni las caídas el ángulo del portero", () => {
    const salto = r("¿Cómo mejoro la potencia de salto?");
    expect(salto.texto.join(" ")).not.toMatch(/defensor|zona/i);
    expect(salto.bloques.map((b) => b.titulo)).not.toContain("Antes, entiéndelo");
    expect(r("Ejercicios de portero para las caídas").texto.join(" ")).not.toMatch(/La idea: Colocarte entre el balón y la portería/);
  });
});

describe("vídeos en las respuestas y guía para aprender con ellos (lote 98)", () => {
  it("el entrenador dice qué ejercicios recomendados tienen vídeo, solo si existe", async () => {
    const { videosDeEjercicio } = await import("@/domain/videos");
    const lista = r("Ejercicios para mejorar el regate").bloques[0].enlaces;
    for (const e of lista) {
      const id = e.href.replace("/biblioteca/", "");
      const vs = videosDeEjercicio(id);
      expect(/vídeo de otro autor/.test(e.detalle ?? ""), id).toBe(vs.some((v) => v.modalidad === "insercion"));
      expect(/enlace a vídeo en otra web/.test(e.detalle ?? ""), id).toBe(vs.some((v) => v.modalidad === "enlace"));
    }
  });

  it("la guía del vídeo sale de la ficha y de su competencia", async () => {
    const { guiaDeVideo } = await import("@/domain/guia-video");
    const e = EJERCICIOS.find((x) => x.id === "fis-prevencion-aterrizajes")!;
    const g = guiaDeVideo(e);
    expect(g.errores).toEqual(e.erroresFrecuentes.slice(0, 3));
    expect(g.progresar).toBe(e.progresion);
    expect(g.comprobar?.length ?? 0).toBeGreaterThan(10);
  });
});

describe("tipo de recurso en las recomendaciones (lote 104)", () => {
  it("distingue vídeo insertable, enlace externo, animación propia y comparación escrita, sin inventar", async () => {
    const { recursosVisuales } = await import("@/domain/asistente-ampliado");
    const e = (id: string) => EJERCICIOS.find((x) => x.id === id)!;
    expect(recursosVisuales(e("por-blocaje"), [{ modalidad: "enlace" }])).toBe("enlace a vídeo en otra web, esquema o ilustración propios");
    expect(recursosVisuales(e("rec-cadera-90-90"), [])).toBe("sin ayuda visual");
    const caidas = r("Ejercicios de portero para las caídas").bloques[0].enlaces.find((x) => x.href === "/biblioteca/por-caidas");
    // Lote 110: las caídas tienen ya un vídeo relacionado (antes, «sin ayuda visual»).
    expect(caidas?.detalle).toMatch(/vídeo de otro autor · con «así sí, así no»/);
  });
});

