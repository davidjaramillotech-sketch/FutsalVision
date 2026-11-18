import type { Esquema } from "./demostraciones";
import { esquemaPorId } from "./esquemas";
import type { Gesto } from "./gestos";
import { gestoPorId } from "./gestos-datos";

/** Cualquier demostración de ejercicio: esquema desde arriba o ilustración del gesto. */
export type Demo = Esquema | Gesto;

export function demoPorId(id: string): Demo | undefined {
  return esquemaPorId(id) ?? gestoPorId(id);
}

/** Qué es cada demostración, dicho en la ficha. Ninguna es un vídeo ni está validada por un entrenador. */
export function tipoDeDemo(d: Demo): string {
  return d.tipo === "esquema" ? "Esquema del ejercicio · vista desde arriba" : `Ilustración del gesto · vista ${d.vista}`;
}
