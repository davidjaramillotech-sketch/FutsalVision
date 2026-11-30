import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "@/domain/ejercicios";
import { motivosDeEleccion } from "@/domain/motivos";
import { repartoSeguro } from "@/domain/participantes";
import { construirSesion } from "@/domain/sesion";
import type { Perfil } from "@/domain/types";

const perfil: Perfil = {
  nombre: "Dani",
  posicion: "cierre",
  nivel: "avanzado",
  experienciaAnios: 3,
  menorDeEdad: false,
  objetivos: ["regate", "tactica"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [1, 3, 5],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 4, porteros: 0 },
};
const reparto = repartoSeguro({ total: 4, porteros: 0 });
const base = { focos: [], posicion: "cierre" as const, reparto };

describe("por qué se elige cada ejercicio", () => {
  it("explica el calentamiento y la vuelta a la calma", () => {
    expect(motivosDeEleccion(ejercicioPorId("mov-activacion")!, base)[0]).toMatch(/Calentamiento/);
    expect(motivosDeEleccion(ejercicioPorId("mov-vuelta-calma")!, base)[0]).toMatch(/Vuelta a la calma/);
  });

  it("distingue el fundamento principal del secundario, y el área manda sobre el fundamento", () => {
    const pared = ejercicioPorId("tac-pared")!;
    expect(motivosDeEleccion(pared, { ...base, fundamento: "tactica" })[0]).toBe("Trabaja Táctica, el fundamento elegido.");
    expect(motivosDeEleccion(pared, { ...base, fundamento: "pase" })[0]).toBe("También trabaja Pase.");
    expect(motivosDeEleccion(pared, { ...base, area: "tactica", fundamento: "pase" })[0]).toBe("Es del área que has elegido: Táctica.");
  });

  it("nombra el foco de hoy, la posición solo si el ejercicio la marca y el grupo solo si hace falta", () => {
    const cierre = ejercicioPorId("pas-largo-cambio-orientacion")!;
    const motivos = motivosDeEleccion(cierre, { ...base, focos: ["tecnica"] });
    expect(motivos).toContain("Foco de hoy: Técnica.");
    expect(motivos).toContain("Útil para tu posición (cierre).");
    expect(motivos).toContain("Encaja con las 4 personas de hoy.");
    const solo = motivosDeEleccion(ejercicioPorId("tec-pared-pases")!, { ...base, posicion: "portero" });
    expect(solo).toEqual(["Completa la sesión."]);
  });

  it("cada ejercicio de cualquier sesión tiene al menos un motivo y ninguno principal queda sin explicar", () => {
    for (const fundamento of [undefined, "pase", "defensa", "juego"] as const) {
      for (let d = 1; d <= 7; d++) {
        const participantes = { total: 4, porteros: 0 };
        const s = construirSesion({ perfil, focos: ["tecnica", "tactica"], participantes, modo: "normal", fecha: `2026-03-0${d}`, fundamento });
        for (const { ejercicio } of s.ejercicios) {
          const m = motivosDeEleccion(ejercicio, { fundamento, focos: s.focos, posicion: perfil.posicion, reparto: s.reparto });
          expect(m.length, ejercicio.id).toBeGreaterThanOrEqual(1);
          if (!ejercicio.id.startsWith("mov-")) expect(m[0], `${ejercicio.id} ${fundamento} ${d}`).not.toBe("Completa la sesión.");
        }
      }
    }
  });
});
