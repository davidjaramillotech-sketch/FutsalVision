import { describe, expect, it } from "vitest";
import { ejercicioPorId } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { FICHAS_TACTICAS } from "@/domain/fichas-tacticas";

/** Lote 69: cada sistema enseña organización, papeles, rotaciones, ventajas, desventajas, cómo atacar con él y cómo defenderlo. */
const sistemas = Object.entries(FICHAS_TACTICAS).filter(([, f]) => f.tipo === "sistema");

describe("fichas de los sistemas", () => {
  it("son 3-1, 4-0, 2-2 y portero-jugador", () => {
    expect(sistemas.map(([id]) => id).sort()).toEqual(["portero-jugador-5v4", "rotacion-40", "sistema-22", "sistema-31"]);
  });

  it.each(sistemas)("%s explica el sistema completo", (_id, f) => {
    const s = f.sistema!;
    expect(s.organizacion.length).toBeGreaterThan(40);
    expect(s.rotaciones.length).toBeGreaterThan(40);
    for (const lista of [s.responsabilidades, s.ventajas, s.desventajas, s.comoAtacar, s.comoDefenderlo]) {
      expect(lista.length).toBeGreaterThanOrEqual(2);
      for (const x of lista) expect(x).toMatch(/^[A-ZÁÉÍÓÚÑ¿].{15,}\.$/);
    }
    expect(f.claves.length).toBeGreaterThanOrEqual(3);
    expect(f.errores.length).toBeGreaterThanOrEqual(3);
    expect(f.ejercicios.length).toBeGreaterThanOrEqual(2);
    for (const e of f.ejercicios) expect(ejercicioPorId(e), e).toBeDefined();
  });

  it("ninguna ventaja se presenta como absoluta: cada sistema tiene tantas desventajas como ventajas o casi", () => {
    for (const [id, f] of sistemas) expect(f.sistema!.desventajas.length, id).toBeGreaterThanOrEqual(f.sistema!.ventajas.length - 1);
  });

  it.each(sistemas)("%s: variantes, cambios de sistema, adaptación y uso (lote 73)", (_id, f) => {
    const s = f.sistema!;
    expect(s.variantes!.length).toBeGreaterThanOrEqual(2);
    for (const v of s.variantes!) {
      expect(["variante", "disposicion"]).toContain(v.tipo);
      expect(v.texto.length).toBeGreaterThan(40);
    }
    expect(s.transiciones!.length).toBeGreaterThanOrEqual(1);
    for (const t of s.transiciones!) {
      expect(t.hacia.length).toBeGreaterThanOrEqual(3);
      for (const k of ["senal", "quien", "companeros", "equilibrio", "espacios", "riesgos", "rival"] as const) expect(t[k].length, k).toBeGreaterThan(5);
    }
    expect(s.adaptacion!.length).toBeGreaterThanOrEqual(3);
    for (const x of s.adaptacion!) expect(x).toMatch(/^Si /);
    expect(s.cuandoUsar!.length).toBeGreaterThan(40);
    expect(s.cuandoEvitar!.length).toBeGreaterThan(40);
    // Honestidad: un sistema colectivo no se entrena solo, y se dice.
    expect(s.gruposPequenos).toMatch(/necesita|no se puede/);
  });

  it("una variante que es solo un dibujo no se presenta como otro sistema: el rombo es el 3-1", () => {
    const rombo = FICHAS_TACTICAS["sistema-31"].sistema!.variantes!.find((v) => /rombo/i.test(v.nombre))!;
    expect(rombo.tipo).toBe("disposicion");
    expect(rombo.texto).toMatch(/no es otro sistema/i);
  });

  it("los cambios de sistema enlazan una jugada animada que existe (lote 79)", () => {
    const conJugada = sistemas.flatMap(([, f]) => f.sistema!.transiciones!.filter((t) => t.jugada));
    expect(conJugada.length).toBeGreaterThanOrEqual(3);
    for (const t of conJugada) expect(escenaPorId(t.jugada!), t.jugada).toBeDefined();
  });
});
