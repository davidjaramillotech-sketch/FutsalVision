import { CASOS_TACTICOS, type CasoTactico } from "./casos-tacticos";
import { competenciaPorId } from "./competencias";
import { leccionPorId } from "./lecciones";
import { CLAVE_POR_POSICION } from "./evaluacion-jugador";
import { recorridoCompetencia, type EnlaceRecorrido } from "./recorrido-competencia";
import { RUTAS_APRENDIZAJE, type RutaAprendizaje } from "./rutas";

/**
 * De la ruta a la pista (lote 56): para una ruta de posición, las competencias clave de esa posición con el primer
 * ejercicio para practicarlas (el de menos nivel) y su situación de «Decide tú», si la hay. Así la ruta no se
 * queda en lecciones. Puro: no guarda nada.
 */
export interface PracticaDeRuta {
  competencia: string;
  practicar?: EnlaceRecorrido;
  decidir?: EnlaceRecorrido;
}

export function practicaDeRuta(ruta: RutaAprendizaje): PracticaDeRuta[] {
  const claves = ruta.competencias ?? (ruta.posicion ? CLAVE_POR_POSICION[ruta.posicion] : []);
  return claves.map((id) => {
    const pasos = recorridoCompetencia(id).pasos;
    return {
      competencia: competenciaPorId(id)!.nombre,
      practicar: pasos.find((p) => p.paso === "practicar")?.enlaces[0],
      decidir: pasos.find((p) => p.paso === "decidir")?.enlaces[0],
    };
  });
}

/** Un caso real dentro de una ruta, colocado detrás de la lección que explica su principio (lote 77). */
export interface CasoDeRuta {
  caso: CasoTactico;
  /** Título de la lección de la ruta tras la que conviene verlo. */
  trasLeccion: string;
}

/**
 * Casos de equipos reales que ilustran las lecciones de una ruta, en el orden de la ruta: cada uno detrás de la
 * primera lección de la ruta que explica su principio. Como mucho `max`, sin repetir. Una ruta sin lecciones
 * relacionadas no muestra ninguno (no se fuerza).
 */
export function casosDeRuta(ruta: RutaAprendizaje, max = 3): CasoDeRuta[] {
  const conPosicion = CASOS_TACTICOS.flatMap((c) => {
    const i = ruta.lecciones.findIndex((l) => c.lecciones.includes(l));
    return i >= 0 ? [{ c, i }] : [];
  });
  // Primero los casos que caben en menos rutas (así todos se ven en alguna); después, en el orden de la ruta.
  const rutasDe = (c: CasoTactico) => RUTAS_APRENDIZAJE.filter((r) => r.lecciones.some((l) => c.lecciones.includes(l))).length;
  return conPosicion
    .sort((a, b) => rutasDe(a.c) - rutasDe(b.c) || a.i - b.i)
    .slice(0, max)
    .sort((a, b) => a.i - b.i)
    .map(({ c, i }) => ({ caso: c, trasLeccion: leccionPorId(ruta.lecciones[i])?.titulo ?? ruta.lecciones[i] }));
}
