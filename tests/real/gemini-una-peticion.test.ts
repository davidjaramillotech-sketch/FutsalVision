import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { MODELO_GEMINI_POR_DEFECTO, MODELOS_GEMINI_GRATUITOS, proveedorGemini } from "@/domain/entrenador-proveedores";
import { LimitadorUso, atenderPeticion, type ProveedorModelo, type SalidaModelo } from "@/domain/entrenador-servicio";

/**
 * UNA petición real a Gemini por el mismo camino que usa la app (servicio → proveedor). Lee la clave de
 * `.env.local` sin mostrarla y sin escribir en ese archivo. Informa del modelo, la latencia, los tokens y la respuesta.
 * Si el equipo se suspende durante la petición, el resultado no vale: no la repitas sin autorización.
 */
const PREGUNTA = "Explica cómo funciona el sistema 3-1 en fútbol sala, qué responsabilidades tiene el pívot y cómo puede defenderlo el equipo rival";

it("una petición real a Gemini", async () => {
  const env = readFileSync(".env.local", "utf8");
  const valor = (k: string) => (env.match(new RegExp(`^${k}=(.*)$`, "m")) ?? [])[1]?.trim().replace(/^["']|["']$/g, "");
  const clave = valor("GEMINI_API_KEY");
  expect(valor("FV_IA_PROVEEDOR"), "FV_IA_PROVEEDOR debe ser gemini").toBe("gemini");
  expect(clave, "falta GEMINI_API_KEY en .env.local").toBeTruthy();
  const modelo = valor("FV_IA_MODELO") || MODELO_GEMINI_POR_DEFECTO;
  expect(MODELOS_GEMINI_GRATUITOS).toContain(modelo);

  const gemini = proveedorGemini({ clave: clave!, modelo });
  let llamadas = 0;
  let salida: SalidaModelo | undefined;
  const unaVez: ProveedorModelo = {
    ...gemini,
    async generar(s, m, senal) {
      if (++llamadas > 1) throw new Error("Solo se permite una llamada real por ejecución.");
      salida = await gemini.generar(s, m, senal);
      return salida;
    },
  };
  const t0 = performance.now();
  const r = await atenderPeticion({ turnos: [{ rol: "usuario", texto: PREGUNTA }] }, "prueba-real", {
    proveedor: unaVez,
    limitador: new LimitadorUso({ porMinuto: 1, porDia: 1, globalPorDia: 1, tokensPorDia: 100_000 }),
    ahora: () => Date.now(),
    msMaximo: 60_000,
  });
  const ms = Math.round(performance.now() - t0);
  const informe = JSON.stringify({ llamadas, ms, modelo: salida?.modelo, tokens: salida?.tokens, rechazo: salida?.rechazo, truncado: salida?.truncado, respuesta: r }, null, 2);
  console.log(informe.split(clave!).join("[CLAVE]"));
  expect(llamadas).toBe(1);
});
