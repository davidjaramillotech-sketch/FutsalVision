/**
 * Con quién habla la persona en «Pregunta al entrenador» (lote 89). Lógica pura, sin React ni navegador.
 *
 * - `futsal-vision`: el entrenador propio de la app (`asistente.ts`). Reglas explicables y recuperación sobre el
 *   contenido de Futsal Vision, en el dispositivo. NO es un modelo de lenguaje y funciona sin conexión.
 * - `gemini`: el servicio generativo del servidor (`/api/entrenador`), hoy configurado con Google Gemini. Necesita
 *   conexión y que el servidor lo tenga activado. Si no está disponible, responde el propio y se dice por qué.
 *
 * La elección es una preferencia del dispositivo, como el tema: vive en su propia clave, fuera de `DatosApp` y de las
 * copias, así que no necesita migración. Elegir el entrenador propio NUNCA genera peticiones al servicio.
 */

import { MAX_TEXTO_TOTAL, MAX_TEXTO_TURNO, MAX_TURNOS } from "./entrenador-servicio";

export type EleccionEntrenador = "futsal-vision" | "gemini";

/** Clave propia en el almacenamiento del dispositivo (no viaja en las copias). */
export const CLAVE_ELECCION_ENTRENADOR = "fv-entrenador-proveedor";

/** Por defecto, el entrenador propio: funciona sin configurar nada y no envía nada fuera del dispositivo. */
export const ELECCION_POR_DEFECTO: EleccionEntrenador = "futsal-vision";

/** Lee un valor guardado; cualquier cosa desconocida o dañada vuelve al valor por defecto. */
export function leerEleccion(valor: unknown): EleccionEntrenador {
  return valor === "gemini" || valor === "futsal-vision" ? valor : ELECCION_POR_DEFECTO;
}

/** Estado del servicio generativo tal y como lo ve la pantalla. */
export type EstadoGenerativo =
  | { tipo: "comprobando" }
  | { tipo: "conectado"; simulado: boolean; modelo: string | null; usaLosDatos: boolean }
  | { tipo: "no-configurado" }
  | { tipo: "no-disponible" }
  | { tipo: "sin-conexion" };

export type Ruta = { via: "local"; aviso?: string } | { via: "servicio" };

/**
 * Decide quién responde una pregunta. El entrenador propio responde siempre en el dispositivo; Gemini solo si está
 * elegido, conectado y hay red. En cualquier otro caso responde el propio y el aviso explica por qué.
 */
export function decidirRuta(eleccion: EleccionEntrenador, servicio: EstadoGenerativo, enLinea: boolean): Ruta {
  if (eleccion === "futsal-vision") return { via: "local" };
  if (!enLinea || servicio.tipo === "sin-conexion") return { via: "local", aviso: "Gemini necesita conexión y ahora no la tienes." };
  if (servicio.tipo === "conectado") return { via: "servicio" };
  if (servicio.tipo === "comprobando") return { via: "local", aviso: "Todavía se está comprobando si Gemini está disponible." };
  if (servicio.tipo === "no-configurado") return { via: "local", aviso: "Gemini no está activado en este servidor." };
  return { via: "local", aviso: "Gemini no responde ahora." };
}

/** Nombre visible del servicio generativo, sin confundirlo con el entrenador propio. */
export function nombreGenerativo(modelo: string | null | undefined, simulado = false): string {
  if (simulado) return "Gemini (simulado)";
  return !modelo || /gemini/i.test(modelo) ? "Gemini" : "IA generativa";
}

/** Disponibilidad de Gemini en una frase corta, para el selector. */
export function disponibilidadGenerativo(servicio: EstadoGenerativo, enLinea: boolean | null): string {
  if (enLinea === false || servicio.tipo === "sin-conexion") return "Necesita conexión";
  switch (servicio.tipo) {
    case "comprobando":
      return "Comprobando…";
    case "conectado":
      return servicio.simulado ? "Modo de pruebas (simulado)" : "Disponible con conexión";
    case "no-configurado":
      return "No activado en este servidor";
    default:
      return "No responde ahora";
  }
}

/**
 * Lo que se envía a Gemini en lugar de una respuesta del entrenador propio. Esa respuesta puede usar el perfil, las
 * molestias o el historial de la persona, que nunca salen del dispositivo: solo viaja la pregunta que la originó.
 */
export const RESPUESTA_LOCAL_NO_ENVIADA = "(Esta pregunta la respondió el Entrenador Futsal Vision en el dispositivo; su respuesta no se comparte.)";

/** Un turno de la conversación de la pantalla, sea quien sea el que respondió. */
export interface TurnoHilo {
  pregunta: string;
  /** Texto de la respuesta (de Gemini o del entrenador propio); vacío si no lo hay. */
  respuesta: string;
}

/**
 * Historial que se envía a Gemini para no perder el hilo al cambiar de entrenador: los últimos intercambios
 * completos (de los del entrenador propio, solo la pregunta: ver `RESPUESTA_LOCAL_NO_ENVIADA`) y la pregunta nueva, dentro de los límites que acepta el servidor.
 * Nunca incluye perfil ni historial de entrenamiento: solo lo escrito en esta conversación.
 */
export function historialParaServicio(anteriores: readonly TurnoHilo[], pregunta: string): { rol: "usuario" | "entrenador"; texto: string }[] {
  const pares = anteriores
    .filter((t) => t.pregunta.trim() && t.respuesta.trim())
    .slice(-Math.min(5, MAX_TURNOS - 1))
    .map((t) => [
      { rol: "usuario" as const, texto: t.pregunta.slice(0, MAX_TEXTO_TURNO) },
      { rol: "entrenador" as const, texto: t.respuesta.slice(0, MAX_TEXTO_TURNO * 2) },
    ]);
  let total = pregunta.length + pares.flat().reduce((n, t) => n + t.texto.length, 0);
  while (total > MAX_TEXTO_TOTAL && pares.length) {
    const [p, r] = pares.shift()!;
    total -= p.texto.length + r.texto.length;
  }
  return [...pares.flat(), { rol: "usuario", texto: pregunta }];
}
