"use client";

import { useSyncExternalStore } from "react";
import { CLAVE, DATOS_VACIOS, crearRepositorioLocal, type Repositorio } from "@/domain/almacenamiento";
import { crearRepositorioBorrador, type BorradorSesion, type LecturaBorrador } from "@/domain/borrador";
import { aISO } from "@/domain/fechas";
import type { DatosApp } from "@/domain/types";

/**
 * Estado de la app en el navegador. Es la única pieza que toca localStorage:
 * las vistas leen con `useApp()` y escriben con `actualizar()`.
 */
export interface EstadoApp {
  datos: DatosApp;
  /** Fecha de hoy (ISO). Se fija al cargar y se refresca al volver a la pestaña. */
  hoy: string;
  /** Mensaje si el navegador no ha podido guardar los cambios. */
  errorGuardado: string | null;
}

let estado: EstadoApp | null = null;
const oyentes = new Set<() => void>();

function repositorio(): Repositorio {
  return crearRepositorioLocal(window.localStorage);
}

function cargar(): EstadoApp {
  let datos = DATOS_VACIOS;
  let errorGuardado: string | null = null;
  try {
    datos = repositorio().cargar();
  } catch {
    errorGuardado = "Este navegador no permite guardar datos. Lo que registres se perderá al cerrar la página.";
  }
  return { datos, hoy: aISO(new Date()), errorGuardado };
}

function avisar() {
  oyentes.forEach((oyente) => oyente());
}

function suscribir(oyente: () => void) {
  oyentes.add(oyente);
  const alCambiarOtraPestana = (e: StorageEvent) => {
    if (e.key === CLAVE || e.key === null) {
      estado = cargar();
      oyente();
    }
  };
  const alVolver = () => {
    const hoy = aISO(new Date());
    if (estado && document.visibilityState === "visible" && estado.hoy !== hoy) {
      estado = { ...estado, hoy };
      oyente();
    }
  };
  window.addEventListener("storage", alCambiarOtraPestana);
  document.addEventListener("visibilitychange", alVolver);
  return () => {
    oyentes.delete(oyente);
    window.removeEventListener("storage", alCambiarOtraPestana);
    document.removeEventListener("visibilitychange", alVolver);
  };
}

function instantanea(): EstadoApp {
  if (estado === null) estado = cargar();
  return estado;
}

/** `null` mientras se renderiza en el servidor o se hidrata: las vistas muestran "Cargando". */
export function useApp(): EstadoApp | null {
  return useSyncExternalStore(suscribir, instantanea, () => null);
}

/** Devuelve `true` si los cambios quedaron guardados en el navegador. */
export function actualizar(cambio: (datos: DatosApp) => DatosApp): boolean {
  const actual = instantanea();
  const datos = cambio(actual.datos);
  let errorGuardado: string | null = null;
  try {
    repositorio().guardar(datos);
  } catch {
    errorGuardado = "No se han podido guardar los cambios. Puede que el navegador no tenga espacio o esté en modo privado.";
  }
  estado = { ...actual, datos, errorGuardado };
  avisar();
  return errorGuardado === null;
}

/** ¿Está el registro ya escrito en el navegador? Mira el almacenamiento, no la memoria. */
export function registroGuardado(id: string): boolean {
  try {
    return repositorio().cargar().registros.some((r) => r.id === id);
  } catch {
    return false;
  }
}

const AVISO_AVANCE = "No se puede guardar el avance de la sesión en este navegador. Si recargas la página, se perderá.";

/** Sesión en curso: vive en su propia clave y nunca forma parte del historial ni de la exportación. */
export function leerBorrador(): LecturaBorrador {
  try {
    return crearRepositorioBorrador(window.localStorage).leer();
  } catch {
    return { estado: "ninguno" };
  }
}

/** Devuelve un texto de error si no se pudo guardar. */
export function guardarBorrador(b: BorradorSesion): string | null {
  try {
    return crearRepositorioBorrador(window.localStorage).guardar(b);
  } catch {
    return AVISO_AVANCE;
  }
}

export function descartarBorrador() {
  try {
    crearRepositorioBorrador(window.localStorage).descartar();
  } catch {
    // Sin acceso al almacenamiento no hay nada que descartar.
  }
}

export function borrarTodo() {
  descartarBorrador();
  try {
    repositorio().borrar();
  } catch {
    // Si no se puede borrar del almacenamiento, al menos se vacía la sesión actual.
  }
  estado = { datos: DATOS_VACIOS, hoy: aISO(new Date()), errorGuardado: null };
  avisar();
}

export function nuevoId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
