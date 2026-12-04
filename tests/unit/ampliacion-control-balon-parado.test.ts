import { describe, expect, it } from "vitest";
import { demoPorId } from "@/domain/catalogo-demos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { CONTROL_BALON_PARADO } from "@/domain/ejercicios-control-balon-parado";

/** Lote 22: control aéreo, equilibrio y saque de banda. Las pruebas generales cubren fichas y demostraciones. */
describe("lote 22: control aéreo, equilibrio y balón parado", () => {
  it("añade 3 ejercicios con demostración y las mismas personas que pide la ficha", () => {
    expect(CONTROL_BALON_PARADO).toHaveLength(3);
    for (const e of CONTROL_BALON_PARADO) {
      expect(EJERCICIOS, e.id).toContain(e);
      const demo = demoPorId(e.multimedia.demos![0])!;
      expect(demo.tipo, e.id).toBe("esquema");
      if (demo.tipo !== "esquema") continue;
      expect(demo.requisito, e.id).toEqual({ campo: e.participantes.minCampo, porteros: e.participantes.minPorteros });
    }
  });

  it("el saque de banda explica la regla comprobada y cita el reglamento vigente", () => {
    const saque = CONTROL_BALON_PARADO.find((e) => e.id === "bp-banda-atras-tiro")!;
    const texto = saque.explicacion.join(" ");
    expect(texto).toContain("rivales a 5 metros");
    expect(texto).toContain("4 segundos");
    expect(texto).toContain("no vale el gol directo");
    expect(saque.fuentes).toContain("S24");
  });
});
