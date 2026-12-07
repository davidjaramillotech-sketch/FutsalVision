import { competenciaPorId, type Competencia, type EstadoCompetencia, type EvidenciaCompetencia } from "./competencias";
import { NOMBRE_POSICION } from "./etiquetas";
import { CLAVE_POR_POSICION } from "./evaluacion-jugador";
import type { Posicion } from "./types";

/**
 * «Por dónde seguir» (lote 48): de las evidencias del mapa de competencias, como mucho tres sugerencias
 * explicables y en orden. Primero, lo que toca repasar; después, las competencias clave de la posición, pero
 * empezando por su base cuando de la base no hay ningún dato (prerrequisitos del mapa); y, si sobra sitio, lo
 * siguiente en la progresión (competencias cuya base ya trabajas). Es un cálculo puro sobre datos que ya
 * existen: no guarda nada. El orden es una regla orientativa de la app [H], no un plan de un entrenador, y
 * ninguna sugerencia dice que algo esté dominado.
 */

export type TipoSugerencia = "repaso" | "base" | "siguiente" | "comun" | "progresion";

export interface SugerenciaRuta {
  competencia: Competencia;
  tipo: TipoSugerencia;
  /** Por qué aparece, con los datos que lo justifican. */
  motivo: string;
  /** Qué hacer (la misma acción que propone el mapa para esa competencia), si la hay. */
  accion: { href: string; texto: string } | null;
}

export const NOMBRE_SUGERENCIA: Record<TipoSugerencia, string> = {
  repaso: "Repasar",
  base: "Primero, la base",
  siguiente: "Clave para tu posición",
  comun: "Para cualquier posición",
  progresion: "Siguiente paso",
};

/** Ya hay práctica registrada con regularidad: no hace falta empujarla ahora. */
const AVANZADA: readonly EstadoCompetencia[] = ["en-practica", "evidencia-solida"];

export function porDondeSeguir(evidencias: readonly EvidenciaCompetencia[], posicion: Posicion | undefined, max = 3): SugerenciaRuta[] {
  const por = new Map(evidencias.map((e) => [e.competencia.id, e]));
  const estado = (id: string) => por.get(id)?.estado ?? "sin-datos";
  const r: SugerenciaRuta[] = [];
  const ya = new Set<string>();
  const anadir = (id: string, tipo: TipoSugerencia, motivo: string) => {
    if (ya.has(id) || r.length >= max) return;
    const ev = por.get(id);
    if (!ev) return;
    ya.add(id);
    r.push({ competencia: ev.competencia, tipo, motivo, accion: ev.siguiente ? { href: ev.siguiente.href, texto: ev.siguiente.accion } : null });
  };

  // 1. Un repaso como mucho, para no llenar la lista: primero lo fallado y después lo que toca repasar.
  const fallada = evidencias.find((e) => e.estado === "repasar");
  const olvidada = evidencias.find((e) => e.estado === "toca-repaso");
  if (fallada) {
    const n = fallada.conocimiento.falladas.length;
    anadir(
      fallada.competencia.id,
      "repaso",
      n > 1 ? `Fallaste la última vez las preguntas de ${n} lecciones: repásalas antes de avanzar.` : "Fallaste la última vez la pregunta de su lección: repásala antes de avanzar.",
    );
  } else if (olvidada) {
    anadir(olvidada.competencia.id, "repaso", "La acertaste hace tiempo: repasarla ahora ayuda a no olvidarla.");
  }

  // 2. Competencias clave de la posición, empezando por la base que todavía no tiene ningún dato.
  const clave = CLAVE_POR_POSICION[posicion ?? "comun"];
  const dePosicion = posicion ? `un ${NOMBRE_POSICION[posicion].toLowerCase()}` : "cualquier posición";
  /** Primer prerrequisito sin ningún dato, buscando en profundidad (la base de la base primero). */
  const baseSinDatos = (id: string, visto = new Set<string>()): string | undefined => {
    for (const p of competenciaPorId(id)?.prerrequisitos ?? []) {
      if (visto.has(p)) continue;
      visto.add(p);
      const masAbajo = baseSinDatos(p, visto);
      if (masAbajo) return masAbajo;
      if (estado(p) === "sin-datos") return p;
    }
    return undefined;
  };
  const recorrer = (lista: readonly string[], quien: string, tipo: "siguiente" | "comun") => {
    for (const id of lista) {
      if (AVANZADA.includes(estado(id))) continue;
      const base = baseSinDatos(id);
      const nombre = competenciaPorId(id)!.nombre.toLowerCase();
      if (base) {
        // Si la base ya está en la lista, esta competencia espera a que haya datos de ella.
        anadir(base, "base", `Es la base de ${nombre}, clave para ${quien}, y aún no hay ningún dato tuyo de ella.`);
        continue;
      }
      anadir(
        id,
        tipo,
        estado(id) === "sin-datos"
          ? `Clave para ${quien} y aún no hay datos tuyos: empieza por su lección o por un ejercicio.`
          : estado(id) === "en-estudio"
            ? `Clave para ${quien}. Ya la has estudiado; ahora toca practicarla con regularidad.`
            : `Clave para ${quien}: repasa su lección y después practícala.`,
      );
    }
  };
  recorrer(clave, dePosicion, posicion ? "siguiente" : "comun");

  // 3. Progresión: competencias que aún no se trabajan y cuya base ya se practica con regularidad.
  for (const e of evidencias) {
    const pre = e.competencia.prerrequisitos;
    if (e.estado !== "sin-datos" || !pre.length || !pre.every((p) => AVANZADA.includes(estado(p)))) continue;
    if (posicion !== "portero" && e.competencia.bloque === "portero") continue;
    const nombres = pre.map((p) => competenciaPorId(p)!.nombre.toLowerCase()).join(" y ");
    anadir(e.competencia.id, "progresion", `Ya practicas con regularidad ${nombres}, su base: es un buen siguiente paso.`);
  }

  // 4. Si aún sobra sitio, lo común a todas las posiciones.
  if (posicion) recorrer(CLAVE_POR_POSICION.comun, "cualquier posición", "comun");
  return r;
}
