"use client";

import { useSyncExternalStore } from "react";
import { CLAVE_RESPALDO, RESPALDO_INICIAL, crearRepositorioRespaldo, type ConfigRespaldo } from "@/domain/respaldo";

/**
 * Preferencias de copia de seguridad de este dispositivo (última copia y recordatorios), reactivas y
 * sincronizadas entre pestañas. Viven aparte de los datos de la persona y de su exportación.
 */
let actual: ConfigRespaldo | null = null;
const oyentes = new Set<() => void>();

const repo = () => crearRepositorioRespaldo(window.localStorage);
const leer = (): ConfigRespaldo => {
  try {
    return repo().leer();
  } catch {
    return RESPALDO_INICIAL;
  }
};

function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  const alCambiarOtraPestana = (e: StorageEvent) => {
    if (e.key === CLAVE_RESPALDO || e.key === null) {
      actual = leer();
      oyente();
    }
  };
  window.addEventListener("storage", alCambiarOtraPestana);
  return () => {
    oyentes.delete(oyente);
    window.removeEventListener("storage", alCambiarOtraPestana);
  };
}

const instantanea = (): ConfigRespaldo => (actual ??= leer());

/** `null` mientras se renderiza en el servidor o se hidrata. */
export function useRespaldo(): ConfigRespaldo | null {
  return useSyncExternalStore(suscribir, instantanea, () => null);
}

/** Aplica un cambio y lo guarda. Devuelve `false` si el navegador no pudo guardarlo (el cambio sigue en memoria). */
export function actualizarRespaldo(cambio: (c: ConfigRespaldo) => ConfigRespaldo): boolean {
  actual = cambio(instantanea());
  let ok = false;
  try {
    ok = repo().guardar(actual);
  } catch {
    ok = false;
  }
  oyentes.forEach((o) => o());
  return ok;
}

/** Tras «Borrar todos mis datos» el estado en memoria vuelve a lo inicial. */
export function reiniciarRespaldoEnMemoria() {
  actual = leer();
  oyentes.forEach((o) => o());
}
