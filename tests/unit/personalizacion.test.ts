import { describe, expect, it } from "vitest";
import { EJERCICIOS, ejercicioPorId } from "@/domain/ejercicios";
import { explicarEleccion, motivosDeEleccion } from "@/domain/motivos";
import { ordenarPorPuntos, prepararContexto, pruebasEstancadas, puntuar, resumenDeDatos, senales } from "@/domain/personalizacion";
import { construirSesion, ejerciciosDisponibles } from "@/domain/sesion";
import type { Categoria, Ejercicio, Evaluacion, Perfil, RegistroSesion } from "@/domain/types";
import { validarDatos, DATOS_VACIOS } from "@/domain/almacenamiento";

/** Motor de personalización: determinista, explicable y sin inventar datos. */

const perfil: Perfil = {
  nombre: "Dani", posicion: "ala", posicionesSecundarias: ["cierre"], nivel: "intermedio", experienciaAnios: 3, menorDeEdad: false,
  objetivos: ["regate", "velocidad"], material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"], dias: [1, 3, 5],
  minutosPorSesion: 45, molestias: [], participantesHabituales: { total: 8, porteros: 2 },
};
const HOY = "2026-12-10";
const reg = (id: string, fecha: string, ejercicios: string[], extra: Partial<RegistroSesion> = {}): RegistroSesion => ({
  id, fecha, modo: "normal", participantes: { total: 8, porteros: 2 },
  items: ejercicios.map((ejercicioId) => ({ ejercicioId, series: [{ hecho: true, reps: 5 }] })),
  rpe: 6, fatiga: 2, duracionMin: 40, ...extra,
});
const ev = (id: string, fecha: string, extra: Partial<Evaluacion>): Evaluacion => ({ id, fecha, ...extra });
const ctx = (registros: RegistroSesion[] = [], evaluaciones: Evaluacion[] = [], p: Perfil = perfil) => prepararContexto({ perfil: p, registros, evaluaciones, hoy: HOY });
const e = (id: string): Ejercicio => ejercicioPorId(id)!;
const idsDe = (e: Ejercicio, c: ReturnType<typeof ctx>) => senales(e, c).map((s) => s.id);

describe("señales del perfil", () => {
  const solo = (pos: Perfil["posicion"], excluye: Perfil["posicion"][] = []) =>
    EJERCICIOS.find((x) => x.posiciones.includes(pos) && !excluye.some((n) => x.posiciones.includes(n)));

  it("la posición principal pesa más que una secundaria, y sin coincidencia no suma", () => {
    const c = ctx();
    const delAla = solo("ala")!;
    const delCierre = solo("cierre", ["ala"])!;
    const delPivot = solo("pivot", ["ala", "cierre"])!;
    expect(delAla && delCierre && delPivot).toBeTruthy();
    const principal = senales(delAla, c).find((s) => s.id === "posicion")!;
    const secundaria = senales(delCierre, c).find((s) => s.id === "posicion-secundaria")!;
    expect(principal).toMatchObject({ fuente: "perfil", texto: "Útil para tu posición (ala)." });
    expect(secundaria.puntos).toBeGreaterThan(0);
    expect(principal.puntos).toBeGreaterThan(secundaria.puntos);
    const ids = senales(delPivot, c).map((s) => s.id);
    expect(ids).not.toContain("posicion");
    expect(ids).not.toContain("posicion-secundaria");
  });

  it("el objetivo y el nivel suman; cada señal dice su fuente", () => {
    const regate = e("reg-zigzag");
    const s = senales(regate, ctx());
    expect(s.find((x) => x.id === "objetivo")).toMatchObject({ fuente: "perfil", puntos: 1 });
    expect(s.every((x) => ["perfil", "historial", "evaluaciones", "general"].includes(x.fuente))).toBe(true);
    expect(s.every((x) => x.texto.length > 5)).toBe(true);
  });
});

function ejerciciosTodos(): Ejercicio[] {
  return ["reg-zigzag", "tec-control-orientado", "tec-mirar-antes", "hab-proteccion-cono", "tiro-juego-zonas", "pas-progresar-zonas", "reg-2v2-calle", "tiro-control-suela", "def-basculacion", "por-arco-colocacion", "tiro-segundo-palo"]
    .map((i) => ejercicioPorId(i))
    .filter((x): x is Ejercicio => x !== undefined);
}

describe("historial: rotación y variedad sin inventar", () => {
  it("sin sesiones registradas no hay ninguna señal de historial", () => {
    for (const x of ejerciciosTodos()) expect(senales(x, ctx()).filter((s) => s.fuente === "historial")).toEqual([]);
  });

  it("repetir lo de hace 3 días baja; lo nuevo y lo de hace 8 o más sube", () => {
    const c = ctx([reg("a", "2026-12-07", ["reg-zigzag"]), reg("b", "2026-12-02", ["tec-control-orientado"])]);
    expect(senales(e("reg-zigzag"), c).find((s) => s.id === "repetido")).toMatchObject({ puntos: -3, texto: "Lo hiciste hace 3 días." });
    expect(senales(e("tec-control-orientado"), c).find((s) => s.id === "pendiente")?.texto).toBe("Hace 8 días que no lo haces.");
    expect(idsDe(e("tec-mirar-antes"), c)).toContain("nuevo");
    // Entre 4 y 7 días ni sube ni baja.
    const medio = ctx([reg("c", "2026-12-05", ["reg-zigzag"])]);
    expect(idsDe(e("reg-zigzag"), medio).filter((i) => ["repetido", "pendiente", "nuevo"].includes(i))).toEqual([]);
  });

  it("una serie sin hacer no cuenta como hecha", () => {
    const sin: RegistroSesion = { ...reg("a", "2026-12-09", []), items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: false }] }] };
    expect(idsDe(e("reg-zigzag"), ctx([sin]))).toContain("nuevo");
  });
});

describe("evaluaciones: solo contra tus propias medidas", () => {
  it("con una sola medida no se afirma nada", () => {
    expect(pruebasEstancadas([ev("1", "2026-11-01", { zigzagBalon: 12 })])).toEqual([]);
    expect(idsDe(e("reg-zigzag"), ctx([], [ev("1", "2026-11-01", { zigzagBalon: 12 })]))).not.toContain("debilidad");
  });

  it("detecta una prueba que no mejora (menos es mejor en tiempos, más en saltos y toques) y cita las cifras", () => {
    const evals = [
      ev("1", "2026-10-01", { zigzagBalon: 11.2, sprint10m: 2.1, saltoVertical: 30, toques: 20 }),
      ev("2", "2026-11-01", { zigzagBalon: 11.4, sprint10m: 2.0, saltoVertical: 30, toques: 25 }),
    ];
    const r = pruebasEstancadas(evals).map((p) => p.campo).sort();
    expect(r).toEqual(["saltoVertical", "zigzagBalon"]);
    const t = pruebasEstancadas(evals).find((p) => p.campo === "zigzagBalon")!.texto;
    expect(t).toBe("Tu zigzag con balón no ha mejorado entre tus dos últimas medidas (11,2 s → 11,4 s).");
    expect(senales(e("reg-zigzag"), ctx([], evals)).find((s) => s.id === "debilidad")).toMatchObject({ fuente: "evaluaciones", puntos: 2 });
  });

  it("ordena por fecha aunque lleguen desordenadas y solo mira las dos últimas", () => {
    const evals = [ev("3", "2026-12-01", { toques: 40 }), ev("1", "2026-10-01", { toques: 50 }), ev("2", "2026-11-01", { toques: 30 })];
    expect(pruebasEstancadas(evals)).toEqual([]);
  });
});

describe("carga reciente", () => {
  it("tras una sesión muy cansada, lo intenso baja y lo suave sube", () => {
    const c = ctx([reg("a", "2026-12-09", ["reg-zigzag"], { fatiga: 5 })]);
    const alta = ejerciciosTodos().find((x) => x.intensidad === "alta");
    const baja = ejerciciosTodos().find((x) => x.intensidad === "baja");
    if (alta) expect(senales(alta, c).find((s) => s.id === "carga-alta")?.puntos).toBe(-3);
    if (baja) expect(senales(baja, c).find((s) => s.id === "carga-baja")?.puntos).toBe(1);
    expect(c.carga).toEqual({ fatiga: 5, rpe: 6, dias: 1 });
  });

  it("una sesión cansada de hace más de 2 días, o una normal, no cambia nada", () => {
    expect(ctx([reg("a", "2026-12-06", [], { fatiga: 5 })]).carga).toBeNull();
    expect(ctx([reg("a", "2026-12-09", [], { fatiga: 3, rpe: 8 })]).carga).toBeNull();
    expect(ctx([reg("a", "2026-12-09", [], { fatiga: 2, rpe: 9 })]).carga).not.toBeNull();
  });
});

describe("orden y sesión", () => {
  const rico: Perfil = { ...perfil, nivel: "avanzado", objetivos: ["regate", "tecnica", "finalizacion"] };
  const reparto = { total: 8, porteros: 2 };
  const base = (fecha: string, personal?: ReturnType<typeof ctx>, focos: readonly Categoria[] = ["regate", "tecnica"]) =>
    construirSesion({ perfil: rico, focos: [...focos], participantes: reparto, modo: "normal", fecha, personal });
  const principales = (s: ReturnType<typeof base>) => s.ejercicios.map((x) => x.ejercicio.id).filter((i) => !["mov-activacion", "mov-vuelta-calma"].includes(i));

  it("ordenarPorPuntos no cambia el orden entre empates y sin contexto devuelve lo mismo", () => {
    const lista = ejerciciosTodos();
    expect(ordenarPorPuntos(lista, undefined).map((x) => x.id)).toEqual(lista.map((x) => x.id));
    const c = ctx();
    const ordenada = ordenarPorPuntos(lista, c);
    for (let i = 1; i < ordenada.length; i++) expect(puntuar(ordenada[i - 1], c)).toBeGreaterThanOrEqual(puntuar(ordenada[i], c));
  });

  it("nunca saca un ejercicio que las restricciones excluyen, con cualquier historial", () => {
    const sinMaterial: Perfil = { ...rico, material: ["balon"], molestias: ["tobillo", "rodilla"] };
    const historial = [reg("a", "2026-12-09", ["reg-zigzag", "tec-control-orientado"], { fatiga: 5 })];
    for (let d = 1; d <= 28; d++) {
      const fecha = `2026-12-${String(d).padStart(2, "0")}`;
      const c = prepararContexto({ perfil: sinMaterial, registros: historial, evaluaciones: [ev("1", "2026-10-01", { sprint10m: 2 }), ev("2", "2026-11-01", { sprint10m: 2.2 })], hoy: fecha });
      const s = construirSesion({ perfil: sinMaterial, focos: ["regate", "velocidad"], participantes: { total: 2, porteros: 0 }, modo: "normal", fecha, personal: c });
      const posibles = new Set(ejerciciosDisponibles(sinMaterial, s.reparto).disponibles.map((x) => x.id));
      for (const x of s.ejercicios) expect(posibles.has(x.ejercicio.id), `${fecha} ${x.ejercicio.id}`).toBe(true);
      expect(new Set(s.ejercicios.map((x) => x.ejercicio.id)).size).toBe(s.ejercicios.length);
    }
  });

  it("evita repetir lo que hiciste ayer cuando hay alternativas", () => {
    let menos = 0;
    for (let d = 2; d <= 20; d++) {
      const ayer = `2026-12-${String(d - 1).padStart(2, "0")}`;
      const hoy = `2026-12-${String(d).padStart(2, "0")}`;
      const sinHistorial = principales(base(hoy));
      const registros = [reg("ayer", ayer, principales(base(ayer)))];
      const conHistorial = principales(base(hoy, prepararContexto({ perfil: rico, registros, evaluaciones: [], hoy })));
      const repiteAntes = sinHistorial.filter((i) => registros[0].items.some((x) => x.ejercicioId === i)).length;
      const repiteDespues = conHistorial.filter((i) => registros[0].items.some((x) => x.ejercicioId === i)).length;
      expect(repiteDespues, hoy).toBeLessThanOrEqual(repiteAntes);
      if (repiteDespues < repiteAntes) menos++;
    }
    expect(menos).toBeGreaterThan(0);
  });

  it("tras una sesión agotadora la sesión es, en conjunto, más suave y nunca más intensa", () => {
    const RANGO = { baja: 0, media: 1, alta: 2 } as const;
    const carga = (s: ReturnType<typeof base>) => s.ejercicios.reduce((t, x) => t + RANGO[x.ejercicio.intensidad], 0);
    let sinTotal = 0;
    let conTotal = 0;
    for (const focos of [["velocidad", "fuerza"], ["agilidad", "fuerza"], ["resistencia", "velocidad"]] as const) {
      for (let d = 2; d <= 28; d++) {
        const hoy = `2026-12-${String(d).padStart(2, "0")}`;
        const ayer = `2026-12-${String(d - 1).padStart(2, "0")}`;
        const sin = base(hoy, undefined, focos);
        const con = construirSesion({
          perfil: rico, focos: [...focos], participantes: reparto, modo: "normal", fecha: hoy,
          personal: prepararContexto({ perfil: rico, registros: [reg("x", ayer, [], { fatiga: 5 })], evaluaciones: [], hoy }),
        });
        expect(con.ejercicios.filter((x) => x.ejercicio.intensidad === "alta").length, `${hoy} ${focos}`).toBeLessThanOrEqual(sin.ejercicios.filter((x) => x.ejercicio.intensidad === "alta").length);
        expect(con.ejercicios.filter((x) => x.ejercicio.intensidad === "alta"), `${hoy} ${focos}`).toEqual([]);
        expect(con.avisos.join(" ")).toContain("no se proponen ejercicios de intensidad alta");
        sinTotal += carga(sin);
        conTotal += carga(con);
      }
    }
    expect(conTotal).toBeLessThan(sinTotal);
  });
});

describe("aviso de carga", () => {
  const rico: Perfil = { ...perfil, nivel: "avanzado", objetivos: ["regate", "tecnica", "finalizacion"] };
  const reparto = { total: 1, campo: 1, porteros: 0 };
  const construir = (fecha: string, fatiga: 4 | 5, hoy: string) =>
    construirSesion({
      perfil: rico, focos: ["velocidad"], participantes: reparto, modo: "normal", fecha: hoy,
      personal: prepararContexto({ perfil: rico, registros: [reg("x", fecha, [], { fatiga })], evaluaciones: [], hoy }),
    }).avisos.join(" ");

  it("dice con qué datos de la persona se ha decidido: cuándo, fatiga y esfuerzo", () => {
    const aviso = construir("2026-12-09", 5, "2026-12-10");
    expect(aviso).toMatch(/hace 1 día: fatiga 5 de 5, esfuerzo \d+ de 10/);
    expect(aviso).toContain("no se proponen ejercicios de intensidad alta");
  });

  it("distingue una sesión del mismo día", () => {
    expect(construir("2026-12-10", 4, "2026-12-10")).toContain("(hoy: fatiga 4 de 5");
  });
});

describe("explicación", () => {
  const reparto = { total: 8, campo: 6, porteros: 2 };
  it("sin datos personales los motivos son los de siempre", () => {
    const m = motivosDeEleccion(e("reg-zigzag"), { focos: ["regate"], posicion: "ala", reparto });
    expect(m[0]).toBe("Foco de hoy: Regate.");
  });

  it("con datos, cada motivo indica su fuente y los avisos van aparte", () => {
    const c = ctx([reg("a", "2026-12-09", ["reg-zigzag"], { fatiga: 5 })], [ev("1", "2026-10-01", { zigzagBalon: 11 }), ev("2", "2026-11-01", { zigzagBalon: 11.5 })]);
    const motivos = explicarEleccion(e("reg-zigzag"), { focos: ["regate"], posicion: "ala", reparto, personal: c });
    expect(motivos.find((m) => m.fuente === "evaluaciones")?.texto).toContain("11 s → 11,5 s");
    const avisos = motivos.filter((m) => m.aviso);
    expect(avisos.some((m) => m.texto === "Lo hiciste hace 1 día.")).toBe(true);
    expect(motivosDeEleccion(e("reg-zigzag"), { focos: ["regate"], posicion: "ala", reparto, personal: c })).not.toContain("Lo hiciste hace 1 día.");
  });

  it("el resumen dice qué datos se usan y qué faltan, sin adornos", () => {
    const vacio = resumenDeDatos(ctx(), []);
    expect(vacio.usados).toHaveLength(1);
    expect(vacio.faltan.join(" ")).toContain("Aún no hay sesiones registradas");
    expect(vacio.faltan.join(" ")).toContain("dos evaluaciones");
    const evals = [ev("1", "2026-10-01", { toques: 30 }), ev("2", "2026-11-01", { toques: 30 })];
    const lleno = resumenDeDatos(ctx([reg("a", "2026-12-01", ["reg-zigzag"])], evals), evals);
    expect(lleno.faltan).toEqual([]);
    expect(lleno.usados.join(" ")).toContain("toques seguidos");
  });
});

describe("posiciones secundarias en los datos guardados", () => {
  it("se guardan, se descartan la principal y las repetidas, y los datos antiguos siguen valiendo", () => {
    const ok = validarDatos({ ...DATOS_VACIOS, perfil: { ...perfil, posicionesSecundarias: ["cierre", "ala", "cierre", "pivot"] } });
    expect(ok.ok && ok.datos.perfil?.posicionesSecundarias).toEqual(["cierre", "pivot"]);
    const solo = validarDatos({ ...DATOS_VACIOS, perfil: { ...perfil, posicionesSecundarias: ["ala"] } });
    expect(solo.ok && "posicionesSecundarias" in solo.datos.perfil!).toBe(false);
    const { posicionesSecundarias: _quitado, ...antiguo } = perfil;
    void _quitado;
    const viejo = validarDatos({ ...DATOS_VACIOS, perfil: antiguo });
    expect(viejo.ok && "posicionesSecundarias" in viejo.datos.perfil!).toBe(false);
    expect(validarDatos({ ...DATOS_VACIOS, perfil: { ...perfil, posicionesSecundarias: ["delantero"] } }).ok).toBe(false);
  });
});
