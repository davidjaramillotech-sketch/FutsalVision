import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { Escena } from "./escenas";

/**
 * Jugadas del lote 20: bascular en bloque, defender en inferioridad, aislar a un ala para el uno contra uno
 * y replegar tras perder. Cada una muestra UNA forma de resolver la situación, con dibujo propio.
 * Práctica de campo [P], sin revisión de un entrenador titulado; S3 (manual de FIFA) como contexto.
 */

const CANCHA = { largo: 40, ancho: 20 };
const comun = { cancha: CANCHA, fuentes: ["S3"], nivelEvidencia: "P" as const };

export const ESCENAS_DEFENSA: Escena[] = [
  {
    ...comun,
    id: "basculacion-bloque",
    titulo: "Defender en bloque: bascular con el balón",
    descripcion: "El ataque cambia el balón de banda a banda: el defensor más cercano aprieta y los otros tres se juntan detrás de él, protegiendo el centro.",
    requisito: { campo: 8, porteros: 1 },
    entidades: [
      atacante("i", "A", "Ala izquierda", "ala", [5, 7]),
      atacante("c", "B", "Cierre", "cierre", [1, 0]),
      atacante("r", "C", "Ala derecha", "ala", [5, -7]),
      atacante("p", "D", "Pívot", "pivot", [13.2, 0]),
      defensor("d1", "1", "Defensor de la izquierda", [7, 5.8], "ala"),
      defensor("d2", "2", "Defensor central", [6, 0.5]),
      defensor("d3", "3", "Defensor de la derecha", [8, -3.5], "ala"),
      defensor("d4", "4", "Defensor del pívot", [12, 1.3], "pivot"),
      porteroDe([19.2, 0.5]),
      pelota([5, 6.2]),
    ],
    fotogramas: [
      ...ruta("d1", [0.6, 7, 5.8], [1.6, 7, 2.6], [2.2, 7, 2.6], [3.2, 8.2, 1.4]),
      ...ruta("d2", [0.6, 6, 0.5], [1.6, 3, 0.1], [2.2, 3, 0.1], [3.2, 7, -1.6]),
      ...ruta("d3", [0.6, 8, -3.5], [1.6, 7, -3], [2.2, 7, -3], [3.2, 6.8, -5.9]),
      ...ruta("d4", [2.2, 12, 1.3], [3.2, 12.2, -1.3]),
      ...ruta("po", [0.8, 19.2, 0.5], [1.6, 19.2, 0], [2.4, 19.2, 0], [3.2, 19.2, -0.6]),
      ...ruta("balon", [0.8, 5, 6.2], [1.5, 1.4, 0.4], [2.3, 1.4, 0.4], [3.1, 5, -6.2]),
    ],
    pasos: [
      { t: 0, texto: "Balón en la banda izquierda del ataque: el más cercano aprieta y el resto se junta hacia ese lado." },
      { t: 0.8, texto: "El balón va al centro: el defensor central sale y los laterales se cierran detrás de él." },
      { t: 2.3, texto: "Cambia de banda: mientras viaja el balón, todo el bloque se desplaza a la vez." },
      { t: 3.2, texto: "El que está ahora más cerca aprieta; el central cubre su espalda." },
    ],
    duracion: 4.4,
  },
  {
    ...comun,
    id: "inferioridad-temporizar",
    titulo: "1 contra 2: temporizar y empujar fuera",
    descripcion: "El último defensor no entra a por el balón: retrocede entre los dos atacantes, tapa el pase y obliga a tirar desde un lado.",
    requisito: { campo: 3, porteros: 1 },
    entidades: [
      atacante("a", "A", "Atacante con balón", "ala", [2, 3]),
      atacante("b", "B", "Segundo atacante", "ala", [2, -3]),
      defensor("d", "1", "Último defensor", [9, 0]),
      porteroDe([19.2, 0.2]),
      pelota([2.8, 3]),
    ],
    fotogramas: [
      ...ruta("a", [1.8, 8.5, 3.4], [3.2, 12.2, 4.8]),
      ...ruta("b", [1.8, 9.5, -3.2], [3.2, 13.5, -2.6]),
      ...ruta("d", [1.8, 12.4, 0.4], [3.2, 14.8, 1.4]),
      ...ruta("po", [3.5, 18.8, 0.6], [4.1, 18.6, 1.1]),
      ...ruta("balon", [1.8, 9.3, 3.4], [3.2, 12.9, 4.4], [3.5, 12.9, 4.4], [4.1, 18.3, 1.2]),
    ],
    pasos: [
      { t: 0, texto: "Dos contra uno: el defensor no se lanza a por el balón." },
      { t: 0.8, texto: "Retrocede entre los dos, tapando la línea de pase al segundo atacante." },
      { t: 1.8, texto: "Acompaña por dentro y empuja a quien lleva el balón hacia la banda." },
      { t: 3.5, texto: "Queda un tiro con poco ángulo, para el que el portero está colocado." },
    ],
    duracion: 4.8,
  },
  {
    ...comun,
    id: "aislar-ala",
    titulo: "Aislar al ala para el uno contra uno",
    descripcion: "El pívot y el cierre se van al lado contrario con sus marcas: el ala se queda sin ayudas cerca y encara a su defensor.",
    requisito: { campo: 8, porteros: 1 },
    entidades: [
      atacante("i", "A", "Ala que va a encarar", "ala", [6, 7]),
      atacante("c", "B", "Cierre", "cierre", [1, 0]),
      atacante("r", "C", "Ala contraria", "ala", [5, -7.5]),
      atacante("p", "D", "Pívot", "pivot", [13, 3.5]),
      defensor("d1", "1", "Defensor del ala", [8.4, 5.6], "ala"),
      defensor("d2", "2", "Defensor del cierre", [3.5, 0]),
      defensor("d3", "3", "Defensor del ala contraria", [8, -5.8], "ala"),
      defensor("d4", "4", "Defensor del pívot", [14.2, 2.4], "pivot"),
      porteroDe([19.2, 0.3]),
      pelota([1.7, 0.2]),
    ],
    fotogramas: [
      ...ruta("c", [0.9, 1, 0], [2.2, 3, -4]),
      ...ruta("d2", [0.9, 3.5, 0], [2.2, 5.2, -3.2]),
      ...ruta("p", [0.9, 13, 3.5], [2.2, 13, -3.5]),
      ...ruta("d4", [0.9, 14.2, 2.4], [2.2, 14.3, -2.2]),
      ...ruta("i", [2.4, 6, 7], [3, 9, 8.4], [3.8, 12.6, 6.6]),
      ...ruta("d1", [2.4, 8.4, 5.6], [3, 8.8, 6.2], [3.8, 10.8, 5.2]),
      ...ruta("po", [3, 19.2, 0.4], [3.8, 19.2, 1]),
      ...ruta("balon", [0.5, 1.7, 0.2], [1.4, 6, 6.4], [2.4, 6.4, 6.6], [3, 9.7, 8.3], [3.8, 13.2, 6.3], [3.9, 13.2, 6.3], [4.5, 20, -0.8]),
    ],
    pasos: [
      { t: 0, texto: "El cierre pasa al ala y se prepara para irse." },
      { t: 0.9, texto: "Pívot y cierre se marchan al otro lado y se llevan a sus defensores." },
      { t: 2.4, texto: "El ala encara sin ayudas cerca: amaga por dentro y sale por la banda." },
      { t: 3.9, texto: "Tiro cruzado antes de que llegue la cobertura." },
    ],
    duracion: 5.2,
  },
  {
    ...comun,
    id: "repliegue-3v2",
    titulo: "Repliegue tras perder: primero el centro",
    descripcion: "Tres atacantes salen a la carrera contra dos defensores: uno corre a proteger el centro, el otro frena al que conduce y entre los dos llevan el ataque a la banda.",
    requisito: { campo: 5, porteros: 1 },
    entidades: [
      atacante("a", "A", "Conduce el contraataque", "cierre", [-2, 1]),
      atacante("b", "B", "Carril derecho", "ala", [-3, -6]),
      atacante("c", "C", "Carril izquierdo", "ala", [-5, 5.5]),
      defensor("d1", "1", "Defensor más cercano al balón", [2, 2.5]),
      defensor("d2", "2", "Defensor que corre atrás", [4, -3], "ala"),
      porteroDe([19.2, 0]),
      pelota([-1.2, 1]),
    ],
    fotogramas: [
      ...ruta("a", [2, 7, 1], [3, 8, 0.8]),
      ...ruta("b", [2, 8.5, -6], [3, 11, -5.8], [4, 12, -6.4]),
      ...ruta("c", [2, 5, 6], [3, 8.5, 5.8]),
      ...ruta("d1", [2, 10.4, 1.8], [3.2, 13.6, 1]),
      ...ruta("d2", [2, 13, -1], [3.2, 13.4, -4]),
      ...ruta("po", [2.6, 19.2, 0], [3.4, 19.2, -0.6]),
      ...ruta("balon", [2, 7.8, 1], [2.4, 7.9, 1], [3, 10.4, -5.6], [4, 11.4, -6.2]),
    ],
    pasos: [
      { t: 0, texto: "Se pierde el balón: los dos defensores giran y corren hacia su portería sin dejar de mirarlo." },
      { t: 0.8, texto: "Uno protege el centro por delante del portero; el otro frena al que conduce." },
      { t: 2.4, texto: "Pase al carril: el defensor del centro sale a por el receptor." },
      { t: 3.2, texto: "El otro ocupa el hueco: el ataque queda pegado a la banda y pierde velocidad." },
    ],
    duracion: 4.6,
  },
];
