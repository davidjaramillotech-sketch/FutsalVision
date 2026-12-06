import { describe, expect, it } from "vitest";
import { repartoSeguro } from "@/domain/participantes";
import { prepararContexto } from "@/domain/personalizacion";
import { candidatosPrincipales, construirSesion, ejerciciosDisponibles } from "@/domain/sesion";
import { FUNDAMENTOS, ejerciciosDeFundamento } from "@/domain/fundamentos";
import type { Perfil, RegistroSesion } from "@/domain/types";

/** El número que muestra Entrenar tiene que cumplir las mismas restricciones que el generador. */

const perfil: Perfil = {
  nombre: "Dani", posicion: "ala", nivel: "avanzado", experienciaAnios: 5, menorDeEdad: false, objetivos: ["velocidad"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"], dias: [1, 3, 5], minutosPorSesion: 60, molestias: [],
  participantesHabituales: { total: 8, porteros: 2 },
};
const HOY = "2026-12-10";
const pesada: RegistroSesion = {
  id: "a", fecha: "2026-12-09", modo: "normal", participantes: { total: 8, porteros: 2 }, items: [], rpe: 9, fatiga: 5, duracionMin: 60,
};
const personal = prepararContexto({ perfil, registros: [pesada], evaluaciones: [], hoy: HOY });
const disponibles = ejerciciosDisponibles(perfil, repartoSeguro(perfil.participantesHabituales)).disponibles;

describe("contador de ejercicios y generador tras una carga alta", () => {
  it("la carga se detecta y hay ejercicios intensos que quitar", () => {
    expect(personal.carga).not.toBeNull();
    expect(candidatosPrincipales(disponibles).some((e) => e.intensidad === "alta")).toBe(true);
  });

  it("el contador no incluye ejercicios intensos tras una sesión con mucha carga", () => {
    const contados = candidatosPrincipales(disponibles, "normal", false, true);
    expect(contados.length).toBeGreaterThan(0);
    expect(contados.filter((e) => e.intensidad === "alta")).toEqual([]);
  });

  it.each(FUNDAMENTOS.map((f) => f.id))("en %s, la sesión solo usa ejercicios que el contador cuenta", (fundamento) => {
    const contados = new Set(ejerciciosDeFundamento(candidatosPrincipales(disponibles, "normal", false, true), fundamento).map((e) => e.id));
    const sesion = construirSesion({ perfil, focos: ["velocidad"], participantes: perfil.participantesHabituales, modo: "normal", fecha: HOY, fundamento, personal });
    const principales = sesion.ejercicios.map((x) => x.ejercicio).filter((e) => e.id !== "mov-activacion" && e.id !== "mov-vuelta-calma");
    expect(principales.length).toBeGreaterThan(0);
    for (const e of principales) {
      expect(e.intensidad, e.id).not.toBe("alta");
      if (contados.size > 0) expect(contados, e.id).toContain(e.id);
    }
  });
});
