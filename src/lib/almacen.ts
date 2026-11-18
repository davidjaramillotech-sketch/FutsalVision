"use client";

import { useSyncExternalStore } from "react";
import { CLAVE, DATOS_VACIOS, crearRepositorioLocal, type Repositorio } from "@/domain/almacenamiento";
import { CLAVE_BORRADOR, crearRepositorioBorrador, type BorradorSesion, type LecturaBorrador } from "@/domain/borrador";
import { CLAVE_PREVIA } from "@/domain/copia";
import { CLAVE_ILEGIBLE } from "@/domain/almacenamiento";
import { aISO } from "@/domain/fechas";
import { CLAVE_RESPALDO, crearRepositorioRespaldo } from "@/domain/respaldo";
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
/** Lo último que sabemos que hay guardado en disco. Si cambia por debajo (otra pestaña), la memoria está obsoleta. */
let ultimoCrudo: string | null = null;

function leerCrudo(): string | null {
  try {
    return window.localStorage.getItem(CLAVE);
  } catch {
    return null;
  }
}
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
  ultimoCrudo = leerCrudo();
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
  // Otra pestaña pudo restaurar o deshacer sin que nos llegase el aviso (pestaña congelada o en segundo plano):
  // aplicar el cambio sobre una memoria obsoleta revertiría esa operación en silencio. Se relee antes.
  if (estado !== null && leerCrudo() !== ultimoCrudo) estado = cargar();
  const actual = instantanea();
  const datos = cambio(actual.datos);
  let errorGuardado: string | null = null;
  try {
    repositorio().guardar(datos);
    ultimoCrudo = leerCrudo();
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

/** Vuelve a leer el almacenamiento (tras restaurar una copia) y avisa a las vistas. */
export function recargarEstado() {
  estado = cargar();
  avisar();
}

/** `true` si hay cambios que solo existen en la pantalla porque el navegador no pudo guardarlos. */
export function hayCambiosSinGuardar(): boolean {
  return instantanea().errorGuardado !== null;
}

/** Los datos tal como los ve la persona ahora mismo. */
export function datosActuales(): DatosApp {
  return instantanea().datos;
}

/**
 * Borra todo lo que la app guarda. Devuelve `true` solo si, al releer, no queda nada. Si el navegador no deja borrar,
 * la pantalla vuelve a mostrar lo que de verdad sigue guardado (nunca finge que se borró).
 */
export function borrarTodo(): boolean {
  descartarBorrador();
  // «Borrar todos mis datos» incluye la copia automática previa, los datos ilegibles apartados y los ajustes de copias.
  for (const clave of [CLAVE_PREVIA, CLAVE_ILEGIBLE]) {
    try { window.localStorage.removeItem(clave); } catch { /* se comprueba abajo */ }
  }
  try { crearRepositorioRespaldo(window.localStorage).borrar(); } catch { /* idem */ }
  try {
    repositorio().borrar();
  } catch {
    // se comprueba abajo
  }
  let quedan = false;
  try {
    quedan = [CLAVE, CLAVE_BORRADOR, CLAVE_PREVIA, CLAVE_ILEGIBLE, CLAVE_RESPALDO].some((k) => window.localStorage.getItem(k) !== null);
  } catch {
    quedan = true;
  }
  estado = quedan ? cargar() : { datos: DATOS_VACIOS, hoy: aISO(new Date()), errorGuardado: null };
  if (!quedan) ultimoCrudo = null;
  avisar();
  return !quedan;
}

export function nuevoId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
