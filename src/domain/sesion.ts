import { EJERCICIOS, NOMBRE_CATEGORIA, minutosEstimados } from "./ejercicios";
import { ejerciciosDeFundamento, infoFundamento, temaPrincipalEn, type IdFundamento } from "./fundamentos";
import { leccionPorId, type Leccion } from "./lecciones";
import { encaja, repartoSeguro } from "./participantes";
import { hace, ordenarPorPuntos, type ContextoPersonal } from "./personalizacion";
import { areaPrincipal, infoArea, type Area } from "./taxonomia";
import type { Categoria, Ejercicio, Modo, Nivel, Participantes, Perfil, Reparto, Zona } from "./types";

/**
 * Construye la sesión del día a partir de los focos del plan, las personas
 * disponibles y el modo elegido. Nunca devuelve un ejercicio que no se pueda
 * hacer con ese número de jugadores de campo y porteros.
 */

export interface EjercicioSesion {
  ejercicio: Ejercicio;
  series: number;
  /**
   * Duración de trabajo por serie, solo para la activación y la vuelta a la calma, que se
   * acortan en sesiones cortas. Sin este campo se usa la dosis de la ficha. Nunca sube la
   * intensidad: es el mismo ejercicio, hecho durante menos tiempo.
   */
  segundos?: number;
}

export interface SesionResuelta {
  reparto: Reparto;
  focos: Categoria[];
  ejercicios: EjercicioSesion[];
  minutos: number;
  avisos: string[];
}

export interface OpcionesSesion {
  perfil: Perfil;
  focos: Categoria[];
  participantes: Participantes;
  modo: Modo;
  /** La fecha solo se usa para variar los ejercicios de un día a otro. */
  fecha: string;
  /** Enfoque elegido por el jugador. Sin él, mandan los focos del plan. */
  area?: Area;
  /**
   * Fundamento elegido (Pase, Defensa…). Usa los ejercicios que lo tienen como tema principal o
   * secundario, primero los principales. Si también hay `area`, manda el área.
   */
  fundamento?: IdFundamento;
  /**
   * Lección elegida («Practícala ahora»): la sesión usa los ejercicios de esa lección que se puedan hacer hoy.
   * Si también hay `area` o `fundamento`, mandan ellos.
   */
  leccion?: string;
  /**
   * Ejercicios de lecciones estudiadas que aún no se han practicado (ver `practicaPendiente` en
   * `aprendizaje.ts`), con la lección que los pide. Sin enfoque elegido, uno de ellos se coloca el primero
   * entre los principales, si cumple todas las demás reglas. Nunca añade más de uno ni salta ningún límite.
   */
  practicaPendiente?: ReadonlyMap<string, Leccion>;
  /**
   * Datos de la persona (perfil, historial, evaluaciones; ver `personalizacion.ts`). Solo cambian el ORDEN en que
   * se prueban los ejercicios posibles de cada foco: no hacen posible nada que las restricciones excluyan.
   * Sin él, el orden es el de siempre (rotación por fecha).
   */
  personal?: ContextoPersonal;
  /** Hoy es semana de descarga en el plan: se excluye la intensidad alta del trabajo principal. */
  descarga?: boolean;
}

/** Activación y vuelta a la calma: van siempre al principio y al final, nunca como principales. */
const FIJOS = new Set(["mov-activacion", "mov-vuelta-calma"]);

/**
 * Calentamiento, estiramientos y movilidad no son trabajo principal: estirar en mitad de la sesión, o
 * calentar dos veces, no tiene sentido. Solo en una sesión de recuperación entran los ejercicios
 * regenerativos (trote suave, movilidad).
 */
function valePrincipal(e: Ejercicio, modo?: Modo): boolean {
  if (FIJOS.has(e.id)) return false;
  if (e.categoria !== "movilidad") return true;
  return modo === "recuperacion" && (e.temas[0] === "fis-recuperacion" || e.temas[0] === "fis-movilidad");
}

/**
 * Ejercicios que pueden ser el trabajo principal de una sesión: de los disponibles, sin los fijos ni la
 * movilidad (salvo en recuperación) y, en la semana de descarga o tras una sesión reciente con mucha carga,
 * sin intensidad alta. Es lo que cuenta Entrenar como «posibles» al elegir un fundamento.
 */
export function candidatosPrincipales(disponibles: readonly Ejercicio[], modo?: Modo, descarga = false, cargado = false): Ejercicio[] {
  return disponibles.filter((e) => valePrincipal(e, modo) && !((descarga || cargado) && e.intensidad === "alta"));
}

/** Ejercicios de tiro por sesión: cada uno son 15–25 golpeos y muchos tiros seguidos cargan ingle y aductores. */
const MAX_FINALIZACION = 3;

const ORDEN_NIVEL: Record<Nivel, number> = { iniciacion: 0, intermedio: 1, avanzado: 2 };

export const NOMBRE_ZONA: Record<Zona, string> = {
  tobillo: "tobillo",
  rodilla: "rodilla",
  cadera: "cadera",
  ingle: "ingle",
  espalda: "espalda",
  hombro: "hombro",
  muneca: "muñeca",
};

export const NOMBRE_MODO: Record<Modo, string> = {
  normal: "Normal",
  reducido: "Reducido",
  recuperacion: "Recuperación",
};

export const DESCRIPCION_MODO: Record<Modo, string> = {
  normal: "La sesión completa prevista en tu plan.",
  reducido: "Una serie menos por ejercicio y menos tiempo total.",
  recuperacion: "Solo ejercicios suaves. Para días de mucho cansancio.",
};

const FACTOR_TIEMPO: Record<Modo, number> = { normal: 1, reducido: 0.7, recuperacion: 0.5 };

export const MIN_MINUTOS_SESION = 15;
export const MAX_MINUTOS_SESION = 180;

/** Minutos que cuenta un ejercicio dentro de una sesión (con su duración y series reales). */
export function minutosDeItem(e: EjercicioSesion): number {
  if (e.segundos === undefined) return minutosEstimados(e.ejercicio, e.series);
  const total = e.series * e.segundos + Math.max(0, e.series - 1) * e.ejercicio.dosis.descansoSeg;
  return Math.max(1, Math.round(total / 60));
}

/**
 * Preparación y vuelta a la calma proporcionadas al tiempo de la sesión: cerca del 17 % y el 11 %,
 * con mínimos (2 min) para que sigan siendo útiles y máximos (7 y 5 min, su duración completa).
 */
export function minutosCalentamiento(presupuesto: number): { activacion: number; calma: number } {
  const entre = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
  return {
    activacion: entre(Math.round(presupuesto * 0.17), 2, 7),
    calma: entre(Math.round(presupuesto * 0.11), 2, 5),
  };
}
const MAX_PRINCIPALES: Record<Modo, number> = { normal: 5, reducido: 4, recuperacion: 3 };
/** Ejercicios de más que se permiten cuando los elegidos son tan cortos que la sesión quedaría casi vacía. */
const EXTRA_SI_CORTA = 2;
/**
 * Ejercicios principales de intensidad alta por sesión. Un modo con menos tiempo no puede
 * compensar metiendo más trabajo intenso: como cada ejercicio cuesta menos, sin este tope
 * cabrían más.
 */
const MAX_ALTA: Record<Modo, number> = { normal: 2, reducido: 1, recuperacion: 0 };

function semilla(texto: string): number {
  let h = 0;
  for (let i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) >>> 0;
  return h;
}

/** Ejercicios que este jugador puede hacer hoy, antes de mirar los focos. */
export function ejerciciosDisponibles(
  perfil: Pick<Perfil, "nivel" | "material" | "molestias" | "menorDeEdad">,
  reparto: Reparto,
  modo: Modo = "normal",
): { disponibles: Ejercicio[]; quitadosPorMolestia: number } {
  let quitadosPorMolestia = 0;
  const disponibles = EJERCICIOS.filter((e) => {
    if (!encaja(e.participantes, reparto)) return false;
    if (ORDEN_NIVEL[e.nivel] > ORDEN_NIVEL[perfil.nivel]) return false;
    if (!e.material.every((m) => perfil.material.includes(m))) return false;
    if (perfil.menorDeEdad && e.categoria === "fuerza" && e.intensidad === "alta") return false;
    if (modo === "recuperacion" && e.intensidad !== "baja") return false;
    if (e.zonasCarga.some((z) => perfil.molestias.includes(z))) {
      quitadosPorMolestia++;
      return false;
    }
    return true;
  });
  return { disponibles, quitadosPorMolestia };
}

export function construirSesion(o: OpcionesSesion): SesionResuelta {
  const reparto = repartoSeguro(o.participantes);
  const avisos: string[] = [];
  const { disponibles, quitadosPorMolestia } = ejerciciosDisponibles(o.perfil, reparto, o.modo);

  // Enfoque por área (Físico, Habilidad, Tiro al arco…): los ejercicios principales salen solo de esa
  // área, por su tema principal, sin saltarse ninguna otra regla (personas, material, nivel,
  // molestias, menores y modo). Si no queda ninguno posible, se avisa y se usa la sesión habitual.
  const quien = reparto.total === 1 ? "una persona" : `${reparto.total} personas`;
  // Con un fundamento elegido (y sin área), igual que con un área: sus ejercicios, por tema principal o
  // secundario (decisión 1 de la propuesta de fundamentos), primero los que lo tienen como principal.
  const fundamento = o.area ? undefined : o.fundamento;
  const cargado = Boolean(o.personal?.carga);
  const validos = candidatosPrincipales(disponibles, o.modo, o.descarga, cargado);
  const leccion = o.area || fundamento || !o.leccion ? undefined : leccionPorId(o.leccion);
  const delArea = o.area
    ? validos.filter((e) => areaPrincipal(e) === o.area)
    : fundamento
      ? ejerciciosDeFundamento(validos, fundamento)
      : leccion
        ? validos.filter((e) => leccion.ejercicios.includes(e.id))
        : [];
  const nombreEnfoque = o.area
    ? infoArea(o.area).nombre
    : fundamento
      ? infoFundamento(fundamento).nombre
      : leccion
        ? `la lección «${leccion.titulo}»`
        : "";
  const esPrincipal = (e: Ejercicio) => (fundamento ? temaPrincipalEn(e, fundamento) : true);
  const conArea = delArea.length > 0;
  if ((o.area || fundamento || leccion) && !conArea) {
    avisos.push(
      `Hoy no hay ejercicios de ${nombreEnfoque} posibles con ${quien} y tu perfil (material, nivel, molestias, edad o carga reciente) en este modo. Te proponemos la sesión habitual.`,
    );
  }
  if (conArea && o.descarga) {
    avisos.push("Semana de descarga en tu plan: hoy no se proponen ejercicios de intensidad alta.");
  }

  // Focos efectivos: el portero trabaja portería si hay portero; sin jugadores de campo, solo portería.
  let focos = [...o.focos];
  if (conArea) {
    const cuenta = new Map<Categoria, number>();
    for (const e of delArea) cuenta.set(e.categoria, (cuenta.get(e.categoria) ?? 0) + 1);
    focos = [...cuenta.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c);
  } else {
    if (reparto.campo === 0) {
      focos = ["portero"];
    } else if (o.perfil.posicion === "portero" && reparto.porteros > 0 && !focos.includes("portero")) {
      focos = ["portero", ...focos];
    }
    if (o.modo === "recuperacion") focos = [...new Set([...focos, "tecnica" as Categoria, "regate" as Categoria])];
  }

  const candidatos = conArea ? delArea : validos;
  const porCategoria = (c: Categoria) => candidatos.filter((e) => e.categoria === c);
  const sinOpciones = focos.filter((c) => porCategoria(c).length === 0);
  if (sinOpciones.length > 0 && o.modo !== "recuperacion") {
    const nombres = sinOpciones.map((c) => NOMBRE_CATEGORIA[c].toLowerCase()).join(" y ");
    avisos.push(
      `Con ${reparto.total === 1 ? "una persona" : `${reparto.total} personas`}, tu material y tu nivel no hay ejercicios de ${nombres} hoy. Los hemos cambiado por otros que sí puedes hacer.`,
    );
  }
  let utiles = focos.filter((c) => porCategoria(c).length > 0);
  if (utiles.length === 0) {
    const respaldo: Categoria[] = reparto.campo === 0 ? ["portero", "fuerza"] : ["tecnica", "regate", "agilidad", "fuerza", "portero"];
    utiles = respaldo.filter((c) => porCategoria(c).length > 0);
  }

  // Un tiempo no válido (NaN, negativo, fuera de rango) nunca produce una sesión sin sentido.
  const minutosPerfil = Number.isFinite(o.perfil.minutosPorSesion)
    ? Math.min(MAX_MINUTOS_SESION, Math.max(MIN_MINUTOS_SESION, o.perfil.minutosPorSesion))
    : MIN_MINUTOS_SESION;
  const presupuesto = minutosPerfil * FACTOR_TIEMPO[o.modo];
  const seriesDe = (e: Ejercicio) => (o.modo === "normal" ? e.dosis.series : Math.max(1, e.dosis.series - 1));

  const activacion = disponibles.find((e) => e.id === "mov-activacion");
  const calma = disponibles.find((e) => e.id === "mov-vuelta-calma");
  const tiempos = minutosCalentamiento(presupuesto);
  // Se acorta la duración de la ficha, nunca se alarga.
  const fijo = (e: Ejercicio | undefined, minutos: number): EjercicioSesion | null => {
    if (!e) return null;
    const completo = e.dosis.segundos ?? 0;
    return completo > minutos * 60 ? { ejercicio: e, series: 1, segundos: minutos * 60 } : { ejercicio: e, series: 1 };
  };
  const itemActivacion = fijo(activacion, tiempos.activacion);
  const itemCalma = fijo(calma, tiempos.calma);
  let minutos = [itemActivacion, itemCalma].reduce((t, i) => t + (i ? minutosDeItem(i) : 0), 0);

  const principales: EjercicioSesion[] = [];

  // Tras una sesión reciente con mucha carga no entra ningún ejercicio intenso. Reordenar no basta:
  // al cambiar el orden cambia lo que cabe en el tiempo y podría colarse más trabajo intenso.
  const maxAlta = cargado ? 0 : MAX_ALTA[o.modo];
  const reciente = o.personal?.carga;
  if (reciente && o.modo !== "recuperacion") {
    avisos.push(
      `Tu última sesión terminó con mucha carga (${hace(reciente.dias)}: fatiga ${reciente.fatiga} de 5, esfuerzo ${reciente.rpe} de 10): hoy no se proponen ejercicios de intensidad alta.`,
    );
  }

  // Una candidata entra con las series previstas o, si no caben, con menos (mínimo una). Los
  // descansos no se recortan: acortarlos subiría la intensidad para compensar el tiempo.
  const ajustar = (e: Ejercicio): EjercicioSesion | null => {
    if (e.intensidad === "alta" && principales.filter((p) => p.ejercicio.intensidad === "alta").length >= maxAlta) return null;
    if (e.categoria === "finalizacion" && principales.filter((p) => p.ejercicio.categoria === "finalizacion").length >= MAX_FINALIZACION) return null;
    for (let series = seriesDe(e); series >= 1; series--) {
      const item = { ejercicio: e, series };
      if (minutos + minutosDeItem(item) <= presupuesto) return item;
    }
    return null;
  };

  // El tope de ejercicios evita sesiones con demasiados cambios. Si los elegidos son cortos y la
  // sesión se queda por debajo del 60 % del tiempo, se admiten hasta dos más; el tope de intensidad
  // alta y las series de cada ficha no cambian, así que no sube la carga.
  const tope = () => MAX_PRINCIPALES[o.modo] + (minutos < presupuesto * 0.6 ? EXTRA_SI_CORTA : 0);

  // Reparte los ejercicios principales alternando focos, sin pasarse del tiempo disponible.
  const omitidos: Ejercicio[] = [];
  const base = semilla(o.fecha);
  // Primero, en todos los focos, los ejercicios de tema principal del fundamento elegido; después los
  // secundarios (con un área o sin enfoque, todos son principales). Cada grupo rota con la fecha.
  const rotar = (lista: Ejercicio[], i: number) => {
    const giro = lista.length ? (base + i) % lista.length : 0;
    return [...lista.slice(giro), ...lista.slice(0, giro)];
  };
  // Práctica pendiente de una lección estudiada: sin enfoque elegido, uno de sus ejercicios abre la sesión.
  // Pasa por `ajustar` como cualquier otro (tiempo, intensidad alta y tope de tiro) y sale ya de las colas.
  const inyectados = new Set<string>();
  if (!conArea && o.practicaPendiente && o.practicaPendiente.size > 0) {
    const pendiente = rotar(validos.filter((e) => o.practicaPendiente!.has(e.id)), 0)[0];
    const item = pendiente ? ajustar(pendiente) : null;
    if (pendiente && item) {
      principales.push(item);
      minutos += minutosDeItem(item);
      inyectados.add(pendiente.id);
    }
  }
  // Con un grupo grande (6 o más de campo), primero los ejercicios que lo aprovechan (4 o más de campo): un ejercicio
  // de tres deja a la mayoría esperando. Partición estable: dentro de cada parte se mantiene la rotación y la
  // personalización.
  const aprovechaGrupo = (lista: Ejercicio[]) =>
    reparto.campo >= 6 ? [...lista.filter((e) => e.participantes.minCampo >= 4), ...lista.filter((e) => e.participantes.minCampo < 4)] : lista;
  const tandas = [esPrincipal, (e: Ejercicio) => !esPrincipal(e)].map((vale) =>
    utiles.map((c, i) => aprovechaGrupo(ordenarPorPuntos(rotar(porCategoria(c).filter((e) => vale(e) && !inyectados.has(e.id)), i), o.personal))),
  );
  for (const colas of tandas) {
    let quedan = true;
    while (quedan && principales.length < tope()) {
      quedan = false;
      for (const cola of colas) {
        const e = cola.shift();
        if (!e) continue;
        quedan = true;
        const item = ajustar(e);
        if (!item) {
          omitidos.push(e);
          continue;
        }
        principales.push(item);
        minutos += minutosDeItem(item);
        if (principales.length >= tope()) break;
      }
    }
  }

  // Si los focos se agotan y sobra tiempo (pasa al entrenar solo), se completa con
  // trabajo de intensidad baja o media. A un jugador de campo, con técnica; a un
  // portero sin compañeros, con fuerza básica.
  if (o.modo !== "recuperacion") {
    const categoriasRelleno: Categoria[] =
      reparto.campo > 0 ? ["tecnica", "regate", "finalizacion", "tactica", "agilidad"] : ["fuerza", "agilidad"];
    const elegidos = new Set(principales.map((x) => x.ejercicio.id));
    // Con un área elegida, el relleno también es de esa área.
    const relleno = ordenarPorPuntos(
      (conArea ? delArea : categoriasRelleno.flatMap(porCategoria)).filter((e) => e.intensidad !== "alta" && !elegidos.has(e.id)),
      o.personal,
    );
    for (const e of relleno) {
      if (principales.length >= tope()) break;
      const item = ajustar(e);
      if (!item) continue;
      principales.push(item);
      minutos += minutosDeItem(item);
    }
  }

  // Si el tiempo es tan corto que ningún ejercicio de los focos cabe ni con una serie, se
  // conserva el objetivo con el más corto y se avisa de que la sesión se pasa un poco.
  let excedida = false;
  if (principales.length === 0 && omitidos.length > 0) {
    const masCorto = omitidos
      .filter((e) => !(cargado && e.intensidad === "alta"))
      .map((e) => ({ ejercicio: e, series: 1 }))
      .sort((a, b) => minutosDeItem(a) - minutosDeItem(b))[0];
    if (masCorto) {
      principales.push(masCorto);
      minutos += minutosDeItem(masCorto);
      excedida = minutos > presupuesto;
    }
  }

  const ejercicios: EjercicioSesion[] = [
    ...(itemActivacion ? [itemActivacion] : []),
    ...principales,
    ...(itemCalma ? [itemCalma] : []),
  ];
  if (conArea && minutos < presupuesto * 0.6) {
    avisos.push(
      `Con ${quien} y tu material, la sesión de ${nombreEnfoque} da para unos ${minutos} minutos de los ${Math.round(presupuesto)} previstos.` +
        (o.area === "tiro" || fundamento === "tiro"
          ? " Además, limitamos los ejercicios de tiro a tres por sesión para no sobrecargar la ingle y los aductores."
          : " Si quieres entrenar más, completa con otra área."),
    );
  }
  // Lote 111: la sesión no se rellena subiendo series ni intensidad; si el tope de ejercicios la deja bastante más corta
  // de lo pedido, se dice en vez de callarlo.
  if (!conArea && !excedida && principales.length >= tope() && minutos < presupuesto * 0.8) {
    avisos.push(
      `La sesión dura unos ${minutos} minutos de los ${Math.round(presupuesto)} previstos: con ${principales.length} ejercicios ya hay variedad suficiente y no subimos series ni intensidad para rellenar. Si te sobra tiempo, repite a ritmo cómodo el ejercicio que más te cueste o añade otra área.`,
    );
  }
  if (excedida) {
    avisos.push(`Con tan poco tiempo, el ejercicio principal más corto ocupa más de lo previsto: la sesión dura unos ${minutos} minutos.`);
  }

  if (quitadosPorMolestia > 0) {
    const zonas = o.perfil.molestias.map((z) => NOMBRE_ZONA[z]).join(", ");
    avisos.push(
      `Has indicado molestias en ${zonas}: hoy no aparecen ${quitadosPorMolestia} ejercicios que cargan esa zona. Esto no es una valoración médica. Si hay dolor agudo, hinchazón o inestabilidad, no entrenes y consulta a un profesional sanitario.`,
    );
  }
  if (o.perfil.menorDeEdad) {
    avisos.push("Como eres menor de edad, el plan evita los saltos intensos. Entrena con la supervisión de una persona adulta.");
  }
  if (principales.length === 0) {
    avisos.push("No hemos encontrado ejercicios principales para hoy. Revisa en tu perfil el material disponible y las molestias.");
  }

  return { reparto, focos: utiles, ejercicios, minutos, avisos };
}
