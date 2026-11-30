import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { AMPLIACION } from "@/domain/ejercicios-ampliacion";
import { PASE_DEFENSA } from "@/domain/ejercicios-pase-defensa";
import { RECUPERACION } from "@/domain/ejercicios-recuperacion";
import { encaja } from "@/domain/participantes";
import { construirSesion } from "@/domain/sesion";
import {
  AREAS, AREA_DE_CATEGORIA, LISTA_TEMAS, TEMAS, areaPrincipal, areasDe, ejerciciosDeArea, ejerciciosDeTema,
  esArea, esTema, temasDeArea, type Area,
} from "@/domain/taxonomia";
import type { Perfil } from "@/domain/types";

const perfil = (cambios: Partial<Perfil> = {}): Perfil => ({
  nombre: "Dani",
  posicion: "ala",
  nivel: "avanzado",
  experienciaAnios: 3,
  menorDeEdad: false,
  objetivos: ["regate", "velocidad"],
  material: ["balon", "conos", "pared", "porteria", "escalera", "bandas"],
  dias: [1, 3, 5],
  minutosPorSesion: 60,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
  ...cambios,
});

const nombresDe = (area: Area) => temasDeArea(area).map((t) => TEMAS[t].nombre);

describe("taxonomía: áreas y temas", () => {
  it("Físico tiene las 16 categorías pedidas", () => {
    expect(nombresDe("fisico")).toEqual([
      "Calentamiento", "Core", "Velocidad", "Fuerza", "Movilidad", "Pliometría", "Potencia", "Resistencia",
      "Elongación y flexibilidad", "Agilidad", "Cambios de dirección", "Equilibrio", "Estabilidad",
      "Coordinación física", "Prevención de lesiones", "Recuperación física",
    ]);
  });

  it("Habilidad tiene las 18 categorías pedidas y los 7 apartados del pase aprobados", () => {
    expect(nombresDe("habilidad")).toEqual([
      "Coordinación con balón", "Regate", "Técnica individual", "Control del balón aéreo", "Control del balón en el suelo",
      "Control con suela", "Control orientado", "Pase", "Conducción", "Protección del balón", "Giros", "Fintas",
      "Primer toque", "Pierna menos hábil", "Paredes y combinaciones", "Técnica bajo presión", "Recepciones perfiladas",
      "Cambios de ritmo con balón",
      // Apartados del fundamento Pase (propuesta de fundamentos aprobada el 2026-11-19).
      "Pase corto", "Pase largo", "Pase con el interior", "Pase con el exterior", "Pase con la suela", "Pase de primera",
      "Precisión en el pase",
    ]);
  });

  it("Tiro al arco tiene las 16 categorías pedidas", () => {
    expect(nombresDe("tiro")).toEqual([
      "Puntera", "Empeine", "Interior", "Exterior", "Precisión", "Potencia de remate", "Remate de primera",
      "Remate en movimiento", "Remate después de regate", "Remate después de control", "Definición ante portero",
      "Remates al segundo palo", "Finalización en espacios reducidos", "Remate con pierna menos hábil",
      "Volea y semivolea", "Selección del momento de disparo",
    ]);
  });

  it("Portero y Táctica se conservan como áreas, cada tema pertenece a un área existente y los nombres no se repiten", () => {
    expect(AREAS.map((a) => a.id)).toEqual(["fisico", "habilidad", "tiro", "portero", "tactica"]);
    for (const t of LISTA_TEMAS) expect(esArea(TEMAS[t].area), t).toBe(true);
    for (const a of AREAS) {
      const nombres = nombresDe(a.id);
      expect(new Set(nombres).size, a.id).toBe(nombres.length);
    }
    expect(esTema("fis-core")).toBe(true);
    expect(esTema("constructor")).toBe(false);
    expect(esArea("__proto__")).toBe(false);
  });
});

describe("taxonomía: ejercicios", () => {
  it.each(EJERCICIOS.map((e) => [e.id, e] as const))("%s tiene temas válidos, sin repetir, y su área cuadra con su categoría", (_id, e) => {
    expect(e.temas.length).toBeGreaterThanOrEqual(1);
    for (const t of e.temas) expect(esTema(t), t).toBe(true);
    expect(new Set(e.temas).size).toBe(e.temas.length);
    // El plan y las estadísticas usan la categoría: el tema principal no puede contradecirla.
    expect(areaPrincipal(e)).toBe(AREA_DE_CATEGORIA[e.categoria]);
  });

  it("un ejercicio con temas de varias áreas aparece en todas sin duplicarse", () => {
    const pared = EJERCICIOS.find((e) => e.id === "fin-pared-tiro")!;
    expect(areasDe(pared)).toEqual(["tiro", "habilidad"]);
    expect(ejerciciosDeArea(EJERCICIOS, "habilidad").filter((e) => e.id === "fin-pared-tiro")).toHaveLength(1);
    expect(ejerciciosDeArea(EJERCICIOS, "tiro").filter((e) => e.id === "fin-pared-tiro")).toHaveLength(1);
    expect(ejerciciosDeTema(EJERCICIOS, "hab-paredes").map((e) => e.id)).toContain("fin-pared-tiro");
    // Un centro cruzado sin devolución no es una pared: «Llegada al segundo palo» es remate a la carrera.
    expect(ejerciciosDeTema(EJERCICIOS, "hab-paredes").map((e) => e.id)).not.toContain("tiro-segundo-palo");
    expect(ejerciciosDeTema(EJERCICIOS, "tiro-movimiento").map((e) => e.id)).toContain("tiro-segundo-palo");
  });

  it("los 30 ejercicios originales conservan su id", () => {
    const originales = [
      "mov-activacion", "mov-vuelta-calma", "tec-pared-pases", "tec-toques", "tec-control-orientado", "tec-rondo",
      "reg-zigzag", "reg-suela", "reg-1v1", "agi-t", "agi-espejo", "vel-aceleraciones", "vel-reaccion",
      "res-intermitente", "res-2v2", "fue-basico", "fue-saltos", "fin-tiro-conduccion", "fin-1v-portero",
      "fin-pared-tiro", "tac-pared", "tac-paralela-diagonal", "tac-rotacion-40", "tac-cobertura", "tac-1v1-porteros",
      "por-desplazamientos", "por-pies-pared", "por-caidas", "por-blocaje", "por-salida-1v1",
    ];
    const ids = new Set(EJERCICIOS.map((e) => e.id));
    for (const id of originales) expect(ids.has(id), id).toBe(true);
  });
});

describe("ampliación de la biblioteca (Fase 2 y lotes de 2026-11)", () => {
  it.each([...AMPLIACION, ...PASE_DEFENSA, ...RECUPERACION].map((e) => [e.id, e] as const))("%s trae espacio, alternativa individual, variante grupal y etiquetas", (_id, e) => {
    expect(e.espacio?.trim(), "espacio").toBeTruthy();
    expect(e.alternativaIndividual?.trim(), "alternativa individual").toBeTruthy();
    expect(e.varianteGrupal?.trim(), "variante grupal").toBeTruthy();
    expect(e.etiquetas?.length ?? 0, "etiquetas").toBeGreaterThanOrEqual(2);
    // Honestidad: nada se presenta como evidencia publicada; las fuentes, si las hay, existen.
    expect(e.nivelEvidencia).toBe("P");
    expect(e.multimedia.video, "no hay vídeos inventados").toBeUndefined();
    if (e.participantes.maxPersonas !== undefined) {
      expect(e.participantes.maxPersonas).toBeGreaterThanOrEqual(Math.max(1, e.participantes.minCampo + e.participantes.minPorteros, e.participantes.minPersonas ?? 0));
    }
  });

  it("ningún id nuevo choca con uno existente ni con otro nuevo", () => {
    const ids = EJERCICIOS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("todos los temas de Físico, Habilidad y Tiro al arco tienen al menos un ejercicio", () => {
    const vacios = (["fisico", "habilidad", "tiro"] as Area[])
      .flatMap((a) => temasDeArea(a))
      .filter((t) => ejerciciosDeTema(EJERCICIOS, t).length === 0);
    expect(vacios).toEqual([]);
  });

  it("una persona sola de campo, sin material, encuentra trabajo en las tres áreas nuevas", () => {
    for (const area of ["fisico", "habilidad", "tiro"] as Area[]) {
      const posibles = ejerciciosDeArea(EJERCICIOS, area).filter(
        (e) => encaja(e.participantes, { total: 1, campo: 1, porteros: 0 }) && e.material.every((m) => m === "balon" || m === "pared"),
      );
      expect(posibles.length, area).toBeGreaterThan(0);
    }
  });

  it("los ejercicios que necesitan compañeros o portero lo declaran y no aparecen a quien entrena solo", () => {
    const solo = { total: 1, campo: 1, porteros: 0 };
    for (const e of AMPLIACION) {
      const necesitaMas = e.participantes.minCampo > 1 || e.participantes.minPorteros > 0 || (e.participantes.minPersonas ?? 1) > 1;
      expect(encaja(e.participantes, solo), e.id).toBe(!necesitaMas);
    }
  });
});

describe("sesión con enfoque por área", () => {
  const casos: [Area, number, number][] = [
    ["fisico", 1, 0],
    ["habilidad", 1, 0],
    ["habilidad", 4, 0],
    ["tiro", 2, 1],
    ["portero", 1, 1],
    ["tactica", 4, 0],
  ];

  it.each(casos)("%s con %i personas y %i porteros: los principales son del área y todos se pueden hacer", (area, total, porteros) => {
    const s = construirSesion({ perfil: perfil(), focos: ["tecnica"], participantes: { total, porteros }, modo: "normal", fecha: "2026-11-18", area });
    const principales = s.ejercicios.filter((x) => x.ejercicio.id !== "mov-activacion" && x.ejercicio.id !== "mov-vuelta-calma");
    expect(principales.length, "hay trabajo principal").toBeGreaterThan(0);
    for (const x of principales) {
      expect(areaPrincipal(x.ejercicio), x.ejercicio.id).toBe(area);
      expect(encaja(x.ejercicio.participantes, s.reparto), x.ejercicio.id).toBe(true);
    }
    // Ningún ejercicio aparece dos veces y la sesión respeta el tiempo.
    const ids = s.ejercicios.map((x) => x.ejercicio.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(s.minutos).toBeLessThanOrEqual(60);
  });

  it("si el área no es posible hoy (tiro con un portero solo), avisa y propone la sesión habitual en vez de una vacía", () => {
    const s = construirSesion({
      perfil: perfil({ posicion: "portero" }), focos: ["portero"], participantes: { total: 1, porteros: 1 }, modo: "normal", fecha: "2026-11-18", area: "tiro",
    });
    expect(s.avisos.some((a) => a.includes("Tiro al arco"))).toBe(true);
    expect(s.ejercicios.length).toBeGreaterThan(0);
    for (const x of s.ejercicios) expect(encaja(x.ejercicio.participantes, s.reparto), x.ejercicio.id).toBe(true);
  });

  it("con el área, un menor nunca recibe fuerza de intensidad alta y el modo recuperación solo da intensidad baja", () => {
    for (let d = 1; d <= 28; d++) {
      const fecha = `2026-02-${String(d).padStart(2, "0")}`;
      const menor = construirSesion({ perfil: perfil({ menorDeEdad: true }), focos: [], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha, area: "fisico" });
      expect(menor.ejercicios.some((x) => x.ejercicio.categoria === "fuerza" && x.ejercicio.intensidad === "alta")).toBe(false);
      const rec = construirSesion({ perfil: perfil(), focos: [], participantes: { total: 1, porteros: 0 }, modo: "recuperacion", fecha, area: "habilidad" });
      expect(rec.ejercicios.every((x) => x.ejercicio.intensidad === "baja"), fecha).toBe(true);
    }
  });

  const dias = Array.from({ length: 28 }, (_, d) => `2026-02-${String(d + 1).padStart(2, "0")}`);
  const principalesDe = (x: ReturnType<typeof construirSesion>) =>
    x.ejercicios.filter((e) => e.ejercicio.id !== "mov-activacion" && e.ejercicio.id !== "mov-vuelta-calma");

  it("Físico no repite calentamiento ni estiramientos entre los principales; en recuperación solo trabajo regenerativo", () => {
    for (const fecha of dias) {
      const normal = construirSesion({ perfil: perfil({ material: [] }), focos: [], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha, area: "fisico" });
      for (const e of principalesDe(normal)) expect(e.ejercicio.categoria, `${fecha} ${e.ejercicio.id}`).not.toBe("movilidad");
      const rec = construirSesion({ perfil: perfil({ material: [] }), focos: [], participantes: { total: 1, porteros: 0 }, modo: "recuperacion", fecha, area: "fisico" });
      for (const e of principalesDe(rec).filter((x) => x.ejercicio.categoria === "movilidad")) {
        expect(["fis-recuperacion", "fis-movilidad"], `${fecha} ${e.ejercicio.id}`).toContain(e.ejercicio.temas[0]);
      }
    }
  });

  it("en semana de descarga, un área elegida no trae intensidad alta y lo explica", () => {
    for (const fecha of dias) {
      const s = construirSesion({ perfil: perfil(), focos: ["tecnica"], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha, area: "fisico", descarga: true });
      expect(principalesDe(s).some((e) => e.ejercicio.intensidad === "alta"), fecha).toBe(false);
      expect(s.avisos.some((a) => a.includes("descarga")), fecha).toBe(true);
    }
  });

  it("si el área deja la sesión muy corta (tiro sin portería), se avisa en vez de callarlo", () => {
    const s = construirSesion({
      perfil: perfil({ material: ["balon", "pared", "conos"] }), focos: [], participantes: { total: 1, porteros: 0 }, modo: "normal", fecha: "2026-11-18", area: "tiro",
    });
    expect(s.minutos).toBeLessThan(36);
    expect(s.avisos.some((a) => a.includes("Tiro al arco") && a.includes("minutos"))).toBe(true);
  });

  it("como mucho tres ejercicios de tiro por sesión, aunque sobre tiempo, para no sobrecargar ingle y aductores", () => {
    for (const fecha of dias) {
      for (const area of [undefined, "tiro"] as const) {
        const s = construirSesion({
          perfil: perfil({ objetivos: ["finalizacion"], minutosPorSesion: 120 }), focos: ["finalizacion"], participantes: { total: 3, porteros: 1 }, modo: "normal", fecha, area,
        });
        expect(s.ejercicios.filter((e) => e.ejercicio.categoria === "finalizacion").length, `${fecha} ${area}`).toBeLessThanOrEqual(3);
      }
    }
  });

  it("sin área mandan los focos del plan", () => {
    const base = { perfil: perfil(), focos: ["regate", "velocidad"] as const, participantes: { total: 1, porteros: 0 }, modo: "normal" as const, fecha: "2026-11-18" };
    const s = construirSesion({ ...base, focos: [...base.focos] });
    expect(s.focos).toEqual(["regate", "velocidad"]);
  });
});
