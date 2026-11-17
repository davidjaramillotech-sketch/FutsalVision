import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONCEPTOS } from "@/domain/conceptos";
import { EJERCICIOS, ejercicioPorId, minutosEstimados } from "@/domain/ejercicios";
import { ESCENAS, escenaPorId, pasoActivo, posicionesEn, validarEscena } from "@/domain/escenas";
import { FUENTES } from "@/domain/fuentes";
import { describirRequisito } from "@/domain/participantes";

describe("calidad de la biblioteca de ejercicios", () => {
  it("los identificadores son únicos", () => {
    const ids = EJERCICIOS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(EJERCICIOS.map((e) => [e.id, e] as const))("%s tiene la ficha completa", (_id, e) => {
    expect(e.titulo.trim()).not.toBe("");
    expect(e.objetivo.trim()).not.toBe("");
    expect(e.explicacion.length).toBeGreaterThanOrEqual(3);
    expect(e.erroresFrecuentes.length).toBeGreaterThanOrEqual(2);
    expect(e.progresion.trim()).not.toBe("");
    expect(e.regresion.trim()).not.toBe("");
    expect(e.adaptacionFatiga.trim()).not.toBe("");
    expect(e.riesgos.length).toBeGreaterThanOrEqual(1);
    for (const r of e.riesgos) {
      expect(r.riesgo.trim()).not.toBe("");
      expect(r.precaucion.trim()).not.toBe("");
    }
    expect(e.dosis.series).toBeGreaterThanOrEqual(1);
    expect(Boolean(e.dosis.reps) !== Boolean(e.dosis.segundos), "reps o segundos, no ambos").toBe(true);
    expect(e.participantes.minCampo + e.participantes.minPorteros >= 0).toBe(true);
    expect(minutosEstimados(e)).toBeGreaterThanOrEqual(1);
    expect(minutosEstimados(e)).toBeLessThanOrEqual(20);
  });

  it("solo portería, movilidad y físico sin balón admiten cero jugadores de campo", () => {
    for (const e of EJERCICIOS) {
      if (e.participantes.minCampo === 0) {
        expect(["portero", "movilidad", "fuerza", "agilidad", "velocidad"], e.id).toContain(e.categoria);
      }
    }
  });

  it("la descripción del requisito nunca queda vacía", () => {
    for (const e of EJERCICIOS) expect(describirRequisito(e.participantes), e.id).toMatch(/^Desde \d/);
    expect(describirRequisito({ minCampo: 0, minPorteros: 0 })).toBe("Desde 1 persona");
    expect(describirRequisito({ minCampo: 0, minPorteros: 1, minPersonas: 2 })).toBe("Desde 2 personas, con 1 portero");
    expect(describirRequisito({ minCampo: 3, minPorteros: 1 })).toBe("Desde 3 de campo y 1 portero");
    expect(describirRequisito({ minCampo: 0, minPorteros: 1 })).toBe("Desde 1 portero");
  });

  it("estima duraciones creíbles para los ejercicios por repeticiones", () => {
    expect(minutosEstimados(ejercicioPorId("res-intermitente")!)).toBe(10);
    expect(minutosEstimados(ejercicioPorId("vel-aceleraciones")!)).toBeGreaterThanOrEqual(5);
  });

  it("las fuentes y escenas citadas existen", () => {
    for (const e of EJERCICIOS) {
      for (const f of e.fuentes) expect(FUENTES[f], `${e.id} cita ${f}`).toBeDefined();
      if (e.multimedia.escenaId) expect(escenaPorId(e.multimedia.escenaId), e.id).toBeDefined();
    }
    for (const c of CONCEPTOS) {
      for (const f of c.fuentes) expect(FUENTES[f], `${c.id} cita ${f}`).toBeDefined();
      if (c.escenaId) expect(escenaPorId(c.escenaId), c.id).toBeDefined();
    }
  });

  it("la escena enlazada no necesita más gente que el ejercicio", () => {
    for (const e of EJERCICIOS) {
      const escena = e.multimedia.escenaId ? escenaPorId(e.multimedia.escenaId) : undefined;
      if (!escena) continue;
      expect(escena.requisito.campo, e.id).toBeLessThanOrEqual(Math.max(e.participantes.minCampo, 1));
      expect(escena.requisito.porteros, e.id).toBeLessThanOrEqual(e.participantes.minPorteros);
    }
  });

  it("ningún contenido afirma evidencia sin citar una fuente", () => {
    for (const x of [...EJERCICIOS, ...CONCEPTOS]) {
      if (x.nivelEvidencia === "E") expect(x.fuentes.length, x.id).toBeGreaterThan(0);
    }
    expect(ejercicioPorId("no-existe")).toBeUndefined();
  });
});

describe("escenas tácticas", () => {
  it.each(ESCENAS.map((e) => [e.id, e] as const))("%s es coherente", (_id, escena) => {
    expect(validarEscena(escena)).toEqual([]);
  });

  it("detecta escenas incoherentes", () => {
    const base = escenaPorId("pared")!;
    expect(validarEscena({ ...base, requisito: { campo: 3, porteros: 0 } })).not.toEqual([]);
    expect(validarEscena({ ...base, fotogramas: [{ t: 1, entidad: "a", pos: [30, 0] }] })).not.toEqual([]);
    expect(validarEscena({ ...base, entidades: base.entidades.filter((e) => e.tipo !== "balon") })).not.toEqual([]);
  });

  it("interpola posiciones entre fotogramas y respeta inicio y final", () => {
    const escena = escenaPorId("uno-contra-portero")!;
    expect(posicionesEn(escena, 0).a).toEqual([5, 0]);
    expect(posicionesEn(escena, 99).a).toEqual([12, 1]);
    const medio = posicionesEn(escena, 0.9).a;
    expect(medio[0]).toBeGreaterThan(5);
    expect(medio[0]).toBeLessThan(12);
    // El portero no se mueve hasta t = 0,8.
    expect(posicionesEn(escena, 0.5).po).toEqual([19.4, 0]);
  });

  it("ninguna posición interpolada sale de la cancha", () => {
    for (const escena of ESCENAS) {
      for (let t = 0; t <= escena.duracion; t += 0.1) {
        for (const [id, [x, y]] of Object.entries(posicionesEn(escena, t))) {
          expect(Math.abs(x), `${escena.id}/${id}`).toBeLessThanOrEqual(20);
          expect(Math.abs(y), `${escena.id}/${id}`).toBeLessThanOrEqual(10);
        }
      }
    }
  });

  it("el paso activo avanza con el tiempo", () => {
    const escena = escenaPorId("pared")!;
    expect(pasoActivo(escena, 0)).toBe(0);
    expect(pasoActivo(escena, escena.duracion)).toBe(escena.pasos.length - 1);
  });
});

describe("portabilidad del dominio", () => {
  it("el dominio no importa React, Next.js ni APIs del navegador", () => {
    const carpeta = join(__dirname, "..", "..", "src", "domain");
    for (const archivo of readdirSync(carpeta)) {
      const codigo = readFileSync(join(carpeta, archivo), "utf8");
      expect(codigo, archivo).not.toMatch(/from ["'](react|next|react-dom)/);
      expect(codigo, archivo).not.toMatch(/\b(window|document|localStorage)\./);
    }
  });
});
