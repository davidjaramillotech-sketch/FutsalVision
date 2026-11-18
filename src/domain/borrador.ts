import { MAX_MS_SESION } from "./cronometro";
import { validarGuia, type GuiaGuardada } from "./guia";
import { ejercicioPorId } from "./ejercicios";
import { esISO } from "./fechas";
import { MAX_PARTICIPANTES, MAX_PORTEROS } from "./participantes";
import type { ItemRegistro, Modo, Participantes } from "./types";

/**
 * Borrador de una sesión en curso. Se guarda aparte de `DatosApp` (otra clave, otra versión)
 * para no tocar el historial, la exportación ni la importación. Solo copia campos conocidos.
 */
export const VERSION_BORRADOR = 1;
export const CLAVE_BORRADOR = "futsal-vision:sesion-en-curso";

export interface BorradorSesion {
  version: typeof VERSION_BORRADOR;
  /** Será también el id del registro final: evita duplicarlo si se guarda dos veces. */
  id: string;
  /** Día en que empezó la sesión. */
  fecha: string;
  planId?: string;
  modo: Modo;
  participantes: Participantes;
  /** Ejercicios, series y resultados. La sesión elegida vive aquí. */
  items: ItemRegistro[];
  /** Segundos de trabajo previstos por serie en cada ejercicio de tiempo (`null` si es de repeticiones). */
  previstos: (number | null)[];
  etapa: "en-curso" | "terminar";
  /** Posición del ejercicio en el que se estaba trabajando. */
  ejercicioActual: number;
  /** Tiempo de trabajo acumulado al guardar (ms). */
  acumuladoMs: number;
  /** Minutos previstos de la sesión, para proponer la duración al terminar. */
  minutosPlan: number;
  rpe: number;
  fatiga: number;
  duracion: number;
  nota: string;
  /** Epoch ms del primer guardado y del último. */
  creado: number;
  actualizado: number;
  /**
   * Fase del entrenamiento guiado (trabajo o descanso) y su tiempo. Opcional: los borradores y las
   * copias anteriores no lo tienen y siguen siendo válidos. Ver `guia.ts`.
   */
  guia?: GuiaGuardada;
}

export type LecturaBorrador =
  | { estado: "ninguno" }
  | { estado: "ok"; borrador: BorradorSesion }
  | { estado: "invalido"; motivo: string };

class Invalido extends Error {}
const no = (campo: string): never => {
  throw new Invalido(campo);
};
const obj = (x: unknown, c: string): Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : no(c);
const ent = (x: unknown, c: string, min: number, max: number): number =>
  typeof x === "number" && Number.isInteger(x) && x >= min && x <= max ? x : no(c);
const txt = (x: unknown, c: string, max: number): string => (typeof x === "string" && x.length <= max ? x : no(c));
const MODOS: Modo[] = ["normal", "reducido", "recuperacion"];

export function validarBorrador(x: unknown): { ok: true; borrador: BorradorSesion } | { ok: false; error: string } {
  try {
    const o = obj(x, "borrador");
    if (o.version !== VERSION_BORRADOR) return { ok: false, error: "La sesión guardada es de una versión que esta app no entiende." };
    const p = obj(o.participantes, "participantes");
    const total = ent(p.total, "participantes.total", 1, MAX_PARTICIPANTES);
    const porteros = ent(p.porteros, "participantes.porteros", 0, Math.min(total, MAX_PORTEROS));
    const crudos = Array.isArray(o.items) && o.items.length >= 1 && o.items.length <= 30 ? (o.items as unknown[]) : no("items");
    const items: ItemRegistro[] = crudos.map((i) => {
      const io = obj(i, "items");
      const ejercicioId = txt(io.ejercicioId, "items.ejercicioId", 60);
      if (!ejercicioPorId(ejercicioId)) no("items.ejercicioId");
      const series =
        Array.isArray(io.series) && io.series.length >= 1 && io.series.length <= 20 ? (io.series as unknown[]) : no("items.series");
      return {
        ejercicioId,
        series: series.map((s) => {
          const so = obj(s, "items.series");
          const r: ItemRegistro["series"][number] = { hecho: so.hecho === true };
          if (so.reps !== undefined && so.reps !== null) r.reps = ent(so.reps, "series.reps", 0, 999);
          if (so.segundos !== undefined && so.segundos !== null) r.segundos = ent(so.segundos, "series.segundos", 0, 7200);
          return r;
        }),
      };
    });
    const crudosPrevistos = Array.isArray(o.previstos) && o.previstos.length === items.length ? (o.previstos as unknown[]) : no("previstos");
    const previstos = crudosPrevistos.map((v) => (v === null ? null : ent(v, "previstos", 1, 7200)));
    const etapa = o.etapa === "en-curso" || o.etapa === "terminar" ? o.etapa : no("etapa");
    const modo = MODOS.includes(o.modo as Modo) ? (o.modo as Modo) : no("modo");
    const fecha = esISO(o.fecha) ? o.fecha : no("fecha");
    const id = txt(o.id, "id", 80);
    if (id === "") no("id");
    return {
      ok: true,
      borrador: {
        version: VERSION_BORRADOR,
        id,
        fecha,
        planId: o.planId == null ? undefined : txt(o.planId, "planId", 80),
        modo,
        participantes: { total, porteros },
        items,
        previstos,
        etapa,
        ejercicioActual: Math.min(items.length - 1, ent(o.ejercicioActual, "ejercicioActual", 0, 29)),
        acumuladoMs: ent(o.acumuladoMs, "acumuladoMs", 0, MAX_MS_SESION),
        minutosPlan: ent(o.minutosPlan, "minutosPlan", 1, 600),
        rpe: ent(o.rpe, "rpe", 1, 10),
        fatiga: ent(o.fatiga, "fatiga", 1, 5),
        duracion: ent(o.duracion, "duracion", 0, 600),
        nota: txt(o.nota ?? "", "nota", 500),
        creado: ent(o.creado, "creado", 0, Number.MAX_SAFE_INTEGER),
        actualizado: ent(o.actualizado, "actualizado", 0, Number.MAX_SAFE_INTEGER),
        // Una guía dañada se descarta sin invalidar la sesión: las series hechas valen más que la fase.
        ...(validarGuia(o.guia) ? { guia: validarGuia(o.guia) } : {}),
      },
    };
  } catch (e) {
    if (e instanceof Invalido) return { ok: false, error: `El dato «${e.message}» de la sesión guardada no es válido.` };
    throw e;
  }
}

type AlmacenClaveValor = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface RepositorioBorrador {
  leer(): LecturaBorrador;
  /** Devuelve un texto de error si no se pudo guardar. */
  guardar(b: BorradorSesion): string | null;
  descartar(): void;
}

export function crearRepositorioBorrador(almacen: AlmacenClaveValor, clave = CLAVE_BORRADOR): RepositorioBorrador {
  return {
    leer() {
      let crudo: string | null;
      try {
        crudo = almacen.getItem(clave);
      } catch {
        return { estado: "ninguno" };
      }
      if (!crudo) return { estado: "ninguno" };
      try {
        const r = validarBorrador(JSON.parse(crudo));
        return r.ok ? { estado: "ok", borrador: r.borrador } : { estado: "invalido", motivo: r.error };
      } catch {
        return { estado: "invalido", motivo: "La sesión guardada está dañada y no se puede leer." };
      }
    },
    guardar(b) {
      try {
        almacen.setItem(clave, JSON.stringify(b));
        return null;
      } catch {
        return "No se puede guardar el avance de la sesión (¿sin espacio o modo privado?). Si recargas la página, se perderá.";
      }
    },
    descartar() {
      try {
        almacen.removeItem(clave);
      } catch {
        // Sin acceso al almacenamiento no hay nada que descartar.
      }
    },
  };
}
