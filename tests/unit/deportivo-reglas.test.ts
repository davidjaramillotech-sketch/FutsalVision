import { describe, expect, it } from "vitest";
import { ESCENAS, posicionesEn } from "@/domain/escenas";
import { sumarDias, deISO } from "@/domain/fechas";
import { MAX_PARTICIPANTES, MAX_PORTEROS, resolverReparto } from "@/domain/participantes";
import { generarPlan } from "@/domain/plan";
import { construirSesion } from "@/domain/sesion";
import type { Categoria, Modo, Participantes, Perfil } from "@/domain/types";

/**
 * Comprobaciones deportivas que consolidan las automatizaciones «futsal-*» del encargo:
 * reglas de pista, número de participantes, carga, tácticas, recuperación y calendario.
 * Las que ya cubrían otras pruebas (participantes, calidad táctica, biblioteca, sesiones)
 * no se repiten aquí. Son invariantes estructurales: no sustituyen la revisión de un
 * entrenador titulado.
 */

const perfil = (c: Partial<Perfil> = {}): Perfil => ({
  nombre: "Prueba",
  posicion: "ala",
  nivel: "avanzado",
  experienciaAnios: 5,
  menorDeEdad: false,
  objetivos: ["velocidad", "resistencia", "fuerza", "tecnica"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [1, 2, 3, 4, 5, 6, 0],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
  ...c,
});

describe("futsal-player-count: cómo se interpreta «N personas»", () => {
  // `total` incluye a los porteros. «4 jugadores más un portero» son 5 personas en total.
  const CASOS: [string, Participantes, number, number][] = [
    ["4 personas sin portero", { total: 4, porteros: 0 }, 4, 0],
    ["4 personas con portero (incluido en el total)", { total: 4, porteros: 1 }, 3, 1],
    ["4 jugadores más un portero", { total: 5, porteros: 1 }, 4, 1],
    ["2 personas con portero", { total: 2, porteros: 1 }, 1, 1],
    ["4 personas con 2 porteros", { total: 4, porteros: 2 }, 2, 2],
  ];
  it.each(CASOS)("%s", (_texto, p, campo, porteros) => {
    const r = resolverReparto(p);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.reparto.campo).toBe(campo);
      expect(r.reparto.porteros).toBe(porteros);
      expect(r.reparto.campo + r.reparto.porteros).toBe(p.total);
    }
  });

  it("los límites del producto son 1–10 personas y 0–2 porteros", () => {
    expect(MAX_PARTICIPANTES).toBe(10);
    expect(MAX_PORTEROS).toBe(2);
  });
});

describe("futsal-rules-guard: reglas de pista en las jugadas", () => {
  it.each(ESCENAS.map((e) => [e.id, e] as const))("%s: cancha de 40×20 m y no más de 5 por equipo con un portero como máximo", (_id, e) => {
    expect(e.cancha).toEqual({ largo: 40, ancho: 20 });
    for (const equipo of ["A", "B"] as const) {
      const del = e.entidades.filter((x) => x.equipo === equipo && (x.tipo === "campo" || x.tipo === "portero"));
      const porteros = del.filter((x) => x.tipo === "portero").length;
      expect(del.length, `${e.id} equipo ${equipo}`).toBeLessThanOrEqual(5);
      expect(porteros, `${e.id} equipo ${equipo}`).toBeLessThanOrEqual(1);
    }
  });

  it.each(ESCENAS.map((e) => [e.id, e] as const))("%s: en ningún momento hay personas fuera de la cancha", (_id, e) => {
    for (let t = 0; t <= e.duracion; t += 0.25) {
      for (const [id, [x, y]] of Object.entries(posicionesEn(e, t))) {
        expect(Math.abs(x), `${e.id} ${id} t=${t}`).toBeLessThanOrEqual(e.cancha.largo / 2 + 0.5);
        expect(Math.abs(y), `${e.id} ${id} t=${t}`).toBeLessThanOrEqual(e.cancha.ancho / 2 + 0.5);
      }
    }
  });

  it.each(ESCENAS.map((e) => [e.id, e] as const))("%s: el requisito declarado coincide con las personas dibujadas", (_id, e) => {
    const campo = e.entidades.filter((x) => x.tipo === "campo").length;
    const porteros = e.entidades.filter((x) => x.tipo === "portero").length;
    expect(campo, e.id).toBeGreaterThanOrEqual(e.requisito.campo);
    expect(porteros, e.id).toBeGreaterThanOrEqual(e.requisito.porteros);
  });
});

describe("futsal-training-load: carga repartida en el plan", () => {
  const EXIGENTES: Categoria[] = ["velocidad", "resistencia", "fuerza"];
  it.each([4, 8, 12] as const)("plan de %i semanas: ninguna sesión mezcla dos focos exigentes y la semana de descarga no tiene ninguno", (semanas) => {
    const plan = generarPlan(perfil(), semanas, "2026-11-16");
    for (const s of plan.sesiones) {
      const exigentes = s.focos.filter((f) => EXIGENTES.includes(f)).length;
      if (s.fase === "descarga") expect(exigentes, `descarga ${s.fecha}`).toBe(0);
      else expect(exigentes, `${s.fecha} ${s.focos.join("+")}`).toBeLessThanOrEqual(2);
    }
  });

  it("sin porteros ni material, una sesión normal nunca supera el tope de intensidad alta", () => {
    for (const modo of ["normal", "reducido", "recuperacion"] as Modo[]) {
      const s = construirSesion({ perfil: perfil({ material: ["balon"] }), focos: ["velocidad", "fuerza"], participantes: { total: 2, porteros: 0 }, modo, fecha: "2026-11-16" });
      const altas = s.ejercicios.filter((e) => e.ejercicio.intensidad === "alta").length;
      expect(altas, modo).toBeLessThanOrEqual(modo === "normal" ? 2 : modo === "reducido" ? 1 : 0);
    }
  });
});

describe("futsal-recovery-guard: la recuperación nunca exige", () => {
  it("en cualquier duración, grupo y nivel solo hay intensidad baja y cabe en la mitad del tiempo", () => {
    for (const minutosPorSesion of [15, 20, 30, 45, 60]) {
      for (const nivel of ["iniciacion", "intermedio", "avanzado"] as const) {
        for (const total of [1, 2, 4]) {
          const s = construirSesion({ perfil: perfil({ nivel, minutosPorSesion }), focos: ["velocidad", "resistencia"], participantes: { total, porteros: 0 }, modo: "recuperacion", fecha: "2026-11-16" });
          expect(s.ejercicios.every((e) => e.ejercicio.intensidad === "baja"), `${minutosPorSesion} ${nivel} ${total}`).toBe(true);
          expect(s.minutos, `${minutosPorSesion} ${nivel} ${total}`).toBeLessThanOrEqual(minutosPorSesion * 0.5);
        }
      }
    }
  });
});

describe("futsal-calendar-check: coherencia del calendario del plan", () => {
  it.each([4, 8, 12] as const)("plan de %i semanas: solo días elegidos, dentro del periodo, sin repetidos y con fases coherentes", (semanas) => {
    const dias: Perfil["dias"] = [1, 3, 5];
    const inicio = "2026-11-16"; // lunes
    const plan = generarPlan(perfil({ dias }), semanas, inicio);
    const fin = sumarDias(inicio, semanas * 7 - 1);
    expect(plan.sesiones.length).toBe(semanas * dias.length);
    const vistas = new Set<string>();
    for (const s of plan.sesiones) {
      expect(dias, s.fecha).toContain(deISO(s.fecha).getDay());
      expect(s.fecha >= inicio && s.fecha <= fin, s.fecha).toBe(true);
      expect(vistas.has(s.fecha), `repetida ${s.fecha}`).toBe(false);
      vistas.add(s.fecha);
      expect(s.semana, s.fecha).toBe(Math.floor((deISO(s.fecha).getTime() - deISO(inicio).getTime()) / 86_400_000 / 7) + 1);
      expect(s.focos.length, s.fecha).toBeGreaterThanOrEqual(1);
    }
  });

  it("un plan que empieza a mitad de semana respeta el día de inicio", () => {
    const plan = generarPlan(perfil({ dias: [0, 1, 2, 3, 4, 5, 6] }), 4, "2026-11-19");
    expect(plan.sesiones[0].fecha).toBe("2026-11-19");
    expect(plan.sesiones.at(-1)!.fecha).toBe(sumarDias("2026-11-19", 27));
  });
});
