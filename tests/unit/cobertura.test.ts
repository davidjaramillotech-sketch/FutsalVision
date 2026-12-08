import { describe, expect, it } from "vitest";
import { coberturaCompetencias } from "@/domain/cobertura";
import { COMPETENCIAS } from "@/domain/competencias";

/**
 * Auditoría de cobertura REAL (lote 51): los huecos de cada competencia, contando solo los ejercicios en los que es
 * el tema principal. La lista de huecos conocidos es la deuda que priorizan los lotes siguientes: cerrar un hueco
 * obliga a quitarlo de aquí, y abrir uno nuevo (p. ej. al cambiar el tema de un ejercicio) hace fallar la prueba.
 */
const HUECOS_CONOCIDOS: Record<string, string[]> = {
  "ata-apoyos": ["sin-situacion"],
  "ata-amplitud-profundidad": ["pocos-ejercicios", "sin-progresion"],
  "ata-rotaciones": ["pocos-ejercicios", "sin-progresion"],
  "ata-balon-parado": ["sin-progresion", "sin-situacion"],
  "def-contencion": ["sin-situacion"],
  "def-presion": ["sin-progresion"],
  "por-desplazamientos": ["sin-leccion"],
  "por-blocaje": ["sin-leccion"],
  "por-salidas": ["pocos-ejercicios"],
  "fis-resistencia": ["sin-progresion"],
  "men-decisiones": ["sin-progresion"],
};

describe("cobertura real de las competencias", () => {
  const cobertura = coberturaCompetencias();

  it("los huecos son exactamente los conocidos", () => {
    const reales = Object.fromEntries(cobertura.filter((c) => c.huecos.length).map((c) => [c.competencia.id, c.huecos]));
    expect(reales).toEqual(HUECOS_CONOCIDOS);
  });

  it("cuenta solo el tema principal: mencionar una competencia de pasada no la cubre", () => {
    for (const c of cobertura) for (const e of c.principales) expect(c.competencia.temas as string[], `${c.competencia.id}: ${e.id}`).toContain(e.temas[0]);
  });

  it("cubre todas las competencias y no mide por ejercicios lo que se practica fuera de ellos", () => {
    expect(cobertura).toHaveLength(COMPETENCIAS.length);
    for (const id of ["men-reglas", "men-preparacion", "fis-carga-recuperacion"]) {
      expect(cobertura.find((c) => c.competencia.id === id)!.huecos, id).not.toContain("sin-ejercicios");
    }
  });
});

describe("de la cancha al entrenamiento (lote 53)", () => {
  it("las fichas que remiten a una jugada de Cancha y táctica la citan por su título real y la enlazan como demostración", async () => {
    const { EJERCICIOS } = await import("@/domain/ejercicios");
    const { escenaPorId } = await import("@/domain/escenas");
    for (const e of EJERCICIOS) {
      const cita = e.explicacion.join(" ").match(/Mira antes (?:la jugada )?«([^»]+)» en Cancha y táctica/);
      if (!cita) continue;
      expect(e.multimedia.escenaId, e.id).toBeDefined();
      expect(escenaPorId(e.multimedia.escenaId!)!.titulo, e.id).toBe(cita[1]);
    }
  });
});
