/**
 * Lote 126: autorizaciones de autores para alojar sus vídeos en la app (y que se puedan guardar y ver sin conexión).
 *
 * Regla: una autorización solo habilita lo que dice, vídeo a vídeo. Nada se aloja si la autorización no está
 * DOCUMENTADA (evidencia guardada en `docs/autorizaciones/`, con remitente y fecha), si el vídeo no está en su material
 * autorizado o si falta cualquiera de los cuatro permisos imprescindibles. Una autorización de un autor no se extiende a
 * sus otros vídeos. Lo vigila `tests/unit/autorizaciones.test.ts`.
 *
 * TypeScript puro: sin React ni APIs del navegador.
 */

export type EstadoAutorizacion =
  /** La persona responsable indica que hay autorización, pero no consta para qué vídeos ni con qué condiciones. */
  | "declarada-sin-alcance"
  /** Hay evidencia guardada con el material y los permisos concretos. */
  | "documentada"
  | "denegada";

/** `null`: no consta (no se puede dar por concedido). */
export interface PermisosAutorizacion {
  descargar: boolean | null;
  alojarEnLaApp: boolean | null;
  guardarEnDispositivo: boolean | null;
  verSinConexion: boolean | null;
  recortarOConvertir: boolean | null;
}

export interface Autorizacion {
  id: string;
  titular: string;
  /** Canal o web oficial del titular. */
  fuente: string;
  estado: EstadoAutorizacion;
  /** Fecha (aaaa-mm-dd) en que se registró la declaración o se recibió la evidencia. */
  fecha: string;
  /** Ids de plataforma (YouTube) o nombres de archivo de los vídeos cubiertos, uno a uno. Vacío: ninguno. */
  material: string[];
  permisos: PermisosAutorizacion;
  /** Texto de atribución que pide el titular (si lo pide). */
  atribucion: string | null;
  condiciones: string[];
  /** Ruta del documento de evidencia dentro del repositorio (`docs/autorizaciones/…`). */
  evidencia: string | null;
  notas: string;
}

const SIN_CONSTANCIA: PermisosAutorizacion = { descargar: null, alojarEnLaApp: null, guardarEnDispositivo: null, verSinConexion: null, recortarOConvertir: null };
const DECLARACION_126 =
  "El 2026-12-17 la persona responsable de Futsal Vision indicó que cuenta con autorización de colaboradores y creadores, sin detallar qué autores, qué vídeos ni con qué condiciones, y sin aportar archivos ni evidencia. Queda pendiente de confirmar el alcance vídeo a vídeo y de guardar la evidencia.";

/** Autores prioritarios del lote 126 (los tres de `docs/COLABORADORES-VIDEO.md`). Ninguno habilita nada todavía. */
export const AUTORIZACIONES: readonly Autorizacion[] = [
  {
    id: "valle",
    titular: "José Antonio Valle",
    fuente: "https://www.youtube.com/@VALLEGALLEGO",
    estado: "declarada-sin-alcance",
    fecha: "2026-12-17",
    material: [],
    permisos: SIN_CONSTANCIA,
    atribucion: null,
    condiciones: [],
    evidencia: null,
    notas: DECLARACION_126,
  },
  {
    id: "futsal-training",
    titular: "Futsal Training",
    fuente: "https://www.youtube.com/@FutsalTraining",
    estado: "declarada-sin-alcance",
    fecha: "2026-12-17",
    material: [],
    permisos: SIN_CONSTANCIA,
    atribucion: null,
    condiciones: [],
    evidencia: null,
    notas: DECLARACION_126,
  },
  {
    id: "casa-entrenador",
    titular: "Fútbol-Sala: La casa del entrenador",
    fuente: "https://www.youtube.com/@lacasadelentrenadorfs",
    estado: "declarada-sin-alcance",
    fecha: "2026-12-17",
    material: [],
    permisos: SIN_CONSTANCIA,
    atribucion: null,
    condiciones: [],
    evidencia: null,
    notas: DECLARACION_126,
  },
];

export const autorizacionPorId = (id: string) => AUTORIZACIONES.find((a) => a.id === id);

/** Por qué no se puede alojar un vídeo (lista vacía: sí se puede). */
export function faltaParaAlojar(a: Autorizacion | undefined, video: string): string[] {
  if (!a) return ["No hay autorización registrada."];
  const falta: string[] = [];
  if (a.estado !== "documentada") falta.push(a.estado === "denegada" ? "La autorización fue denegada." : "La autorización no está documentada (falta el alcance y la evidencia).");
  if (!a.evidencia) falta.push("No hay evidencia guardada.");
  if (!a.material.includes(video)) falta.push("Este vídeo no está entre el material autorizado.");
  const p = a.permisos;
  if (p.descargar !== true) falta.push("No consta permiso para descargar el archivo.");
  if (p.alojarEnLaApp !== true) falta.push("No consta permiso para alojarlo en la app.");
  if (p.guardarEnDispositivo !== true) falta.push("No consta permiso para que se guarde en el dispositivo.");
  if (p.verSinConexion !== true) falta.push("No consta permiso para verlo sin conexión.");
  return falta;
}

export const puedeAlojarse = (a: Autorizacion | undefined, video: string) => faltaParaAlojar(a, video).length === 0;
