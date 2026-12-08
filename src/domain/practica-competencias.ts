import { competenciaPorId, ejerciciosDeCompetencia } from "./competencias";
import { EJERCICIOS } from "./ejercicios";
import { leccionPorId } from "./lecciones";
import { describirReparto, describirRequisito, encaja, repartoSeguro } from "./participantes";
import { DIAS_REPETICION, prepararContexto } from "./personalizacion";
import { NOMBRE_ZONA } from "./sesion";
import { TEMAS } from "./taxonomia";
import type { Ejercicio, Evaluacion, Modo, Nivel, Participantes, Perfil, RegistroSesion, Reparto } from "./types";

/**
 * Práctica recomendada por competencia (lote 40): conecta la Academia con el entrenamiento proponiendo
 * ejercicios CANDIDATOS, nunca una sesión. Función pura: no toca el planificador ni los datos guardados.
 *
 * Seguridad y disponibilidad: un ejercicio se descarta por los mismos motivos y en el mismo orden que
 * `ejerciciosDisponibles` (participantes, nivel, material, menores, modo y molestias; una prueba lo
 * comprueba), y además por la regla de carga del planificador: tras una sesión reciente con fatiga o
 * esfuerzo altos, nada de intensidad alta. Si no queda ninguno, se dice por qué y qué hacer en su lugar.
 *
 * Conexión futura con el planificador (sin hacer): `/entrenar?competencia=<id>` podría pasar a
 * `construirSesion` la lista de `ejerciciosDeCompetencia` como foco, igual que hoy `?leccion=`.
 */

export type MotivoDescarte = "participantes" | "porteros" | "nivel" | "material" | "menor" | "modo" | "molestia" | "fatiga";

export const NOMBRE_DESCARTE: Record<MotivoDescarte, string> = {
  participantes: "faltan participantes",
  porteros: "falta portero",
  nivel: "nivel superior al tuyo",
  material: "falta material",
  menor: "fuerza intensa en menores",
  modo: "no es suave (modo recuperación)",
  molestia: "carga una zona con molestias",
  fatiga: "intensidad alta tras una sesión cargada",
};

const ORDEN_NIVEL: Record<Nivel, number> = { iniciacion: 0, intermedio: 1, avanzado: 2 };
const MAX_CANDIDATOS = 3;

/**
 * Por qué no se puede hacer hoy, con las reglas de `ejerciciosDisponibles` y en su orden. `undefined`
 * si se puede. Separa «falta portero» de «faltan participantes» solo para explicarlo mejor.
 */
export function motivoNoDisponible(
  e: Ejercicio,
  perfil: Pick<Perfil, "nivel" | "material" | "molestias" | "menorDeEdad">,
  reparto: Reparto,
  modo: Modo = "normal",
): MotivoDescarte | undefined {
  if (!encaja(e.participantes, reparto)) return reparto.porteros < e.participantes.minPorteros ? "porteros" : "participantes";
  if (ORDEN_NIVEL[e.nivel] > ORDEN_NIVEL[perfil.nivel]) return "nivel";
  if (!e.material.every((m) => perfil.material.includes(m))) return "material";
  if (perfil.menorDeEdad && e.categoria === "fuerza" && e.intensidad === "alta") return "menor";
  if (modo === "recuperacion" && e.intensidad !== "baja") return "modo";
  if (e.zonasCarga.some((z) => perfil.molestias.includes(z))) return "molestia";
  return undefined;
}

export interface CandidatoPractica {
  ejercicio: Ejercicio;
  /** Por qué se propone, con datos de la persona cuando los hay. */
  motivos: string[];
}

export interface ResultadoPractica {
  candidatos: CandidatoPractica[];
  /** Cuántos ejercicios de la competencia se descartan hoy y por qué. */
  descartes: Partial<Record<MotivoDescarte, number>>;
  /** Contexto que condiciona la propuesta (carga reciente, molestias…). */
  notas: string[];
  /** Si no hay candidatos: por qué. */
  aviso?: string;
  /** Qué hacer si no hay candidatos (estudiar la lección o la práctica guiada). */
  alternativa?: { texto: string; href: string };
  /** Si la competencia tiene situaciones de «Decide tú», dónde practicar la decisión. */
  decidir?: { texto: string; href: string };
}

export function practicaParaCompetencia(entrada: {
  competenciaId: string;
  perfil: Perfil;
  participantes: Participantes;
  registros: readonly RegistroSesion[];
  evaluaciones: readonly Evaluacion[];
  hoy: string;
  modo?: Modo;
}): ResultadoPractica {
  const comp = competenciaPorId(entrada.competenciaId);
  if (!comp) return { candidatos: [], descartes: {}, notas: [], aviso: "Esta competencia no existe." };
  const modo = entrada.modo ?? "normal";
  const reparto = repartoSeguro(entrada.participantes);
  const ctx = prepararContexto({ perfil: entrada.perfil, registros: entrada.registros, evaluaciones: entrada.evaluaciones, hoy: entrada.hoy });

  const notas: string[] = [];
  if (ctx.carga) notas.push(`Tu sesión de hace ${ctx.carga.dias === 0 ? "hoy" : `${ctx.carga.dias} ${ctx.carga.dias === 1 ? "día" : "días"}`} terminó con fatiga ${ctx.carga.fatiga} de 5 y esfuerzo ${ctx.carga.rpe} de 10: hoy nada de intensidad alta.`);
  if (entrada.perfil.molestias.length) notas.push(`Se evita lo que carga ${entrada.perfil.molestias.map((z) => NOMBRE_ZONA[z]).join(" y ")}.`);

  const leccionesConEjercicio = new Map<string, string>();
  for (const l of comp.lecciones) for (const ej of leccionPorId(l)?.ejercicios ?? []) if (!leccionesConEjercicio.has(ej)) leccionesConEjercicio.set(ej, leccionPorId(l)!.titulo);

  const propios = new Set(ejerciciosDeCompetencia(comp.id));
  const pool = EJERCICIOS.filter((e) => propios.has(e.id));
  const descartes: Partial<Record<MotivoDescarte, number>> = {};
  const posibles: Ejercicio[] = [];
  for (const e of pool) {
    const motivo = motivoNoDisponible(e, entrada.perfil, reparto, modo) ?? (ctx.carga && e.intensidad === "alta" ? "fatiga" : undefined);
    if (motivo) descartes[motivo] = (descartes[motivo] ?? 0) + 1;
    else posibles.push(e);
  }

  // Orden: primero lo que no se ha hecho en los últimos días (como el planificador, que evita repetir), luego
  // lo que propone una lección de la competencia, lo que la trabaja como tema principal, el nivel más
  // cercano al de la persona y, con carga, lo más suave.
  const dias = (e: Ejercicio) => ctx.ultimaVez.get(e.id);
  const reciente = (e: Ejercicio) => (dias(e) ?? Infinity) < DIAS_REPETICION;
  const clave = (e: Ejercicio): number[] => [
    reciente(e) ? 1 : 0,
    leccionesConEjercicio.has(e.id) ? 0 : 1,
    comp.temas.includes(e.temas[0]) ? 0 : 1,
    ORDEN_NIVEL[entrada.perfil.nivel] - ORDEN_NIVEL[e.nivel],
    ctx.carga ? { baja: 0, media: 1, alta: 2 }[e.intensidad] : 0,
  ];
  const ordenados = [...posibles].sort((a, b) => {
    const [x, y] = [clave(a), clave(b)];
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i];
    return a.titulo.localeCompare(b.titulo, "es");
  });

  const candidatos = ordenados.slice(0, MAX_CANDIDATOS).map((e): CandidatoPractica => {
    const motivos: string[] = [];
    const leccion = leccionesConEjercicio.get(e.id);
    if (leccion) motivos.push(`Lo propone la lección «${leccion}».`);
    if (comp.temas.includes(e.temas[0])) motivos.push(`Su tema principal es ${TEMAS[e.temas[0]].nombre.toLowerCase()}.`);
    const d = dias(e);
    motivos.push(d === undefined ? "Aún no lo has hecho." : d === 0 ? "Lo hiciste hoy." : `Lo hiciste hace ${d} ${d === 1 ? "día" : "días"}.`);
    motivos.push(`${describirRequisito(e.participantes)}; hoy sois ${describirReparto(reparto)}.`);
    return { ejercicio: e, motivos };
  });

  const resultado: ResultadoPractica = { candidatos, descartes, notas };
  // Lote 55: a la situación concreta, no a la cancha en general.
  if (comp.situaciones.length) resultado.decidir = { texto: "Practicar la decisión en «Decide tú»", href: `/cancha?situacion=${encodeURIComponent(comp.situaciones[0])}` };
  if (candidatos.length) return resultado;

  const leccion = comp.lecciones[0];
  if (pool.length === 0) {
    resultado.aviso = "Esta competencia todavía no tiene ejercicios en la biblioteca.";
  } else {
    const principales = (Object.entries(descartes) as [MotivoDescarte, number][]).sort((a, b) => b[1] - a[1]);
    const porGente = (descartes.participantes ?? 0) + (descartes.porteros ?? 0);
    resultado.aviso =
      porGente === pool.length
        ? `Sus ${pool.length} ejercicios necesitan más participantes de los que sois hoy (${describirReparto(reparto)}).`
        : `Hoy no hay ningún ejercicio posible: ${principales.map(([m, n]) => `${n} por ${NOMBRE_DESCARTE[m]}`).join(", ")}.`;
  }
  if (leccion) resultado.alternativa = { texto: "Estudiar la lección", href: `/lecciones/${leccion}` };
  else if (comp.enlace) resultado.alternativa = { texto: comp.enlace.texto, href: comp.enlace.href };
  return resultado;
}
