import type { RecursoVideo } from "./videos";

/**
 * Vídeos alojados por la app (lote 120): se ven dentro de Futsal Vision y se pueden guardar para verlos sin conexión.
 *
 * Solo entran archivos con licencia libre publicados para reutilizarlos: aquí, recortes de un vídeo del Real Madrid
 * publicado por el club con licencia Creative Commons Reconocimiento 3.0 (CC BY 3.0) e importado a Wikimedia Commons
 * (que permite descargarlo). Cada recorte se examinó fotograma a fotograma antes de relacionarlo con un ejercicio: solo
 * se relaciona con lo que se ve hacer. Es entrenamiento de porteros de fútbol 11 (portería grande, césped): el gesto
 * sirve al portero de fútbol sala, la portería y las distancias no.
 *
 * Qué se ha cambiado respecto al original, como pide la licencia: recortado, convertido a MP4 (H.264, 640 × 360) y sin
 * el audio original (estos vídeos suelen llevar música de fondo cuyo permiso no consta).
 *
 * Tamaño y huella SHA-256: los comprueba `videos-locales.test.ts` contra el archivo de `public/media` y la app antes de
 * guardarlo en el dispositivo.
 */
const COMMONS_RM = "https://commons.wikimedia.org/wiki/File:Train_like_a_Real_Madrid_goalkeeper!_-_Courtois,_Lunin_%26_Altube.webm";
const ORIGINAL_RM = "Train like a Real Madrid goalkeeper! | Courtois, Lunin & Altube";
const LICENCIA_RM = "CC BY 3.0";
const LICENCIA_RM_URL = "https://creativecommons.org/licenses/by/3.0/deed.es";
const PERMISO_RM =
  "Publicado por Real Madrid con licencia Creative Commons Reconocimiento 3.0 (CC BY 3.0), que permite copiarlo, adaptarlo y distribuirlo citando al autor; importado a Wikimedia Commons, que ofrece la descarga (comprobado el 2026-12-15).";
const ATRIBUCION_RM = "Real Madrid, «Train like a Real Madrid goalkeeper!» (Wikimedia Commons), CC BY 3.0.";
const MODIFICACION = "Recortado, convertido a MP4 y sin el audio original.";
const RESTRICCIONES_LOCAL = [
  "Se ve dentro de la app; con conexión se descarga al verlo y se puede guardar para verlo sin conexión.",
  "Citar siempre al autor y la licencia; indicar los cambios (recorte, conversión, sin audio).",
];

const local = (
  nombre: string,
  datos: Pick<RecursoVideo, "titulo" | "ejercicios" | "duracionSegundos" | "correspondencia" | "queVer"> & { bytes: number; sha256: string },
): RecursoVideo => ({
  id: `local-${nombre}`,
  ejercicios: datos.ejercicios,
  titulo: datos.titulo,
  tituloOriginal: ORIGINAL_RM,
  autor: "Real Madrid",
  canal: "Real Madrid (Wikimedia Commons)",
  urlCanal: "https://commons.wikimedia.org/wiki/Category:Association_football_training",
  url: `${COMMONS_RM}#${nombre}`,
  plataforma: "wikimedia-commons",
  idioma: "es",
  duracionSegundos: datos.duracionSegundos,
  licencia: LICENCIA_RM,
  licenciaUrl: LICENCIA_RM_URL,
  evidenciaPermiso: PERMISO_RM,
  verificado: "2026-12-15",
  modalidad: "local",
  atribucion: ATRIBUCION_RM,
  modificacion: MODIFICACION,
  restricciones: RESTRICCIONES_LOCAL,
  estado: "integrado",
  correspondencia: datos.correspondencia,
  queVer: datos.queVer,
  archivo: {
    ruta: `/media/${nombre}.mp4`,
    bytes: datos.bytes,
    sha256: datos.sha256,
    tipo: "video/mp4",
    ancho: 640,
    alto: 360,
    poster: `/media/${nombre}.jpg`,
    subtitulos: `/media/${nombre}.vtt`,
    audio: false,
  },
});

export const VIDEOS_LOCALES: RecursoVideo[] = [
  // Original 0:48–0:59 (el club lo titula «Saving time!»). Examinado fotograma a fotograma: estirada y parada, se
  // levanta, se recoloca, estirada al otro lado; después otro portero.
  local("porteros-estiradas-y-recolocarse", {
    titulo: "Porteros: estirarse, parar y volver a colocarse",
    ejercicios: ["por-segundo-balon", "por-caidas"],
    duracionSegundos: 11,
    correspondencia: "tema",
    queVer:
      "Cómo cae de lado tras cada parada y, sobre todo, lo rápido que se levanta y vuelve a ponerse delante del siguiente balón. Es fútbol 11: la portería es más grande que la de fútbol sala.",
    bytes: 588728,
    sha256: "c22e071c3c230a67188fc8812c001f942536a2d6d63d8e0ecbb3d428014e0080",
  }),
  // Original 1:34–1:46 (el club lo titula «Tennis ball and football saves with the foot»). Examinado: paradas a balones
  // rasos extendiendo la pierna por el suelo junto a un obstáculo, y tiros rasos cercanos.
  local("porteros-paradas-con-la-pierna", {
    titulo: "Porteros: parar el balón raso estirando la pierna",
    ejercicios: ["por-apertura-x"],
    duracionSegundos: 12,
    correspondencia: "tema",
    queVer:
      "La pierna que se estira por el suelo hacia el balón raso, con el tronco detrás: la misma idea que la apertura en X del portero de fútbol sala, aunque aquí es fútbol 11 y no es la técnica exacta de la ficha.",
    bytes: 687759,
    sha256: "695643ace9c5712ffe57533151da621415d8a6f0185b581a20225512e08b3c2f",
  }),
];

/**
 * Lote 121: recortes de «Código Futsal» (Venezolana de Televisión, programas del 07-11 y del 14-11-2026), en Wikimedia Commons con la plantilla
 * PD-VenezuelaGov (Ley Orgánica del Trabajo de Venezuela, art. 325: la producción del sector público es de dominio
 * público, con reconocimiento del autor). Solo imágenes de la Liga FUTVE producidas por VTV; sin el audio original.
 * Examinados fotograma a fotograma.
 */
interface ProgramaVtv {
  pagina: string;
  titulo: string;
  fecha: string;
}
const VTV_14_11: ProgramaVtv = {
  pagina: "https://commons.wikimedia.org/wiki/File:14.11.2026_C%C3%B3digo_Futsal_-_Actualidad_de_la_Liga_FUTVE_Futsal_y_repaso_de_las_mejores_jugadas.webm",
  titulo: "Código Futsal | Actualidad de la Liga FUTVE Futsal y repaso de las mejores jugadas",
  fecha: "14-11-2026",
};
const VTV_07_11: ProgramaVtv = {
  pagina: "https://commons.wikimedia.org/wiki/File:07.11.2026_C%C3%B3digo_Futsal_-_Actualidad_y_protagonistas_de_la_Liga_FUTVE_Futsal.webm",
  titulo: "Código Futsal | Actualidad y protagonistas de la Liga FUTVE Futsal",
  fecha: "07-11-2026",
};
const vtv = (
  nombre: string,
  datos: Pick<RecursoVideo, "titulo" | "ejercicios" | "duracionSegundos" | "queVer"> & { bytes: number; sha256: string },
  programa: ProgramaVtv = VTV_14_11,
): RecursoVideo => ({
  ...local(nombre, { ...datos, correspondencia: "tema" }),
  tituloOriginal: programa.titulo,
  autor: "Venezolana de Televisión",
  canal: "Venezolana de Televisión (Wikimedia Commons)",
  urlCanal: "https://commons.wikimedia.org/wiki/Category:Venezolana_de_Televisi%C3%B3n",
  url: `${programa.pagina}#${nombre}`,
  licencia: "Dominio público",
  licenciaUrl: "https://commons.wikimedia.org/wiki/Template:PD-VenezuelaGov",
  evidenciaPermiso: "Wikimedia Commons lo publica con la plantilla PD-VenezuelaGov (obra del sector público venezolano, art. 325 de la Ley Orgánica del Trabajo); comprobado el 2026-12-15.",
  atribucion: `Venezolana de Televisión, «Código Futsal» (${programa.fecha}), Wikimedia Commons, Dominio público.`,
});

VIDEOS_LOCALES.push(
  vtv("futsal-pivot-funciones-3-1", {
    titulo: "El pívot en el 3-1: fijar la defensa, generar ocasiones y apoyar",
    ejercicios: ["rot-31-pivot-llegada", "jue-pivot-apoyo"],
    duracionSegundos: 9,
    queVer: "La pizarra del 3-1 con el pívot como referencia arriba y sus tres funciones: fijar la defensa, generar opciones de gol y dar apoyo a los compañeros.",
    bytes: 456527,
    sha256: "e4e72a66b6798fb2f52e8b7fdb054a63815c56fc168122eb03cee394cac092b7",
  }),
  vtv("futsal-pivot-en-el-juego", {
    titulo: "El pívot en la Liga FUTVE: proteger el balón y generar espacios",
    ejercicios: ["piv-espaldas-descarga"],
    duracionSegundos: 26,
    queVer: "Pívots en partidos reales; el texto en pantalla resume su papel: proteger el balón, generar espacios y convertir oportunidades en goles. Es una presentación del puesto, no una demostración paso a paso.",
    bytes: 3357889,
    sha256: "2df54dfcdae21cc7ff209267f8b7075fe73702cd88703369fd35a3f666581f46",
  }),
  vtv("futsal-conduccion-y-defensores-que-se-tiran", {
    titulo: "Conducir hacia la portería ante defensores que se tiran al suelo",
    ejercicios: ["def-temporizar-banda", "def-1v1-porteria", "fin-tiro-conduccion"],
    duracionSegundos: 18,
    queVer: "Un atacante conduce desde el centro; dos defensores se lanzan al suelo, fallan y el atacante llega ante el portero y marca. Fíjate en el error: defender de pie y temporizar habría frenado la jugada.",
    bytes: 1292378,
    sha256: "8e832c27218f7e9c418262acc1df3a8e36fedb6f89662099730880991b0b83fc",
  }),
  vtv(
    "futsal-portero-salida-1v1",
    {
      titulo: "Portero de fútbol sala: salir al uno contra uno y cerrar abajo el primer palo",
      ejercicios: ["por-salida-1v1", "por-balon-suelto-llegar-antes"],
      duracionSegundos: 13,
      queVer: "El atacante gana la espalda de su defensor y se planta en diagonal; el portero sale, se lanza abajo cerrando el primer palo y desvía. La repetición del final lo muestra de frente.",
      bytes: 1260396,
      sha256: "97a38afc02cca9eafc936aa89dd83ba33475af3f86938d0346ddf12c3676902e",
    },
    VTV_07_11,
  ),
  vtv(
    "futsal-sistema-1-1-2-1-cierre",
    {
      titulo: "Sistema 1-1-2-1 (el 3-1 contando al portero): el cierre o líbero",
      ejercicios: ["rot-31-pivot-llegada"],
      duracionSegundos: 5,
      queVer: "La lámina del sistema: portero, cierre (líbero) por detrás, dos alas y el pívot, con las líneas de apoyo, desmarque y amplitud. Es una imagen fija: páusala para leerla.",
      bytes: 228590,
      sha256: "675163ab1628cee03b9aa216064ee5e034da424062ca2ea160ad4b37995eece1",
    },
    VTV_07_11,
  ),
);
