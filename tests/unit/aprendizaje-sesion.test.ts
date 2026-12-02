import { describe, expect, it } from "vitest";
import { practicaPendiente, registrarRespuesta } from "@/domain/aprendizaje";
import { LECCIONES } from "@/domain/lecciones";
import { motivosDeEleccion } from "@/domain/motivos";
import { construirSesion, ejerciciosDisponibles, minutosDeItem } from "@/domain/sesion";
import type { Perfil } from "@/domain/types";

/** La sesión tiene en cuenta lo estudiado: enfoque por lección y práctica pendiente, sin saltarse ninguna regla. */

const perfil: Perfil = {
  nombre: "Dani", posicion: "ala", nivel: "avanzado", experienciaAnios: 3, menorDeEdad: false,
  objetivos: ["tecnica", "regate"], material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"], dias: [1, 3, 5],
  minutosPorSesion: 45, molestias: [], participantesHabituales: { total: 8, porteros: 2 },
};
const FIJOS = new Set(["mov-activacion", "mov-vuelta-calma"]);
const dia = (d: number) => `2026-03-${String(d).padStart(2, "0")}`;
const ids = (s: ReturnType<typeof construirSesion>) => s.ejercicios.map((x) => x.ejercicio.id);

describe("sesión centrada en una lección", () => {
  it.each(LECCIONES.map((l) => [l.id, l] as const))("«%s»: o salen solo sus ejercicios posibles, o se avisa y se usa la sesión habitual", (_id, l) => {
    const reparto = { total: 8, campo: 6, porteros: 2 };
    const posibles = l.ejercicios.filter((e) => ejerciciosDisponibles(perfil, reparto).disponibles.some((d) => d.id === e));
    const s = construirSesion({ perfil, focos: ["fuerza"], participantes: { total: 8, porteros: 2 }, modo: "normal", fecha: dia(3), leccion: l.id });
    const principales = ids(s).filter((i) => !FIJOS.has(i));
    expect(principales.length).toBeGreaterThan(0);
    if (posibles.length > 0) {
      for (const i of principales) expect(posibles, i).toContain(i);
      expect(s.avisos.join(" ")).not.toContain("Te proponemos la sesión habitual");
    } else {
      expect(s.avisos.join(" ")).toContain(`la lección «${l.titulo}»`);
    }
    expect(new Set(ids(s)).size).toBe(ids(s).length);
    expect(s.minutos).toBeLessThanOrEqual(perfil.minutosPorSesion + 1);
  });

  it("solo usa lo que se puede hacer hoy: sin material o con una persona, avisa y vuelve a la sesión habitual", () => {
    const sinNada: Perfil = { ...perfil, material: [] };
    const l = LECCIONES.find((x) => x.ejercicios.every((e) => !ejerciciosDisponibles(sinNada, { total: 1, campo: 1, porteros: 0 }).disponibles.some((d) => d.id === e)))!;
    expect(l, "alguna lección no se puede hacer sin material").toBeDefined();
    const s = construirSesion({ perfil: sinNada, focos: ["tecnica"], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha: dia(3), leccion: l.id });
    expect(s.avisos.join(" ")).toContain(`la lección «${l.titulo}»`);
    for (const x of s.ejercicios) expect(x.ejercicio.material.every((m) => sinNada.material.includes(m))).toBe(true);
  });

  it("un id de lección que no existe no cambia la sesión", () => {
    const base = construirSesion({ perfil, focos: ["tecnica"], participantes: { total: 8, porteros: 2 }, modo: "normal", fecha: dia(3) });
    const raro = construirSesion({ perfil, focos: ["tecnica"], participantes: { total: 8, porteros: 2 }, modo: "normal", fecha: dia(3), leccion: "no-existe" });
    expect(ids(raro)).toEqual(ids(base));
    expect(raro.avisos).toEqual(base.avisos);
  });

  it("área y fundamento mandan sobre la lección", () => {
    const l = LECCIONES[0];
    const conArea = construirSesion({ perfil, focos: ["tecnica"], participantes: { total: 8, porteros: 2 }, modo: "normal", fecha: dia(3), area: "fisico", leccion: l.id });
    const sola = construirSesion({ perfil, focos: ["tecnica"], participantes: { total: 8, porteros: 2 }, modo: "normal", fecha: dia(3), area: "fisico" });
    expect(ids(conArea)).toEqual(ids(sola));
  });
});

describe("práctica pendiente en la sesión habitual", () => {
  const estudiada = LECCIONES.find((l) => l.id === "la-pared")!;
  const pendiente = practicaPendiente(registrarRespuesta(undefined, estudiada.id, true, "2026-03-01"), [], "2026-03-02");

  it("sin lecciones empezadas la sesión es exactamente la de siempre", () => {
    for (let d = 1; d <= 28; d++) {
      const a = construirSesion({ perfil, focos: ["fuerza", "agilidad"], participantes: { total: 4, porteros: 0 }, modo: "normal", fecha: dia(d) });
      const b = construirSesion({ perfil, focos: ["fuerza", "agilidad"], participantes: { total: 4, porteros: 0 }, modo: "normal", fecha: dia(d), practicaPendiente: new Map() });
      expect(ids(b)).toEqual(ids(a));
    }
  });

  it("abre con un ejercicio de la lección estudiada aunque no sea del foco, sin repetirlo ni pasarse de límites", () => {
    expect(pendiente.size).toBeGreaterThan(0);
    for (let d = 1; d <= 28; d++) {
      const s = construirSesion({ perfil, focos: ["fuerza"], participantes: { total: 4, porteros: 0 }, modo: "normal", fecha: dia(d), practicaPendiente: pendiente });
      const principales = s.ejercicios.filter((x) => !FIJOS.has(x.ejercicio.id));
      expect(pendiente.has(principales[0].ejercicio.id), `día ${d}`).toBe(true);
      expect(principales.filter((x) => pendiente.has(x.ejercicio.id)).length, `día ${d}`).toBeGreaterThanOrEqual(1);
      expect(new Set(ids(s)).size).toBe(ids(s).length);
      expect(principales.filter((x) => x.ejercicio.intensidad === "alta").length).toBeLessThanOrEqual(2);
      expect(s.ejercicios.reduce((t, x) => t + minutosDeItem(x), 0)).toBeLessThanOrEqual(perfil.minutosPorSesion + 1);
    }
  });

  it("respeta el material, las molestias y el modo de recuperación: nunca inyecta lo que no se puede hacer", () => {
    const sinMaterial: Perfil = { ...perfil, material: [] };
    const s = construirSesion({ perfil: sinMaterial, focos: ["fuerza"], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha: dia(5), practicaPendiente: pendiente });
    for (const x of s.ejercicios) expect(x.ejercicio.material.every((m) => sinMaterial.material.includes(m))).toBe(true);
    const rec = construirSesion({ perfil, focos: ["fuerza"], participantes: { total: 4, porteros: 0 }, modo: "recuperacion", fecha: dia(5), practicaPendiente: pendiente });
    for (const x of rec.ejercicios) expect(x.ejercicio.intensidad).toBe("baja");
  });

  it("el «por qué» cita la lección", () => {
    const s = construirSesion({ perfil, focos: ["fuerza"], participantes: { total: 4, porteros: 0 }, modo: "normal", fecha: dia(5), practicaPendiente: pendiente });
    const primero = s.ejercicios.find((x) => !FIJOS.has(x.ejercicio.id))!.ejercicio;
    const motivos = motivosDeEleccion(primero, { practica: pendiente, focos: s.focos, posicion: perfil.posicion, reparto: s.reparto }).join(" ");
    expect(motivos).toContain(`«${estudiada.titulo}»`);
    expect(motivos).not.toContain("Completa la sesión");
    const elegida = motivosDeEleccion(primero, { leccion: estudiada, focos: [], posicion: perfil.posicion, reparto: s.reparto }).join(" ");
    expect(elegida).toContain("que has elegido");
  });
});
