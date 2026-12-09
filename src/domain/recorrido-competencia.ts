import { CASOS_TACTICOS, type CasoTactico } from "./casos-tacticos";
import { coberturaCompetencias } from "./cobertura";
import { competenciaPorId } from "./competencias";
import { SITUACIONES } from "./decisiones";
import { escenaPorId } from "./escenas";
import { leccionPorId } from "./lecciones";
import type { Nivel } from "./types";

/**
 * Recorrido de una competencia (lote 55): de entender a evaluar, con lo que la app ya tiene. Para cada paso,
 * enlaces concretos: la lección, la jugada en Cancha y táctica, ejercicios en orden de nivel, la situación de
 * «Decide tú» y la evaluación. Un paso sin contenido lo dice, en vez de esconderse. Nada se bloquea: se puede
 * entrar por cualquier paso. Es un cálculo puro sobre el catálogo; no guarda nada.
 */

export type PasoRecorrido = "entender" | "ver" | "caso" | "practicar" | "decidir" | "evaluar";

export const NOMBRE_PASO: Record<PasoRecorrido, string> = {
  entender: "Entender",
  ver: "Verlo en la cancha",
  caso: "Un equipo real",
  practicar: "Practicarlo",
  decidir: "Decidir en una situación",
  evaluar: "Evaluarte",
};

export interface EnlaceRecorrido {
  texto: string;
  href: string;
}

export interface Recorrido {
  pasos: { paso: PasoRecorrido; enlaces: EnlaceRecorrido[]; vacio?: string }[];
}

const ORDEN_NIVEL: Record<Nivel, number> = { iniciacion: 0, intermedio: 1, avanzado: 2 };
const NOMBRE_NIVEL: Record<Nivel, string> = { iniciacion: "iniciación", intermedio: "intermedio", avanzado: "avanzado" };

/** Enlace a una jugada o a una situación concreta de Cancha y táctica. */
export const enlaceJugada = (id: string) => `/cancha?jugada=${encodeURIComponent(id)}`;
export const enlaceSituacion = (id: string) => `/cancha?situacion=${encodeURIComponent(id)}`;
/** Enlace a un caso de equipo real: abre su jugada con el caso desplegado. */
export const enlaceCaso = (id: string) => `/cancha?caso=${encodeURIComponent(id)}`;

/** La cobertura se calcula una sola vez: el catálogo no cambia mientras la app está abierta. */
let cobertura: ReturnType<typeof coberturaCompetencias> | undefined;

/**
 * Reparto de los casos reales entre los recorridos (lotes 77 y 80): cada caso tiene sitio garantizado en la
 * competencia menos ocupada de las suyas (los casos con menos competencias, primero); después, los huecos que quedan
 * se rellenan con los demás casos de la competencia, empezando por aquellos en los que es la principal.
 */
const repartos = new Map<number, Map<string, CasoTactico[]>>();
function casosDeRecorrido(max: number): Map<string, CasoTactico[]> {
  const hecho = repartos.get(max);
  if (hecho) return hecho;
  const r = new Map<string, CasoTactico[]>();
  const de = (id: string) => r.get(id) ?? (r.set(id, []), r.get(id)!);
  for (const c of [...CASOS_TACTICOS].sort((a, b) => a.competencias.length - b.competencias.length)) {
    const libre = c.competencias.filter((id) => de(id).length < max).sort((a, b) => de(a).length - de(b).length)[0];
    if (libre) de(libre).push(c);
  }
  for (const c of CASOS_TACTICOS) {
    for (const id of c.competencias) if (de(id).length < max && !de(id).includes(c)) de(id).push(c);
  }
  for (const [id, xs] of r) xs.sort((a, b) => a.competencias.indexOf(id) - b.competencias.indexOf(id));
  repartos.set(max, r);
  return r;
}

export function recorridoCompetencia(id: string, maxPorPaso = 3): Recorrido {
  const c = competenciaPorId(id);
  if (!c) return { pasos: [] };
  cobertura ??= coberturaCompetencias();
  const principales = [...(cobertura.find((x) => x.competencia.id === id)?.principales ?? [])].sort(
    (a, b) => ORDEN_NIVEL[a.nivel] - ORDEN_NIVEL[b.nivel],
  );
  const lecciones = c.lecciones.map((l) => leccionPorId(l)).filter((l) => l !== undefined);

  // Jugadas: las de las lecciones y las que sirven de demostración a sus ejercicios, sin repetir.
  const jugadas = [...new Set([...lecciones.map((l) => l.escenaId), ...principales.map((e) => e.multimedia.escenaId)].filter((x) => x !== undefined))]
    .map((j) => escenaPorId(j))
    .filter((e) => e !== undefined);

  const casos = casosDeRecorrido(maxPorPaso).get(id) ?? [];

  const situaciones = c.situaciones.map((s) => SITUACIONES.find((x) => x.id === s)).filter((s) => s !== undefined);

  const evaluar: EnlaceRecorrido[] = c.medibles.length
    ? [{ texto: "Prueba física y evaluación por módulos", href: "/evaluacion" }]
    : [{ texto: "Qué sabe la app de ti: evaluación por módulos", href: "/evaluacion" }];

  return {
    pasos: [
      {
        paso: "entender",
        enlaces: lecciones.length
          ? lecciones.slice(0, maxPorPaso).map((l) => ({ texto: l.titulo, href: `/lecciones/${l.id}` }))
          : c.enlace
            ? [{ texto: c.enlace.texto, href: c.enlace.href }]
            : [],
        vacio: "Todavía no tiene lección.",
      },
      { paso: "ver", enlaces: jugadas.slice(0, maxPorPaso).map((e) => ({ texto: e.titulo, href: enlaceJugada(e.id) })), vacio: "Todavía no tiene una jugada animada en la cancha." },
      { paso: "caso", enlaces: casos.slice(0, maxPorPaso).map((x) => ({ texto: `${x.titulo} (${x.equipo})`, href: enlaceCaso(x.id) })) },
      {
        paso: "practicar",
        enlaces: principales.length
          ? principales.slice(0, maxPorPaso).map((e) => ({ texto: `${e.titulo} (${NOMBRE_NIVEL[e.nivel]})`, href: `/biblioteca/${e.id}` }))
          : c.enlace
            ? [{ texto: c.enlace.texto, href: c.enlace.href }]
            : [],
        vacio: "Se practica sobre todo en partidos y en otros ejercicios.",
      },
      { paso: "decidir", enlaces: situaciones.slice(0, maxPorPaso).map((s) => ({ texto: s.titulo, href: enlaceSituacion(s.id) })), vacio: "Todavía no tiene situación de «Decide tú»." },
      { paso: "evaluar", enlaces: evaluar },
    ]
      // Sin caso real, el paso no aparece: no todas las competencias necesitan uno (técnica, físico).
      .filter((p) => p.paso !== "caso" || p.enlaces.length > 0)
      .map((p) => (p.enlaces.length ? { paso: p.paso as PasoRecorrido, enlaces: p.enlaces } : { paso: p.paso as PasoRecorrido, enlaces: [], vacio: p.vacio })),
  };
}
