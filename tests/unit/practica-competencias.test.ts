import { describe, expect, it } from "vitest";
import { COMPETENCIAS, ejerciciosDeCompetencia } from "@/domain/competencias";
import { EJERCICIOS } from "@/domain/ejercicios";
import { motivoNoDisponible, practicaParaCompetencia } from "@/domain/practica-competencias";
import { ejerciciosDisponibles } from "@/domain/sesion";
import type { Perfil, RegistroSesion } from "@/domain/types";

const HOY = "2026-12-07";

const perfil = (extra: Partial<Perfil> = {}): Perfil => ({
  nombre: "Prueba",
  posicion: "ala",
  nivel: "avanzado",
  experienciaAnios: 4,
  menorDeEdad: false,
  objetivos: ["tecnica"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [1, 3, 5],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
  ...extra,
});

const practica = (competenciaId: string, o: { perfil?: Partial<Perfil>; total?: number; porteros?: number; registros?: RegistroSesion[] } = {}) =>
  practicaParaCompetencia({
    competenciaId,
    perfil: perfil(o.perfil),
    participantes: { total: o.total ?? 1, porteros: o.porteros ?? 0 },
    registros: o.registros ?? [],
    evaluaciones: [],
    hoy: HOY,
  });

describe("práctica por competencia: mismas reglas de seguridad y disponibilidad que el planificador", () => {
  it("un ejercicio solo se descarta si el planificador tampoco lo permitiría, y al revés", () => {
    const casos: [Partial<Perfil>, number, number][] = [
      [{}, 1, 0],
      [{ material: [], nivel: "iniciacion" }, 2, 0],
      [{ molestias: ["tobillo", "rodilla"], menorDeEdad: true, nivel: "intermedio" }, 4, 1],
      [{ material: ["balon"] }, 1, 1],
      [{}, 10, 2],
    ];
    for (const [extra, total, porteros] of casos) {
      const p = perfil(extra);
      const reparto = { total, campo: total - porteros, porteros };
      const disponibles = new Set(ejerciciosDisponibles(p, reparto).disponibles.map((e) => e.id));
      for (const e of EJERCICIOS) expect(motivoNoDisponible(e, p, reparto) === undefined, e.id).toBe(disponibles.has(e.id));
    }
  });

  it("devuelve como mucho tres candidatos, todos de la competencia y posibles hoy, cada uno con sus motivos", () => {
    for (const c of COMPETENCIAS) {
      const r = practica(c.id, { total: 4, porteros: 1 });
      expect(r.candidatos.length, c.id).toBeLessThanOrEqual(3);
      const propios = new Set(ejerciciosDeCompetencia(c.id));
      for (const k of r.candidatos) {
        expect(propios.has(k.ejercicio.id), `${c.id} → ${k.ejercicio.id}`).toBe(true);
        expect(k.motivos.length).toBeGreaterThan(0);
      }
    }
  });

  it("sin material, solo propone ejercicios sin material y cuenta los descartados por eso", () => {
    const r = practica("tec-pase", { perfil: { material: [] } });
    for (const k of r.candidatos) expect(k.ejercicio.material, k.ejercicio.id).toEqual([]);
    expect(r.descartes.material ?? 0).toBeGreaterThan(0);
  });

  it("portero solo: los ejercicios de portero que se pueden hacer sin nadie más; ninguno de campo", () => {
    const r = practica("por-posicionamiento", { perfil: { posicion: "portero" }, total: 1, porteros: 1 });
    for (const k of r.candidatos) {
      expect(k.ejercicio.participantes.minCampo, k.ejercicio.id).toBe(0);
      expect(k.ejercicio.participantes.minPorteros, k.ejercicio.id).toBeLessThanOrEqual(1);
    }
    const pase = practica("tec-pase", { perfil: { posicion: "portero" }, total: 1, porteros: 1 });
    expect(pase.candidatos).toEqual([]);
    expect(pase.aviso).toMatch(/1 portero/);
    expect(pase.alternativa?.href).toMatch(/^\/lecciones\//);
  });

  it("con pocos participantes, una competencia colectiva no inventa ejercicios: explica el límite y ofrece la lección y «Decide tú»", () => {
    const r = practica("def-pivot", { total: 1 });
    expect(r.candidatos).toEqual([]);
    expect(r.descartes.participantes ?? 0).toBeGreaterThan(0);
    expect(r.aviso).toMatch(/participantes|personas/);
    expect(r.alternativa?.href).toBe("/lecciones/defender-pivot");
    // Lote 55: el enlace lleva a la situación concreta de «Decide tú», no a la cancha en general.
    expect(r.decidir?.href).toBe("/cancha?situacion=decide-defender-pivot");
  });

  it("respeta el nivel: en iniciación no propone ejercicios de niveles superiores", () => {
    const r = practica("tec-regate", { perfil: { nivel: "iniciacion" }, total: 2 });
    for (const k of r.candidatos) expect(k.ejercicio.nivel, k.ejercicio.id).toBe("iniciacion");
    expect(r.descartes.nivel ?? 0).toBeGreaterThan(0);
  });

  it("con molestias en una zona, no propone nada que la cargue; un menor no recibe fuerza intensa", () => {
    const r = practica("fis-fuerza-potencia", { perfil: { molestias: ["rodilla"], menorDeEdad: true, nivel: "intermedio" } });
    for (const k of r.candidatos) {
      expect(k.ejercicio.zonasCarga, k.ejercicio.id).not.toContain("rodilla");
      expect(k.ejercicio.categoria === "fuerza" && k.ejercicio.intensidad === "alta", k.ejercicio.id).toBe(false);
    }
  });

  it("con mucha carga ayer, nada de intensidad alta, y lo explica", () => {
    const cargada: RegistroSesion = {
      id: "r1", fecha: "2026-12-06", modo: "normal", participantes: { total: 1, porteros: 0 },
      items: [], rpe: 9, fatiga: 5, duracionMin: 70,
    };
    const r = practica("fis-velocidad-agilidad", { registros: [cargada] });
    for (const k of r.candidatos) expect(k.ejercicio.intensidad, k.ejercicio.id).not.toBe("alta");
    expect(r.descartes.fatiga ?? 0).toBeGreaterThan(0);
    expect(r.notas.join(" ")).toMatch(/fatiga 5/);
  });

  it("sin historial también recomienda, y dice que nunca lo has hecho; lo hecho ayer va después", () => {
    const r = practica("tec-control");
    expect(r.candidatos.length).toBeGreaterThan(0);
    expect(r.candidatos[0].motivos.join(" ")).toMatch(/Aún no lo has hecho/);
    const ayer: RegistroSesion = {
      id: "r2", fecha: "2026-12-06", modo: "normal", participantes: { total: 1, porteros: 0 },
      items: [{ ejercicioId: r.candidatos[0].ejercicio.id, series: [{ hecho: true }] }], rpe: 5, fatiga: 2, duracionMin: 30,
    };
    const despues = practica("tec-control", { registros: [ayer] });
    expect(despues.candidatos[0].ejercicio.id).not.toBe(r.candidatos[0].ejercicio.id);
  });

  it("una competencia sin ejercicios en la biblioteca lo dice y propone su práctica guiada", () => {
    const r = practica("men-preparacion");
    expect(r.candidatos).toEqual([]);
    expect(r.aviso).toMatch(/no tiene ejercicios/);
    expect(r.alternativa?.href).toBe("/mente");
  });

  it("primero lo que propone una lección de la competencia, y lo dice", () => {
    const r = practica("ata-apoyos", { total: 4 });
    expect(r.candidatos[0].motivos.join(" ")).toMatch(/Lo propone la lección/);
  });

  it("una competencia que no existe no rompe nada", () => {
    const r = practica("no-existe");
    expect(r.candidatos).toEqual([]);
    expect(r.aviso).toMatch(/no existe/);
  });
});
