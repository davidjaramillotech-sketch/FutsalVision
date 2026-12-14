import { describe, expect, it } from "vitest";
import { responder, type ContextoAsistente } from "@/domain/asistente";
import { CONCEPTOS } from "@/domain/conceptos";
import { SITUACIONES } from "@/domain/decisiones";
import { EJERCICIOS } from "@/domain/ejercicios";
import { ESCENAS } from "@/domain/escenas";
import { minimoPersonas } from "@/domain/fundamentos";
import { VIDEOS } from "@/domain/videos";

/**
 * Lote 110: preguntas reales a las que el entrenador propio respondía «No he encontrado nada» aunque la app tenía el
 * contenido (auditoría del lote). Las respuestas viven en `asistente-ampliado.ts`, sin tocar `asistente.ts`.
 */
const ctx: ContextoAsistente = { perfil: null, plan: null, registros: [], evaluaciones: [], aprendizaje: undefined, hoy: "2026-12-13" };
const r = (q: string) => responder(q, ctx);
const texto = (q: string) => r(q).texto.join(" ");
const enlaces = (q: string) => r(q).bloques.flatMap((b) => b.enlaces);

describe("entrenador propio: preguntas que antes no encontraba (lote 110)", () => {
  it("ninguna de las preguntas de la auditoría se queda sin respuesta", () => {
    for (const q of [
      "¿cuántas faltas para doble penalti?", "¿qué es el copenhague?", "¿cómo mejoro la pierna mala?", "ejercicios para entrenar solo en casa",
      "rondo", "¿qué vídeos hay de porteros?", "dame un vídeo de tiro", "¿cómo defender el 5 contra 4?", "apertura en x del portero",
    ])
      expect(r(q).tipo, q).not.toBe("sin-resultados");
  });

  it("conoce la videoteca: enlaza donde se ve cada vídeo, dice que es de otro autor y que necesita conexión", () => {
    const q = "¿qué vídeos hay de porteros?";
    expect(texto(q)).toMatch(/otros autores/);
    expect(texto(q)).toMatch(/con conexión/);
    expect(r(q).limites.join(" ")).toMatch(/sin conexión/);
    const vids = enlaces(q).filter((e) => e.detalle?.includes("YouTube") || e.detalle?.startsWith("Abre"));
    expect(vids.length).toBeGreaterThan(0);
    for (const e of vids) expect(VIDEOS.some((v) => v.titulo === e.texto), e.texto).toBe(true);
    expect(enlaces("dame un vídeo de tiro").map((e) => e.href)).toContain("/biblioteca/videos?q=tiro");
  });

  it("si no hay vídeos de algo, lo dice y no inventa ninguno", () => {
    const res = r("¿hay vídeos de waterpolo?");
    expect(res.tipo).toBe("sin-resultados");
    expect(res.texto.join(" ")).toMatch(/No tengo vídeos/);
  });

  it("faltas acumuladas: la sexta, no la quinta, con el texto del concepto", () => {
    const c = CONCEPTOS.find((x) => x.id === "faltas-acumuladas")!;
    expect(texto("¿cuántas faltas para doble penalti?")).toContain(c.resumen);
    expect(texto("¿a la quinta falta hay doble penalti?")).toMatch(/no es la quinta/);
    expect(enlaces("¿cuántas faltas para doble penalti?").map((e) => e.href)).toContain("/conceptos#faltas-acumuladas");
  });

  it("el 5 contra 4 lleva a la ficha defensiva, sin quitar su respuesta a quien pregunta por equipo o por «portero-jugador»", () => {
    expect(enlaces("¿cómo defender el 5 contra 4?").map((e) => e.href)).toContain("/conceptos#defensa-portero-jugador");
    expect(texto("¿Cómo defendía Argentina el portero-jugador?")).toMatch(/Argentina/);
    // «Atacar con uno más» sigue en su respuesta (lote 92).
    expect(texto("¿Cómo atacar con un jugador más?")).toMatch(/sobra un atacante/);
  });

  it("los ejercicios que propone existen y, para casa, son para una persona y sin material de pista", () => {
    for (const q of ["rondo", "¿qué es el copenhague?", "¿cómo mejoro la pierna mala?", "ejercicios para entrenar solo en casa"]) {
      const ids = enlaces(q).filter((e) => e.href.startsWith("/biblioteca/")).map((e) => e.href.slice(12));
      expect(ids.length, q).toBeGreaterThan(0);
      for (const id of ids) expect(EJERCICIOS.some((e) => e.id === id), id).toBe(true);
    }
    for (const e of enlaces("ejercicios para entrenar solo en casa").map((x) => EJERCICIOS.find((y) => `/biblioteca/${y.id}` === x.href)!)) {
      expect(minimoPersonas(e)).toBe(1);
      expect(e.material.every((m) => m === "balon" || m === "pared")).toBe(true);
    }
    expect(r("rondo").limites.join(" ")).toMatch(/No los he filtrado por tu perfil/);
  });

  it("todos los enlaces nuevos apuntan a contenido que existe", () => {
    const ids = { jugada: new Set(ESCENAS.map((e) => e.id)), situacion: new Set(SITUACIONES.map((s) => s.id)), ejercicio: new Set(EJERCICIOS.map((e) => e.id)) };
    for (const q of ["¿qué vídeos hay de porteros?", "¿hay vídeos del 4-0?", "¿cómo defender el 5 contra 4?", "¿cuántas faltas para doble penalti?"])
      for (const e of enlaces(q)) {
        const u = new URL(e.href, "https://x");
        if (u.searchParams.get("jugada")) expect(ids.jugada.has(u.searchParams.get("jugada")!), e.href).toBe(true);
        if (u.searchParams.get("situacion")) expect(ids.situacion.has(u.searchParams.get("situacion")!), e.href).toBe(true);
        if (u.pathname.startsWith("/biblioteca/") && u.pathname !== "/biblioteca/videos") expect(ids.ejercicio.has(u.pathname.slice(12)), e.href).toBe(true);
      }
  });
});
