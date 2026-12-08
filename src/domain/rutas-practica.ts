import { competenciaPorId } from "./competencias";
import { CLAVE_POR_POSICION } from "./evaluacion-jugador";
import { recorridoCompetencia, type EnlaceRecorrido } from "./recorrido-competencia";
import type { RutaAprendizaje } from "./rutas";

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
