import { describe, expect, it } from "vitest";
import { construirSesion } from "@/domain/sesion";
import type { Perfil } from "@/domain/types";

/** Lote 111: si el tope de ejercicios deja la sesión bastante más corta de lo pedido, se avisa (sin rellenar con carga). */
const perfil = (p: Partial<Perfil>): Perfil =>
  ({ nombre: "X", posicion: "ala", nivel: "intermedio", experienciaAnios: 2, menorDeEdad: false, objetivos: ["tecnica"], material: ["balon", "conos", "pared", "porteria", "bandas", "escalera"], dias: [1, 3], minutosPorSesion: 45, molestias: [], participantesHabituales: { total: 1, porteros: 0 }, ...p }) as Perfil;
const sesion = (p: Partial<Perfil>, focos: string[]) =>
  construirSesion({ perfil: perfil(p), focos: focos as never, participantes: { total: 1, porteros: 0 }, modo: "normal", fecha: "2026-12-14" });
const AVISO = /minutos de los \d+ previstos: con \d+ ejercicios ya hay variedad suficiente/;

describe("duración de la sesión (lote 111)", () => {
  it("si queda por debajo del 80 % por el tope de ejercicios, lo dice con los minutos reales", () => {
    const s = sesion({}, ["fuerza", "agilidad"]);
    expect(s.minutos).toBeLessThan(45 * 0.8);
    const aviso = s.avisos.find((a) => AVISO.test(a));
    expect(aviso).toBeDefined();
    expect(aviso).toContain(`unos ${s.minutos} minutos de los 45`);
  });

  it("no avisa cuando la sesión ocupa el tiempo pedido", () => {
    const s = sesion({ nivel: "iniciacion", minutosPorSesion: 30, material: ["balon", "conos"] }, ["tecnica", "velocidad"]);
    expect(s.minutos).toBeGreaterThanOrEqual(30 * 0.8);
    expect(s.avisos.some((a) => AVISO.test(a))).toBe(false);
  });

  it("no sube series ni intensidad para rellenar: ninguna serie supera la de su ficha", () => {
    const s = sesion({}, ["fuerza", "agilidad"]);
    for (const x of s.ejercicios) if (x.ejercicio.dosis.series) expect(x.series, x.ejercicio.id).toBeLessThanOrEqual(x.ejercicio.dosis.series);
  });
});
