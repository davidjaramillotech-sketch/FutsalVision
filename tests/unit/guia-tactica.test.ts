import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CASOS_TACTICOS } from "@/domain/casos-tacticos";
import { CONCEPTOS } from "@/domain/conceptos";
import { SITUACIONES } from "@/domain/decisiones";
import { FICHAS_DEFENSIVAS } from "@/domain/defensas";
import { EJERCICIOS } from "@/domain/ejercicios";
import { ESCENAS } from "@/domain/escenas";
import { FUENTES } from "@/domain/fuentes";
import { DECISIONES_GUIA } from "@/domain/guia-decisiones";
import { BLOQUES_GUIA, GUIA_TACTICA, entradaGuia, entradasRelevantes, filtrarGuia, normalizar, textoGuia } from "@/domain/guia-tactica";
import { LECCIONES } from "@/domain/lecciones";

/** Lote 116: la guía táctica solo enlaza contenido que existe, no se duplica y enseña con la estructura común. */
describe("guía táctica (lote 116)", () => {
  const ids = {
    leccion: new Set(LECCIONES.map((l) => l.id)),
    ejercicio: new Set(EJERCICIOS.map((e) => e.id)),
    jugada: new Set(ESCENAS.map((e) => e.id)),
    situacion: new Set(SITUACIONES.map((s) => s.id)),
    caso: new Set(CASOS_TACTICOS.map((c) => c.id)),
    concepto: new Set([...CONCEPTOS.map((c) => c.id), ...FICHAS_DEFENSIVAS.map((f) => `defensa-${f.id}`)]),
    guia: new Set(GUIA_TACTICA.map((e) => e.id)),
  };

  it("ids y títulos únicos, y ningún título repite el de un concepto o una lección", () => {
    expect(ids.guia.size).toBe(GUIA_TACTICA.length);
    expect(new Set(GUIA_TACTICA.map((e) => normalizar(e.titulo))).size).toBe(GUIA_TACTICA.length);
    const otros = new Set([...CONCEPTOS.map((c) => normalizar(c.titulo)), ...LECCIONES.map((l) => normalizar(l.titulo))]);
    for (const e of GUIA_TACTICA) expect(otros.has(normalizar(e.titulo)), e.titulo).toBe(false);
  });

  it("todas las relaciones apuntan a contenido que existe", () => {
    for (const e of GUIA_TACTICA) {
      for (const x of e.lecciones) expect(ids.leccion.has(x), `${e.id} → lección ${x}`).toBe(true);
      for (const x of e.ejercicios) expect(ids.ejercicio.has(x), `${e.id} → ejercicio ${x}`).toBe(true);
      for (const x of e.jugadas) expect(ids.jugada.has(x), `${e.id} → jugada ${x}`).toBe(true);
      for (const x of e.situaciones) expect(ids.situacion.has(x), `${e.id} → situación ${x}`).toBe(true);
      for (const x of e.casos ?? []) expect(ids.caso.has(x), `${e.id} → caso ${x}`).toBe(true);
      for (const x of e.conceptos ?? []) expect(ids.concepto.has(x), `${e.id} → concepto ${x}`).toBe(true);
      for (const x of e.relacionadas ?? []) {
        expect(ids.guia.has(x), `${e.id} → guía ${x}`).toBe(true);
        expect(x, e.id).not.toBe(e.id);
      }
      for (const f of e.fuentes) expect(FUENTES[f], `${e.id} → fuente ${f}`).toBeDefined();
    }
  });

  it("cada entrada enseña: definición, objetivo, al menos dos claves, ejemplo, errores con su corrección y algo que practicar", () => {
    for (const e of GUIA_TACTICA) {
      expect(e.definicion.length, e.id).toBeGreaterThan(60);
      expect(e.objetivo.length, e.id).toBeGreaterThan(30);
      expect(e.comoFunciona.length, e.id).toBeGreaterThanOrEqual(3);
      expect(e.ejemplo.length, e.id).toBeGreaterThan(40);
      expect(e.errores.length, e.id).toBeGreaterThanOrEqual(2);
      for (const x of e.errores) {
        expect(x.correccion.length, `${e.id}: ${x.error}`).toBeGreaterThan(10);
        expect(normalizar(x.correccion), e.id).not.toBe(normalizar(x.error));
      }
      expect(e.ejercicios.length + e.situaciones.length, `${e.id}: qué practicar`).toBeGreaterThan(0);
    }
  });

  it("todos los bloques tienen contenido y las posiciones explican qué cambia en cada sistema", () => {
    for (const b of BLOQUES_GUIA) expect(GUIA_TACTICA.some((e) => e.bloque === b.id), b.id).toBe(true);
    for (const id of ["pos-portero", "pos-cierre", "pos-ala", "pos-pivot"]) {
      const e = GUIA_TACTICA.find((x) => x.id === id)!;
      expect(e.porSistema!.map((s) => s.sistema), id).toEqual(expect.arrayContaining(["3-1", "4-0", "2-2"]));
      expect(e.perfil, id).toBeTruthy();
    }
  });

  it("es coherente con la app: el 1-2-1 es la disposición del 3-1, la sexta falta y el 2-2 no se vende como universal", () => {
    const t = (id: string) => GUIA_TACTICA.find((e) => e.id === id)!;
    expect(t("sis-31").definicion).toMatch(/1-2-1: es la misma organización, no otro sistema/);
    expect(t("abp-sin-barrera").definicion).toMatch(/sexta falta.*10 metros/);
    expect(t("sis-22").definicion).toMatch(/se usa menos/);
    expect(GUIA_TACTICA.map((e) => [e.definicion, ...e.comoFunciona].join(" ")).join(" ")).not.toMatch(/quinta falta|fuera de juego/);
  });

  it("filtra por bloque, nivel y texto sin acentos, y encuentra lo relevante para una pregunta", () => {
    expect(filtrarGuia(GUIA_TACTICA, { bloque: "porteros" }).every((e) => e.bloque === "porteros")).toBe(true);
    expect(filtrarGuia(GUIA_TACTICA, { nivel: "avanzado" }).every((e) => e.nivel === "avanzado")).toBe(true);
    expect(filtrarGuia(GUIA_TACTICA, { texto: "PÍVOT" })[0].titulo).toMatch(/Pívot/);
    expect(filtrarGuia(GUIA_TACTICA, { texto: "zzzz" })).toEqual([]);
    expect(entradasRelevantes("¿Cómo se defiende un bloqueo?").map((e) => e.id)).toContain("dm-cambio-marca");
    expect(entradasRelevantes("hola")).toEqual([]);
  });

  it("no entra en el índice del Entrenador Futsal Vision (la IA propia no se toca en esta fase)", () => {
    for (const f of ["src/domain/asistente.ts", "src/domain/asistente-ampliado.ts"]) expect(readFileSync(f, "utf8"), f).not.toMatch(/guia-tactica/);
  });
});

describe("lote 117: auditoría de la guía", () => {
  it("los temas de juego dicen cuándo no conviene y qué hacer si no sale", () => {
    const estrategicos = GUIA_TACTICA.filter((e) => ["ataque", "defensa", "transiciones"].includes(e.bloque) || ["sis-31", "sis-40", "sis-22", "pos-portero-jugador"].includes(e.id));
    expect(estrategicos.length).toBeGreaterThanOrEqual(27);
    for (const e of estrategicos) {
      expect(e.evitar?.length ?? 0, `${e.id}: evitar`).toBeGreaterThan(30);
      expect(e.siFalla?.length ?? 0, `${e.id}: siFalla`).toBeGreaterThan(30);
    }
  });

  it("cada complemento de decisión corresponde a un tema que existe", () => {
    for (const id of Object.keys(DECISIONES_GUIA)) expect(entradaGuia(id), id).toBeDefined();
  });

  it("las alturas de la defensa enlazan con sus fichas defensivas y con el tipo de marca", () => {
    const e = entradaGuia("dm-alturas")!;
    expect(e.conceptos).toEqual(expect.arrayContaining(["defensa-presion-alta", "defensa-presion-media", "defensa-bloque-bajo", "individual-zonal-mixta"]));
    expect(e.cuando).toMatch(/no hay una altura correcta/);
  });

  it("reglamento: sin afirmaciones imprecisas sobre el indirecto, la sexta falta o el reloj", () => {
    const todo = GUIA_TACTICA.map(textoGuia).join(" ");
    expect(todo).not.toMatch(/el primer toque tiene que ser un pase/);
    expect(todo).not.toMatch(/echar el balon fuera no consume reloj/);
    expect(textoGuia(entradaGuia("lec-ritmo-marcador")!)).toMatch(/ligas aficionadas/);
    expect(textoGuia(entradaGuia("abp-sin-barrera")!)).toMatch(/debe intentar marcar/);
    expect(textoGuia(entradaGuia("sis-40")!)).not.toMatch(/rombo bajo/);
  });

  it("«permuta» se aclara en ataque y en defensa", () => {
    expect(textoGuia(entradaGuia("at-rotaciones")!)).toMatch(/en defensa, «?permuta»? es otra cosa/);
    expect(textoGuia(entradaGuia("dm-coberturas-ayudas")!)).toMatch(/en ataque, «?permuta»? es el intercambio/);
  });

  it("las preguntas de «cómo defiendo…» encuentran temas de defensa", () => {
    expect(entradasRelevantes("¿Cómo defiendo un bloqueo?").map((e) => e.id)).toContain("dm-cambio-marca");
    expect(entradasRelevantes("¿Cómo defiendo al pívot?")[0].id).toBe("dm-pivot");
    expect(entradasRelevantes("¿Defiendo en bloque bajo o presiono arriba?").map((e) => e.id)).toContain("dm-alturas");
  });
});
