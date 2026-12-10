import { describe, expect, it } from "vitest";
import {
  ELECCION_POR_DEFECTO,
  decidirRuta,
  disponibilidadGenerativo,
  historialParaServicio,
  leerEleccion,
  nombreGenerativo,
  type EstadoGenerativo,
} from "@/domain/eleccion-entrenador";
import { MAX_TEXTO_TOTAL, validarPeticion } from "@/domain/entrenador-servicio";

const conectado: EstadoGenerativo = { tipo: "conectado", simulado: false, modelo: "gemini-3.8-flash", usaLosDatos: true };
const TODOS: EstadoGenerativo[] = [{ tipo: "comprobando" }, conectado, { tipo: "no-configurado" }, { tipo: "no-disponible" }, { tipo: "sin-conexion" }];

describe("elección de entrenador (lote 89)", () => {
  it("por defecto, el entrenador propio; cualquier valor dañado vuelve a él", () => {
    expect(ELECCION_POR_DEFECTO).toBe("futsal-vision");
    for (const v of [null, undefined, "", "GEMINI", "ollama", 3, {}, "gemini "]) expect(leerEleccion(v)).toBe("futsal-vision");
    expect(leerEleccion("gemini")).toBe("gemini");
    expect(leerEleccion("futsal-vision")).toBe("futsal-vision");
  });

  it("el entrenador propio responde siempre en el dispositivo, con o sin red y sea cual sea el estado del servicio", () => {
    for (const s of TODOS) for (const red of [true, false]) expect(decidirRuta("futsal-vision", s, red)).toEqual({ via: "local" });
  });

  it("Gemini solo responde si está elegido, conectado y hay red", () => {
    expect(decidirRuta("gemini", conectado, true)).toEqual({ via: "servicio" });
    expect(decidirRuta("gemini", { ...conectado, simulado: true }, true)).toEqual({ via: "servicio" });
  });

  it("si Gemini no puede responder, responde el propio y se dice por qué", () => {
    const sinRed = decidirRuta("gemini", conectado, false);
    expect(sinRed).toMatchObject({ via: "local", aviso: expect.stringMatching(/conexión/) });
    expect(decidirRuta("gemini", { tipo: "sin-conexion" }, true)).toMatchObject({ via: "local", aviso: expect.stringMatching(/conexión/) });
    expect(decidirRuta("gemini", { tipo: "no-configurado" }, true)).toMatchObject({ via: "local", aviso: expect.stringMatching(/no está activado/) });
    expect(decidirRuta("gemini", { tipo: "no-disponible" }, true)).toMatchObject({ via: "local", aviso: expect.stringMatching(/no responde/) });
    expect(decidirRuta("gemini", { tipo: "comprobando" }, true)).toMatchObject({ via: "local", aviso: expect.stringMatching(/comprobando/) });
  });

  it("nombres y disponibilidad no confunden a Gemini con el entrenador propio", () => {
    expect(nombreGenerativo("gemini-3.8-flash")).toBe("Gemini");
    expect(nombreGenerativo("gemini-3.8-flash", true)).toBe("Gemini (simulado)");
    expect(nombreGenerativo("claude-haiku-5-5")).toBe("IA generativa");
    expect(disponibilidadGenerativo(conectado, true)).toBe("Disponible con conexión");
    expect(disponibilidadGenerativo(conectado, false)).toBe("Necesita conexión");
    expect(disponibilidadGenerativo({ tipo: "no-configurado" }, true)).toBe("No activado en este servidor");
    expect(disponibilidadGenerativo({ ...conectado, simulado: true }, true)).toMatch(/simulado/);
  });

  it("al pasar a Gemini conserva el hilo, también lo que respondió el entrenador propio, y el servidor lo acepta", () => {
    const hilo = [
      { pregunta: "¿Qué es el tercer hombre?", respuesta: "Un pase a un compañero que descarga para el que llega." },
      { pregunta: "¿Y la pared?", respuesta: "" }, // sin respuesta (no debería pasar): no se envía
      { pregunta: "¿Cómo lo practico?", respuesta: "Con el ejercicio de rondo con tercer hombre." },
    ];
    const turnos = historialParaServicio(hilo, "¿Y contra una presión alta?");
    expect(turnos.map((t) => t.rol)).toEqual(["usuario", "entrenador", "usuario", "entrenador", "usuario"]);
    expect(turnos.at(-1)!.texto).toBe("¿Y contra una presión alta?");
    expect(JSON.stringify(turnos)).not.toContain("¿Y la pared?");
    const v = validarPeticion({ turnos });
    expect(v.ok).toBe(true);
    if (v.ok) expect(v.peticion.turnos).toHaveLength(5);
  });

  it("recorta los intercambios más antiguos para no pasar del límite total, y nunca corta la pregunta nueva", () => {
    const largo = "x".repeat(1900);
    const hilo = Array.from({ length: 8 }, (_, i) => ({ pregunta: `Pregunta ${i}`, respuesta: largo }));
    const turnos = historialParaServicio(hilo, "¿Última?");
    expect(turnos.reduce((n, t) => n + t.texto.length, 0)).toBeLessThanOrEqual(MAX_TEXTO_TOTAL);
    expect(turnos.at(-1)!.texto).toBe("¿Última?");
    expect(turnos[0].rol).toBe("usuario");
    expect(turnos.length % 2).toBe(1);
    expect(validarPeticion({ turnos }).ok).toBe(true);
  });
});

describe("privacidad al cambiar a Gemini", () => {
  it("el marcador de una respuesta local no contiene nada de la persona y el servidor lo acepta como turno", async () => {
    const { RESPUESTA_LOCAL_NO_ENVIADA } = await import("@/domain/eleccion-entrenador");
    const turnos = historialParaServicio([{ pregunta: "¿Qué hago hoy?", respuesta: RESPUESTA_LOCAL_NO_ENVIADA }], "¿Y mañana?");
    expect(turnos[1].texto).toBe(RESPUESTA_LOCAL_NO_ENVIADA);
    expect(validarPeticion({ turnos }).ok).toBe(true);
  });
});
