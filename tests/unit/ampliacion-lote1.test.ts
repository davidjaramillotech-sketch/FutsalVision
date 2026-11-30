import { describe, expect, it } from "vitest";
import { EJERCICIOS, ejercicioPorId } from "@/domain/ejercicios";
import { PASE_DEFENSA } from "@/domain/ejercicios-pase-defensa";
import { RECUPERACION } from "@/domain/ejercicios-recuperacion";
import { FUNDAMENTOS, ejerciciosDeFundamento, temaPrincipalEn, type IdFundamento } from "@/domain/fundamentos";
import { SESIONES_MENTE } from "@/domain/mente";
import { encaja, repartoSeguro } from "@/domain/participantes";
import {
  BIBLIOTECA_RECUPERACION, DURACIONES_RECUPERACION, MOMENTOS_RECUPERACION, PRACTICA_RESPIRACION, SENALES_DE_ALARMA,
  RESPIRACION_MAXIMA, bibliotecaPorRegion, consejoPorSenales, rutinaRecuperacion, type ContextoRecuperacion,
} from "@/domain/recuperacion";
import { candidatosPrincipales, construirSesion, ejerciciosDisponibles } from "@/domain/sesion";
import type { Perfil, Posicion, Zona } from "@/domain/types";

/**
 * Ampliación, lote 1 (2026-11): Pase, Defensa y Recuperación, sesiones por fundamento y rutinas de
 * recuperación. Las fichas pasan además por las pruebas generales (biblioteca, taxonomía y calidad de
 * las demostraciones).
 */

const perfil = (cambios: Partial<Perfil> = {}): Perfil => ({
  nombre: "Dani",
  posicion: "ala",
  nivel: "avanzado",
  experienciaAnios: 3,
  menorDeEdad: false,
  objetivos: ["regate", "tactica"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [1, 3, 5],
  minutosPorSesion: 60,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
  ...cambios,
});

const dias = Array.from({ length: 21 }, (_, d) => `2026-03-${String(d + 1).padStart(2, "0")}`);
const principales = (s: ReturnType<typeof construirSesion>) =>
  s.ejercicios.filter((x) => x.ejercicio.id !== "mov-activacion" && x.ejercicio.id !== "mov-vuelta-calma");

describe("lote 1: contenido", () => {
  it("añade 9 ejercicios de Pase y Defensa y 5 de recuperación, sin tocar ningún id anterior", () => {
    expect(PASE_DEFENSA).toHaveLength(9);
    expect(RECUPERACION).toHaveLength(5);
    for (const e of [...PASE_DEFENSA, ...RECUPERACION]) expect(EJERCICIOS, e.id).toContain(e);
  });

  it("Pase cubre los siete apartados aprobados y Defensa sus cinco temas nuevos, cada uno con algún ejercicio", () => {
    const pase = FUNDAMENTOS.find((f) => f.id === "pase")!;
    const defensa = FUNDAMENTOS.find((f) => f.id === "defensa")!;
    for (const t of [...pase.temas, ...defensa.temas]) {
      expect(EJERCICIOS.some((e) => e.temas.includes(t)), t).toBe(true);
    }
    expect(ejerciciosDeFundamento(EJERCICIOS, "defensa").length).toBeGreaterThanOrEqual(6);
  });

  it("la recuperación es de intensidad baja, regenerativa y declara las zonas que mueve", () => {
    for (const e of RECUPERACION) {
      expect(e.intensidad, e.id).toBe("baja");
      expect(e.categoria, e.id).toBe("movilidad");
      expect(e.temas[0], e.id).toBe("fis-recuperacion");
    }
    expect(ejercicioPorId("rec-movilidad-columna")!.zonasCarga).toContain("espalda");
  });

  it("cada ejercicio de defensa por parejas o grupo explica qué hacer al entrenar solo", () => {
    for (const e of PASE_DEFENSA.filter((x) => x.participantes.minCampo > 1)) {
      expect(e.alternativaIndividual?.length ?? 0, e.id).toBeGreaterThan(10);
    }
  });
});

describe("sesión por fundamento (decisión 1)", () => {
  const casos: [IdFundamento, number, number][] = [
    ["pase", 1, 0], ["pase", 2, 0], ["pase", 4, 0], ["defensa", 2, 0], ["defensa", 3, 0], ["defensa", 4, 1],
    ["control", 1, 0], ["tiro", 2, 1], ["portero", 1, 1], ["juego", 4, 0], ["fisico", 1, 0], ["tactica", 4, 1],
  ];

  it.each(casos)("%s con %i personas y %i porteros: solo ejercicios del fundamento, posibles y sin repetir", (f, total, porteros) => {
    for (const fecha of dias) {
      const s = construirSesion({ perfil: perfil(), focos: [], participantes: { total, porteros }, modo: "normal", fecha, fundamento: f });
      const ids = s.ejercicios.map((x) => x.ejercicio.id);
      expect(new Set(ids).size, fecha).toBe(ids.length);
      for (const x of s.ejercicios) expect(encaja(x.ejercicio.participantes, s.reparto), `${fecha} ${x.ejercicio.id}`).toBe(true);
      const delFundamento = new Set(ejerciciosDeFundamento(EJERCICIOS, f).map((e) => e.id));
      if (!s.avisos.some((a) => a.startsWith("Hoy no hay ejercicios"))) {
        for (const x of principales(s)) expect(delFundamento.has(x.ejercicio.id), `${f} ${fecha} ${x.ejercicio.id}`).toBe(true);
      }
    }
  });

  it("los de tema principal van antes que los secundarios dentro de cada categoría", () => {
    for (const fecha of dias) {
      const s = construirSesion({ perfil: perfil(), focos: [], participantes: { total: 4, porteros: 0 }, modo: "normal", fecha, fundamento: "pase" });
      const p = principales(s).map((x) => x.ejercicio);
      // Con cuatro personas hay de sobra ejercicios de Pase como tema principal: entran antes que los secundarios.
      expect(temaPrincipalEn(p[0], "pase"), `${fecha} ${p[0].id}`).toBe(true);
    }
  });

  it("Defensa con dos personas trae los ejercicios nuevos de defensa individual", () => {
    const usados = new Set<string>();
    for (const fecha of dias) {
      const s = construirSesion({ perfil: perfil(), focos: [], participantes: { total: 2, porteros: 0 }, modo: "normal", fecha, fundamento: "defensa" });
      for (const x of principales(s)) usados.add(x.ejercicio.id);
    }
    expect(usados.has("def-temporizar-banda")).toBe(true);
    expect(usados.has("def-perfil-desplazamientos")).toBe(true);
  });

  it("respeta material, nivel, molestias, menores y modo, igual que con un área", () => {
    for (const fecha of dias) {
      const sinMaterial = construirSesion({ perfil: perfil({ material: [] }), focos: [], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha, fundamento: "pase" });
      for (const x of sinMaterial.ejercicios) expect(x.ejercicio.material, x.ejercicio.id).toEqual([]);
      const inicial = construirSesion({ perfil: perfil({ nivel: "iniciacion" }), focos: [], participantes: { total: 3, porteros: 0 }, modo: "normal", fecha, fundamento: "defensa" });
      for (const x of inicial.ejercicios) expect(x.ejercicio.nivel, x.ejercicio.id).toBe("iniciacion");
      const tobillo = construirSesion({ perfil: perfil({ molestias: ["tobillo"] }), focos: [], participantes: { total: 2, porteros: 0 }, modo: "normal", fecha, fundamento: "defensa" });
      for (const x of tobillo.ejercicios) expect(x.ejercicio.zonasCarga, x.ejercicio.id).not.toContain("tobillo");
      const rec = construirSesion({ perfil: perfil(), focos: [], participantes: { total: 2, porteros: 0 }, modo: "recuperacion", fecha, fundamento: "pase" });
      for (const x of rec.ejercicios) expect(x.ejercicio.intensidad, x.ejercicio.id).toBe("baja");
    }
  });

  it("si el fundamento no es posible hoy, avisa y propone la sesión habitual", () => {
    // Defensa necesita al menos un compañero salvo «Perfil defensivo», que pide conos: sin material no hay nada.
    const s = construirSesion({ perfil: perfil({ material: [] }), focos: ["tecnica"], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha: "2026-03-02", fundamento: "defensa" });
    expect(s.avisos.some((a) => a.includes("Defensa"))).toBe(true);
    expect(s.ejercicios.length).toBeGreaterThan(0);
  });

  it("el recuento de «posibles» por fundamento coincide con lo que usa la sesión", () => {
    for (const total of [1, 2, 4]) {
      for (const modo of ["normal", "reducido", "recuperacion"] as const) {
        for (const descarga of [false, true]) {
          const disponibles = ejerciciosDisponibles(perfil(), repartoSeguro({ total, porteros: 0 }), modo).disponibles;
          for (const f of FUNDAMENTOS) {
            const n = ejerciciosDeFundamento(candidatosPrincipales(disponibles, modo, descarga), f.id).length;
            const s = construirSesion({ perfil: perfil(), focos: [], participantes: { total, porteros: 0 }, modo, fecha: "2026-03-02", fundamento: f.id, descarga });
            expect(s.avisos.some((a) => a.includes("Hoy no hay ejercicios de")), `${f.id} ${total} ${modo} ${descarga}`).toBe(n === 0);
          }
        }
      }
    }
  });

  it("ningún ejercicio secundario va antes que uno de tema principal, aunque sean de focos distintos", () => {
    for (const f of ["pase", "defensa", "juego", "tiro"] as const) {
      for (const fecha of dias) {
        const s = construirSesion({ perfil: perfil({ minutosPorSesion: 60 }), focos: [], participantes: { total: 9, porteros: 1 }, modo: "normal", fecha, fundamento: f });
        const orden = principales(s).map((x) => temaPrincipalEn(x.ejercicio, f));
        const primerSecundario = orden.indexOf(false);
        if (primerSecundario >= 0) expect(orden.slice(primerSecundario).some(Boolean), `${f} ${fecha}`).toBe(false);
      }
    }
  });

  it("con área y fundamento a la vez, manda el área", () => {
    const s = construirSesion({ perfil: perfil(), focos: [], participantes: { total: 2, porteros: 0 }, modo: "normal", fecha: "2026-03-02", area: "fisico", fundamento: "pase" });
    for (const x of principales(s)) expect(x.ejercicio.temas[0].startsWith("fis-"), x.ejercicio.id).toBe(true);
  });
});

describe("rutinas de recuperación", () => {
  const base: ContextoRecuperacion = {
    minutos: 10, momento: "tras-entreno", fatiga: 3, molestias: [], posicion: "ala", material: ["balon", "conos", "pared"],
  };
  const posiciones: Posicion[] = ["ala", "cierre", "pivot", "portero"];

  it("la biblioteca de recuperación solo enlaza ejercicios que existen y de intensidad baja", () => {
    for (const x of BIBLIOTECA_RECUPERACION) {
      const e = ejercicioPorId(x.id);
      expect(e, x.id).toBeDefined();
      expect(e!.intensidad, x.id).toBe("baja");
    }
    expect(bibliotecaPorRegion().every((g) => g.ejercicios.length > 0)).toBe(true);
  });

  it("acaba con la práctica de respiración de Mente y Flow, que existe", () => {
    expect(SESIONES_MENTE.some((s) => s.id === PRACTICA_RESPIRACION)).toBe(true);
  });

  it.each(DURACIONES_RECUPERACION.flatMap((m) => MOMENTOS_RECUPERACION.map((x) => [m, x.id] as const)))(
    "%i minutos, %s: dura exactamente lo pedido, sin repetir ni pasarse, en cualquier posición y fatiga",
    (minutos, momento) => {
      for (const posicion of posiciones) {
        for (const fatiga of [1, 3, 5]) {
          const r = rutinaRecuperacion({ ...base, minutos, momento, posicion, fatiga });
          expect(r.minutos, `${posicion} ${fatiga}`).toBe(minutos);
          const ids = r.pasos.flatMap((p) => (p.tipo === "ejercicio" ? [p.ejercicio.id] : []));
          expect(new Set(ids).size).toBe(ids.length);
          expect(r.pasos.at(-1)?.tipo).toBe("respiracion");
          for (const p of r.pasos) {
            expect(p.minutos).toBeGreaterThanOrEqual(1);
            if (p.tipo === "ejercicio") expect(p.ejercicio.intensidad).toBe("baja");
          }
          expect(ids.length, `${minutos} ${momento} ${posicion} ${fatiga}`).toBeGreaterThanOrEqual(1);
        }
      }
    },
  );

  it("con molestias, deja fuera los ejercicios que mueven esa zona y lo dice sin diagnosticar", () => {
    const zonas: Zona[] = ["tobillo", "espalda", "cadera", "rodilla", "hombro"];
    for (const z of zonas) {
      const r = rutinaRecuperacion({ ...base, minutos: 20, molestias: [z] });
      for (const p of r.pasos) if (p.tipo === "ejercicio") expect(p.ejercicio.zonasCarga, `${z} ${p.ejercicio.id}`).not.toContain(z);
    }
    const r = rutinaRecuperacion({ ...base, minutos: 20, molestias: ["tobillo"] });
    expect(r.avisos.some((a) => a.includes("no es una valoración médica"))).toBe(true);
  });

  it("el día después, con poca fatiga y balón, propone recuperación activa; con fatiga alta, solo lo más suave", () => {
    const activa = rutinaRecuperacion({ ...base, minutos: 15, momento: "dia-siguiente", fatiga: 2 });
    expect(activa.pasos[0].tipo === "ejercicio" && activa.pasos[0].ejercicio.id).toBe("rec-activa-balon");
    const cansado = rutinaRecuperacion({ ...base, minutos: 15, momento: "dia-siguiente", fatiga: 5 });
    const ids = cansado.pasos.flatMap((p) => (p.tipo === "ejercicio" ? [p.ejercicio.id] : []));
    expect(ids).not.toContain("rec-activa-balon");
    expect(ids).not.toContain("fis-recuperacion-trote");
    expect(cansado.avisos.some((a) => a.includes("fatiga"))).toBe(true);
  });

  it("el portero empieza la movilidad por hombros y espalda alta; un jugador de campo, por tobillo", () => {
    const movilidad = (posicion: Posicion) =>
      rutinaRecuperacion({ ...base, minutos: 10, posicion }).pasos.flatMap((p) => (p.tipo === "ejercicio" && p.ejercicio.id !== "mov-vuelta-calma" ? [p.ejercicio.id] : []));
    expect(movilidad("portero")[0]).toBe("rec-hombros-espalda-alta");
    expect(movilidad("ala")[0]).toBe("rec-tobillo-pie");
  });

  it("sin balón no propone ejercicios con balón; con una fatiga no válida no falla", () => {
    const r = rutinaRecuperacion({ ...base, minutos: 20, momento: "dia-siguiente", fatiga: 1, material: [] });
    for (const p of r.pasos) if (p.tipo === "ejercicio") expect(p.ejercicio.material).toEqual([]);
    expect(rutinaRecuperacion({ ...base, fatiga: Number.NaN }).minutos).toBe(10);
  });

  it("con cualquier combinación de molestias no rellena el tiempo con respiración: se acorta y lo dice", () => {
    const zonas: Zona[] = ["tobillo", "rodilla", "cadera", "ingle", "espalda", "hombro", "muneca"];
    for (let mascara = 0; mascara < 2 ** zonas.length; mascara++) {
      const molestias = zonas.filter((_, i) => mascara & (1 << i));
      for (const minutos of DURACIONES_RECUPERACION) {
        for (const { id: momento } of MOMENTOS_RECUPERACION) {
          for (const material of [base.material, []]) {
            const r = rutinaRecuperacion({ ...base, minutos, momento, molestias, material });
            const caso = `${minutos} ${momento} [${molestias.join(",")}] ${material.length}`;
            expect(r.pasos.at(-1)!.minutos, caso).toBeLessThanOrEqual(RESPIRACION_MAXIMA);
            expect(r.minutos, caso).toBeLessThanOrEqual(minutos);
            expect(r.avisos.some((a) => a.includes("más corta")), caso).toBe(r.minutos < minutos);
          }
        }
      }
    }
  });

  it.each([
    ["tobillo", ["rec-tobillo-pie", "fis-movilidad-cadera-tobillo", "fis-elongacion-final", "rec-activa-balon", "fis-recuperacion-trote", "mov-vuelta-calma"]],
    ["cadera", ["rec-cadera-90-90", "fis-movilidad-cadera-tobillo", "fis-elongacion-final"]],
    ["ingle", ["fis-elongacion-final", "mov-vuelta-calma"]],
    ["muneca", ["rec-movilidad-columna"]],
  ] as const)("con molestia de %s no propone nada que mueva esa zona, aunque la ficha no la marque como carga", (zona, prohibidos) => {
    for (const minutos of DURACIONES_RECUPERACION) {
      for (const { id: momento } of MOMENTOS_RECUPERACION) {
        for (const posicion of posiciones) {
          const r = rutinaRecuperacion({ ...base, minutos, momento, posicion, fatiga: 2, molestias: [zona] });
          const ids = r.pasos.flatMap((p) => (p.tipo === "ejercicio" ? [p.ejercicio.id] : []));
          for (const id of prohibidos) expect(ids, `${minutos} ${momento} ${posicion}`).not.toContain(id);
        }
      }
    }
  });

  it("no hay estiramientos mantenidos tras un partido ni con la fatiga alta, y el aviso dice lo que hace", () => {
    for (const minutos of DURACIONES_RECUPERACION) {
      for (const fatiga of [1, 2, 3, 4, 5]) {
        for (const { id: momento } of MOMENTOS_RECUPERACION) {
          const r = rutinaRecuperacion({ ...base, minutos, momento, fatiga });
          const estira = r.pasos.some((p) => p.tipo === "ejercicio" && p.ejercicio.id === "fis-elongacion-final");
          if (momento !== "tras-entreno" || fatiga >= 4) expect(estira, `${minutos} ${momento} ${fatiga}`).toBe(false);
          expect(r.avisos.some((a) => a.includes("sin estiramientos")), `${minutos} ${momento} ${fatiga}`).toBe(fatiga >= 4);
        }
      }
    }
    const conEstiramientos = rutinaRecuperacion({ ...base, minutos: 20, momento: "tras-entreno", fatiga: 2 });
    expect(conEstiramientos.pasos.some((p) => p.tipo === "ejercicio" && p.ejercicio.id === "fis-elongacion-final")).toBe(true);
  });

  it("sin señales marcadas no se detiene; con cualquiera, sí; y dolor en el pecho o golpe en la cabeza piden atención urgente", () => {
    expect(consejoPorSenales([])).toBeNull();
    expect(consejoPorSenales(["no existe"])).toBeNull();
    for (const s of SENALES_DE_ALARMA) {
      const consejo = consejoPorSenales([s])!;
      expect(consejo.titulo, s).toContain("Hoy no hagas la rutina");
      expect(consejo.mensaje, s).toContain("profesional sanitario");
      expect(consejo.urgente, s).toBe(/cabeza|pecho/.test(s));
    }
    const mezcla = consejoPorSenales([SENALES_DE_ALARMA[0], SENALES_DE_ALARMA[4]])!;
    expect(mezcla.urgente).toBe(true);
    expect(mezcla.mensaje).toContain("urgente");
  });

  it("hay señales de alarma explícitas, incluida la atención urgente", () => {
    expect(SENALES_DE_ALARMA.length).toBeGreaterThanOrEqual(4);
    expect(SENALES_DE_ALARMA.some((s) => s.includes("urgente"))).toBe(true);
  });
});
