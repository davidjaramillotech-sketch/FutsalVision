import { describe, expect, it } from "vitest";
import { CASOS_TACTICOS, casoPorId } from "@/domain/casos-tacticos";
import { COMPETENCIAS } from "@/domain/competencias";
import { SITUACIONES } from "@/domain/decisiones";
import { EJERCICIOS } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { leccionPorId } from "@/domain/lecciones";
import { recorridoCompetencia } from "@/domain/recorrido-competencia";

/** Lote 55: de entender a evaluar, con enlaces que existen de verdad. */
describe("recorrido de cada competencia", () => {
  it("el tercer hombre (apoyos) se puede entender, ver, practicar y evaluar con enlaces concretos", () => {
    const r = recorridoCompetencia("ata-apoyos");
    const paso = (p: string) => r.pasos.find((x) => x.paso === p)!;
    expect(r.pasos.map((p) => p.paso)).toEqual(["entender", "ver", "practicar", "decidir", "evaluar"]);
    expect(paso("entender").enlaces.map((e) => e.href)).toContain("/lecciones/tercer-hombre");
    expect(paso("ver").enlaces.length).toBeGreaterThan(0);
    expect(paso("practicar").enlaces[0].texto).toMatch(/\(iniciación\)$/);
  });

  it("todos los enlaces llevan a algo que existe: lección, jugada, ejercicio o situación", () => {
    for (const c of COMPETENCIAS) {
      for (const p of recorridoCompetencia(c.id).pasos) {
        for (const e of p.enlaces) {
          const [ruta, consulta] = e.href.split("?");
          if (ruta.startsWith("/lecciones/")) expect(leccionPorId(ruta.slice(11)), e.href).toBeDefined();
          else if (ruta.startsWith("/biblioteca/")) expect(EJERCICIOS.some((x) => x.id === ruta.slice(12)), e.href).toBe(true);
          else if (consulta?.startsWith("jugada=")) expect(escenaPorId(decodeURIComponent(consulta.slice(7))), e.href).toBeDefined();
          else if (consulta?.startsWith("situacion=")) expect(SITUACIONES.some((s) => s.id === decodeURIComponent(consulta.slice(10))), e.href).toBe(true);
          else if (consulta?.startsWith("caso=")) expect(casoPorId(decodeURIComponent(consulta.slice(5))), e.href).toBeDefined();
          else if (ruta === "/cancha") throw new Error(`enlace de la cancha no reconocido: ${e.href}`);
        }
      }
    }
  });

  it("un paso sin contenido lo dice; lo que se practica fuera de los ejercicios enlaza a su sección", () => {
    for (const c of COMPETENCIAS) for (const p of recorridoCompetencia(c.id).pasos) if (!p.enlaces.length) expect(p.vacio, `${c.id}/${p.paso}`).toBeTruthy();
    const mente = recorridoCompetencia("men-preparacion").pasos.find((p) => p.paso === "practicar")!;
    expect(mente.enlaces[0].href).toBe("/mente");
  });

  it("practicar va de menos a más nivel", () => {
    const orden = { iniciacion: 0, intermedio: 1, avanzado: 2 } as const;
    for (const c of COMPETENCIAS) {
      const niveles = recorridoCompetencia(c.id, 10).pasos.find((p) => p.paso === "practicar")!.enlaces.map((e) => EJERCICIOS.find((x) => `/biblioteca/${x.id}` === e.href)?.nivel).filter((n) => n !== undefined);
      expect(niveles.map((n) => orden[n]), c.id).toEqual([...niveles.map((n) => orden[n])].sort((a, b) => a - b));
    }
  });

  it("los casos reales aparecen entre verlo en la cancha y practicarlo, solo donde los hay (lote 77)", () => {
    const pasos = recorridoCompetencia("ata-rotaciones").pasos.map((p) => p.paso);
    expect(pasos).toEqual(["entender", "ver", "caso", "practicar", "decidir", "evaluar"]);
    expect(recorridoCompetencia("tec-control").pasos.map((p) => p.paso)).not.toContain("caso");
  });

  it("cada caso aparece en el recorrido de al menos una competencia, como mucho tres por paso y sin repetir", () => {
    const vistos = new Set<string>();
    for (const c of COMPETENCIAS) {
      const paso = recorridoCompetencia(c.id).pasos.find((p) => p.paso === "caso");
      if (!paso) continue;
      expect(paso.enlaces.length, c.id).toBeLessThanOrEqual(3);
      expect(new Set(paso.enlaces.map((e) => e.href)).size, c.id).toBe(paso.enlaces.length);
      for (const e of paso.enlaces) vistos.add(decodeURIComponent(e.href.split("caso=")[1]));
    }
    for (const c of CASOS_TACTICOS) expect(vistos.has(c.id), c.id).toBe(true);
  });
});
