import { esISO } from "./fechas";
import type { DatosApp } from "./types";

/**
 * Preferencias y estado de las copias de seguridad de ESTE dispositivo. Viven en su propia clave y no
 * forman parte de la copia ni del historial: son ajustes del dispositivo (cuándo se hizo la última copia,
 * cada cuánto recordarla), no datos de la persona. Nunca se envían a ningún sitio.
 */
export const CLAVE_RESPALDO = "futsal-vision:respaldo";
export const OPCIONES_RECORDATORIO = [0, 7, 14, 30] as const;
export type DiasRecordatorio = (typeof OPCIONES_RECORDATORIO)[number];

export interface ConfigRespaldo {
  version: 1;
  /** Fecha y hora (ISO) de la última copia descargada desde este dispositivo, o `null` si nunca. */
  ultimaCopia: string | null;
  /** Sesiones que había al hacer esa copia. */
  sesionesEnUltimaCopia: number;
  /** Cada cuántos días recordar la copia; 0 = no recordar. */
  recordatorioDias: DiasRecordatorio;
  /** No avisar hasta esta fecha (ISO, día). */
  posponerHasta: string | null;
}

export const RESPALDO_INICIAL: ConfigRespaldo = { version: 1, ultimaCopia: null, sesionesEnUltimaCopia: 0, recordatorioDias: 14, posponerHasta: null };

export const TEXTO_AVISO_COPIA =
  "Tus entrenamientos y tu progreso se guardan en este dispositivo. Crea una copia de seguridad para evitar perderlos.";

/** Lee la configuración guardada; cualquier valor raro vuelve al valor inicial (nunca lanza). */
export function validarRespaldo(x: unknown): ConfigRespaldo {
  if (typeof x !== "object" || x === null) return RESPALDO_INICIAL;
  const o = x as Record<string, unknown>;
  if (o.version !== 1) return RESPALDO_INICIAL;
  const ultima = typeof o.ultimaCopia === "string" && !Number.isNaN(Date.parse(o.ultimaCopia)) ? o.ultimaCopia : null;
  const sesiones = typeof o.sesionesEnUltimaCopia === "number" && Number.isInteger(o.sesionesEnUltimaCopia) && o.sesionesEnUltimaCopia >= 0 && o.sesionesEnUltimaCopia <= 100000 ? o.sesionesEnUltimaCopia : 0;
  const dias = OPCIONES_RECORDATORIO.includes(o.recordatorioDias as DiasRecordatorio) ? (o.recordatorioDias as DiasRecordatorio) : RESPALDO_INICIAL.recordatorioDias;
  return { version: 1, ultimaCopia: ultima, sesionesEnUltimaCopia: sesiones, recordatorioDias: dias, posponerHasta: esISO(o.posponerHasta) ? o.posponerHasta : null };
}

export const marcarCopia = (c: ConfigRespaldo, ahora: string, sesiones: number): ConfigRespaldo => ({ ...c, ultimaCopia: ahora, sesionesEnUltimaCopia: sesiones, posponerHasta: null });
export const posponerAviso = (c: ConfigRespaldo, hasta: string): ConfigRespaldo => ({ ...c, posponerHasta: hasta });
export const cambiarRecordatorio = (c: ConfigRespaldo, dias: DiasRecordatorio): ConfigRespaldo => ({ ...c, recordatorioDias: dias, posponerHasta: null });

/** El día LOCAL (aaaa-mm-dd) de un instante ISO. `ultimaCopia` se guarda en UTC; los días se cuentan en hora local. */
export function fechaLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Días enteros entre el día local de `ultima` (ISO con hora) y `hoy` (ISO día, local). */
export function diasDesde(ultima: string, hoy: string): number {
  const dia = fechaLocal(ultima);
  const [a1, m1, d1] = dia.split("-").map(Number);
  const [a2, m2, d2] = hoy.split("-").map(Number);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86_400_000);
}

export type MotivoAviso = "nunca" | "vencido";

/**
 * ¿Hay que recordar la copia ahora? Solo si hay algo que perder (sesiones o un plan), el recordatorio
 * está activo y no se ha pospuesto. Nunca durante un entrenamiento: eso lo decide quien muestra el aviso.
 */
export function motivoAviso(c: ConfigRespaldo, datos: Pick<DatosApp, "registros" | "plan">, hoy: string): MotivoAviso | null {
  if (datos.registros.length === 0 && datos.plan === null) return null;
  if (c.recordatorioDias === 0) return null;
  if (c.posponerHasta !== null && hoy < c.posponerHasta) return null;
  if (c.ultimaCopia === null) return "nunca";
  return diasDesde(c.ultimaCopia, hoy) >= c.recordatorioDias ? "vencido" : null;
}

type AlmacenClaveValor = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function crearRepositorioRespaldo(almacen: AlmacenClaveValor) {
  return {
    leer(): ConfigRespaldo {
      try {
        const crudo = almacen.getItem(CLAVE_RESPALDO);
        return crudo ? validarRespaldo(JSON.parse(crudo)) : RESPALDO_INICIAL;
      } catch {
        return RESPALDO_INICIAL;
      }
    },
    /** `false` si el navegador no ha podido guardarlo. */
    guardar(c: ConfigRespaldo): boolean {
      try {
        almacen.setItem(CLAVE_RESPALDO, JSON.stringify(c));
        return true;
      } catch {
        return false;
      }
    },
    borrar() {
      try { almacen.removeItem(CLAVE_RESPALDO); } catch { /* nada que borrar */ }
    },
  };
}
