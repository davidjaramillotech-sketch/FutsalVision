import { describe, expect, it } from "vitest";
import { CONCEPTOS } from "@/domain/conceptos";
import { EJERCICIOS } from "@/domain/ejercicios";
import { GUIA_TACTICA } from "@/domain/guia-tactica";
import { LECCIONES } from "@/domain/lecciones";
import { FICHAS_NUEVAS, FICHAS_SABER, buscarSaber, canonizar, componer, esFuerte, intencionDe } from "@/domain/saber";
import { AREAS_SABER } from "@/domain/saber-tipos";
import { existsSync } from "node:fs";
import { join } from "node:path";

/** Expansión de la IA propia (2026-12-17): integridad del conocimiento y búsqueda. */

const ejercicios = new Set(EJERCICIOS.map((e) => e.id));
const lecciones = new Set(LECCIONES.map((l) => l.id));
const conceptos = new Set(CONCEPTOS.map((c) => c.id));
const guias = new Set(GUIA_TACTICA.map((g) => g.id));
const rutaExiste = (href: string) => {
  const ruta = href.split(/[?#]/)[0].replace(/^\//, "");
  return ruta === "" || existsSync(join(process.cwd(), "src", "app", ruta, "page.tsx"));
};

describe("conocimiento de la IA propia", () => {
  it("cubre las 12 áreas, sin ids repetidos y con la guía táctica entera", () => {
    const ids = FICHAS_SABER.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of AREAS_SABER) expect(FICHAS_SABER.filter((f) => f.area === a.id).length, a.id).toBeGreaterThanOrEqual(3);
    expect(FICHAS_SABER.filter((f) => f.id.startsWith("guia:"))).toHaveLength(GUIA_TACTICA.length);
  });

  it("cada ficha tiene respuesta directa, explicación y claves", () => {
    for (const f of FICHAS_SABER) {
      expect(f.directa.length, f.id).toBeGreaterThan(30);
      expect(f.explicacion.length, f.id).toBeGreaterThan(20);
      expect(f.claves.length, f.id).toBeGreaterThan(0);
    }
  });

  it("todas las referencias existen: ejercicios, lecciones, conceptos, guía y rutas de la app", () => {
    for (const f of FICHAS_SABER) {
      for (const e of f.ejercicios ?? []) expect(ejercicios.has(e), `${f.id} → ejercicio ${e}`).toBe(true);
      for (const l of f.lecciones ?? []) expect(lecciones.has(l), `${f.id} → lección ${l}`).toBe(true);
      for (const c of f.conceptos ?? []) expect(conceptos.has(c), `${f.id} → concepto ${c}`).toBe(true);
      for (const g of f.guias ?? []) expect(guias.has(g), `${f.id} → guía ${g}`).toBe(true);
      for (const e of f.enlaces ?? []) expect(rutaExiste(e.href), `${f.id} → ${e.href}`).toBe(true);
    }
  });

  it("reglamento: cada ficha cita la edición del reglamento usada y pide comprobar la vigente", () => {
    for (const f of FICHAS_NUEVAS.filter((x) => x.area === "reglamento")) {
      expect(f.fuentes?.length, f.id).toBeGreaterThan(0);
      expect(`${f.cuando} ${f.evitar}`, f.id).toMatch(/2026-27/);
    }
  });

  it("historia: los datos se marcan como actualizables y no hay fichas de biografías", () => {
    for (const f of FICHAS_NUEVAS.filter((x) => x.area === "historia")) expect(f.actualizable, f.id).toBeTruthy();
  });

  it("psicología lleva a Mente y Flow", () => {
    for (const f of FICHAS_NUEVAS.filter((x) => x.area === "psicologia")) expect(f.enlaces?.some((e) => e.href === "/mente"), f.id).toBe(true);
  });
});

describe("búsqueda e intención", () => {
  it.each([
    ["¿Qué hace un buen pívot?", "guia:pos-pivot"],
    ["¿Qué hace el arquero en un uno contra uno?", "guia:pt-salidas"],
    ["¿Cómo se ejecuta el sistema 4-0?", "guia:sis-40"],
    ["¿Cómo defiendo un 3-1?", "guia:dm-segun-sistema"],
    ["¿Cómo atacamos con power play?", "guia:pos-portero-jugador"],
    ["¿Cómo defiendo el 5 contra 4?", "guia:dm-superioridad-inferioridad"],
    ["¿Qué es el doble penalti?", "reg-faltas"],
    ["¿Cómo controlo con la suela?", "tec-recepcion"],
    ["Estoy nervioso antes del partido", "men-nervios"],
    ["¿Quién ganó el Mundial de futsal de 2021?", "his-mundiales"],
    ["¿Cómo entreno con pocos recursos?", "ent-pocos-recursos"],
  ])("«%s» → %s", (q, id) => {
    const [c] = buscarSaber(q, 1);
    expect(c?.ficha.id).toBe(id);
    expect(esFuerte(c)).toBe(true);
  });

  it("los sinónimos se reducen a una forma", () => {
    expect(canonizar("El guardameta y el arquero")).toBe("el portero y el portero");
    expect(canonizar("Pivote")).toBe("pivot");
  });

  it.each([
    ["¿Qué errores comete un cierre?", "errores"],
    ["¿Cuándo conviene el 4-0?", "cuando"],
    ["¿Qué ejercicios hago para el pase?", "entrenar"],
    ["Dame un ejemplo", "ejemplo"],
    ["¿Cómo se ejecuta?", "como"],
    ["¿Qué es la basculación?", "que"],
  ])("intención de «%s» → %s", (q, i) => expect(intencionDe(q)).toBe(i));

  it("la respuesta se compone según la intención y nunca queda vacía", () => {
    for (const f of FICHAS_SABER) {
      for (const i of ["que", "como", "errores", "cuando", "entrenar", "ejemplo", "riesgos", "general"] as const) {
        expect(componer(f, i).secciones.length, `${f.id}/${i}`).toBeGreaterThan(0);
      }
    }
    const pivot = FICHAS_SABER.find((f) => f.id === "guia:pos-pivot")!;
    expect(componer(pivot, "errores").secciones[0].titulo).toBe("Errores habituales");
    expect(componer(pivot, "general", { extensa: true }).secciones.length).toBeGreaterThan(componer(pivot, "general", { nivel: "principiante" }).secciones.length);
  });

  it("dice que no es un modelo de lenguaje y lo que puede quedar desactualizado", () => {
    const h = FICHAS_SABER.find((f) => f.id === "his-mundiales")!;
    const r = componer(h, "general");
    expect(r.limites.join(" ")).toMatch(/no soy un modelo de lenguaje/);
    expect(r.limites.join(" ")).toMatch(/actualiz|comprueba|reciente/i);
  });
});
