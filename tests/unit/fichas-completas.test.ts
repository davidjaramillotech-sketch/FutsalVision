import { describe, expect, it } from "vitest";
import { EJERCICIOS } from "@/domain/ejercicios";
import { minimoPersonas } from "@/domain/fundamentos";

/**
 * Lote 110: los 30 ejercicios originales eran los únicos sin espacio, alternativa individual, variante grupal ni
 * etiquetas. Ahora todas las fichas los traen, y las alternativas no prometen hacer solo lo que necesita compañeros.
 */
const ORIGINALES = [
  "mov-activacion", "mov-vuelta-calma", "tec-pared-pases", "tec-toques", "tec-control-orientado", "tec-rondo",
  "reg-zigzag", "reg-suela", "reg-1v1", "agi-t", "agi-espejo", "vel-aceleraciones", "vel-reaccion",
  "res-intermitente", "res-2v2", "fue-basico", "fue-saltos", "fin-tiro-conduccion", "fin-1v-portero",
  "fin-pared-tiro", "tac-pared", "tac-paralela-diagonal", "tac-rotacion-40", "tac-cobertura", "tac-1v1-porteros",
  "por-desplazamientos", "por-pies-pared", "por-caidas", "por-blocaje", "por-salida-1v1",
];

describe("fichas completas (lote 110)", () => {
  it("todas las fichas traen espacio, alternativa individual, variante grupal y al menos dos etiquetas", () => {
    for (const e of EJERCICIOS) {
      expect(e.espacio?.trim(), `${e.id}: espacio`).toBeTruthy();
      expect(e.alternativaIndividual?.trim(), `${e.id}: alternativa individual`).toBeTruthy();
      expect(e.varianteGrupal?.trim(), `${e.id}: variante grupal`).toBeTruthy();
      expect(e.etiquetas?.length ?? 0, `${e.id}: etiquetas`).toBeGreaterThanOrEqual(2);
    }
  });

  it("en los originales, lo que necesita compañeros lo dice y lo individual no lo niega", () => {
    const porId = new Map(EJERCICIOS.map((e) => [e.id, e]));
    for (const id of ORIGINALES) {
      const e = porId.get(id)!;
      const texto = e.alternativaIndividual!;
      const soloNo = texto.startsWith("No se puede hacer solo");
      if (minimoPersonas(e) <= 1) expect(soloNo, id).toBe(false);
      // Con compañeros: o lo dice, o una pared hace de compañero (control orientado contra la pared).
      else expect(soloNo || /pared/i.test(texto), id).toBe(true);
    }
  });

  it("los ejercicios que proponen como otro trabajo existen con ese título", () => {
    const titulos = new Set(EJERCICIOS.map((e) => e.titulo));
    const porId = new Map(EJERCICIOS.map((e) => [e.id, e]));
    for (const id of ORIGINALES) {
      const texto = porId.get(id)!.alternativaIndividual!;
      for (const [, citado] of texto.matchAll(/«([^»]+)»/g)) {
        if (citado === "Cancha y táctica") continue;
        expect(titulos.has(citado), `${id} cita «${citado}»`).toBe(true);
        expect(citado, `${id} no se propone a sí mismo`).not.toBe(porId.get(id)!.titulo);
      }
    }
  });

  it("no cambia nada más de las fichas originales: siguen sin vídeo inventado y con su evidencia", () => {
    for (const id of ORIGINALES) {
      const e = EJERCICIOS.find((x) => x.id === id)!;
      expect(e.multimedia.video, id).toBeUndefined();
      expect(e.nivelEvidencia, id).toBe("P");
    }
  });
});
