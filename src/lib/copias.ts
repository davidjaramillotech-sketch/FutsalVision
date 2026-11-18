import { CLAVE_ILEGIBLE } from "@/domain/almacenamiento";
import {
  CLAVE_PREVIA, MAX_BYTES_COPIA, crearCopia, deshacerRestauracion, leerCopia, leerPrevia, restaurarCopia,
  type CodigoError, type CopiaLeida, type LecturaPrevia, type ResultadoRestauracion,
} from "@/domain/copia";
import { marcarCopia } from "@/domain/respaldo";
import { datosActuales, hayCambiosSinGuardar, leerBorrador, recargarEstado } from "./almacen";
import { ErrorCifrado, cifrarTexto, descifrarTexto, sha256Hex } from "./cifrado";
import { actualizarRespaldo } from "./respaldo";

/**
 * Orquesta las copias de seguridad en el navegador: todo ocurre en este dispositivo y funciona sin conexión.
 * No hay peticiones de red, cuentas ni telemetría: el archivo se genera en memoria y lo descarga el navegador.
 */

export interface CopiaPreparada {
  blob: Blob;
  nombre: string;
  cifrada: boolean;
  sesiones: number;
  conSesionPendiente: boolean;
  /** El navegador no pudo calcular el hash: se exportó como copia antigua, sin comprobación de integridad. */
  sinIntegridad: boolean;
}

/** Error con un mensaje pensado para mostrarse tal cual a la persona. */
export class ErrorCopia extends Error {}

export async function prepararCopia(opciones: { hoy: string; contrasena?: string }): Promise<CopiaPreparada> {
  const datos = datosActuales();
  const lectura = leerBorrador();
  const sesionPendiente = lectura.estado === "ok" ? lectura.borrador : null;
  let texto: string;
  let sinIntegridad = false;
  try {
    // Compacto, sin sangrías: así el archivo no se infla y cabe siempre en el límite de lectura.
    texto = JSON.stringify(await crearCopia({ datos, sesionPendiente, ahora: new Date().toISOString() }, sha256Hex));
  } catch (e) {
    // Sin Web Crypto (conexión no segura) se prefiere una copia antigua a no poder copiar nada.
    if (!(e instanceof ErrorCifrado && e.codigo === "navegador") || opciones.contrasena) throw e;
    texto = JSON.stringify(datos);
    sinIntegridad = true;
  }
  // Una copia que luego no se pudiera importar sería peor que no tenerla: se comprueba antes de ofrecerla.
  if (texto.length > MAX_BYTES_COPIA) throw new ErrorCopia("Tus datos son demasiado grandes para una copia de seguridad. No se ha creado ningún archivo.");
  const cifrada = Boolean(opciones.contrasena);
  let contenido = texto;
  if (cifrada) {
    const cifrado = await cifrarTexto(texto, opciones.contrasena!);
    // Se descifra de inmediato: una errata o un fallo no pueden dejar un archivo que nadie podrá abrir.
    if ((await descifrarTexto(cifrado, opciones.contrasena!)) !== texto) throw new ErrorCopia("No se ha podido comprobar que la copia cifrada se pueda abrir. No se ha creado ningún archivo.");
    contenido = JSON.stringify(cifrado);
    if (contenido.length > MAX_BYTES_COPIA * 2) throw new ErrorCopia("Tus datos son demasiado grandes para una copia cifrada. No se ha creado ningún archivo.");
  }
  return {
    blob: new Blob([contenido], { type: "application/json" }),
    nombre: `futsal-vision-${opciones.hoy}${cifrada ? "-cifrada" : ""}.json`,
    cifrada,
    sesiones: datos.registros.length,
    conSesionPendiente: sesionPendiente !== null && !sinIntegridad,
    sinIntegridad,
  };
}

export function descargarCopia(copia: CopiaPreparada) {
  const url = URL.createObjectURL(copia.blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = copia.nombre;
  enlace.click();
  // La descarga ya está en marcha; se libera la URL un instante después.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Anota la fecha de la última copia en los ajustes del dispositivo. `false` si no se pudo guardar. */
export function registrarCopiaHecha(sesiones: number): boolean {
  return actualizarRespaldo((c) => marcarCopia(c, new Date().toISOString(), sesiones));
}

export type Apertura =
  | { ok: true; copia: CopiaLeida }
  | { ok: false; codigo: CodigoError | "contrasena" | "navegador"; error: string };

/** Lee y valida el texto de un archivo. Si está cifrado, hace falta la contraseña. */
export async function abrirCopia(texto: string, contrasena?: string): Promise<Apertura> {
  if (texto.length > MAX_BYTES_COPIA * 2) return { ok: false, codigo: "tamano", error: "El archivo es demasiado grande para ser una copia de Futsal Vision." };
  let r = await leerCopia(texto, sha256Hex);
  if (!r.ok && r.codigo === "cifrada") {
    if (!contrasena) return r;
    try {
      r = await leerCopia(await descifrarTexto(JSON.parse(texto), contrasena), sha256Hex);
    } catch (e) {
      if (e instanceof ErrorCifrado) return { ok: false, codigo: e.codigo, error: e.message };
      return { ok: false, codigo: "json", error: "No se ha podido leer la copia cifrada." };
    }
  }
  return r;
}

const SIN_ACCESO: ResultadoRestauracion = { ok: false, codigo: "lectura", revertido: true, error: "Este navegador no permite acceder al almacenamiento. No se ha cambiado nada." };

export function aplicarRestauracion(copia: Pick<CopiaLeida, "datos" | "sesionPendiente">, modo: "reemplazar" | "combinar"): ResultadoRestauracion {
  // Lo que se ve en pantalla puede tener cambios que el navegador no pudo guardar: restaurar los perdería, porque la
  // copia automática previa se hace desde lo guardado. Primero hay que ponerlos a salvo.
  if (hayCambiosSinGuardar()) {
    return {
      ok: false, codigo: "sin-guardar", revertido: true,
      error: "Hay cambios que solo están en la pantalla porque el navegador no ha podido guardarlos (¿sin espacio?). Restaurar ahora los perdería. Descarga antes una copia de lo que ves, libera espacio y vuelve a intentarlo. No se ha cambiado nada.",
    };
  }
  let r: ResultadoRestauracion;
  try {
    r = restaurarCopia(window.localStorage, { copia, modo, ahora: new Date().toISOString() });
  } catch {
    return SIN_ACCESO;
  }
  // Se recarga siempre: incluso si falló, así las vistas muestran lo que de verdad hay guardado.
  recargarEstado();
  return r;
}

export function deshacerUltimaRestauracion(): ResultadoRestauracion {
  let r: ResultadoRestauracion;
  try {
    r = deshacerRestauracion(window.localStorage, new Date().toISOString());
  } catch {
    return SIN_ACCESO;
  }
  recargarEstado();
  return r;
}

export function previaDisponible(): LecturaPrevia {
  try {
    return leerPrevia(window.localStorage);
  } catch {
    return { estado: "ninguna" };
  }
}

/** Borra solo la copia automática previa (los datos actuales no cambian). */
export function descartarPrevia() {
  try {
    window.localStorage.removeItem(CLAVE_PREVIA);
  } catch {
    // sin acceso: no hay nada que borrar
  }
}

/** Lo guardado que no se pudo leer y se apartó byte a byte (ver `CLAVE_ILEGIBLE`), o `null` si no hay. */
export function leerIlegible(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_ILEGIBLE);
  } catch {
    return null;
  }
}

export function descargarIlegible(hoy: string): boolean {
  const crudo = leerIlegible();
  if (crudo === null) return false;
  const url = URL.createObjectURL(new Blob([crudo], { type: "application/json" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `futsal-vision-datos-ilegibles-${hoy}.json`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}

/** Caracteres que ocupa la copia automática previa (cuenta para el espacio del navegador). */
export function tamanoPrevia(): number {
  try {
    return window.localStorage.getItem(CLAVE_PREVIA)?.length ?? 0;
  } catch {
    return 0;
  }
}
