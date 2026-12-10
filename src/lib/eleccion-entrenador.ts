"use client";

import { useSyncExternalStore } from "react";
import { CLAVE_ELECCION_ENTRENADOR, ELECCION_POR_DEFECTO, leerEleccion, type EleccionEntrenador } from "@/domain/eleccion-entrenador";

/**
 * Preferencia del dispositivo: con qué entrenador hablar (ver `domain/eleccion-entrenador.ts`). Como el tema, vive en
 * su propia clave y no forma parte de los datos de la persona ni de las copias. Se sincroniza entre pestañas con el
 * evento `storage` y, en la misma pestaña, con un evento propio.
 */

const EVENTO = "fv-entrenador-proveedor";

function leer(): EleccionEntrenador {
  try {
    return leerEleccion(window.localStorage.getItem(CLAVE_ELECCION_ENTRENADOR));
  } catch {
    return ELECCION_POR_DEFECTO;
  }
}

function suscribir(aviso: () => void) {
  const alCambiarOtra = (e: StorageEvent) => {
    if (e.key === null || e.key === CLAVE_ELECCION_ENTRENADOR) aviso();
  };
  window.addEventListener("storage", alCambiarOtra);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener("storage", alCambiarOtra);
    window.removeEventListener(EVENTO, aviso);
  };
}

export function useEleccionEntrenador(): EleccionEntrenador {
  return useSyncExternalStore(suscribir, leer, () => ELECCION_POR_DEFECTO);
}

export function guardarEleccionEntrenador(eleccion: EleccionEntrenador): void {
  try {
    window.localStorage.setItem(CLAVE_ELECCION_ENTRENADOR, eleccion);
  } catch {
    // Sin almacenamiento la elección dura hasta recargar: el evento la aplica igualmente.
  }
  window.dispatchEvent(new Event(EVENTO));
}
