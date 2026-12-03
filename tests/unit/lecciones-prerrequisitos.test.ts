import { describe, expect, it } from "vitest";
import { LECCIONES, NIVELES_LECCION, PRERREQUISITOS, leccionPorId, prerrequisitosDe } from "@/domain/lecciones";

const NIVEL = NIVELES_LECCION.map((n) => n.id);
const posicion = (id: string) => LECCIONES.findIndex((l) => l.id === id);

describe("microlecciones: prerrequisitos", () => {
  it("toda lección por encima de principiante dice qué conviene ver antes", () => {
    for (const l of LECCIONES.filter((x) => x.nivel !== "principiante"))
      expect(prerrequisitosDe(l.id).length, l.id).toBeGreaterThanOrEqual(1);
  });

  it("existen, son de nivel igual o inferior y van antes en el recorrido (sin ciclos)", () => {
    for (const [id, previas] of Object.entries(PRERREQUISITOS)) {
      const l = leccionPorId(id);
      expect(l, id).toBeDefined();
      expect(new Set(previas).size, id).toBe(previas.length);
      for (const p of previas) {
        const previa = leccionPorId(p);
        expect(previa, `${id} → ${p}`).toBeDefined();
        expect(NIVEL.indexOf(previa!.nivel), `${id} → ${p}`).toBeLessThanOrEqual(NIVEL.indexOf(l!.nivel));
        expect(posicion(p), `${id} → ${p}`).toBeLessThan(posicion(id));
      }
    }
  });

  it("devuelve las lecciones completas y nada para un id desconocido", () => {
    expect(prerrequisitosDe("uno-contra-uno-defensivo").map((l) => l.id)).toContain("entre-balon-y-porteria");
    expect(prerrequisitosDe("no-existe")).toEqual([]);
  });
});

describe("lote 17: Academia", () => {
  it.each([
    "control-orientado", "portero-angulo", "uno-contra-uno-defensivo", "interceptar", "cuando-regatear", "elegir-remate",
    "repliegue", "corner-ensayado", "tercer-hombre", "defender-pivot", "defender-inferioridad", "portero-uno-contra-uno",
  ])("%s existe, con representación", (id) => {
    const l = leccionPorId(id);
    expect(l).toBeDefined();
    expect(l!.demoId ?? l!.escenaId).toBeDefined();
  });
});
