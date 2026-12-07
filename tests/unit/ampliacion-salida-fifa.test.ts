import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { SALIDA_FIFA } from "@/domain/ejercicios-salida-fifa";
import { FUENTES } from "@/domain/fuentes";
import { ejerciciosDisponibles } from "@/domain/sesion";

/** Lote 46: los dos planes de la FIFA que seguían sin usar. Las pruebas generales cubren fichas, temas y demostraciones. */
describe("lote 46: salida jugada y control bajo presión (planes de futsal de la FIFA)", () => {
  const salida = SALIDA_FIFA[0];

  it("la salida por mitades usa su plan oficial, leído completo, y pide 8 de campo y 2 porteros", () => {
    expect(SALIDA_FIFA).toHaveLength(1);
    expect(EJERCICIOS).toContain(salida);
    const f = FUENTES[salida.fuentes[0]];
    expect(f.organizacion).toBe("FIFA Training Centre");
    expect(f.lectura).toBe("completa");
    expect(f.url).toContain("futsal_playing_out_from_the_back_under_pressure-ES");
    expect(salida.participantes).toEqual({ minCampo: 8, minPorteros: 2 });
  });

  it("conserva lo que la distingue de «El pívot como salida por zonas»: tres pases y bloqueos antes del pívot", () => {
    const texto = salida.explicacion.join(" ");
    expect(texto).toMatch(/encadenar tres pases seguidos antes de buscar al pívot/);
    expect(texto).toMatch(/quédate quieto y no empujes/);
    const zonas = EJERCICIOS.find((e) => e.id === "jue-pivot-salida-por-zonas")!.explicacion.join(" ");
    expect(zonas).not.toMatch(/tres pases|bloque/);
  });

  it("el bloqueo es seguro y legal en la ficha: quieto, sin empujar y sin contacto en la iniciación", () => {
    expect(salida.erroresFrecuentes.join(" ")).toMatch(/pitar falta/);
    expect(salida.riesgos.map((r) => r.precaucion).join(" ")).toMatch(/En la iniciación, sin contacto/);
  });

  it("el control bajo presión no duplica la posesión 4 contra 4 con comodín: la amplía y cita el plan", () => {
    const posesion = EJERCICIOS.find((e) => e.id === "tec-posesion-dos-toques")!;
    expect(posesion.fuentes).toEqual(["S25", "S56"]);
    expect(posesion.progresion).toMatch(/tras tres pases seguidos se juega en toda la pista/);
    expect(FUENTES.S56.url).toContain("futsal_ball-control-ES");
    expect(EJERCICIOS.filter((e) => /comodín/i.test(e.titulo) && e.temas.includes("hab-control-orientado"))).toHaveLength(1);
  });

  it("el planificador no la propone si faltan porteros o jugadores", () => {
    const ids = (campo: number, porteros: number) =>
      ejerciciosDisponibles(
        { nivel: "avanzado", menorDeEdad: false, material: ["balon", "porteria", "conos"], molestias: [] },
        { total: campo + porteros, campo, porteros },
      ).disponibles.map((e) => e.id);
    expect(ids(8, 2)).toContain(salida.id);
    expect(ids(8, 1)).not.toContain(salida.id);
    expect(ids(7, 2)).not.toContain(salida.id);
  });
});
