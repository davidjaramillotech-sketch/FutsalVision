import { CLAVE, DATOS_VACIOS, validarDatos } from "./almacenamiento";
import { combinarAprendizaje } from "./aprendizaje";
import { combinarBiblioteca } from "./biblioteca-personal";
import { CLAVE_BORRADOR, validarBorrador, type BorradorSesion } from "./borrador";
import type { DatosApp, Evaluacion, RegistroSesion } from "./types";

/**
 * Copias de seguridad de Futsal Vision: formato, lectura estricta, combinación y restauración
 * transaccional. TypeScript puro, sin APIs del navegador: el cálculo del hash se recibe como función
 * y el almacén como un objeto con getItem/setItem/removeItem (localStorage o uno simulado en pruebas).
 *
 * FORMATO `futsal-vision-copia` versión 1 (documentado en docs/ARQUITECTURA.md):
 *   { formato, version, creada (ISO), app, datos (DatosApp), sesionPendiente (BorradorSesion | null),
 *     integridad: { algoritmo: "SHA-256", hash } }
 * El hash cubre `creada`, `version`, `datos` y `sesionPendiente`. Detecta archivos dañados o editados a
 * mano; NO es una firma: quien edite el archivo puede recalcular el hash. La confidencialidad y la
 * autenticidad las da el cifrado opcional con contraseña (AES-GCM), que está en src/lib/cifrado.ts.
 * No contiene secretos, vídeos ni ajustes del dispositivo (recordatorios), solo datos de la persona.
 * Las copias antiguas (un `DatosApp` suelto con `version: 1`) se siguen aceptando, sin comprobación de integridad.
 */

export const FORMATO_COPIA = "futsal-vision-copia";
export const FORMATO_COPIA_CIFRADA = "futsal-vision-copia-cifrada";
export const VERSION_COPIA = 1 as const;
/** Caracteres máximos de una copia ya descifrada. localStorage admite unos 5 MB: el máximo real queda muy por debajo. */
export const MAX_BYTES_COPIA = 12_000_000;
export const CLAVE_PREVIA = "futsal-vision:copia-previa";
const LIMITE_REGISTROS = 5000;
const LIMITE_EVALUACIONES = 1000;
const CLAVES_COPIA = ["formato", "version", "creada", "app", "datos", "sesionPendiente", "integridad"];

export type Resumen = (texto: string) => Promise<string>;

export interface Copia {
  formato: typeof FORMATO_COPIA;
  version: typeof VERSION_COPIA;
  creada: string;
  app: string;
  datos: DatosApp;
  sesionPendiente: BorradorSesion | null;
  integridad: { algoritmo: "SHA-256"; hash: string };
}

export interface CopiaLeida {
  datos: DatosApp;
  sesionPendiente: BorradorSesion | null;
  creada: string | null;
  origen: "v1" | "antigua";
  integridad: "verificada" | "sin-comprobar";
  duplicadosIgnorados: number;
  avisos: string[];
}

export type CodigoError = "tamano" | "json" | "cifrada" | "formato" | "version" | "integridad" | "contenido";
export type ResultadoLectura = { ok: true; copia: CopiaLeida } | { ok: false; codigo: CodigoError; error: string };

/** JSON con las claves ordenadas: el mismo contenido da siempre el mismo texto (y el mismo hash). */
export function canonico(valor: unknown): string {
  const ordenar = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(ordenar);
    if (v !== null && typeof v === "object") {
      const o = v as Record<string, unknown>;
      return Object.fromEntries(Object.keys(o).sort().map((k) => [k, ordenar(o[k])]));
    }
    return v;
  };
  return JSON.stringify(ordenar(valor));
}

const textoParaHash = (c: { creada: unknown; datos: unknown; sesionPendiente: unknown; version: unknown }) =>
  canonico({ creada: c.creada, datos: c.datos, sesionPendiente: c.sesionPendiente, version: c.version });

export async function crearCopia(
  entrada: { datos: DatosApp; sesionPendiente: BorradorSesion | null; ahora: string; app?: string },
  hash: Resumen,
): Promise<Copia> {
  // Se reconstruye con el validador: lo que sale es exactamente lo que se podrá volver a leer.
  const datos = validarDatos(JSON.parse(JSON.stringify(entrada.datos)));
  if (!datos.ok) throw new Error(`No se puede crear la copia: ${datos.error}`);
  const sesionPendiente = entrada.sesionPendiente === null ? null : validarBorrador(JSON.parse(JSON.stringify(entrada.sesionPendiente)));
  if (sesionPendiente !== null && !sesionPendiente.ok) throw new Error(`No se puede crear la copia: ${sesionPendiente.error}`);
  const cuerpo = {
    creada: entrada.ahora,
    version: VERSION_COPIA,
    datos: datos.datos,
    sesionPendiente: sesionPendiente === null ? null : sesionPendiente.borrador,
  };
  const h = await hash(textoParaHash(JSON.parse(JSON.stringify(cuerpo))));
  return { formato: FORMATO_COPIA, app: entrada.app ?? "0.1.0", ...cuerpo, integridad: { algoritmo: "SHA-256", hash: h } };
}

class Rechazo extends Error {
  constructor(public codigo: CodigoError, mensaje: string) {
    super(mensaje);
  }
}

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

export function esCopiaCifrada(x: unknown): boolean {
  return esObjeto(x) && x.formato === FORMATO_COPIA_CIFRADA;
}

/** Quita registros y evaluaciones con un id repetido (se queda con el primero). */
function sinRepetidos(datos: DatosApp): { datos: DatosApp; ignorados: number } {
  const ids = new Set<string>();
  const registros: RegistroSesion[] = [];
  for (const r of datos.registros) if (!ids.has(r.id)) { ids.add(r.id); registros.push(r); }
  const idsEv = new Set<string>();
  const evaluaciones: Evaluacion[] = [];
  for (const e of datos.evaluaciones) if (!idsEv.has(e.id)) { idsEv.add(e.id); evaluaciones.push(e); }
  return {
    datos: { ...datos, registros, evaluaciones },
    ignorados: datos.registros.length - registros.length + (datos.evaluaciones.length - evaluaciones.length),
  };
}

export async function leerCopia(texto: string, hash: Resumen): Promise<ResultadoLectura> {
  try {
    // Una copia cifrada ocupa ~1,4 veces más (base64): el límite estricto se aplica después, ya descifrada.
    if (texto.length > MAX_BYTES_COPIA * 2) throw new Rechazo("tamano", "El archivo es demasiado grande para ser una copia de Futsal Vision.");
    let crudo: unknown;
    try {
      crudo = JSON.parse(texto, (clave, valor) => {
        if (clave === "__proto__" || clave === "constructor" || clave === "prototype") throw new Rechazo("contenido", "El archivo contiene claves no permitidas.");
        return valor;
      });
    } catch (e) {
      if (e instanceof Rechazo) throw e;
      throw new Rechazo("json", "El archivo no es una copia válida de Futsal Vision: no se puede leer como JSON.");
    }
    if (!esObjeto(crudo)) throw new Rechazo("formato", "El archivo no es una copia de Futsal Vision.");
    if (esCopiaCifrada(crudo)) throw new Rechazo("cifrada", "La copia está protegida con contraseña.");
    if (texto.length > MAX_BYTES_COPIA) throw new Rechazo("tamano", "El archivo es demasiado grande para ser una copia de Futsal Vision.");

    const avisos: string[] = [];
    let datos: DatosApp;
    let sesionPendiente: BorradorSesion | null = null;
    let creada: string | null = null;
    let origen: "v1" | "antigua";
    let integridad: "verificada" | "sin-comprobar";

    if (crudo.formato === undefined) {
      // Copia antigua: un DatosApp suelto, que siempre lleva `version`. Sin ella no es una copia de esta app.
      if (crudo.version === undefined) throw new Rechazo("formato", "El archivo no es una copia de Futsal Vision.");
      const v = validarDatos(crudo);
      if (!v.ok) throw new Rechazo(crudo.version !== undefined && crudo.version !== 1 ? "version" : "contenido", v.error);
      datos = v.datos;
      origen = "antigua";
      integridad = "sin-comprobar";
      avisos.push("Es una copia antigua, sin comprobación de integridad: no se puede saber si el archivo se ha alterado.");
    } else {
      if (crudo.formato !== FORMATO_COPIA) throw new Rechazo("formato", "El archivo no es una copia de Futsal Vision.");
      const desconocidas = Object.keys(crudo).filter((k) => !CLAVES_COPIA.includes(k));
      if (desconocidas.length > 0) throw new Rechazo("contenido", `El archivo tiene contenido inesperado (${desconocidas.slice(0, 3).join(", ")}).`);
      if (!Number.isInteger(crudo.version) || (crudo.version as number) < 1) throw new Rechazo("formato", "La versión de la copia no es válida.");
      if ((crudo.version as number) > VERSION_COPIA) {
        throw new Rechazo("version", "La copia se creó con una versión más nueva de Futsal Vision y esta no la entiende. Actualiza la app e inténtalo de nuevo.");
      }
      const integ = crudo.integridad;
      if (!esObjeto(integ) || integ.algoritmo !== "SHA-256" || typeof integ.hash !== "string" || !/^[0-9a-f]{64}$/.test(integ.hash)) {
        throw new Rechazo("formato", "La copia no incluye una comprobación de integridad válida.");
      }
      if (typeof crudo.creada !== "string" || Number.isNaN(Date.parse(crudo.creada))) throw new Rechazo("formato", "La fecha de la copia no es válida.");
      if (!("datos" in crudo) || !("sesionPendiente" in crudo)) throw new Rechazo("formato", "A la copia le faltan datos.");
      let calculado: string;
      try {
        calculado = await hash(textoParaHash(crudo as { creada: unknown; datos: unknown; sesionPendiente: unknown; version: unknown }));
      } catch {
        throw new Rechazo("integridad", "Este navegador no puede comprobar la integridad de la copia, así que no se importa.");
      }
      if (calculado !== integ.hash) {
        throw new Rechazo("integridad", "La copia está dañada o se ha modificado: su contenido no coincide con su comprobación de integridad. No se ha importado nada.");
      }
      const v = validarDatos(crudo.datos);
      if (!v.ok) throw new Rechazo("contenido", v.error);
      datos = v.datos;
      if (crudo.sesionPendiente !== null) {
        const b = validarBorrador(crudo.sesionPendiente);
        if (!b.ok) throw new Rechazo("contenido", b.error);
        sesionPendiente = b.borrador;
      }
      creada = crudo.creada;
      origen = "v1";
      integridad = "verificada";
    }

    const limpio = sinRepetidos(datos);
    datos = limpio.datos;
    if (sesionPendiente && datos.registros.some((r) => r.id === sesionPendiente!.id)) {
      sesionPendiente = null;
      avisos.push("La sesión pendiente de la copia ya estaba guardada como sesión terminada: no se restaura como pendiente.");
    }
    if (limpio.ignorados > 0) avisos.push(`Se han ignorado ${limpio.ignorados} elementos repetidos dentro del archivo.`);
    return { ok: true, copia: { datos, sesionPendiente, creada, origen, integridad, duplicadosIgnorados: limpio.ignorados, avisos } };
  } catch (e) {
    if (e instanceof Rechazo) return { ok: false, codigo: e.codigo, error: e.message };
    return { ok: false, codigo: "contenido", error: "No se ha podido leer la copia." };
  }
}

/** Datos de la copia que no tienes todavía. Perfil, plan y ajustes actuales no se tocan si ya existen; el progreso de lecciones se une. */
export function combinarDatos(actual: DatosApp, copia: DatosApp): { datos: DatosApp; nuevosRegistros: number; nuevasEvaluaciones: number } {
  const ids = new Set(actual.registros.map((r) => r.id));
  const nuevos = copia.registros.filter((r) => !ids.has(r.id));
  const idsEv = new Set(actual.evaluaciones.map((e) => e.id));
  const nuevasEv = copia.evaluaciones.filter((e) => !idsEv.has(e.id));
  const registros = [...actual.registros, ...nuevos].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const evaluaciones = [...actual.evaluaciones, ...nuevasEv].sort((a, b) => a.fecha.localeCompare(b.fecha));
  if (registros.length > LIMITE_REGISTROS || evaluaciones.length > LIMITE_EVALUACIONES) {
    throw new Error("Al combinar se superaría el máximo de sesiones o evaluaciones que admite la app.");
  }
  return {
    datos: {
      ...actual,
      perfil: actual.perfil ?? copia.perfil,
      plan: actual.plan ?? copia.plan,
      registros,
      evaluaciones,
      // El progreso de lecciones se une (gana la respuesta más reciente de cada una); sin él en ninguno, el campo no aparece.
      ...(actual.aprendizaje || copia.aprendizaje ? { aprendizaje: combinarAprendizaje(actual.aprendizaje, copia.aprendizaje) } : {}),
      // Lote 101: favoritos y vistos se unen; sin ellos en ninguno, el campo no aparece.
      ...(actual.biblioteca || copia.biblioteca ? { biblioteca: combinarBiblioteca(actual.biblioteca, copia.biblioteca) } : {}),
    },
    nuevosRegistros: nuevos.length,
    nuevasEvaluaciones: nuevasEv.length,
  };
}

export interface ResumenDatos {
  sesiones: number;
  evaluaciones: number;
  perfil: string | null;
  plan: { semanas: number; sesiones: number } | null;
  desde: string | null;
  hasta: string | null;
  sesionPendiente: boolean;
}

export function resumirDatos(datos: DatosApp, sesionPendiente: BorradorSesion | null): ResumenDatos {
  const fechas = datos.registros.map((r) => r.fecha).sort();
  return {
    sesiones: datos.registros.length,
    evaluaciones: datos.evaluaciones.length,
    perfil: datos.perfil ? datos.perfil.nombre : null,
    plan: datos.plan ? { semanas: datos.plan.semanas, sesiones: datos.plan.sesiones.length } : null,
    desde: fechas[0] ?? null,
    hasta: fechas.at(-1) ?? null,
    sesionPendiente: sesionPendiente !== null,
  };
}

// ---------------------------------------------------------------------------------------------
// Restauración transaccional
// ---------------------------------------------------------------------------------------------

type AlmacenClaveValor = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void };

/** Lo que había antes de restaurar, byte a byte, para poder deshacer incluso si estaba dañado. */
export interface Previa {
  version: 1;
  creada: string;
  /** Qué la generó: una restauración o un «deshacer» (así la interfaz no las confunde). */
  origen: "restauracion" | "deshacer";
  crudoDatos: string | null;
  crudoBorrador: string | null;
  /** La sesión pendiente que escribió la propia restauración (si la hubo), para poder quitarla al deshacer. */
  borradorEscrito: string | null;
}

export type CodigoRestauracion = "sin-guardar" | "lectura" | "actual-ilegible" | "limite" | "espacio" | "escritura" | "verificacion" | "sin-previa";
export type ResultadoRestauracion =
  | { ok: true; datos: DatosApp | null; borrador: "conservado" | "restaurado" | "ninguno" | "ilegible-conservado" }
  | { ok: false; codigo: CodigoRestauracion; error: string; revertido: boolean };

class Verificacion extends Error {}

const poner = (a: AlmacenClaveValor, k: string, v: string | null) => (v === null ? a.removeItem(k) : a.setItem(k, v));

/** Escritura con copia previa, verificación y reversión. Nunca deja los datos a medias. */
function transaccion(
  almacen: AlmacenClaveValor,
  destino: { datos: string | null; borrador: string | null | undefined },
  opciones: { ahora: string; validar: boolean; esperado?: DatosApp; origen: Previa["origen"] },
  contexto: { crudoDatos: string | null; crudoBorrador: string | null; crudoPrevia: string | null },
): { ok: true } | { ok: false; codigo: CodigoRestauracion; error: string; revertido: boolean } {
  const previa: Previa = {
    version: 1, creada: opciones.ahora, origen: opciones.origen,
    crudoDatos: contexto.crudoDatos, crudoBorrador: contexto.crudoBorrador, borradorEscrito: destino.borrador ?? null,
  };
  const crudoPreviaNueva = JSON.stringify(previa);
  try {
    almacen.setItem(CLAVE_PREVIA, crudoPreviaNueva);
    if (almacen.getItem(CLAVE_PREVIA) !== crudoPreviaNueva) throw new Error("verificación de la copia previa");
  } catch {
    try { poner(almacen, CLAVE_PREVIA, contexto.crudoPrevia); } catch { /* sin acceso: no hay nada más que hacer */ }
    return {
      ok: false, codigo: "espacio", revertido: true,
      error: "No hay espacio para guardar antes una copia automática de tus datos actuales. No se ha cambiado nada. Descarga una copia y libera espacio del navegador.",
    };
  }
  try {
    poner(almacen, CLAVE, destino.datos);
    if (destino.borrador !== undefined) poner(almacen, CLAVE_BORRADOR, destino.borrador);
    if (almacen.getItem(CLAVE) !== destino.datos) throw new Verificacion("datos");
    if (destino.borrador !== undefined && almacen.getItem(CLAVE_BORRADOR) !== destino.borrador) throw new Verificacion("borrador");
    if (opciones.validar && destino.datos !== null) {
      const releido = validarDatos(JSON.parse(destino.datos));
      if (!releido.ok || (opciones.esperado && canonico(releido.datos) !== canonico(opciones.esperado))) throw new Verificacion("contenido");
    }
    return { ok: true };
  } catch (e) {
    let revertido = true;
    try {
      // Solo se reescribe lo que ha cambiado: si la escritura nunca llegó a producirse, no hay nada que devolver.
      if (almacen.getItem(CLAVE) !== contexto.crudoDatos) poner(almacen, CLAVE, contexto.crudoDatos);
      if (destino.borrador !== undefined && almacen.getItem(CLAVE_BORRADOR) !== contexto.crudoBorrador) poner(almacen, CLAVE_BORRADOR, contexto.crudoBorrador);
      revertido = almacen.getItem(CLAVE) === contexto.crudoDatos && (destino.borrador === undefined || almacen.getItem(CLAVE_BORRADOR) === contexto.crudoBorrador);
    } catch {
      revertido = false;
    }
    // La copia previa NUEVA guarda los datos originales: si no se pudo revertir es la única copia buena, y se conserva.
    // Solo si la reversión se confirmó se devuelve la anterior.
    if (revertido) {
      try { poner(almacen, CLAVE_PREVIA, contexto.crudoPrevia); } catch { /* la anterior es secundaria */ }
    }
    return e instanceof Verificacion
      ? { ok: false, codigo: "verificacion", revertido, error: revertido ? "Tras escribir, los datos no coincidían con la copia. Se han devuelto tus datos anteriores." : "Tras escribir, los datos no coincidían con la copia y no se ha podido volver atrás. Descarga ahora una copia de tus datos." }
      : { ok: false, codigo: "escritura", revertido, error: revertido ? "El navegador no ha podido guardar los datos (¿sin espacio?). Tus datos anteriores siguen intactos." : "El navegador falló al guardar y no se ha podido confirmar el estado de tus datos. Descarga una copia cuanto antes." };
  }
}

function leerContexto(almacen: AlmacenClaveValor) {
  return { crudoDatos: almacen.getItem(CLAVE), crudoBorrador: almacen.getItem(CLAVE_BORRADOR), crudoPrevia: almacen.getItem(CLAVE_PREVIA) };
}

export function restaurarCopia(
  almacen: AlmacenClaveValor,
  entrada: { copia: Pick<CopiaLeida, "datos" | "sesionPendiente">; modo: "reemplazar" | "combinar"; ahora: string },
): ResultadoRestauracion {
  let ctx: ReturnType<typeof leerContexto>;
  try {
    ctx = leerContexto(almacen);
  } catch {
    return { ok: false, codigo: "lectura", revertido: true, error: "No se puede leer el almacenamiento del navegador. No se ha cambiado nada." };
  }
  let actual: DatosApp | null = DATOS_VACIOS;
  if (ctx.crudoDatos !== null) {
    try {
      const r = validarDatos(JSON.parse(ctx.crudoDatos));
      actual = r.ok ? r.datos : null;
    } catch {
      actual = null;
    }
  }
  if (entrada.modo === "combinar" && actual === null) {
    return { ok: false, codigo: "actual-ilegible", revertido: true, error: "Tus datos actuales no se pueden leer, así que no es seguro combinarlos. Usa «Reemplazar» (se guarda antes una copia automática) o descarga primero lo que haya." };
  }
  let nuevo: DatosApp;
  try {
    nuevo = entrada.modo === "reemplazar" ? entrada.copia.datos : combinarDatos(actual ?? DATOS_VACIOS, entrada.copia.datos).datos;
  } catch (e) {
    return { ok: false, codigo: "limite", revertido: true, error: e instanceof Error ? e.message : "No se puede combinar." };
  }

  // La sesión pendiente de este dispositivo nunca se pisa.
  let borrador: "conservado" | "restaurado" | "ninguno" | "ilegible-conservado";
  let crudoBorradorNuevo: string | undefined;
  if (ctx.crudoBorrador !== null) {
    let valido = false;
    try { valido = validarBorrador(JSON.parse(ctx.crudoBorrador)).ok; } catch { valido = false; }
    borrador = valido ? "conservado" : "ilegible-conservado";
  } else if (entrada.copia.sesionPendiente && !nuevo.registros.some((r) => r.id === entrada.copia.sesionPendiente!.id)) {
    borrador = "restaurado";
    crudoBorradorNuevo = JSON.stringify(entrada.copia.sesionPendiente);
  } else {
    borrador = "ninguno";
  }

  const r = transaccion(almacen, { datos: JSON.stringify(nuevo), borrador: crudoBorradorNuevo }, { ahora: entrada.ahora, validar: true, esperado: nuevo, origen: "restauracion" }, ctx);
  return r.ok ? { ok: true, datos: nuevo, borrador } : r;
}

export type LecturaPrevia = { estado: "ninguna" } | { estado: "ok"; previa: Previa; resumen: ResumenDatos | null } | { estado: "invalida" };

export function leerPrevia(almacen: AlmacenClaveValor): LecturaPrevia {
  let crudo: string | null;
  try { crudo = almacen.getItem(CLAVE_PREVIA); } catch { return { estado: "ninguna" }; }
  if (crudo === null) return { estado: "ninguna" };
  try {
    const p = JSON.parse(crudo) as Partial<Previa>;
    const okTexto = (v: unknown) => v === null || typeof v === "string";
    if (!p || p.version !== 1 || typeof p.creada !== "string" || !okTexto(p.crudoDatos) || !okTexto(p.crudoBorrador)) return { estado: "invalida" };
    let resumen: ResumenDatos | null = null;
    if (typeof p.crudoDatos === "string") {
      // Los datos de entonces pueden estar dañados: la copia previa sigue siendo válida (se conservan tal cual).
      try {
        const v = validarDatos(JSON.parse(p.crudoDatos));
        resumen = v.ok ? resumirDatos(v.datos, null) : null;
      } catch {
        resumen = null;
      }
    }
    const previa: Previa = {
      version: 1, creada: p.creada, origen: p.origen === "deshacer" ? "deshacer" : "restauracion",
      crudoDatos: p.crudoDatos ?? null, crudoBorrador: p.crudoBorrador ?? null,
      borradorEscrito: typeof p.borradorEscrito === "string" ? p.borradorEscrito : null,
    };
    return { estado: "ok", previa, resumen };
  } catch {
    return { estado: "invalida" };
  }
}

/** Vuelve a los datos de antes de la última restauración. Guarda antes los actuales (se puede volver a deshacer). */
export function deshacerRestauracion(almacen: AlmacenClaveValor, ahora: string): ResultadoRestauracion {
  const lectura = leerPrevia(almacen);
  if (lectura.estado !== "ok") return { ok: false, codigo: "sin-previa", revertido: true, error: "No hay una copia automática previa que recuperar." };
  let ctx: ReturnType<typeof leerContexto>;
  try { ctx = leerContexto(almacen); } catch { return { ok: false, codigo: "lectura", revertido: true, error: "No se puede leer el almacenamiento del navegador. No se ha cambiado nada." }; }
  // Sesión pendiente: si es la que escribió la restauración y nadie la ha tocado, se quita (ya no corresponde a los datos
  // de antes); si la persona ya la ha seguido usando, se respeta; y la de entonces solo vuelve si ahora no hay ninguna.
  const p = lectura.previa;
  let borrador: string | null | undefined;
  if (p.borradorEscrito !== null && ctx.crudoBorrador === p.borradorEscrito) borrador = p.crudoBorrador;
  else if (ctx.crudoBorrador === null && p.crudoBorrador !== null) borrador = p.crudoBorrador;
  const r = transaccion(almacen, { datos: p.crudoDatos, borrador }, { ahora, validar: false, origen: "deshacer" }, ctx);
  return r.ok ? { ok: true, datos: null, borrador: borrador === undefined ? "conservado" : borrador === null ? "ninguno" : "restaurado" } : r;
}
