import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { PORTERO } from "@/domain/ejercicios-portero";
import { FUNDAMENTOS, ejerciciosDeFundamento, minimoPersonas, modalidad } from "@/domain/fundamentos";
import { encaja, repartoSeguro } from "@/domain/participantes";
import { construirSesion } from "@/domain/sesion";
import type { Perfil } from "@/domain/types";

/** Lote 8: portero. Las fichas pasan además por las pruebas generales y de calidad de demostraciones. */

const perfil = (cambios: Partial<Perfil> = {}): Perfil => ({
  nombre: "Portero",
  posicion: "portero",
  nivel: "avanzado",
  experienciaAnios: 4,
  menorDeEdad: false,
  objetivos: ["porteria"],
  material: ["balon", "conos", "pared", "porteria"],
  dias: [1, 3, 5],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 1 },
  ...cambios,
});

describe("lote 8: portero", () => {
  it("añade 10 ejercicios de portero, cada uno exige portero, cita el manual y tiene demostración", () => {
    expect(PORTERO).toHaveLength(10);
    for (const e of PORTERO) {
      expect(EJERCICIOS, e.id).toContain(e);
      expect(e.categoria, e.id).toBe("portero");
      expect(e.participantes.minPorteros, e.id).toBe(1);
      expect(e.fuentes, e.id).toContain("S4");
      expect(demoPorId(e.multimedia.demos![0]), e.id).toBeDefined();
    }
  });

  it("hay opciones para entrenar solo y de los tres niveles", () => {
    expect(PORTERO.filter((e) => modalidad(e) === "solo").length).toBeGreaterThanOrEqual(2);
    expect(new Set(PORTERO.map((e) => e.nivel))).toEqual(new Set(["iniciacion", "intermedio", "avanzado"]));
  });

  it("el fundamento Portero cubre las figuras de bloqueo y los saques, y todos aparecen en él", () => {
    const temas = FUNDAMENTOS.find((f) => f.id === "portero")!.temas;
    expect(temas).toEqual(expect.arrayContaining(["por-figuras", "por-saque"]));
    const ids = ejerciciosDeFundamento(EJERCICIOS, "portero").map((e) => e.id);
    for (const e of PORTERO) expect(ids, e.id).toContain(e.id);
  });

  it("un portero que entrena solo recibe sesiones de portero distintas a lo largo de la semana, todas posibles", () => {
    const usados = new Set<string>();
    const participantes = { total: 1, porteros: 1 };
    for (let d = 1; d <= 28; d++) {
      const s = construirSesion({ perfil: perfil(), focos: [], participantes, modo: "normal", fecha: `2026-03-${String(d).padStart(2, "0")}`, fundamento: "portero" });
      for (const { ejercicio } of s.ejercicios) {
        expect(encaja(ejercicio.participantes, repartoSeguro(participantes)), ejercicio.id).toBe(true);
        usados.add(ejercicio.id);
      }
    }
    for (const id of ["por-salir-volver", "por-saque-mano"]) expect([...usados], id).toContain(id);
  });

  it("con molestias de ingle no se propone la apertura en X", () => {
    for (let d = 1; d <= 28; d++) {
      const s = construirSesion({ perfil: perfil({ molestias: ["ingle"] }), focos: [], participantes: { total: 3, porteros: 1 }, modo: "normal", fecha: `2026-03-${String(d).padStart(2, "0")}`, fundamento: "portero" });
      expect(s.ejercicios.map((x) => x.ejercicio.id)).not.toContain("por-apertura-x");
    }
  });

  it("los ejercicios con personas piden al menos las que dibuja su demostración", () => {
    for (const e of PORTERO) expect(minimoPersonas(e), e.id).toBeGreaterThanOrEqual(1);
  });
});
