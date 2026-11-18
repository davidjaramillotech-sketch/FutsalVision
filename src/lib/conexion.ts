"use client";

import { useSyncExternalStore } from "react";

function suscribir(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

/**
 * `false` solo cuando el navegador asegura que no hay red. Que diga `true` no garantiza llegar a internet,
 * por eso ningún texto de la app promete conexión: solo avisa de la falta de ella.
 */
export function useEnLinea(): boolean {
  return useSyncExternalStore(suscribir, () => navigator.onLine, () => true);
}
