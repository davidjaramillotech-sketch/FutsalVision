import { describe, expect, it } from "vitest";
import { DATOS_VACIOS, validarDatos } from "@/domain/almacenamiento";
import { MAX_VISTOS, alternarFavorito, anotarVisto, combinarBiblioteca, esFavorito, leerBiblioteca, ultimaRealizacion } from "@/domain/biblioteca-personal";
import { combinarDatos } from "@/domain/copia";
import { EJERCICIOS } from "@/domain/ejercicios";
import type { DatosApp, RegistroSesion } from "@/domain/types";

const [A, B, C] = EJERCICIOS.map((e) => e.id);
const base: DatosApp = { ...DATOS_VACIOS };

describe("favoritos y vistos (lote 101)", () => {
  it("compatibilidad: datos y copias antiguos, sin el campo, se leen idénticos y no lo ganan", () => {
    const antiguo = JSON.parse(JSON.stringify(base));
    const v = validarDatos(antiguo);
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect("biblioteca" in v.datos).toBe(false);
      expect(v.datos).toEqual(antiguo);
    }
    const c = combinarDatos(base, base);
    expect("biblioteca" in c.datos).toBe(false);
  });

  it("ida y vuelta por el almacenamiento: se conserva tal cual", () => {
    let d = alternarFavorito(base, A, "2026-12-10");
    d = anotarVisto(d, B, "2026-12-10");
    const v = validarDatos(JSON.parse(JSON.stringify(d)));
    expect(v.ok && v.datos.biblioteca).toEqual({ favoritos: [{ ejercicioId: A, fecha: "2026-12-10" }], vistos: [{ ejercicioId: B, fecha: "2026-12-10" }] });
  });

  it("validación: forma incorrecta se rechaza; marcas dañadas o de ejercicios que no existen se ignoran; sin repetidos", () => {
    expect(validarDatos({ ...base, biblioteca: "x" }).ok).toBe(false);
    expect(validarDatos({ ...base, biblioteca: { favoritos: "x" } }).ok).toBe(false);
    expect(leerBiblioteca({ favoritos: new Array(1000).fill({ ejercicioId: A, fecha: "2026-12-10" }) })).toBeNull();
    const b = leerBiblioteca({
      favoritos: [{ ejercicioId: A, fecha: "2026-12-01" }, { ejercicioId: A, fecha: "2026-12-05" }, { ejercicioId: "no-existe", fecha: "2026-12-01" }, { ejercicioId: B, fecha: "31-12-2026" }, null, 7],
      vistos: [{ ejercicioId: C, fecha: "2026-12-02" }, { ejercicioId: B, fecha: "2026-12-09" }],
    });
    expect(b).toEqual({ favoritos: [{ ejercicioId: A, fecha: "2026-12-05" }], vistos: [{ ejercicioId: B, fecha: "2026-12-09" }, { ejercicioId: C, fecha: "2026-12-02" }] });
  });

  it("marcar y desmarcar un favorito", () => {
    const d = alternarFavorito(base, A, "2026-12-10");
    expect(esFavorito(d, A)).toBe(true);
    expect(esFavorito(alternarFavorito(d, A, "2026-12-10"), A)).toBe(false);
    expect(alternarFavorito(base, "no-existe", "2026-12-10")).toBe(base);
  });

  it("ver la misma ficha otra vez el mismo día (recarga) no escribe nada; otro ejercicio sube al principio sin repetirse", () => {
    const d1 = anotarVisto(base, A, "2026-12-10");
    expect(anotarVisto(d1, A, "2026-12-10")).toBe(d1);
    const d2 = anotarVisto(anotarVisto(d1, B, "2026-12-10"), A, "2026-12-10");
    expect(d2.biblioteca!.vistos.map((v) => v.ejercicioId)).toEqual([A, B]);
    let d = base;
    for (const e of EJERCICIOS.slice(0, MAX_VISTOS + 5)) d = anotarVisto(d, e.id, "2026-12-10");
    expect(d.biblioteca!.vistos).toHaveLength(MAX_VISTOS);
  });

  it("combinar copias une favoritos y vistos sin repetir", () => {
    const x = alternarFavorito(anotarVisto(base, A, "2026-12-01"), A, "2026-12-01").biblioteca;
    const y = alternarFavorito(anotarVisto(base, A, "2026-12-08"), B, "2026-12-08").biblioteca;
    const c = combinarBiblioteca(x, y)!;
    expect(c.favoritos.map((f) => f.ejercicioId).sort()).toEqual([A, B].sort());
    expect(c.vistos).toEqual([{ ejercicioId: A, fecha: "2026-12-08" }]);
    expect(combinarDatos({ ...base, biblioteca: x }, { ...base, biblioteca: y }).datos.biblioteca).toEqual(c);
  });

  it("realizado sale solo de las sesiones con alguna serie hecha; ver una ficha no cuenta", () => {
    const reg = (id: string, fecha: string, hecho: boolean): RegistroSesion => ({
      id, fecha, modo: "normal", participantes: { total: 1, porteros: 0 }, rpe: 5, fatiga: 2, duracionMin: 30,
      items: [{ ejercicioId: A, series: [{ hecho }] }],
    });
    expect(ultimaRealizacion([], A)).toBeNull();
    expect(ultimaRealizacion([reg("r1", "2026-12-01", false)], A)).toBeNull();
    expect(ultimaRealizacion([reg("r1", "2026-12-01", true), reg("r2", "2026-12-07", true), reg("r3", "2026-12-09", false)], A)).toEqual({ fecha: "2026-12-07", veces: 2 });
    expect(ultimaRealizacion([reg("r1", "2026-12-01", true)], B)).toBeNull();
  });
});
