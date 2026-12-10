import { MAX_LECCIONES_GUARDADAS, type ProgresoAprendizaje, type ProgresoLeccion } from "./aprendizaje";
import { leerBiblioteca } from "./biblioteca-personal";
import { ejercicioPorId } from "./ejercicios";
import { esISO } from "./fechas";
import { leccionPorId } from "./lecciones";
import { MAX_PARTICIPANTES, MAX_PORTEROS } from "./participantes";
import type {
  Categoria, DatosApp, DiaSemana, Evaluacion, Fase, Material, Modo, Nivel, Objetivo,
  Participantes, Perfil, Plan, Posicion, RegistroSesion, Zona,
} from "./types";

/**
 * Persistencia detrás de una interfaz. La primera versión guarda en el
 * navegador (localStorage). Una versión con cuenta de usuario puede implementar
 * `Repositorio` contra una API con PostgreSQL sin tocar el resto de la app.
 */
export interface Repositorio {
  cargar(): DatosApp;
  guardar(datos: DatosApp): void;
  borrar(): void;
}

export const DATOS_VACIOS: DatosApp = {
  version: 1,
  perfil: null,
  plan: null,
  registros: [],
  evaluaciones: [],
  ajustes: { reducirMovimiento: false },
};

export const CLAVE = "futsal-vision:v1";
/** Copia aparte de lo guardado cuando no se puede leer: `cargar()` devuelve vacío y el siguiente guardado lo sobrescribiría. */
export const CLAVE_ILEGIBLE = `${CLAVE}:ilegible`;

const POSICIONES: Posicion[] = ["ala", "cierre", "pivot", "portero"];
const NIVELES: Nivel[] = ["iniciacion", "intermedio", "avanzado"];
const OBJETIVOS: Objetivo[] = ["tecnica", "regate", "velocidad", "resistencia", "fuerza", "finalizacion", "tactica", "porteria"];
const MATERIALES: Material[] = ["balon", "conos", "pared", "porteria", "escalera", "bandas"];
const ZONAS: Zona[] = ["tobillo", "rodilla", "cadera", "ingle", "espalda", "hombro", "muneca"];
const MODOS: Modo[] = ["normal", "reducido", "recuperacion"];
const FASES: Fase[] = ["base", "desarrollo", "consolidacion", "descarga"];
const CATEGORIAS: Categoria[] = ["movilidad", "tecnica", "regate", "agilidad", "velocidad", "resistencia", "fuerza", "finalizacion", "tactica", "portero"];

class DatoInvalido extends Error {}

const fallo = (campo: string): never => {
  throw new DatoInvalido(campo);
};

const objeto = (x: unknown, campo: string): Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : fallo(campo);

const lista = (x: unknown, campo: string, max: number): unknown[] =>
  Array.isArray(x) && x.length <= max ? x : fallo(campo);

const texto = (x: unknown, campo: string, max: number): string =>
  typeof x === "string" && x.length <= max ? x : fallo(campo);

const numero = (x: unknown, campo: string, min: number, max: number): number =>
  typeof x === "number" && Number.isFinite(x) && x >= min && x <= max ? x : fallo(campo);

const entero = (x: unknown, campo: string, min: number, max: number): number =>
  Number.isInteger(numero(x, campo, min, max)) ? (x as number) : fallo(campo);

const uno = <T extends string>(x: unknown, campo: string, validos: readonly T[]): T =>
  validos.includes(x as T) ? (x as T) : fallo(campo);

const varios = <T extends string>(x: unknown, campo: string, validos: readonly T[]): T[] => [
  ...new Set(lista(x, campo, validos.length * 2).map((v) => uno(v, campo, validos))),
];

const fecha = (x: unknown, campo: string): string => (esISO(x) ? x : fallo(campo));

const opcional = <T>(x: unknown, leer: (v: unknown) => T): T | undefined =>
  x === undefined || x === null ? undefined : leer(x);

function participantes(x: unknown, campo: string): Participantes {
  const o = objeto(x, campo);
  const total = entero(o.total, `${campo}.total`, 1, MAX_PARTICIPANTES);
  const porteros = entero(o.porteros, `${campo}.porteros`, 0, Math.min(total, MAX_PORTEROS));
  return { total, porteros };
}

/** Posiciones secundarias: sin repetidas ni la principal; si no queda ninguna, el campo no aparece. */
function secundarias(x: unknown, principal: Posicion): { posicionesSecundarias?: Posicion[] } {
  if (x === undefined || x === null) return {};
  const validas = varios(x, "perfil.posicionesSecundarias", POSICIONES).filter((p) => p !== principal);
  return validas.length > 0 ? { posicionesSecundarias: validas } : {};
}

function perfil(x: unknown): Perfil {
  const o = objeto(x, "perfil");
  return {
    nombre: texto(o.nombre, "perfil.nombre", 60),
    posicion: uno(o.posicion, "perfil.posicion", POSICIONES),
    ...secundarias(o.posicionesSecundarias, uno(o.posicion, "perfil.posicion", POSICIONES)),
    nivel: uno(o.nivel, "perfil.nivel", NIVELES),
    experienciaAnios: numero(o.experienciaAnios, "perfil.experienciaAnios", 0, 80),
    menorDeEdad: o.menorDeEdad === true,
    objetivos: varios(o.objetivos, "perfil.objetivos", OBJETIVOS),
    material: varios(o.material, "perfil.material", MATERIALES),
    dias: [...new Set(lista(o.dias, "perfil.dias", 14).map((d) => entero(d, "perfil.dias", 0, 6) as DiaSemana))],
    minutosPorSesion: entero(o.minutosPorSesion, "perfil.minutosPorSesion", 15, 180),
    molestias: varios(o.molestias, "perfil.molestias", ZONAS),
    participantesHabituales: participantes(o.participantesHabituales, "perfil.participantesHabituales"),
  };
}

function plan(x: unknown): Plan {
  const o = objeto(x, "plan");
  const semanas = entero(o.semanas, "plan.semanas", 4, 12);
  if (semanas !== 4 && semanas !== 8 && semanas !== 12) fallo("plan.semanas");
  return {
    id: texto(o.id, "plan.id", 80),
    semanas: semanas as 4 | 8 | 12,
    inicio: fecha(o.inicio, "plan.inicio"),
    creado: fecha(o.creado, "plan.creado"),
    sesiones: lista(o.sesiones, "plan.sesiones", 12 * 7).map((s) => {
      const so = objeto(s, "plan.sesiones");
      return {
        fecha: fecha(so.fecha, "plan.sesiones.fecha"),
        semana: entero(so.semana, "plan.sesiones.semana", 1, 12),
        fase: uno(so.fase, "plan.sesiones.fase", FASES),
        focos: varios(so.focos, "plan.sesiones.focos", CATEGORIAS),
      };
    }),
  };
}

function registro(x: unknown): RegistroSesion {
  const o = objeto(x, "registros");
  return {
    id: texto(o.id, "registros.id", 80),
    fecha: fecha(o.fecha, "registros.fecha"),
    planId: opcional(o.planId, (v) => texto(v, "registros.planId", 80)),
    modo: uno(o.modo, "registros.modo", MODOS),
    participantes: participantes(o.participantes, "registros.participantes"),
    items: lista(o.items, "registros.items", 30).map((i) => {
      const io = objeto(i, "registros.items");
      const ejercicioId = texto(io.ejercicioId, "registros.items.ejercicioId", 60);
      if (!ejercicioPorId(ejercicioId)) fallo("registros.items.ejercicioId");
      return {
        ejercicioId,
        series: lista(io.series, "registros.items.series", 20).map((s) => {
          const so = objeto(s, "registros.items.series");
          return {
            hecho: so.hecho === true,
            reps: opcional(so.reps, (v) => entero(v, "series.reps", 0, 999)),
            segundos: opcional(so.segundos, (v) => entero(v, "series.segundos", 0, 7200)),
          };
        }),
      };
    }),
    rpe: entero(o.rpe, "registros.rpe", 1, 10),
    fatiga: entero(o.fatiga, "registros.fatiga", 1, 5),
    duracionMin: entero(o.duracionMin, "registros.duracionMin", 0, 600),
    nota: opcional(o.nota, (v) => texto(v, "registros.nota", 500)),
  };
}

function evaluacion(x: unknown): Evaluacion {
  const o = objeto(x, "evaluaciones");
  return {
    id: texto(o.id, "evaluaciones.id", 80),
    fecha: fecha(o.fecha, "evaluaciones.fecha"),
    sprint10m: opcional(o.sprint10m, (v) => numero(v, "evaluaciones.sprint10m", 0.5, 20)),
    zigzagBalon: opcional(o.zigzagBalon, (v) => numero(v, "evaluaciones.zigzagBalon", 1, 120)),
    saltoVertical: opcional(o.saltoVertical, (v) => numero(v, "evaluaciones.saltoVertical", 1, 150)),
    toques: opcional(o.toques, (v) => entero(v, "evaluaciones.toques", 0, 100000)),
    nota: opcional(o.nota, (v) => texto(v, "evaluaciones.nota", 500)),
  };
}

/**
 * Progreso de lecciones. Una lección que ya no existe (otra versión de la app) se ignora en silencio: perder
 * su progreso es preferible a rechazar todos los datos. Los valores sí se validan con rigor.
 */
function aprendizaje(x: unknown): ProgresoAprendizaje {
  const o = objeto(x, "aprendizaje");
  const vistos = new Set<string>();
  const lecciones: ProgresoLeccion[] = [];
  for (const l of lista(o.lecciones ?? [], "aprendizaje.lecciones", MAX_LECCIONES_GUARDADAS)) {
    const lo = objeto(l, "aprendizaje.lecciones");
    const leccionId = texto(lo.leccionId, "aprendizaje.lecciones.leccionId", 80);
    const primera = fecha(lo.primera, "aprendizaje.lecciones.primera");
    const ultima = fecha(lo.ultima, "aprendizaje.lecciones.ultima");
    const intentos = entero(lo.intentos, "aprendizaje.lecciones.intentos", 1, 9999);
    const aciertos = entero(lo.aciertos, "aprendizaje.lecciones.aciertos", 0, intentos);
    const racha = entero(lo.racha, "aprendizaje.lecciones.racha", 0, aciertos);
    if (ultima < primera) fallo("aprendizaje.lecciones.ultima");
    if (!leccionPorId(leccionId) || vistos.has(leccionId)) continue;
    vistos.add(leccionId);
    lecciones.push({ leccionId, primera, ultima, intentos, aciertos, racha, ultimaCorrecta: racha > 0 });
  }
  return { lecciones: lecciones.sort((a, b) => a.leccionId.localeCompare(b.leccionId)) };
}

export type ResultadoValidacion ={ ok: true; datos: DatosApp } | { ok: false; error: string };

/**
 * Valida y reconstruye datos que vienen de fuera (almacenamiento o un archivo
 * importado). Solo copia los campos conocidos: lo que sobre se descarta.
 */
export function validarDatos(x: unknown): ResultadoValidacion {
  try {
    const o = objeto(x, "archivo");
    if (o.version !== 1) return { ok: false, error: "El archivo no es de una versión compatible de Futsal Vision." };
    const ajustes = objeto(o.ajustes ?? {}, "ajustes");
    return {
      ok: true,
      datos: {
        version: 1,
        perfil: o.perfil == null ? null : perfil(o.perfil),
        plan: o.plan == null ? null : plan(o.plan),
        registros: lista(o.registros ?? [], "registros", 5000).map(registro),
        evaluaciones: lista(o.evaluaciones ?? [], "evaluaciones", 1000).map(evaluacion),
        ajustes: { reducirMovimiento: ajustes.reducirMovimiento === true },
        // Solo si viene: así los datos antiguos y los nuevos sin progreso son idénticos.
        ...(o.aprendizaje == null ? {} : { aprendizaje: aprendizaje(o.aprendizaje) }),
        // Lote 101: favoritos y vistos, también solo si vienen. Si el campo no tiene forma de lista, se rechaza.
        ...(o.biblioteca == null ? {} : { biblioteca: leerBiblioteca(o.biblioteca) ?? fallo("biblioteca") }),
      },
    };
  } catch (e) {
    if (e instanceof DatoInvalido) return { ok: false, error: `El dato «${e.message}» no es válido.` };
    throw e;
  }
}

type AlmacenClaveValor = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function crearRepositorioLocal(almacen: AlmacenClaveValor, clave = CLAVE): Repositorio {
  return {
    cargar() {
      const crudo = almacen.getItem(clave);
      if (!crudo) return DATOS_VACIOS;
      try {
        const resultado = validarDatos(JSON.parse(crudo));
        if (resultado.ok) return resultado.datos;
      } catch {
        // ilegible: se trata igual que un dato inválido
      }
      // No se pierde: antes de que un guardado posterior lo sobrescriba, se conserva aparte byte a byte.
      try {
        if (almacen.getItem(`${clave}:ilegible`) !== crudo) almacen.setItem(`${clave}:ilegible`, crudo);
      } catch {
        // sin espacio: lo original sigue intacto hasta que alguien lo sobrescriba
      }
      return DATOS_VACIOS;
    },
    guardar(datos) {
      almacen.setItem(clave, JSON.stringify(datos));
    },
    borrar() {
      almacen.removeItem(clave);
    },
  };
}
