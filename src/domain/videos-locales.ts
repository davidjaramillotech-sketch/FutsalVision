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
