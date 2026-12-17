/**
 * Manifiesto audiovisual de la biblioteca (lotes 90–91). Datos del código: no se guardan ni viajan en las copias.
 *
 * Tres modalidades, y la app las distingue siempre:
 * - `insercion`: el reproductor oficial de la plataforma (YouTube, dominio sin cookies), cargado SOLO cuando la persona
 *   lo pide. Necesita conexión. El archivo no se descarga, no se copia y no se guarda para verlo sin conexión.
 * - `enlace`: solo un enlace a la página original (FIFA Training Centre, The FA y TikTok, lote 109).
 * - `local`: un archivo alojado por la app (`public/media`). Solo con una licencia o autorización que permita copiarlo y
 *   distribuirlo (lote 120: Wikimedia Commons, con licencias libres; ver `videos-locales.ts`). Se reproduce dentro de la
 *   app y se puede guardar para verlo sin conexión.
 *
 * Qué está verificado de cada recurso: que existe, quién lo publica (nombre y dirección del canal) y que su autor
 * permite insertarlo (el servicio oEmbed de YouTube responde 200; responde 401 cuando el autor desactiva la inserción),
 * en la fecha indicada. Lo que NO: la calidad técnica de cada gesto. Los vídeos de divulgación se estudiaron por su
 * transcripción (ver `fuentes.ts`) y las imágenes no las ha revisado nadie del proyecto: por eso la ficha dice que el
 * vídeo trata el tema y no que sea la demostración validada del ejercicio.
 */

import { VIDEOS_LOCALES } from "./videos-locales";

export type EstadoVideo = "verificado" | "pendiente" | "descartado" | "integrado" | "no-disponible";
export type ModalidadVideo = "insercion" | "enlace" | "local";
/**
 * `exacta`: muestra este mismo ejercicio (demostración exacta). `tema`: trata el gesto o la idea, con otros montajes
 * (demostración parcial). `ejemplo` (lote 122): una jugada de partido que solo sirve como ejemplo táctico; no enseña el
 * ejercicio paso a paso.
 */
export type Correspondencia = "exacta" | "tema" | "ejemplo";

/** Lote 122: cómo se presenta cada correspondencia en la tarjeta. */
export const NOMBRE_CORRESPONDENCIA: Record<Correspondencia, string> = {
  exacta: "Demostración exacta",
  tema: "Demostración parcial: trata el mismo gesto o idea",
  ejemplo: "Ejemplo táctico de partido: no es una demostración del ejercicio",
};
/**
 * Dónde está publicado. Lote 109: además de YouTube y FIFA, The FA (federación inglesa, su web «The Boot Room», con
 * vídeos de Vimeo que solo se reproducen en su web) y TikTok.
 */
export type PlataformaVideo = "youtube" | "fifa-training-centre" | "the-fa" | "tiktok" | "propia" | "wikimedia-commons";

/** Nombre de la plataforma tal y como lo ve la persona en la tarjeta («Ver en …»). */
export const NOMBRE_PLATAFORMA: Record<PlataformaVideo, string> = {
  youtube: "YouTube",
  "fifa-training-centre": "FIFA Training Centre",
  "the-fa": "The FA",
  tiktok: "TikTok",
  propia: "Futsal Vision",
  "wikimedia-commons": "Wikimedia Commons",
};

/**
 * Lote 120: archivo de vídeo alojado por la app (modalidad `local`). Tamaño y huella SHA-256 los comprueba
 * `videos-locales.test.ts` contra el archivo real, y `videos-guardados.ts` antes de guardarlo en el dispositivo.
 */
export interface ArchivoVideo {
  /** Ruta pública: `/media/<nombre>.mp4`. */
  ruta: string;
  bytes: number;
  sha256: string;
  tipo: "video/mp4" | "video/webm";
  ancho: number;
  alto: number;
  /** Imagen fija (primer fotograma útil) para no descargar el vídeo hasta que se pide. */
  poster?: string;
  /** Subtítulos WebVTT en español (los clips no tienen narración: describen el sonido). */
  subtitulos?: string;
  /** Si el archivo tiene sonido (sin él, el reproductor no ofrece volumen). */
  audio: boolean;
}

export interface RecursoVideo {
  id: string;
  /** Ejercicios de la biblioteca a los que acompaña. */
  ejercicios: string[];
  /** Jugadas de la cancha a las que acompaña (lote 99): el mismo registro se reutiliza, sin duplicar la procedencia. */
  jugadas?: string[];
  /** Título en español para la ficha (traducido si el original está en otro idioma). */
  titulo: string;
  /**
   * Título exacto en la plataforma (según oEmbed), el que se usa en la atribución. En TikTok, que no tiene títulos, el
   * comienzo de la descripción que escribió su autor.
   */
  tituloOriginal: string;
  /** Quién lo publica, tal y como figura en la plataforma (el nombre del canal según oEmbed). */
  autor: string;
  canal: string;
  urlCanal: string;
  url: string;
  plataforma: PlataformaVideo;
  /** Identificador del vídeo en la plataforma (YouTube: 11 caracteres). */
  idPlataforma?: string;
  idioma: "es" | "en" | "pt";
  /** Solo si se conoce (en los enlaces a páginas con varios vídeos, no). */
  duracionSegundos?: number;
  licencia: string;
  /** Qué demuestra que se puede usar como se usa. */
  evidenciaPermiso: string;
  /** Fecha de la última comprobación (aaaa-mm-dd). */
  verificado: string;
  modalidad: ModalidadVideo;
  atribucion: string;
  restricciones: string[];
  estado: EstadoVideo;
  correspondencia: Correspondencia;
  /** Qué mirar en el vídeo, en una frase. */
  queVer: string;
  /** Fuente de `fuentes.ts` cuando el vídeo ya se citaba como fuente. */
  fuente?: string;
  /**
   * Lote 109: publicación de una red social (TikTok). Su enlace puede dejar de funcionar sin aviso: la autora o el autor
   * puede borrarla u ocultarla, y la plataforma puede pedir sesión o no mostrarla en algunos países.
   */
  puedeCaducar?: boolean;
  /** Lote 120: solo en la modalidad `local`. */
  archivo?: ArchivoVideo;
  /** Dirección de la licencia (en los vídeos con licencia libre). */
  licenciaUrl?: string;
  /** Qué se ha cambiado respecto al original (recorte, conversión), como pide la licencia. */
  modificacion?: string;
  /**
   * Lote 122: segundo del vídeo original donde empieza lo que interesa (programas largos). El reproductor oficial
   * empieza ahí y el enlace también.
   */
  inicioSegundos?: number;
  /** Lote 122: qué no muestra o qué hay que tener en cuenta como demostración (solo cuando se ha comprobado). */
  limitaciones?: string;
  /**
   * Lote 122: fichas de la guía táctica (`guia-*.ts`: sistemas, posiciones, balón parado) a las que acompaña cuando no
   * hay un ejercicio que lo practique (por ejemplo, el lanzamiento desde 10 metros).
   */
  guias?: string[];
  /**
   * Lote 124: el titular bloquea la reproducción insertada (por ejemplo, «Este video tiene contenido de FIFA, quien
   * bloqueó su reproducción en este sitio web o en esta aplicación»). Comprobado cargando el reproductor oficial dentro de
   * la app (`scripts/video/comprobar-insercion.mjs`). El recurso pasa a ser un enlace: se abre en YouTube.
   */
  bloqueoInsercion?: string;
  /**
   * Lote 126: id de la autorización expresa del titular (`autorizaciones.ts`) cuando un vídeo local se aloja con su
   * permiso y no por una licencia libre. Solo vale si esa autorización cubre este vídeo (lo vigila una prueba).
   */
  autorizacion?: string;
}

/**
 * Última comprobación de todo el manifiesto (oEmbed, inserción permitida y páginas de FIFA con 200). Lote 113: los 140
 * recursos (111 de YouTube y 29 enlaces) se volvieron a comprobar el 2026-12-14, todos disponibles. Lote 110: los 87
 * recursos anteriores se volvieron a comprobar el 2026-12-13 (todos disponibles, con la misma duración). Lote 109: los 66
 * recursos anteriores se volvieron a comprobar el 2026-12-11 (todos disponibles) junto con los nuevos.
 */
const HOY = "2026-12-14";
const LICENCIA_YT = "Licencia estándar de YouTube (todos los derechos reservados por su autor)";
const PERMISO_YT =
  "Las Condiciones de Servicio de YouTube permiten mostrar el vídeo con su reproductor insertado cuando el autor no lo ha desactivado; el servicio oEmbed de YouTube respondió 200 (inserción permitida) en la fecha de verificación.";
const RESTRICCIONES_YT = [
  "No descargar, copiar, recortar ni alojar el archivo.",
  "Solo con el reproductor oficial; se reproduce con conexión.",
  "Si el autor lo retira o desactiva la inserción, deja de verse.",
];

function youtube(
  id: string,
  datos: Pick<RecursoVideo, "ejercicios" | "jugadas" | "titulo" | "tituloOriginal" | "autor" | "idioma" | "duracionSegundos" | "correspondencia" | "queVer" | "inicioSegundos" | "limitaciones" | "guias"> & {
    canal: string;
    urlCanal: string;
    fuente?: string;
  },
): RecursoVideo {
  // Lote 122: varios fragmentos del mismo programa son recursos distintos (id con el segundo de inicio).
  const inicio = datos.inicioSegundos;
  return {
    id: inicio ? `yt-${id}-${inicio}` : `yt-${id}`,
    plataforma: "youtube",
    idPlataforma: id,
    url: `https://www.youtube.com/watch?v=${id}${inicio ? `&t=${inicio}s` : ""}`,
    licencia: LICENCIA_YT,
    evidenciaPermiso: PERMISO_YT,
    verificado: HOY,
    modalidad: "insercion",
    atribucion: `«${datos.tituloOriginal}», ${datos.canal} (YouTube).`,
    restricciones: RESTRICCIONES_YT,
    estado: "integrado",
    ...datos,
  };
}

const CASA = { autor: "Fútbol-Sala: La casa del entrenador", canal: "Fútbol-Sala: La casa del entrenador", urlCanal: "https://www.youtube.com/@lacasadelentrenadorfs" } as const;
const FT = { autor: "Futsal Training", canal: "Futsal Training", urlCanal: "https://www.youtube.com/@FutsalTraining" } as const;
const FIFA = { autor: "FIFA", canal: "FIFA", urlCanal: "https://www.youtube.com/@fifa" } as const;

/** Programa de calentamiento y prevención «11+» (FIFA), publicado por FIFA en su canal oficial. */
const ONCE_MAS = "«11+» (FIFA): programa de calentamiento para prevenir lesiones";

export const VIDEOS: RecursoVideo[] = [
  // --- Vídeos de divulgación que ya eran fuentes (transcripción leída; imágenes no revisadas) ---
  youtube("OtsdH11G5gw", {
    tituloOriginal: "Cómo Entrenar la Velocidad en Fútbol Sala | Conceptos + 5 Ejercicios con Balón",
    ...CASA,
    titulo: "Cómo entrenar la velocidad en fútbol sala: conceptos y 5 ejercicios con balón",
    ejercicios: ["vel-duelo-balon-lanzado"],
    idioma: "es",
    duracionSegundos: 532,
    correspondencia: "tema",
    queVer: "Cómo se plantea la velocidad con balón y decisión, no solo correr.",
    fuente: "S33",
  }),
  youtube("IakY8aoNjWc", {
    tituloOriginal: "5 tareas para entrenar el 3vs2 en fútbol sala | Superioridades y transiciones desde el juego",
    ...CASA,
    titulo: "5 tareas para entrenar el 3 contra 2 en fútbol sala",
    ejercicios: ["jue-3v3-cambio-al-fallo"],
    idioma: "es",
    duracionSegundos: 485,
    correspondencia: "tema",
    queVer: "Superioridades y transiciones que nacen del propio juego.",
    fuente: "S34",
  }),
  youtube("8X5j57YHPSw", {
    tituloOriginal: "Cómo REGATEAR en FUTBOL SALA",
    autor: "DT Gabriel Villalba",
    canal: "DT Gabriel Villalba",
    urlCanal: "https://www.youtube.com/@DTGabrielVillalba",
    titulo: "Cómo regatear en fútbol sala",
    ejercicios: ["reg-pie-a-pie", "reg-frena-arranca-suela"],
    idioma: "es",
    duracionSegundos: 190,
    correspondencia: "tema",
    queVer: "El regate con la suela: frenar, cambiar de pie y arrancar.",
    fuente: "S35",
  }),
  youtube("g4DSicux4jA", {
    tituloOriginal: "Coberturas en Fútbol Sala: Conceptos y Ejercicios para Mejorar en Defensa",
    ...CASA,
    titulo: "Coberturas en fútbol sala: conceptos y ejercicios para mejorar en defensa",
    ejercicios: ["def-2v2-porterias-diagonales"],
    idioma: "es",
    duracionSegundos: 213,
    correspondencia: "tema",
    queVer: "Dónde se coloca quien cubre y cuándo salta al balón.",
    fuente: "S36",
  }),
  youtube("7A6gm2_IQxQ", {
    tituloOriginal: "5 EJERCICIOS para mejorar la defensa en fútbol sala | Crea tu modelo defensivo",
    ...CASA,
    titulo: "5 ejercicios para mejorar la defensa en fútbol sala",
    ejercicios: ["def-1v1-apoyo-diagonal"],
    idioma: "es",
    duracionSegundos: 482,
    correspondencia: "tema",
    queVer: "Ejercicios de defensa con apoyo y coberturas, de menos a más jugadores.",
    fuente: "S37",
  }),
  youtube("iknsNTGAy7g", {
    tituloOriginal: "¿Cómo Funciona la Defensa Individual en Fútbol-Sala? Conceptos y Ejercicios",
    ...CASA,
    titulo: "¿Cómo funciona la defensa individual en fútbol sala? Conceptos y ejercicios",
    ejercicios: ["jue-apoyo-devuelve-al-pasador"],
    idioma: "es",
    duracionSegundos: 308,
    correspondencia: "tema",
    queVer: "Qué pide la defensa individual y cómo se ataca con apoyos.",
    fuente: "S38",
  }),
  youtube("ImgBM-YKtVQ", {
    tituloOriginal: "Presión Alta en Fútbol Sala: Las 2 Claves para Robar en Campo Rival",
    ...CASA,
    titulo: "Presión alta en fútbol sala: las 2 claves para robar en campo rival",
    ejercicios: ["def-salto-cambio-par", "def-presion-senal-pase-lento"],
    idioma: "es",
    duracionSegundos: 491,
    correspondencia: "tema",
    queVer: "Las señales para saltar a presionar y cómo se ajusta el resto.",
    fuente: "S39",
  }),
  youtube("I2AZq3zbs5U", {
    tituloOriginal: "Fintas en Fútbol Sala: Claves para Engañar y Superar a tu Rival",
    ...CASA,
    titulo: "Fintas en fútbol sala: claves para engañar y superar a tu rival",
    ejercicios: ["hab-control-con-finta", "jue-amaga-y-pide"],
    idioma: "es",
    duracionSegundos: 435,
    correspondencia: "tema",
    queVer: "Fintas antes de recibir y con balón: amagar hacia un lado y salir por el otro.",
    fuente: "S40",
  }),
  youtube("4fHDFZrqnn4", {
    tituloOriginal: "Técnicas del portero de Futsal: el \"pasito\"",
    autor: "Análisis Portero Futsal",
    canal: "Análisis Portero Futsal",
    urlCanal: "https://www.youtube.com/@analisisporterofutsal3375",
    titulo: "Técnicas del portero de futsal: el «pasito»",
    ejercicios: ["por-pasito-antes-del-tiro"],
    idioma: "es",
    duracionSegundos: 475,
    correspondencia: "tema",
    queVer: "El pequeño ajuste del portero justo antes del tiro.",
    fuente: "S41",
  }),
  youtube("3tnBwiZ41vg", {
    tituloOriginal: "4 dicas de treinos para melhorar o passe e controle do goleiro de futsal #goleiro #futsal",
    autor: "Filó Futsal",
    canal: "Filó Futsal",
    urlCanal: "https://www.youtube.com/@FiloFutsal",
    titulo: "4 consejos de entrenamiento para mejorar el pase y el control del portero de futsal",
    ejercicios: ["por-pisar-cambiar-pie"],
    idioma: "pt",
    duracionSegundos: 566,
    correspondencia: "tema",
    queVer: "El juego con los pies del portero: controlar, pisar y pasar (en portugués).",
    fuente: "S42",
  }),
  youtube("h88qrSc-M-Y", {
    tituloOriginal: "▶️​ Como MEJORAR tu TECNICA de DISPARO en FUTBOL SALA - ✅​5 EJERCICIOS",
    ...FT,
    titulo: "Cómo mejorar tu técnica de disparo en fútbol sala: 5 ejercicios",
    ejercicios: ["tiro-pase-atras-suela", "tiro-banda-corte-centro", "fin-potencia-empeine"],
    idioma: "es",
    duracionSegundos: 308,
    correspondencia: "tema",
    queVer: "Ejercicios de tiro tras control y conducción.",
    fuente: "S43",
  }),
  youtube("QX-BD29oo0U", {
    tituloOriginal: "Futsal: Ejercicio 3c2+repliegue para entrenar las transiciones",
    ...CASA,
    titulo: "Futsal: ejercicio 3 contra 2 más repliegue para entrenar las transiciones",
    ejercicios: ["def-3v2-tercero-toca-poste"],
    idioma: "es",
    duracionSegundos: 76,
    correspondencia: "tema",
    queVer: "Atacar en superioridad y, al acabar, replegar.",
    fuente: "S44",
  }),
  youtube("PuG-Ffhc-yM", {
    tituloOriginal: "Futsal Toe Poke Tutorial + 3 Drills to Improve Your Shot!",
    autor: "André Caro Futsal",
    canal: "André Caro Futsal",
    urlCanal: "https://www.youtube.com/@andrecarofutsal",
    titulo: "Tutorial del tiro de puntera en futsal y 3 ejercicios",
    ejercicios: ["tiro-puntera-tres-pasos"],
    idioma: "en",
    duracionSegundos: 214,
    correspondencia: "tema",
    queVer: "El golpeo de puntera: apoyo, contacto y por qué sorprende al portero (en inglés).",
    fuente: "S45",
  }),
  youtube("go_AoQ8eADk", {
    tituloOriginal: "SAQUES DE FUTSAL- EXPLICACIÓN DE ENZO ZORRILLA",
    autor: "Arcomania",
    canal: "Arcomania",
    urlCanal: "https://www.youtube.com/@ArcoMania-15",
    titulo: "Saques de futsal: explicación de Enzo Zorrilla",
    ejercicios: ["por-saque-segun-distancia"],
    idioma: "es",
    duracionSegundos: 156,
    correspondencia: "tema",
    queVer: "Qué saque elige el portero según la distancia del compañero.",
    fuente: "S46",
  }),
  youtube("QpLZ2VbBN0o", {
    tituloOriginal: "▶️ 7 EJERCICIOS de PASES y CONTROLES ORIENTADOS para futsal base | Futbol sala benjamín, alevín...",
    ...FT,
    titulo: "7 ejercicios de pases y controles orientados para futsal base",
    ejercicios: ["pas-pared-balon-pisado"],
    idioma: "es",
    duracionSegundos: 358,
    correspondencia: "tema",
    queVer: "Pases y controles orientados en parejas y grupos pequeños.",
    fuente: "S47",
  }),

  // --- Programa «11+» de FIFA (canal oficial): movimiento real de ejercicios de fuerza, saltos y carrera ---
  youtube("ijlZzNkgUSA", {
    tituloOriginal: "The \"11+\" Warm-up: Part 11c",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 11c (sentadilla a una pierna)`,
    ejercicios: ["fue-sentadilla-bulgara"],
    idioma: "en",
    duracionSegundos: 129,
    correspondencia: "tema",
    queVer: "La rodilla sobre el pie y la cadera estable al bajar sobre una pierna.",
  }),
  youtube("MY-IC4ptlhU", {
    tituloOriginal: "The \"11+\" Warm-up: Part 12a",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 12a (saltos verticales)`,
    ejercicios: ["fis-prevencion-aterrizajes"],
    idioma: "en",
    duracionSegundos: 129,
    correspondencia: "tema",
    queVer: "Aterrizar suave, con las rodillas alineadas y sin que se vayan hacia dentro.",
  }),
  youtube("mFpOPRUohgA", {
    tituloOriginal: "The \"11+\" Warm-up: Part 15",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 15 (apoyo y cambio de dirección)`,
    ejercicios: ["fis-prevencion-aterrizajes"],
    idioma: "en",
    duracionSegundos: 83,
    correspondencia: "tema",
    queVer: "Frenar y cambiar de dirección con la rodilla alineada sobre el pie de apoyo.",
  }),
  youtube("1FTBApO6WWI", {
    tituloOriginal: "The \"11+\" Warm-up: Part 14",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 14 (zancadas largas)`,
    ejercicios: ["fis-potencia-saltos-horizontales"],
    idioma: "en",
    duracionSegundos: 77,
    correspondencia: "tema",
    queVer: "Impulso horizontal y aterrizaje controlado sobre la pierna de apoyo.",
  }),
  youtube("gf-XEapqXPU", {
    tituloOriginal: "The \"11+\" Warm-up: Part 7a",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 7a (plancha frontal)`,
    ejercicios: ["fis-core-planchas"],
    idioma: "en",
    duracionSegundos: 128,
    correspondencia: "tema",
    queVer: "El cuerpo en línea recta de la cabeza a los pies, sin hundir ni levantar la cadera.",
  }),
  youtube("U4qn6CHzZ2Q", {
    tituloOriginal: "The \"11+\" Warm-up: Part 8a",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 8a (plancha lateral)`,
    ejercicios: ["fis-core-planchas"],
    idioma: "en",
    duracionSegundos: 132,
    correspondencia: "tema",
    queVer: "Plancha de lado con la cadera alta y el hombro encima del codo.",
  }),
  youtube("rfZ-i7erbaY", {
    tituloOriginal: "The \"11+\" Warm-up: Part 9a",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 9a (isquiotibiales: nivel inicial)`,
    ejercicios: ["fis-prevencion-nordico"],
    idioma: "en",
    duracionSegundos: 132,
    correspondencia: "tema",
    queVer: "Bajar el tronco recto y despacio, frenando con la parte de atrás de los muslos.",
  }),
  youtube("oN15EId6A3U", {
    tituloOriginal: "The \"11+\" Warm-up: Part 10a",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 10a (equilibrio a una pierna con el balón)`,
    ejercicios: ["fis-equilibrio-unipodal"],
    idioma: "en",
    duracionSegundos: 138,
    correspondencia: "tema",
    queVer: "La rodilla ligeramente flexionada y alineada con el pie mientras mantienes el equilibrio.",
  }),
  youtube("V76W_0EaKcg", {
    tituloOriginal: "The \"11+\" Warm-up: Part 12b",
    ...FIFA,
    titulo: `${ONCE_MAS}, parte 12b (saltos laterales)`,
    ejercicios: ["fis-pliometria-laterales"],
    idioma: "en",
    duracionSegundos: 136,
    correspondencia: "tema",
    queVer: "Aterrizar suave sobre la otra pierna, con la rodilla sobre el pie y sin que se vaya hacia dentro.",
  }),
];

/**
 * Lote 98: vídeos del FIFA Training Centre. Su reproductor no se puede insertar, así que solo se ENLAZA la página
 * oficial: enlazar no reproduce ni copia el contenido. Comprobado: cada página responde 200 y contiene módulos de vídeo
 * (6 tutoriales en la de técnicas; 2 vídeos en cada sesión de Antonio García). Las imágenes no se han visto.
 */
const FTC = { autor: "FIFA Training Centre", canal: "FIFA Training Centre", urlCanal: "https://www.fifatrainingcentre.com/en/practice/futsal.php" } as const;
const PERMISO_ENLACE =
  "Solo se enlaza la página oficial, que se abre en la web de FIFA: enlazar no reproduce, copia ni almacena el vídeo. La página respondió 200 y contenía módulos de vídeo en la fecha de verificación.";

function enlaceFifa(
  ruta: string,
  datos: Pick<RecursoVideo, "ejercicios" | "titulo" | "tituloOriginal" | "queVer"> & { fuente?: string; jugadas?: string[] },
): RecursoVideo {
  return {
    id: `ftc-${ruta.split("/").at(-1)!.replace(/\.php$/, "")}`,
    ...FTC,
    plataforma: "fifa-training-centre",
    url: `https://www.fifatrainingcentre.com/en/practice/futsal/${ruta}`,
    idioma: "en",
    licencia: "Contenido de FIFA (todos los derechos reservados)",
    evidenciaPermiso: PERMISO_ENLACE,
    verificado: HOY,
    modalidad: "enlace",
    atribucion: `«${datos.tituloOriginal}», FIFA Training Centre.`,
    restricciones: ["Solo enlace: no insertar, descargar ni copiar.", "Se ve en la web de FIFA, con conexión; la web puede pedir registro."],
    estado: "integrado",
    correspondencia: "tema",
    ...datos,
  };
}

VIDEOS.push(
  enlaceFifa("gk-skills/goalkeeper-techniques.php", {
    tituloOriginal: "Goalkeeper techniques",
    titulo: "Técnicas del portero de futsal: 6 tutoriales (desplazamientos, blocaje, saques…)",
    ejercicios: ["por-desplazamientos", "por-arco-posicion", "por-salir-volver", "por-blocaje", "por-saque-mano"],
    queVer: "Los tutoriales «Defensive movements» (desplazarse), «Catching» (blocar) y «Throwing» (sacar con la mano).",
  }),
  enlaceFifa("block-6/defending-the-edge-of-the-penalty-area.php", {
    tituloOriginal: "Defending the edge of the penalty area",
    titulo: "Defender el borde del área (sesión de porteros de FIFA)",
    ejercicios: ["por-borde-area-tres-segundos"],
    queVer: "La sesión oficial en la que se basa este ejercicio: 1 contra 1 en la «zona 3», sobre todo por fuera.",
    fuente: "S53",
  }),
  enlaceFifa("block-6/defending-from-the-goal-line.php", {
    tituloOriginal: "Defending from the goal-line",
    titulo: "Defender desde la línea de meta (sesión de porteros de FIFA)",
    ejercicios: ["por-linea-meta-dos-opciones"],
    queVer: "La sesión oficial en la que se basa este ejercicio: tiro o llegada al segundo palo en la «zona 1».",
    fuente: "S54",
  }),
  enlaceFifa("block-6/defending-mid-range-shots.php", {
    tituloOriginal: "Defending mid-range shots",
    titulo: "Defender tiros de media distancia (sesión de porteros de FIFA)",
    ejercicios: ["por-leer-primer-toque-media-distancia"],
    queVer: "La sesión oficial en la que se basa este ejercicio: leer el primer toque antes del tiro.",
    fuente: "S55",
  }),
  enlaceFifa("block-6/saving-frontal-shots.php", {
    tituloOriginal: "Saving frontal shots",
    titulo: "Parar tiros frontales y desviar a banda (sesión de porteros de FIFA)",
    ejercicios: ["por-desvio-banda"],
    queVer: "La colocación respecto a la línea de meta y desviar el balón hacia fuera, no al centro.",
  }),
  enlaceFifa("block-6/blocking-and-continuing-play.php", {
    tituloOriginal: "Blocking and continuing play",
    titulo: "Blocar y seguir jugando (sesión de porteros de FIFA)",
    ejercicios: ["por-blocar-sacar"],
    queVer: "Tras atrapar, poner el balón en juego rápido para el contraataque.",
  }),
);

// Lote 99: técnica individual y sistemas (sesiones oficiales en las que se basan ejercicios y jugadas de la app).
VIDEOS.push(
  enlaceFifa("block-1/control-under-pressure.php", {
    tituloOriginal: "#01 Control under pressure",
    titulo: "Control bajo presión (sesión de FIFA)",
    ejercicios: ["tec-mirar-antes", "tec-posesion-dos-toques", "pas-triangulo-mirar", "tec-control-suelo-pared"],
    queVer: "La sesión oficial de la que salen estos ejercicios: mirar antes de recibir y controlar con la planta o el interior para proteger el balón.",
    fuente: "S25",
  }),
  enlaceFifa("block-1/dribbling-to-beat-an-opponent.php", {
    tituloOriginal: "#04 Dribbling to beat an opponent",
    titulo: "Regatear para superar a un rival (sesión de FIFA)",
    ejercicios: ["reg-2v2-calle"],
    queVer: "La sesión oficial en la que se basa este ejercicio: cuándo y dónde encarar.",
    fuente: "S26",
  }),
  enlaceFifa("block-1/passing-to-progress-play.php", {
    tituloOriginal: "#03 Passing to progress play",
    titulo: "Pasar para avanzar (sesión de FIFA)",
    ejercicios: ["pas-progresar-zonas"],
    queVer: "La sesión oficial en la que se basa este ejercicio: pases que hacen avanzar al equipo.",
    fuente: "S27",
  }),
  enlaceFifa("block-1/shooting-in-tight-spaces.php", {
    tituloOriginal: "#07 Shooting in tight spaces",
    titulo: "Tirar en espacios reducidos (sesión de FIFA)",
    ejercicios: ["tiro-juego-zonas"],
    queVer: "La sesión oficial en la que se basa este ejercicio: tiro rápido con poco espacio.",
    fuente: "S28",
  }),
  enlaceFifa("block-5/1-3-system-space-and-verticality.php", {
    tituloOriginal: "1-3 system: Space and verticality",
    titulo: "Sistema 1-3: espacio y verticalidad (sesión de FIFA)",
    ejercicios: ["jue-1-3-dos-balones"],
    queVer: "La sesión oficial en la que se basa este ejercicio.",
    fuente: "S30",
  }),
  enlaceFifa("block-5/3-1-system-role-of-the-pivot.php", {
    tituloOriginal: "3-1 system: Role of the pivot",
    titulo: "Sistema 3-1: el papel del pívot (sesión de FIFA)",
    ejercicios: [],
    jugadas: ["pivot-girar-y-tirar", "sistema-31"],
    queVer: "La sesión oficial que inspira la jugada del pívot: proteger, girar o descargar.",
    fuente: "S31",
  }),
);

/**
 * Lote 107: táctica ofensiva y defensiva, portero-jugador, estrategia y la cruz del portero. Comprobado el 2026-12-10 para
 * cada vídeo: oEmbed 200, la página pública dice `playableInEmbed: true` y estado OK, y su duración. Lo que dice cada
 * «Qué mirar» sale del título y de la descripción que publica el autor (capítulos incluidos); las imágenes no las ha
 * revisado nadie del proyecto. Descartados en esta búsqueda: «Cómo entrenar la defensa en zona» (Acadef Fútbol: no
 * consta que sea fútbol sala), una jugada de 6 s sin explicación y dos vídeos que repetían un tema ya cubierto.
 */
const DIA_107 = HOY; // Comprobados el 2026-12-10 y de nuevo, con todo el manifiesto, el 2026-12-11 (lote 109) y el 2026-12-13 (lote 110).
const CABEZAS = { autor: "Carlos Cabezas Futsal", canal: "Carlos Cabezas Futsal", urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal" } as const;
const lote107 = (v: RecursoVideo): RecursoVideo => ({ ...v, verificado: DIA_107 });

VIDEOS.push(
  ...[
    youtube("_lMLsPmJK8I", {
      tituloOriginal: "Sistema 4-0 en Fútbol Sala: Conceptos, Movimientos y Ejercicios",
      ...CASA,
      titulo: "Sistema 4-0 en fútbol sala: conceptos, movimientos y ejercicios",
      ejercicios: ["tac-rotacion-40"],
      jugadas: ["rotacion-40"],
      idioma: "es",
      duracionSegundos: 646,
      correspondencia: "tema",
      queVer: "Los cuatro en línea sin pívot fijo: quién rota, hacia dónde y qué espacio deja libre cada movimiento.",
    }),
    youtube("wUsc-6OzD_s", {
      tituloOriginal: "Sistema 4-0 en Futsal: 3 tareas para atraer la defensa y atacar espacios",
      ...CASA,
      titulo: "Sistema 4-0: tres tareas para atraer a la defensa y atacar espacios",
      ejercicios: ["tac-rotacion-40", "tac-paralela-diagonal"],
      jugadas: ["paralela-diagonal"],
      idioma: "es",
      duracionSegundos: 301,
      correspondencia: "tema",
      queVer: "Cómo un pase o una conducción atrae a un defensor y abre el espacio que aprovecha el compañero.",
    }),
    youtube("4_DEqdkRyBU", {
      tituloOriginal: "SISTEMAS de JUEGO en el FÚTBOL SALA - Cómo trabajarlos (4-0) (3-1)",
      ...FT,
      titulo: "Sistemas de juego en fútbol sala: cómo trabajar el 4-0 y el 3-1",
      ejercicios: ["tac-rotacion-40", "rot-31-pivot-llegada"],
      jugadas: ["sistema-31"],
      idioma: "es",
      duracionSegundos: 213,
      correspondencia: "tema",
      queVer: "La diferencia entre atacar sin pívot (4-0) y con pívot de referencia (3-1), y cómo se entrena cada uno.",
    }),
    youtube("GFUKYkf0qOs", {
      tituloOriginal: "APRENDE DEL SISTEMA 4-0 DE FÚTBOL SALA CON SU CREADOR  ZEGO",
      ...CABEZAS,
      titulo: "El sistema 4-0 explicado por Zego, su creador (charla)",
      ejercicios: [],
      jugadas: ["rotacion-40"],
      idioma: "es",
      duracionSegundos: 2054,
      correspondencia: "tema",
      queVer: "Formación avanzada: por qué nació el 4-0, sus ventajas y qué cualidades pide a los jugadores.",
    }),
    youtube("CTpRbKZD2Fc", {
      tituloOriginal: "Entrenamiento de fútbol sala - entrenando las dualidades",
      autor: "Damian Castells",
      canal: "Damian Castells",
      urlCanal: "https://www.youtube.com/@damiancastells7030",
      titulo: "Entrenar las dualidades: paralela, pared, diagonal y balón directo al pívot",
      ejercicios: ["tac-paralela-diagonal", "tac-pared"],
      jugadas: ["paralela-diagonal", "pared"],
      idioma: "es",
      duracionSegundos: 159,
      correspondencia: "tema",
      queVer: "Las cuatro opciones básicas del pasador encadenadas con finalización: paralela, pared, diagonal y pívot.",
    }),
    youtube("4TJWi3H28-E", {
      tituloOriginal: "Fútbol Sala: Ataque 5vs4 (Portero-Jugador) | Posiciones, Roles y Dibujos Iniciales",
      ...CASA,
      titulo: "Ataque 5 contra 4 con portero-jugador: posiciones, roles y dibujos iniciales",
      ejercicios: ["jue-portero-jugador"],
      jugadas: ["portero-jugador-5v4"],
      idioma: "es",
      duracionSegundos: 316,
      correspondencia: "tema",
      queVer: "Dónde se coloca cada uno al sacar al portero-jugador y qué papel tiene cada posición.",
    }),
    youtube("2CHvC-SobAI", {
      tituloOriginal: "Dominar el Bloqueo en Fútbol Sala: Tipos, Gestos y Ejercicios de Entrenamiento",
      ...CASA,
      titulo: "El bloqueo en fútbol sala: tipos, gestos y ejercicios",
      ejercicios: ["jue-salida-tres-pases-bloqueo"],
      jugadas: ["corner-bloqueo"],
      idioma: "es",
      duracionSegundos: 235,
      correspondencia: "tema",
      queVer: "Los tipos de bloqueo y el gesto: cuerpo estable, sin empujar, y la continuación del bloqueador.",
    }),
    youtube("Fm0g_NhTl_8", {
      tituloOriginal: "2 Ejercicios para Introducir el Entrenamiento del Bloqueo en Fútbol-Sala",
      ...CASA,
      titulo: "Dos ejercicios para empezar a entrenar el bloqueo",
      ejercicios: ["jue-salida-tres-pases-bloqueo"],
      idioma: "es",
      duracionSegundos: 125,
      correspondencia: "tema",
      queVer: "Una progresión sencilla, en espacio reducido, para que el bloqueo salga en el momento justo.",
    }),
    youtube("rqh5a1g360s", {
      tituloOriginal: "Fases del Ataque en Fútbol Sala | Apertura, Contrataque y Ataque Rápido con Ejercicios",
      ...CASA,
      titulo: "Fases del ataque: apertura, contraataque y ataque rápido",
      ejercicios: ["jue-salida-presion", "jue-3v2-finalizar"],
      jugadas: ["contraataque-3v2"],
      idioma: "es",
      duracionSegundos: 542,
      correspondencia: "tema",
      queVer: "Cómo iniciar la apertura con conducción, pase o regate, y cuándo los compañeros deben dar profundidad.",
    }),
    youtube("dkMhF1h_2so", {
      tituloOriginal: "Dominar el Juego con Pívot en Fútbol-Sala: 3 Tareas de Entrenamiento",
      ...CASA,
      titulo: "Jugar con pívot: tres tareas de entrenamiento",
      ejercicios: ["jue-pivot-apoyo", "piv-espaldas-descarga", "piv-girar-o-dejar"],
      jugadas: ["pivot-girar-y-tirar"],
      idioma: "es",
      duracionSegundos: 289,
      correspondencia: "tema",
      queVer: "Cómo se busca al pívot y qué hace al recibir de espaldas: proteger, girar o dejar de cara.",
    }),
    youtube("ol6fL3E1ePY", {
      tituloOriginal: "El Pívot en el sistema 3-1 de Futsal | Movimientos, lecturas y tareas de entrenamiento",
      ...CASA,
      titulo: "El pívot en el sistema 3-1: movimientos, lecturas y tareas",
      ejercicios: ["rot-31-pivot-llegada"],
      jugadas: ["sistema-31", "pivot-baja-y-ruptura"],
      idioma: "es",
      duracionSegundos: 505,
      correspondencia: "tema",
      queVer: "Los movimientos del pívot en el 3-1 (bajar, salir a banda, fijar) y qué lee antes de cada uno.",
    }),
    youtube("cAuaptIpn5U", {
      tituloOriginal: "Jugada de Saque de banda Fútbol Sala #1 - Aparición en banda | Futsal Strategy",
      ...FT,
      titulo: "Jugada de saque de banda: aparición en banda",
      ejercicios: ["jue-banda-pantalla", "bp-banda-atras-tiro"],
      idioma: "es",
      duracionSegundos: 164,
      correspondencia: "tema",
      queVer: "Una jugada de banda de dos pases: el movimiento que arrastra al defensor y la aparición del receptor.",
    }),
    // --- Defensa ---
    youtube("G6nv_P2iEFI", {
      tituloOriginal: "Cómo Defender el Sistema 4-0 en Fútbol Sala | 3 Claves + Tareas de Entrenamiento",
      ...CASA,
      titulo: "Cómo defender el sistema 4-0: tres claves y tareas",
      ejercicios: ["def-cambio-marca", "def-salto-cambio-par"],
      idioma: "es",
      duracionSegundos: 487,
      correspondencia: "tema",
      queVer: "Qué hace la defensa cuando el rival rota sin pívot: cambiar de marca a tiempo y no perseguir hacia atrás.",
    }),
    youtube("IpYqshZO7pU", {
      tituloOriginal: "Defensa individual en el fútbol sala. Premisas, pros, contras y cómo atacarla.",
      autor: "Jorge Palos",
      canal: "Jorge Palos",
      urlCanal: "https://www.youtube.com/@jorgepalosfsala",
      titulo: "Defensa individual: premisas, pros, contras y cómo atacarla",
      ejercicios: ["def-cambio-marca"],
      jugadas: ["marcaje-vaciar-y-entrar"],
      idioma: "es",
      duracionSegundos: 196,
      correspondencia: "tema",
      queVer: "Que defender individual no es solo seguir al par: coberturas permitidas, cambios y qué la hace vulnerable.",
    }),
    youtube("uNHRTGGDuu0", {
      tituloOriginal: "Defensa 2-1-1 (Defensa Y) en Fútbol Sala | Conceptos, Ajustes, Puntos Débiles y Ejercicios",
      ...CASA,
      titulo: "Defensa 2-1-1 (en Y): conceptos, ajustes y puntos débiles",
      ejercicios: ["def-basculacion", "def-cobertura-bloque"],
      jugadas: ["basculacion-bloque"],
      idioma: "es",
      duracionSegundos: 562,
      correspondencia: "tema",
      queVer: "Cómo se ajusta la defensa en Y según dónde está el balón y qué zonas quedan débiles.",
    }),
    youtube("5t2aouhu5LI", {
      tituloOriginal: "Entrenamiento de Fútbol Sala: 3 Tareas para Entrenar Transiciones, Repliegues y Finalización.",
      ...CASA,
      titulo: "Tres tareas para entrenar transiciones, repliegues y finalización",
      ejercicios: ["def-repliegue", "jue-transicion-oleadas"],
      jugadas: ["repliegue-3v2", "presion-superada-repliegue"],
      idioma: "es",
      duracionSegundos: 283,
      correspondencia: "tema",
      queVer: "Qué hace quien pierde el balón: volver por dentro y temporizar hasta que lleguen los compañeros.",
    }),
    youtube("mmGUQazSNkU", {
      tituloOriginal: "La Defensa del PIVOT en el FÚTBOL SALA - FORMACIÓN",
      ...CABEZAS,
      titulo: "La defensa del pívot (charla formativa de Sergio Gargelli)",
      ejercicios: ["def-pivot", "piv-def-marcar-espaldas", "piv-def-anticipar-cobertura"],
      idioma: "es",
      duracionSegundos: 2962,
      correspondencia: "tema",
      queVer: "Formación avanzada: las formas de defender al pívot (por delante, por detrás, con ayuda) según la situación.",
    }),
    // --- Técnica, 1 contra 1 y decisión: los huecos de las lecciones que no tenían ningún vídeo ---
    youtube("WlywDwvx6QI", {
      tituloOriginal: "Control orientado en fútbol sala: cómo recibir, percibir y superar la presión",
      ...CASA,
      titulo: "Control orientado: recibir, percibir y superar la presión",
      ejercicios: ["tec-control-orientado"],
      idioma: "es",
      duracionSegundos: 488,
      correspondencia: "tema",
      queVer: "Mirar antes de recibir, abrir el cuerpo para ver más campo y usar la planta y las dos piernas.",
    }),
    youtube("Fuddt_xH-7w", {
      tituloOriginal: "Futsal Entrenamiento: 2 Tareas para Entrenar el Control Orientado en Fútbol-Sala",
      ...CASA,
      titulo: "Dos tareas para entrenar el control orientado",
      ejercicios: ["tec-control-orientado"],
      idioma: "es",
      duracionSegundos: 102,
      correspondencia: "tema",
      queVer: "Un defensor tapa una salida y el control orientado lleva el balón por la otra, hacia portería.",
    }),
    youtube("1g4MOpuOOBc", {
      tituloOriginal: "Futsal: 2 Tareas 1c1 en espacio reducido",
      ...CASA,
      titulo: "Dos tareas de 1 contra 1 en espacio reducido",
      ejercicios: ["def-1v1-porteria", "def-perfil-desplazamientos"],
      jugadas: ["uno-v-uno-porteros"],
      idioma: "es",
      duracionSegundos: 93,
      correspondencia: "tema",
      queVer: "El defensor evita que lo desborden hacia la pierna buena del atacante; quien tira pasa a defender.",
    }),
    youtube("n2_mRDOcILQ", {
      tituloOriginal: "Domina el 1vs1 en fútbol sala | Regate, conducción y control con finta",
      ...CASA,
      titulo: "Domina el 1 contra 1: regate, conducción y control con finta",
      ejercicios: ["reg-1v1"],
      idioma: "es",
      duracionSegundos: 286,
      correspondencia: "tema",
      queVer: "Tres tareas que provocan el 1 contra 1 real: carriles exteriores, comodines y parejas numeradas.",
    }),
    youtube("sHHFagXQVsI", {
      tituloOriginal: "3 Ejercicios de Futsal para Mejorar Finalización en Segundo Palo",
      ...CASA,
      titulo: "Tres ejercicios para finalizar en el segundo palo",
      ejercicios: ["tiro-segundo-palo"],
      idioma: "es",
      duracionSegundos: 264,
      correspondencia: "tema",
      queVer: "Llegar al segundo palo a tiempo tras una dualidad y rematar, a ser posible a un toque.",
    }),
    youtube("aLcjjjcsOUk", {
      tituloOriginal: "MEJORA TOMA DECISIÓN de un JUGADOR de FÚTBOL SALA",
      ...CABEZAS,
      titulo: "Mejorar la toma de decisiones del jugador (ponencia de Lluís Bernat)",
      ejercicios: ["jue-2v2-porteros"],
      idioma: "es",
      duracionSegundos: 4137,
      correspondencia: "tema",
      queVer: "Formación avanzada: decisiones de jugadores analizadas en vídeo y ejercicios para entrenarlas.",
    }),
    // --- Técnica de base que la auditoría marcaba sin vídeo: conducción y protección ---
    youtube("qrL4luxCsdA", {
      tituloOriginal: "2 Ejercicios para Mejorar tu Conducción de Balón en Fútbol Sala",
      ...CASA,
      titulo: "Dos ejercicios para mejorar la conducción",
      ejercicios: ["hab-cambio-ritmo", "reg-zigzag"],
      idioma: "es",
      duracionSegundos: 201,
      correspondencia: "tema",
      queVer: "La conducción con el balón cerca y la cabeza levantada entre toque y toque.",
    }),
    youtube("jARlTstYBfs", {
      tituloOriginal: "TÉCNICA individual en el FÚTBOL SALA - Ejercicios analíticos",
      ...FT,
      titulo: "Técnica individual: ejercicios analíticos de conducción",
      ejercicios: ["hab-tecnica-cuadrado"],
      idioma: "es",
      duracionSegundos: 182,
      correspondencia: "tema",
      queVer: "Ejercicios sin oposición para automatizar la conducción antes de llevarla al juego.",
    }),
    youtube("f8Hlsn29LUY", {
      tituloOriginal: "CÓMO PROTEGER EL BALÓN EN FÚTBOL SALA ⚽️🔒(Usa tu cuerpo!)",
      autor: "Futsalife Tv",
      canal: "Futsalife Tv",
      urlCanal: "https://www.youtube.com/@futsalifetv",
      titulo: "Cómo proteger el balón usando el cuerpo",
      ejercicios: ["hab-proteccion-suela", "hab-proteccion-cono", "hab-proteccion-espaldas-puertas"],
      idioma: "es",
      duracionSegundos: 276,
      correspondencia: "tema",
      queVer: "El cuerpo entre el rival y el balón, y el balón en el pie más alejado.",
    }),
    youtube("DKWMASQzgkM", {
      tituloOriginal: "Futsal: Protecting/Shielding the ball as a Pivot",
      autor: "James Moore",
      canal: "James Moore",
      urlCanal: "https://www.youtube.com/@JamesMooreFutsal",
      titulo: "El pívot protege el balón de espaldas",
      ejercicios: ["piv-espaldas-descarga"],
      idioma: "en",
      duracionSegundos: 283,
      correspondencia: "tema",
      queVer: "Puntos técnicos, tácticos y defensivos de la protección del pívot (en inglés).",
    }),
    youtube("6qCnGP7pHAI", {
      tituloOriginal: "7 Pautas para Defender el 1vs1 en Fútbol Sala | Errores y Correcciones",
      ...CASA,
      titulo: "Siete pautas para defender el 1 contra 1: errores y correcciones",
      ejercicios: ["def-perfil-desplazamientos", "def-1v1-porteria", "def-temporizar-banda"],
      idioma: "es",
      duracionSegundos: 503,
      correspondencia: "tema",
      queVer: "Los principios del duelo defensivo y los errores típicos de quien queda superado, con su corrección.",
    }),
    youtube("9v55Hj7ZGow", {
      tituloOriginal: "¿Existe el Tercer Hombre en Fútbol Sala? Cómo Crear Ventajas y Superar Defensas",
      ...CASA,
      titulo: "El tercer hombre en fútbol sala: cómo crear ventajas",
      ejercicios: [],
      jugadas: ["tercer-hombre"],
      idioma: "es",
      duracionSegundos: 483,
      correspondencia: "tema",
      queVer: "Qué es el tercer hombre, cuándo aparece y cómo sirve para superar una defensa.",
    }),
    // --- Portero ---
    youtube("45AQkdPB6n4", {
      tituloOriginal: "Fundamentos del portero de Futsal: La Cruz",
      autor: "Análisis Portero Futsal",
      canal: "Análisis Portero Futsal",
      urlCanal: "https://www.youtube.com/@analisisporterofutsal3375",
      titulo: "Fundamentos del portero: la cruz",
      ejercicios: ["por-cruz"],
      jugadas: ["uno-contra-portero"],
      idioma: "es",
      duracionSegundos: 1447,
      correspondencia: "tema",
      queVer: "Según sus capítulos: ejemplos (1:54), análisis de la técnica (3:51) y cuándo usarla según la distancia (12:09).",
    }),
  ].map(lote107),
);

/**
 * Lote 109: otras plataformas. Se buscó en TikTok, Instagram, Facebook, YouTube (y Shorts), Vimeo, webs de clubes,
 * federaciones y academias; el informe con los descartados está en `docs/VIDEOS.md` §10. Comprobado el 2026-12-11:
 * - YouTube: oEmbed 200, `playableInEmbed: true`, estado OK y duración (como en el lote 107).
 * - The FA (federación inglesa): la página respondió 200 y contiene los vídeos; están en Vimeo con la inserción limitada a
 *   la web de The FA (el oEmbed de Vimeo devuelve `domain_status_code` 403), así que solo se enlaza la página.
 * - TikTok: la página pública de la publicación respondió con la publicación activa (`statusCode` 0, no privada),
 *   su autor, su fecha y su duración. El oEmbed de TikTok NO sirve para comprobarlo: responde 200 hasta con un id inventado.
 * Lo que dice cada «Qué mirar» sale de la descripción que publica el autor o de la página oficial; las imágenes no las ha
 * revisado nadie del proyecto. Todos son «tema».
 */
const LICENCIA_FA = "Contenido de The FA (todos los derechos reservados)";
const PERMISO_FA =
  "Solo se enlaza la página oficial de The FA: sus vídeos están en Vimeo con la inserción limitada a la web de la federación (fuera de ella Vimeo responde 403), así que no se insertan. Enlazar no reproduce, copia ni almacena el vídeo. La página respondió 200 y contenía los vídeos en la fecha de verificación.";

function enlaceFa(
  ruta: string,
  datos: Pick<RecursoVideo, "ejercicios" | "titulo" | "tituloOriginal" | "autor" | "queVer"> & { jugadas?: string[] },
): RecursoVideo {
  return {
    id: `fa-${ruta}`,
    canal: "The FA",
    urlCanal: "https://www.thefa.com/bootroom",
    plataforma: "the-fa",
    url: `https://www.thefa.com/bootroom/resources/coaching/${ruta}`,
    idioma: "en",
    licencia: LICENCIA_FA,
    evidenciaPermiso: PERMISO_FA,
    verificado: HOY,
    modalidad: "enlace",
    atribucion: `«${datos.tituloOriginal}», The FA (The Boot Room).`,
    restricciones: ["Solo enlace: no insertar, descargar ni copiar.", "Se ve en la web de The FA, con conexión."],
    estado: "integrado",
    correspondencia: "tema",
    ...datos,
  };
}

const LICENCIA_TT = "Condiciones de servicio de TikTok (todos los derechos reservados por su autor)";
const PERMISO_TT =
  "TikTok permite insertar sus publicaciones, pero la app solo las enlaza: su reproductor carga código de TikTok al abrir la tarjeta y no tiene un modo sin cookies como el de YouTube. Enlazar no copia ni aloja el vídeo. La página pública mostraba la publicación activa y no privada en la fecha de verificación.";

function tiktok(
  usuario: string,
  id: string,
  datos: Pick<RecursoVideo, "ejercicios" | "jugadas" | "titulo" | "tituloOriginal" | "autor" | "canal" | "idioma" | "duracionSegundos" | "queVer">,
): RecursoVideo {
  return {
    id: `tt-${id}`,
    plataforma: "tiktok",
    idPlataforma: id,
    url: `https://www.tiktok.com/@${usuario}/video/${id}`,
    urlCanal: `https://www.tiktok.com/@${usuario}`,
    licencia: LICENCIA_TT,
    evidenciaPermiso: PERMISO_TT,
    verificado: HOY,
    modalidad: "enlace",
    atribucion: `«${datos.tituloOriginal}», ${datos.canal} (TikTok).`,
    restricciones: [
      "Solo enlace: no insertar, descargar ni copiar.",
      "Se ve en TikTok, con conexión; puede pedir iniciar sesión.",
      "Publicación de una red social: puede dejar de estar disponible si su autor la borra u oculta.",
    ],
    estado: "integrado",
    correspondencia: "tema",
    puedeCaducar: true,
    ...datos,
  };
}

const VALLE = { autor: "Jose Antonio Valle", canal: "Jose Antonio Valle", urlCanal: "https://www.youtube.com/@VALLEGALLEGO" } as const;
const USYF = { autor: "US Youth Futsal y Senda Athletics (Keith Tozer)", canal: "Senda", urlCanal: "https://www.youtube.com/@SendaAthletics" } as const;
const CARO_TT = { autor: "André Caro", canal: "André Caro (@andrecarofutsal)" } as const;

VIDEOS.push(
  // --- YouTube, insertables: academias y federaciones que publican allí ---
  youtube("1LPbR9REAKA", {
    tituloOriginal: "Ejercicio de entrenamiento de porteros de fútbol sala nº 14",
    ...VALLE,
    titulo: "Portero: de palo a palo rodeando un cono para despejar",
    ejercicios: ["por-desplazamientos"],
    jugadas: ["portero-desplazamientos"],
    idioma: "es",
    duracionSegundos: 36,
    correspondencia: "tema",
    queVer: "Según la ficha que publica el autor: el portero va de palo a palo rodeando un cono para despejar los balones de dos colaboradores a 6 m.",
  }),
  youtube("tIqEmuQ0MfY", {
    tituloOriginal: "Ejercicio de entrenamiento de porteros de fútbol sala nº 9",
    ...VALLE,
    titulo: "Portero: dos porterías en L y cambiar de portería en cada lanzamiento",
    ejercicios: ["por-segundo-balon", "por-desplazamientos"],
    idioma: "es",
    duracionSegundos: 43,
    correspondencia: "tema",
    queVer: "Según la ficha del autor: posición base, orientación y velocidad para llegar colocado a la otra portería después de cada parada.",
  }),
  youtube("eVGw3O8Vm5o", {
    tituloOriginal: "Futsal Training Drill: Level 1 Futsal Moves",
    ...USYF,
    titulo: "Movimientos básicos del fútbol sala, nivel 1 (US Youth Futsal)",
    ejercicios: ["tec-toques", "reg-suela"],
    idioma: "en",
    duracionSegundos: 84,
    correspondencia: "tema",
    queVer: "Keith Tozer, seleccionador de futsal de EE. UU., dirige el nivel 1 de los movimientos básicos con balón; los niveles 2 y 3 están en el mismo canal.",
  }),
  youtube("7MiEKmKN8EQ", {
    tituloOriginal: "Futsal Training Drill: Level 1 Directional Sole Roll",
    ...USYF,
    titulo: "Rodar el balón con la suela hacia donde quieres ir, nivel 1 (US Youth Futsal)",
    ejercicios: ["reg-suela"],
    idioma: "en",
    duracionSegundos: 29,
    correspondencia: "tema",
    queVer: "El rodado de suela para llevar el balón hacia un lado, en su versión más sencilla, dirigido por Keith Tozer.",
  }),

  // --- The FA (federación inglesa): solo enlace a su web ---
  enlaceFa("futsal-goalkeeping-fundamentals", {
    tituloOriginal: "SESSION: Futsal - goalkeeping fundamentals",
    autor: "The FA (sesión de Tony Elliott)",
    titulo: "Fundamentos del portero de futsal: leer al atacante, bloquear y colocarse (The FA)",
    ejercicios: ["por-salida-1v1", "por-arco-posicion"],
    jugadas: ["uno-contra-portero"],
    queVer: "Según la página, en tres vídeos: formas de bloqueo y paradas con caída, leer el cuerpo del atacante, reaccionar a las señales y colocarse para defender la portería.",
  }),
  enlaceFa("futsal-goalkeeper-technical-warm-up", {
    tituloOriginal: "Futsal: goalkeeper technical warm up",
    autor: "The FA (sesión de Tony Elliott)",
    titulo: "Calentamiento técnico del portero: manos, desplazamientos y reacciones (The FA)",
    ejercicios: ["por-blocaje", "por-desplazamientos"],
    queVer: "Con dos porteros de la selección inglesa: repetición técnica dentro del calentamiento (blocaje, desplazamientos y reacciones), adaptable a cualquier nivel.",
  }),
  enlaceFa("futsal-goalkeeper-activation", {
    tituloOriginal: "Futsal: goalkeeper activation",
    autor: "The FA (sesión de Tony Elliott)",
    titulo: "Activación del portero: agilidad, equilibrio y coordinación (The FA)",
    ejercicios: ["por-desplazamientos"],
    queVer: "Actividades de movimiento con globos, petos y pelotas de tenis para la agilidad, el equilibrio y la coordinación del portero, de cualquier edad.",
  }),
  enlaceFa("futsal-press-or-cover", {
    tituloOriginal: "SESSION: Futsal - press or cover?",
    autor: "The FA (sesión de Mike Skubala)",
    titulo: "¿Presionar o cubrir? Defender decidiendo (seleccionador de Inglaterra, The FA)",
    ejercicios: ["def-cobertura-sombra", "def-interceptar-lineas", "def-presion-senal-pase-lento"],
    queVer: "Según la página: cuándo presionar rápido o lento, fijar las líneas defensivas y presionar las líneas de pase en lugar del balón. Con jugadores de la selección inglesa.",
  }),
  enlaceFa("futsal-defensive-techniques", {
    tituloOriginal: "SESSION: Futsal – defensive techniques",
    autor: "The FA (sesión de Luis de Barros)",
    titulo: "Defender en inferioridad 1 contra 2: presión, cobertura y equilibrio (The FA)",
    ejercicios: ["def-inferioridad-1v2", "def-inferioridad-con-portero", "tac-cobertura"],
    jugadas: ["cobertura-2v2"],
    queVer: "Con jugadores de base: perfil del cuerpo, cuándo interceptar y cómo cerrar el pase en el 1 contra 2; después, presión, cobertura y equilibrio entre tres.",
  }),
  enlaceFa("futsal-possession-and-counter-attacking", {
    tituloOriginal: "SESSION: Futsal - possession and counter-attacking",
    autor: "The FA (sesión de Julie Callaghan)",
    titulo: "Posesión y contraataque, en cuatro partes (The FA)",
    ejercicios: ["jue-4v3-superioridad", "jue-transicion-oleadas"],
    jugadas: ["robo-y-contraataque"],
    queVer: "Moverse para recibir, recibir para jugar hacia delante, crear superioridades y, al defender, cobertura y equilibrio.",
  }),
  enlaceFa("futsal-passing-receiving-and-combination-play", {
    tituloOriginal: "SESSION: Futsal - passing, receiving and combination play",
    autor: "The FA (sesión de Pete Sturgess)",
    titulo: "Pase, recepción y combinaciones con jugadores de 5 a 11 años (The FA)",
    // Sin `jue-4v4-condicionado`: llevaría esta sesión de pase a la lección «Gestionar el final», que es de reglamento.
    ejercicios: ["tec-pared-pases", "jue-2v2-apoyos-dos-toques"],
    queVer: "Calentamiento de pase y recepción, 2 contra 2 de pase preciso y posesión 4 contra 4: reaccionar a señales y combinar para abrir una defensa cerrada.",
  }),
  enlaceFa("linking-futsal-and-football", {
    tituloOriginal: "SESSION: Linking futsal and football",
    autor: "The FA (sesión de Ian Bateman)",
    titulo: "Crear y aprovechar espacios: desmarques, 2 contra 2 y 2 contra 3 (The FA)",
    ejercicios: ["jue-amaga-y-pide", "jue-2v1-fijar", "tac-pared"],
    queVer: "Perder la marca y leer las señales, ataques 2 contra 2 y 2 contra 3, pase y movimiento y un partido reducido. La federación presenta el futsal como herramienta de formación.",
  }),

  // --- TikTok: solo enlace; publicaciones que pueden desaparecer ---
  tiktok("andrecarofutsal", "7485542729821326610", {
    tituloOriginal: "Futsal Toe Poke Tutorial + 3 Drills to Improve Your Shot!",
    ...CARO_TT,
    titulo: "Tiro de puntera: el gesto y tres ejercicios",
    ejercicios: ["tiro-puntera-dianas", "tiro-puntera-tres-pasos"],
    idioma: "en",
    duracionSegundos: 206,
    queVer: "Según su descripción: el tiro de puntera paso a paso y tres ejercicios de velocidad, precisión y finalización.",
  }),
  tiktok("andrecarofutsal", "7675298917654727956", {
    tituloOriginal: "DICESAR MOVEMENT",
    ...CARO_TT,
    titulo: "El movimiento «Dicesar»: pasar del 2-2 al 3-1",
    ejercicios: [],
    jugadas: ["de-2-2-a-3-1"],
    idioma: "en",
    duracionSegundos: 23,
    queVer: "Según su descripción: un jugador sale desde la espalda del defensor de su compañero hacia el centro y el 2-2 se convierte en 3-1. Es corto: míralo junto a la jugada animada.",
  }),
  tiktok("hassfutsal", "7625447754629909767", {
    tituloOriginal: "En el fútbol sala, el juego se construye a partir de relaciones cortas entre jugadores",
    autor: "HassFutsal",
    canal: "HassFutsal",
    titulo: "Dos 2 contra 2 a la vez en 20 × 20: paredes, bloqueos y paralelas",
    ejercicios: ["jue-2v2-porteros", "tac-paralela-diagonal"],
    idioma: "es",
    duracionSegundos: 47,
    queVer: "Según su descripción: 20 × 20 m en dos zonas con dos 2 contra 2 simultáneos para repetir paredes, cortinas, bloqueos y paralelas y rematar mucho.",
  }),
  tiktok("cristian.mieles12", "7390727302008573190", {
    tituloOriginal: "Algunos #tips para #porteros de futsal, reacción y achique en cruz.",
    autor: "cristian.mieles12",
    canal: "cristian.mieles12",
    titulo: "Consejos para porteros: reacción y achique en cruz",
    ejercicios: ["por-cruz", "por-salida-1v1"],
    idioma: "es",
    duracionSegundos: 89,
    queVer: "Según su descripción: la reacción y cómo achicar en cruz, en formato corto. Para el análisis completo de la cruz, el vídeo de Análisis Portero Futsal.",
  }),
  tiktok("neideoliveira_13", "7508770452303531269", {
    tituloOriginal: "Beginner’s Tip 🔥 Want better ball control in futsal? ✅ Use the sole of your foot!",
    autor: "Neide Oliveira",
    canal: "Neide Oliveira",
    titulo: "Consejo para empezar: controlar con la suela",
    ejercicios: ["reg-suela", "tec-toques"],
    idioma: "en",
    duracionSegundos: 66,
    queVer: "Según su descripción: usar la suela para parar, arrastrar y cambiar de dirección rápido; empezar despacio y con el cuerpo bajo.",
  }),

  // --- FIFA Training Centre: preparación física (solo enlace, como el resto de FIFA) ---
  enlaceFifa("fitness/agility-speed-activation.php", {
    tituloOriginal: "2. Agility & speed activation",
    titulo: "Activación de agilidad y velocidad: reacción al color y cambios de dirección (FIFA)",
    ejercicios: ["vel-reaccion-color", "vel-reaccion"],
    queVer: "Dos partes: tocar el cono del color que se canta y esprintar a la puerta; después, agilidad en un cuadrado de 5 × 5 m con movimientos hacia atrás y laterales.",
  }),
  enlaceFifa("fitness/mulitball-passing.php", {
    tituloOriginal: "1a. Multiball passing",
    titulo: "Pases con varios balones: mirar a los ojos y pasar (FIFA)",
    ejercicios: ["pas-multibalon-contacto-visual"],
    queVer: "Conducir a ritmo con la cabeza alta, mirar a los ojos al compañero de fuera y pasarle; después, con pared y con más balones.",
  }),
  enlaceFifa("fitness/anaerobic-training-using-a-possession-game.php", {
    tituloOriginal: "4. Anaerobic training using a possession game",
    titulo: "Resistencia anaeróbica con un juego de posesión 3 contra 3 más 1 (FIFA)",
    ejercicios: ["res-intermitente"],
    queVer: "3 contra 3 más un comodín en 15 × 20 m, a dos toques: 60 s de juego y 40 s de descanso, 4 o 5 veces, presionando fuerte al perder.",
  }),
  enlaceFifa("training-foundations/gary-phillips-on-fitness.php", {
    tituloOriginal: "Gary Phillips on fitness",
    titulo: "Gary Phillips: las exigencias físicas del futsal (entrevista, FIFA)",
    ejercicios: ["fis-resistencia-intermitente-15", "res-sprints-repetidos-balon"],
    queVer: "Entrevista con el experto técnico de FIFA: unos 30 sprints y 80–100 aceleraciones y frenadas por partido, y consejos para diseñar las sesiones.",
  }),
);

/**
 * Lote 110 (2026-12-13): vídeos para los ejercicios y jugadas que aún no tenían ninguno (pase, finalización, rondos,
 * defensa zonal, presión, inferioridad, 2-2 y saques de banda). Cada uno se comprobó ese día sin descargar nada: oEmbed
 * 200 (existe y su autor permite insertarlo) y página pública (`playableInEmbed`, estado OK, duración, fecha y
 * descripción). «Qué mirar» sale de la descripción del autor; las imágenes no las ha revisado nadie del proyecto.
 */
const DIA_110 = HOY;
const lote110 = (v: RecursoVideo): RecursoVideo => ({ ...v, verificado: DIA_110 });
const canal = (autor: string, urlCanal: string) => ({ autor, canal: autor, urlCanal }) as const;
const USYF_CANAL = canal("US Youth Futsal", "https://www.youtube.com/@usyouthfutsal");
const HEART_SOLE = canal("Heart & Sole Futsal Academy", "https://www.youtube.com/@heartandsolefutsal");
const UNCOMO = canal("DeportesUncomo", "https://www.youtube.com/@DeportesUncomo");
const CASTELLS = canal("Damian Castells", "https://www.youtube.com/@damiancastells7030");
const FUTSALIFE = canal("Futsalife Tv", "https://www.youtube.com/@futsalifetv");
const CARO_YT = canal("André Caro Futsal", "https://www.youtube.com/@andrecarofutsal");
const LA_VIDA = canal("La Vida Fútbol", "https://www.youtube.com/@LaVidaFutbol");
const FUTSAL_TODAY = canal("FUTSAL TODAY", "https://www.youtube.com/@FUTSALTODAY");
const MOORE = canal("James Moore", "https://www.youtube.com/@JamesMooreFutsal");
const CABEZAS_110 = { autor: "Carlos Cabezas Futsal", canal: "Carlos Cabezas Futsal", urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal" } as const;
const APF = canal("Análisis Portero Futsal", "https://www.youtube.com/@analisisporterofutsal3375");
const FA_LEARNING = canal("England Football Learning", "https://www.youtube.com/@EnglandFootballLearning");
const RAFA = canal("Entrenamiento Porteros Rafa Fernandez", "https://www.youtube.com/@entrenamientoporterosrafa");
const NZF = canal("NZF Performance and Prevention", "https://www.youtube.com/@nzfpandp");
const ASPETAR = canal("Aspetar سبيتار", "https://www.youtube.com/@Aspetar");
const SACRISTAN = canal("Marcos Sacristán | Fisioterapia a tu alcance", "https://www.youtube.com/@Fisioterapiaatualcance");
const DR_JACOB = canal("Dr. Jacob", "https://www.youtube.com/@drjacob");
const MAS_Q_FISIO = canal("Más Q Fisio", "https://www.youtube.com/@M%C3%A1sQFisio");

VIDEOS.push(
  ...[
    // --- Técnica: rondos, giros, pase ---
    youtube("siJcgZzQAoI", {
      tituloOriginal: "Rondos en Futsal: Uso Correcto, Momentos del Entrenamiento y 4 Tareas de Entrenamiento",
      ...CASA,
      titulo: "Rondos: para qué sirven, cuándo usarlos y cuatro tareas",
      ejercicios: ["tec-rondo"],
      idioma: "es",
      duracionSegundos: 489,
      correspondencia: "tema",
      queVer: "Según su descripción: cuándo usar un rondo (calentamiento, transferencia del trabajo físico al balón, primera parte de una tarea) y cuatro tareas, evitando rondos sin propósito.",
    }),
    youtube("TnopVf6skKA", {
      tituloOriginal: "Entrenamiento de FÚTBOL SALA EJERCICIOS con RONDOS",
      ...CABEZAS_110,
      titulo: "Dos ejercicios que parten de un rondo: 3 contra 1 con relevo y 7 contra 4",
      ejercicios: ["tec-rondo"],
      idioma: "es",
      duracionSegundos: 481,
      correspondencia: "tema",
      queVer: "Según su descripción: un 3 contra 1 en dos zonas con relevo y competición por equipos, y un 7 contra 4 que se transforma en 4 contra 2.",
    }),
    youtube("dKsjSQ3ICzs", {
      tituloOriginal: "Ejercicio de fútbol sala. Rondos 4 contra 2 y 5 contra 2",
      ...VALLE,
      titulo: "Rondos 4 contra 2 y 5 contra 2: conservar y recuperar",
      ejercicios: ["jue-presion-tras-perdida"],
      idioma: "es",
      duracionSegundos: 66,
      correspondencia: "tema",
      queVer: "Según la ficha que publica el autor: en 10 × 10 m, conservar y recuperar el balón, ocupar espacios, pasar y desmarcarse; al completar una secuencia de pases se cambia de cuadro.",
    }),
    youtube("umsyKz_zAlk", {
      tituloOriginal: "Futsal Training Drill: Receiving Turning and Facing Level 1 (Beginner)",
      ...USYF_CANAL,
      titulo: "Recibir, girar y encarar, nivel 1 (US Youth Futsal)",
      ejercicios: ["hab-giros-espalda"],
      idioma: "en",
      duracionSegundos: 73,
      correspondencia: "tema",
      queVer: "Keith Tozer, entonces seleccionador de futsal de EE. UU., dirige la versión más sencilla de recibir, girarse y quedar de cara; los niveles 2 y 3 siguen en el mismo canal.",
    }),
    youtube("IIeZ_Kbf-vg", {
      tituloOriginal: "3 Ejercicios para Entrenar con Pívot en Fútbol Sala: Recepción, Movimientos y Finalización",
      ...CASA,
      titulo: "Tres ejercicios con pívot: recepción, movimientos y finalización",
      ejercicios: ["hab-giros-espalda"],
      idioma: "es",
      duracionSegundos: 252,
      correspondencia: "tema",
      queVer: "Según su descripción: recepción del pívot en una tarea analítica, recepción para finalizar en 2 contra 2 y situaciones de 4 contra 3.",
    }),
    youtube("UAqifUL3gKw", {
      tituloOriginal: "Control orientado: clave en el Fútbol Sala | Conceptos y tareas de entrenamiento",
      ...CASA,
      titulo: "Control orientado y lateralidad: por qué usar las dos piernas",
      ejercicios: ["hab-pierna-menos-habil"],
      idioma: "es",
      duracionSegundos: 486,
      correspondencia: "tema",
      queVer: "Según su descripción: superficies de contacto (planta e interior), por qué la lateralidad —el manejo con ambas piernas— da ventaja y cuatro tareas prácticas.",
    }),
    youtube("zAfsPt4nPD4", {
      tituloOriginal: "Futsal Fundamentals:  Sole Trap and Push Pass",
      ...HEART_SOLE,
      titulo: "Parar con la suela y devolver empujando con la suela",
      ejercicios: ["pas-suela-companero"],
      idioma: "en",
      duracionSegundos: 39,
      correspondencia: "tema",
      queVer: "Según su descripción: en pareja, se controla el pase con la suela (puntera arriba, el pie en cuña) y se devuelve empujando con la suela.",
    }),
    youtube("PYOMxVeVbSk", {
      tituloOriginal: "Ejercicios de pases al primer toque en Fútbol Sala | First-touch passing drills",
      ...FT,
      titulo: "Ejercicios de pase al primer toque",
      ejercicios: ["pas-primera-pared", "pas-rombo-primera"],
      idioma: "es",
      duracionSegundos: 159,
      correspondencia: "tema",
      queVer: "Una serie de ejercicios para mejorar el pase al primer toque, según la descripción del canal.",
    }),
    youtube("9XvnbiSCRII", {
      tituloOriginal: "Dualidades Futbol Sala - La pared | Wall pass training drills",
      ...FT,
      titulo: "Dualidades: ejercicios clásicos de pared",
      ejercicios: ["hab-paredes-movimiento"],
      idioma: "es",
      duracionSegundos: 218,
      correspondencia: "tema",
      queVer: "Ejercicios clásicos para entrenar la pared entre dos jugadores, según la descripción del canal.",
    }),
    youtube("gYufcG9Tbv4", {
      tituloOriginal: "Cómo hacer un pase de fútbol sala",
      ...UNCOMO,
      titulo: "Cómo hacer un pase en fútbol sala: el interior a 5 metros",
      ejercicios: ["pas-interior-diana"],
      idioma: "es",
      duracionSegundos: 96,
      correspondencia: "tema",
      queVer: "Según su descripción: un entrenador de fútbol sala y sus jugadores muestran el pase con el interior del pie desde unos 5 m.",
    }),
    youtube("u5-HcEuaQIw", {
      tituloOriginal: "CÓMO HACER FINTAS en fútbol sala 🙀(APRENDE de un PRO!!!)",
      ...FUTSALIFE,
      titulo: "Cómo hacer fintas, paso a paso",
      ejercicios: ["hab-fintas-cono"],
      idioma: "es",
      duracionSegundos: 230,
      correspondencia: "tema",
      queVer: "Según su descripción: un jugador de la selección valenciana sub-19 explica paso a paso su finta para superar al rival.",
    }),

    // --- Finalización ---
    youtube("kZETEl8f9A0", {
      tituloOriginal: "Entrenamiento de fútbol sala: 3 tareas para la mejora de la finalización.",
      ...CASTELLS,
      titulo: "Tres tareas de finalización: pared y 1 contra portero, segundo palo y sobreposición",
      ejercicios: ["fin-pared-tiro", "fin-1v-portero"],
      jugadas: ["pared-tiro"],
      idioma: "es",
      duracionSegundos: 125,
      correspondencia: "tema",
      queVer: "Según su descripción: en 10 × 20 m, pared y 1 contra 1 ante el portero; doble escalera con pase al segundo palo a la primera; y sobreposición central con defensa.",
    }),
    youtube("_EvCoG4DQ-0", {
      tituloOriginal: "Futsal Entrenamiento: 1 contra 1 + 4 Comodines para Entrenar Fintas y Finalización",
      ...CASA,
      titulo: "1 contra 1 con cuatro comodines: fintar para recibir y finalizar",
      ejercicios: ["des-apoyo-o-ruptura"],
      idioma: "es",
      duracionSegundos: 91,
      correspondencia: "tema",
      queVer: "Según su descripción: en 20 × 20 m, el atacante finta para engañar a su defensor, recibe de los comodines de las esquinas y finaliza en 1 contra 1.",
    }),
    youtube("sbTmK4Ju_2o", {
      tituloOriginal: "FUTSAL/ EJERCICIO FINALIZACIÓN Y FINTAS. FÚTBOL SALA",
      ...CABEZAS_110,
      titulo: "Las cuatro esquinas: finalizar a un toque con un defensor encima",
      ejercicios: ["tiro-espacio-reducido"],
      idioma: "es",
      duracionSegundos: 65,
      correspondencia: "tema",
      queVer: "Según su descripción: en 20 × 20 m, cuatro pasadores en las esquinas y uno contra uno en el centro; el atacante solo puede finalizar a un toque.",
    }),
    youtube("81RwxAkBNBw", {
      tituloOriginal: "Important Futsal Skill to know! | 100x #FUTSAL SHOOTING DRILLS | #31",
      ...CARO_YT,
      titulo: "Atacar el balón rodándolo con la suela antes del tiro",
      ejercicios: ["tiro-control-suela"],
      idioma: "en",
      duracionSegundos: 49,
      correspondencia: "tema",
      queVer: "Según su descripción: un ejercicio de tiro que usa el rodado de suela para atacar el balón, de la serie «100x Futsal Shooting Drills».",
    }),
    youtube("XdaWbUyo-lU", {
      tituloOriginal: "Cut & Shoot Like a Pro: Easy Futsal Shooting Drill! | 100x #FUTSAL SHOOTING DRILLS | #26",
      ...CARO_YT,
      titulo: "Recortar y tirar: un ejercicio sencillo de finalización",
      ejercicios: ["tiro-tras-regate"],
      idioma: "en",
      duracionSegundos: 74,
      correspondencia: "tema",
      queVer: "Según el título y la serie: recortar hacia dentro y tirar enseguida.",
    }),
    youtube("oXeFSkwqcfk", {
      tituloOriginal: "Technical and Shooting Training Circuit for Futsal | 100x #FUTSAL SHOOTING DRILLS | #29",
      ...CARO_YT,
      titulo: "Circuito técnico con tiro, también como calentamiento",
      ejercicios: ["fin-tiro-conduccion"],
      idioma: "en",
      duracionSegundos: 88,
      correspondencia: "tema",
      queVer: "Según su descripción: un circuito técnico que termina en tiro, pensado sobre todo para niños y útil como calentamiento en otras edades.",
    }),
    youtube("9I91nnjDqrU", {
      tituloOriginal: "Cómo chutar la pelota en fútbol sala",
      ...UNCOMO,
      titulo: "Cómo chutar a portería en fútbol sala (lo básico)",
      ejercicios: ["tiro-interior-colocado", "tiro-empeine-potencia"],
      idioma: "es",
      duracionSegundos: 187,
      correspondencia: "tema",
      queVer: "Según su descripción: un entrenador de fútbol sala enseña cómo se debe disparar a portería, el gesto básico para marcar.",
    }),

    // --- Táctica defensiva ---
    youtube("WWDAUXx9H5g", {
      tituloOriginal: "Defensa en Zona en Fútbol-Sala: Explicación, Aplicación y Cómo Atacarla",
      ...CASA,
      titulo: "Defensa en zona: principios, estructuras y cómo atacarla",
      ejercicios: ["def-bloque-medio-franjas"],
      idioma: "es",
      duracionSegundos: 412,
      correspondencia: "tema",
      queVer: "Según su descripción: principios de la defensa en zona, tipos de estructura y movimientos, ventajas e inconvenientes, cómo atacarla y dos tareas.",
    }),
    youtube("_wnjuNRjfTM", {
      tituloOriginal: "Zonal Defending in 1-2-1 Formation  | Futsal Tactics",
      ...LA_VIDA,
      titulo: "Defensa zonal en 1-2-1: mantener la forma y cuándo pasar a individual",
      ejercicios: ["def-bloque-medio-franjas", "def-presion-bloque-bajo-pase-banda"],
      idioma: "en",
      duracionSegundos: 516,
      correspondencia: "tema",
      queVer: "Según su descripción: defender en zona con el dibujo 1-2-1, la importancia de mantener la forma y cuándo cambiar de zona a individual.",
    }),
    youtube("hvihHzJUaKI", {
      tituloOriginal: "Out Play the High Press in Futsal",
      ...LA_VIDA,
      titulo: "Presión alta con uno, dos o tres jugadores, y cómo superarla",
      ejercicios: ["def-presion-salida"],
      jugadas: ["presion-alta"],
      idioma: "en",
      duracionSegundos: 859,
      correspondencia: "tema",
      queVer: "Según su descripción: tres formas de presionar arriba (con uno, dos o tres jugadores) y cómo salir de cada una; sirve para saber qué deja libre tu presión.",
    }),
    youtube("YJXzl130S28", {
      tituloOriginal: "FUTSAL/ EJERCICIO PRESIÓN DEFENSIVA / INFERIORIDAD 3X4",
      ...CABEZAS_110,
      titulo: "Presión defensiva en inferioridad, 3 contra 4",
      ejercicios: ["def-presion-cruce-conduciendo", "def-inferioridad-2v3-repliegue"],
      idioma: "es",
      duracionSegundos: 248,
      correspondencia: "tema",
      queVer: "Según su descripción: presión defensiva, dominio del espacio, orientaciones y repliegues; con otras pautas, la inferioridad de 3 contra 4.",
    }),
    youtube("mGwzgcbmzFk", {
      tituloOriginal: "HOW TO DEFEND 2V1 WITH A GOALKEEPER AS A SECOND DEFENDER",
      ...FUTSAL_TODAY,
      titulo: "Defender un 2 contra 1 con el portero como segundo defensor",
      ejercicios: [],
      jugadas: ["inferioridad-temporizar"],
      idioma: "en",
      duracionSegundos: 295,
      correspondencia: "tema",
      queVer: "Según su descripción: cómo y por qué dejar que el portero haga de segundo defensor cuando defiendes en inferioridad.",
    }),

    // --- Táctica ofensiva ---
    youtube("WT1xKC8I9lk", {
      tituloOriginal: "Futsal 2v1 Defending & Attacking",
      ...MOORE,
      titulo: "El 2 contra 1: tres ejercicios para atacarlo y para defenderlo",
      ejercicios: ["jue-2v1-repliegue-dos-porterias"],
      jugadas: ["dos-contra-uno"],
      idioma: "en",
      duracionSegundos: 216,
      correspondencia: "tema",
      queVer: "Según su descripción: tres ejercicios del 2 contra 1, en contraataque o defendiendo en inferioridad, con las claves para atacar y para defender al final.",
    }),
    youtube("SX4bvVi_DzA", {
      tituloOriginal: "Futsal 1v1 Training Exercises",
      ...MOORE,
      titulo: "Tres ejercicios de 1 contra 1 para el ala en la banda",
      ejercicios: ["des-aislar-ala"],
      jugadas: ["aislar-ala"],
      idioma: "en",
      duracionSegundos: 143,
      correspondencia: "tema",
      queVer: "Según su descripción: tres ejercicios de 1 contra 1 en ataque, centrados en el ala que encara en la banda, con las claves al final.",
    }),
    youtube("JmLqqiLcUZ8", {
      tituloOriginal: "FUTSAL 2,2 ROTATION DEFENSIVE & ATTACKING SHAPE",
      ...FUTSAL_TODAY,
      titulo: "La rotación del 2-2, atacando y defendiendo",
      ejercicios: ["rot-22-sin-oposicion"],
      jugadas: ["sistema-22"],
      idioma: "en",
      duracionSegundos: 171,
      correspondencia: "tema",
      queVer: "Según su descripción: jugadores entrenando la rotación del 2-2 a los dos lados del balón, en ataque y en defensa.",
    }),
    youtube("po5MWI5vpts", {
      tituloOriginal: "SALIDAS DE PRESIÓN en Fútbol Sala | ¿Cómo entrenar para salir de presión?",
      ...CASA,
      titulo: "Cómo entrenar la salida de presión, paso a paso",
      ejercicios: ["jue-pivot-salida-por-zonas"],
      idioma: "es",
      duracionSegundos: 543,
      correspondencia: "tema",
      queVer: "Según su descripción: el posicionamiento inicial, la orientación corporal para recibir y progresar, los movimientos que liberan líneas de pase y tres tareas.",
    }),

    // --- Balón parado ---
    youtube("D1CeyfvT7QQ", {
      tituloOriginal: "5 ABP (Estrategias) de Saque de Banda Media en Fútbol Sala",
      ...CASA,
      titulo: "Cinco jugadas de saque de banda en la zona media",
      ejercicios: ["bp-banda-cuatro-segundos"],
      jugadas: ["banda-pantalla"],
      idioma: "es",
      duracionSegundos: 229,
      correspondencia: "tema",
      queVer: "Según su descripción: las bandas medias son las acciones a balón parado más repetidas; cinco movimientos para buscar la finalización, con variantes.",
    }),
    youtube("222MKZX4mA4", {
      tituloOriginal: "Futsal Kick-In Routine 2",
      ...MOORE,
      titulo: "Una jugada de saque de banda en campo rival que acaba en tiro",
      ejercicios: ["bp-banda-cuatro-segundos"],
      idioma: "en",
      duracionSegundos: 92,
      correspondencia: "tema",
      queVer: "Según su descripción: un saque de banda en campo rival para llegar al tiro, con una alternativa si no hay espacio para el primero.",
    }),

    // --- Porteros ---
    youtube("vdFfYVp5bhc", {
      tituloOriginal: "Fundamentos del portero: Split / Paso de valla (Edu Filipe Sousa)",
      ...APF,
      titulo: "El split o paso de valla, analizado en un portero que lo usa mucho",
      ejercicios: ["por-apertura-x"],
      idioma: "es",
      duracionSegundos: 988,
      correspondencia: "tema",
      queVer: "Según su descripción: análisis del split (paso de valla) a partir de las paradas de Edu Filipe Sousa, un portero con mucha experiencia en esta técnica.",
    }),
    youtube("X1Hd2nyEzF4", {
      tituloOriginal: "Part 1 - Tony Elliott: Futsal Goalkeeper Techniques | FA Learning Coaching Session",
      ...FA_LEARNING,
      titulo: "Técnicas del portero, parte 1: la parada en bloqueo (The FA)",
      ejercicios: ["por-apertura-x"],
      idioma: "en",
      duracionSegundos: 604,
      correspondencia: "tema",
      queVer: "Según su descripción: Tony Elliott, responsable de la formación de porteros de futsal de la FA, trabaja la parada en bloqueo con dos porteros de la selección inglesa.",
    }),
    youtube("_IWT-pWSDdQ", {
      tituloOriginal: "Part 2 - Tony Elliott: Futsal Goalkeeper Techniques | FA Learning Coaching Session",
      ...FA_LEARNING,
      titulo: "Técnicas del portero, parte 2: la parada hacia delante con la pierna (The FA)",
      ejercicios: ["por-balon-suelto-llegar-antes"],
      idioma: "en",
      duracionSegundos: 435,
      correspondencia: "tema",
      queVer: "Según su descripción: la segunda técnica de la sesión de Tony Elliott, la parada saliendo hacia delante con la pierna («forward kick through save»), con porteros de la selección inglesa.",
    }),
    youtube("ue1GHuv826s", {
      tituloOriginal: "COMO ENTRENAR ESPECÍFICO DE PORTERO. CRUZ/CAÍDA BAJA/DESPEJE/PIERNAS",
      ...CABEZAS_110,
      titulo: "Específico de portero: caída baja, despeje, cruz y piernas",
      ejercicios: ["por-caidas"],
      idioma: "es",
      duracionSegundos: 89,
      correspondencia: "tema",
      queVer: "Según su descripción: ejercicios de portero de fútbol sala dirigidos por Javi Gómez, entrenador del Mora FS femenino, con caídas bajas, despejes, la cruz y trabajo de piernas.",
    }),
    youtube("h-Zdk8hBKVM", {
      tituloOriginal: "Ejercicio porteros 1vs1 o disparo  (pases con pie). Futsal goalkeepers",
      ...RAFA,
      titulo: "Portero: el atacante elige entre tirar o controlar adelantado para el 1 contra 1",
      ejercicios: ["por-balon-suelto-llegar-antes"],
      idioma: "es",
      duracionSegundos: 176,
      correspondencia: "tema",
      queVer: "Según su descripción: los de fuera se pasan con el interior y, cuando quieren, tiran o controlan adelantado para el 1 contra 1; si el portero bloca, saca por bajo hacia la otra portería.",
    }),
    youtube("rD8B1XnK-fI", {
      tituloOriginal: "Colocación: Desplazamiento (Ejercicio) Fundamentos portero futsal",
      ...APF,
      titulo: "Colocación del portero: ejercicios de desplazamiento lateral",
      ejercicios: ["por-segundo-palo-pase"],
      idioma: "es",
      duracionSegundos: 358,
      correspondencia: "tema",
      queVer: "Según su descripción: ejercicios para practicar el desplazamiento lateral del portero, de la serie de fundamentos de colocación.",
    }),

    // --- Preparación física y prevención ---
    youtube("ZuddTLknWXY", {
      tituloOriginal: "Futsal FastSTART Warm Up",
      ...NZF,
      titulo: "FastSTART: calentamiento neuromuscular para futsal (New Zealand Football)",
      ejercicios: ["fis-calentamiento-neuromuscular", "mov-activacion"],
      idioma: "en",
      duracionSegundos: 539,
      correspondencia: "tema",
      queVer: "Según su descripción: un calentamiento neuromuscular de la federación neozelandesa diseñado para futsal; recorre los ejercicios para preparar el cuerpo antes de entrenar o jugar.",
    }),
    youtube("rPugh9vf9Hg", {
      tituloOriginal: "The \"11+\" Warm-up: Part 2",
      ...FIFA,
      titulo: `${ONCE_MAS}, parte 2 (carrera abriendo la cadera)`,
      ejercicios: ["fis-movilidad-cadera-tobillo"],
      idioma: "en",
      duracionSegundos: 92,
      correspondencia: "tema",
      queVer: "Carrera suave levantando la rodilla y abriendo la cadera hacia fuera, de la parte de carrera del «11+».",
    }),
    youtube("-qLxW9S1CoM", {
      tituloOriginal: "The \"11+\" Warm-up: Part 6",
      ...FIFA,
      titulo: `${ONCE_MAS}, parte 6 (adelante y atrás rápido)`,
      ejercicios: ["vel-frenada-controlada"],
      idioma: "en",
      duracionSegundos: 128,
      correspondencia: "tema",
      queVer: "Esprintar hacia delante, frenar y volver de espaldas, de la parte de carrera del «11+».",
    }),
    youtube("q_4OC5tUCro", {
      tituloOriginal: "The \"11+\" Warm-up: Part 10b",
      ...FIFA,
      titulo: `${ONCE_MAS}, parte 10b (a una pierna lanzando el balón)`,
      ejercicios: ["fis-equilibrio-devolver-pases"],
      idioma: "en",
      duracionSegundos: 138,
      correspondencia: "tema",
      queVer: "Equilibrio sobre una pierna mientras se lanza y recibe el balón con el compañero, la misma idea que devolver pases a la pata coja.",
    }),
    youtube("ougbplWKXYM", {
      tituloOriginal: "The Copenhagen Adductor Exercise",
      ...ASPETAR,
      titulo: "El ejercicio de aductores de Copenhague (Aspetar)",
      ejercicios: ["fis-prevencion-aductores"],
      idioma: "en",
      duracionSegundos: 196,
      correspondencia: "tema",
      queVer: "Según su descripción: el ejercicio de Copenhague dentro del programa de prevención de lesiones de Aspetar (hospital de medicina deportiva de Catar) para clubes de fútbol. No es específico de futsal.",
    }),
    youtube("GFS-DzHk_nQ", {
      tituloOriginal: "El mejor ejercicio para prevenir el dolor de aductores o pubalgia en el futbol",
      ...SACRISTAN,
      titulo: "Aductores: un ejercicio sencillo para prevenir el dolor de ingle (fisioterapeuta)",
      ejercicios: ["fis-prevencion-aductores"],
      idioma: "es",
      duracionSegundos: 264,
      correspondencia: "tema",
      queVer: "Un fisioterapeuta explica un ejercicio de aductores para prevenir el dolor de ingle en futbolistas. Es de fútbol, no de futsal: mira el gesto y usa la dosis de la ficha.",
    }),
    youtube("Ot6EsGs1Wj8", {
      tituloOriginal: "Hip Mobility - The 90/90 Transition - Guided by Dr. Jacob, DPT",
      ...DR_JACOB,
      titulo: "Movilidad de cadera: la transición 90/90 guiada",
      ejercicios: ["rec-cadera-90-90"],
      idioma: "en",
      duracionSegundos: 113,
      correspondencia: "tema",
      queVer: "Según su descripción: cómo hacer la transición 90/90 de cadera, guiada por un fisioterapeuta. Es un vídeo general de movilidad, no de futsal.",
    }),
    youtube("VNdqiNQyG8Q", {
      tituloOriginal: "Estiramientos para fútbol o fútbol sala",
      ...MAS_Q_FISIO,
      titulo: "Estiramientos para fútbol y fútbol sala (clínica de fisioterapia)",
      ejercicios: ["fis-elongacion-final", "mov-vuelta-calma"],
      idioma: "es",
      duracionSegundos: 255,
      correspondencia: "tema",
      queVer: "Según su descripción: una clínica de fisioterapia de León propone ejercicios y estiramientos de espalda y piernas para quienes juegan a fútbol o fútbol sala.",
    }),
    youtube("4YdMfn-OiT8", {
      tituloOriginal: "Ejercicio de Fútbol Sala: Dos contra dos con repliegue",
      ...VALLE,
      titulo: "2 contra 2 con repliegue",
      ejercicios: ["res-2v2"],
      idioma: "es",
      duracionSegundos: 43,
      correspondencia: "tema",
      queVer: "Según la ficha que publica el autor: un 2 contra 2 para empezar a manejar el contraataque y el repliegue defensivo, en una pista de 28 × 20 m o similar.",
    }),
    youtube("CUDKXcI5X1o", {
      tituloOriginal: "Entrenamiento fuerza en el fútbol sala | Futsal strength circuit",
      ...FT,
      titulo: "Circuito de fuerza para fútbol sala",
      ejercicios: ["fue-basico"],
      idioma: "es",
      duracionSegundos: 264,
      correspondencia: "tema",
      queVer: "Según su descripción: un circuito de fuerza en siete partes con jugadores juveniles; el autor no recomienda fuerza específica antes de la categoría cadete.",
    }),
  ].map(lote110),
);

/**
 * Lote 113 (2026-12-14): segunda ronda para los huecos que quedaban (exterior, control aéreo, pies del portero, falta y
 * córner ensayados, repliegue y activación tras pérdida), con búsquedas en portugués. Misma comprobación que el lote
 * 110: oEmbed 200 y página pública (inserción, estado, duración, fecha y descripción); «Qué mirar» sale de la
 * descripción del autor y nadie del proyecto ha visto las imágenes.
 */
const lote113 = (v: RecursoVideo): RecursoVideo => ({ ...v, verificado: HOY });
const BR_FUTSAL = canal("BR FUTSAL", "https://www.youtube.com/@BRFUTSAL");
const FALCAO = canal("Falcão 12TV Oficial", "https://www.youtube.com/@Falcao12TVoficial");
const FILO = canal("Filó Futsal", "https://www.youtube.com/@FiloFutsal");
const DAMON = canal("Damon Shaw", "https://www.youtube.com/@DamonShaw");

VIDEOS.push(
  ...[
    youtube("SLfGgFWt1yY", {
      tituloOriginal: "Como jogar Futsal? Aprenda o chute de Trivela  #18",
      ...BR_FUTSAL,
      titulo: "Cómo tirar de trivela (con el exterior) en fútbol sala",
      ejercicios: ["tiro-exterior-diagonal", "pas-exterior-pared"],
      idioma: "pt",
      duracionSegundos: 331,
      correspondencia: "tema",
      queVer: "Según su descripción: consejos para tirar de trivela, golpeando con el exterior del pie. Sirve también para entender el pase con el exterior.",
    }),
    youtube("W5vTzDNARx4", {
      tituloOriginal: "Como Jogar Futsal? APRENDA QUANDO USAR CADA TIPO DE DOMÍNIO | #48",
      ...BR_FUTSAL,
      titulo: "Cuatro controles para el balón alto y cuándo usar cada uno",
      ejercicios: ["hab-control-aereo-pared", "hab-control-aereo-dos-puertas"],
      idioma: "pt",
      duracionSegundos: 412,
      correspondencia: "tema",
      queVer: "Según su descripción: cuatro controles para el balón que llega alto y el mejor momento para usar cada uno.",
    }),
    youtube("C3ElUhNr0DU", {
      tituloOriginal: "Domínio Perfeito com Falcão!",
      ...FALCAO,
      titulo: "El control con el pecho, explicado por Falcão",
      ejercicios: ["tiro-control-pecho-y-tiro"],
      idioma: "pt",
      duracionSegundos: 367,
      correspondencia: "tema",
      queVer: "Según su descripción: Falcão enseña en su canal oficial el control con el pecho, una de sus técnicas más difíciles.",
    }),
    youtube("pyEp2yCQJg0", {
      tituloOriginal: "Como treinar o domínio de bola com a sola do pé para goleiros #futsal",
      ...FILO,
      titulo: "Portero: entrenar solo el control con la suela",
      ejercicios: ["por-pies-pared"],
      idioma: "pt",
      duracionSegundos: 60,
      correspondencia: "tema",
      queVer: "Según su descripción: cómo puede entrenar solo un portero de futsal el control del balón con la suela.",
    }),
    youtube("j9IO9f2WJMc", {
      tituloOriginal: "FUTSAL FREE KICK SET PIECE #1 - JOGADA ENSAIADA DE FALTA | TUTORIAL",
      ...CARO_YT,
      titulo: "Una falta ensayada, explicada paso a paso",
      ejercicios: ["bp-falta-amago-suela"],
      jugadas: ["falta-amago-suela"],
      idioma: "en",
      duracionSegundos: 156,
      correspondencia: "tema",
      queVer: "Según el título: el tutorial de una jugada ensayada de falta, la primera de una serie de cuatro del mismo autor. No consta que sea la del amago y el toque de suela.",
    }),
    youtube("oKvZv9dH3fE", {
      tituloOriginal: "JOGADA ENSAIADA DE ESCANTEIO DE FUTSAL | FUTSAL CORNER SET PIECE #1",
      ...CARO_YT,
      titulo: "Un córner ensayado de fútbol sala",
      ejercicios: ["jue-corner-pantalla"],
      idioma: "en",
      duracionSegundos: 145,
      correspondencia: "tema",
      queVer: "Según el título: una jugada ensayada de saque de esquina, la primera de una serie de nueve. No consta que use pantalla.",
    }),
    youtube("B7-ihHYBZ3I", {
      tituloOriginal: "Defending a 3v2 counter attack in futsal.",
      ...DAMON,
      titulo: "Defender un 3 contra 2: replegar, escalonarse y no lanzarse",
      ejercicios: ["def-repliegue-senal"],
      idioma: "en",
      duracionSegundos: 30,
      correspondencia: "tema",
      queVer: "Según las claves de su descripción: replegar, escalonarse, cerrar la línea de pase para quedar 2 contra 2, el portero hace de tercero y no lanzarse.",
    }),
    youtube("VjrfF2NEjxw", {
      tituloOriginal: "Activación Tras Pérdida en Futsal: 3 tareas clave para defender mejor",
      ...CASA,
      titulo: "Activación tras pérdida: tres tareas para defender mejor",
      ejercicios: ["jue-presion-tras-perdida"],
      idioma: "es",
      duracionSegundos: 299,
      correspondencia: "tema",
      queVer: "Según su descripción: tres tareas para cambiar del ataque a la defensa al instante, presionar tras perder y juntar al equipo.",
    }),
  ].map(lote113),
);

// Lote 121: vídeos externos nuevos, comprobados el 15-12-2026 (oEmbed, página y fotogramas del storyboard de YouTube).
const lote121 = (v: RecursoVideo): RecursoVideo => ({ ...v, verificado: "2026-12-15" });
const RENAN = canal("Coach Renan - Futsal Kingdom Coaching Platform", "https://www.youtube.com/@CoachRenanfutsalkingdom");
const FUTSAL_ACADEMY = canal("Futsal Academy", "https://www.youtube.com/@FutsalAcademy");
const FUTBOL_EMOTION = canal("Fútbol Emotion", "https://www.youtube.com/@futbolemotion");
const PLT4M = canal("PLT4M", "https://www.youtube.com/@PLT4M");
const RAFA_PORTEROS = canal("Entrenamiento Porteros Rafa Fernandez", "https://www.youtube.com/@entrenamientoporterosrafa");

VIDEOS.push(
  ...[
    youtube("GuDv31ql0oo", {
      tituloOriginal: "3 Agility Ladder Drills",
      ...FUTSAL_ACADEMY,
      titulo: "Tres ejercicios de pies rápidos en la escalera",
      ejercicios: ["fis-coordinacion-escalera"],
      idioma: "en",
      duracionSegundos: 72,
      correspondencia: "tema",
      queVer: "Un jugador de futsal en pista cubierta hace tres variantes de apoyos rápidos en la escalera, de cerca y a ritmo real.",
    }),
    youtube("iqpHgeGxo40", {
      tituloOriginal: "Futsal Entrenamiento: Tarea 3c3/4c4 para entrenar conceptos defensivos y circulación rápida de balón",
      ...CASA,
      titulo: "3 contra 3 o 4 contra 4 con cuatro porterías y un portero por equipo",
      ejercicios: ["jue-3v3-porteros"],
      idioma: "es",
      duracionSegundos: 148,
      correspondencia: "tema",
      queVer: "Pizarra animada: pista de 28 × 20 m partida en dos mitades; mover rápido el balón para cambiar de mitad y defender juntos el lado del balón.",
    }),
    youtube("cXU7vs_jepY", {
      tituloOriginal: "FUTSAL/ GIROS DEFENSIVOS - CERRAR EL MEDIO",
      ...CABEZAS,
      titulo: "Giros defensivos: cerrar el pase por el medio",
      ejercicios: ["def-interceptar-sombra"],
      idioma: "es",
      duracionSegundos: 202,
      correspondencia: "tema",
      queVer: "Pizarra animada: los defensores giran y se colocan para que el pase interior no exista y el rival tenga que jugar por fuera.",
    }),
    youtube("8NMpYB6YeX0", {
      tituloOriginal: "Fútbol-Sala: TAREA 2c2 + 2 comodines para entrenar el concepto de juego en proximidad del defensor",
      ...CASA,
      titulo: "2 contra 2 con dos comodines: la pared cerca del defensor",
      ejercicios: ["tac-pared"],
      idioma: "es",
      duracionSegundos: 51,
      correspondencia: "tema",
      queVer: "Pizarra animada en 20 × 20 m: el comodín solo devuelve al que le pasó, así que la jugada es pasar y moverse para recibir la pared.",
    }),
    youtube("q5QVVnrVuXI", {
      tituloOriginal: "Ejercicio de Ataque en Superioridad en Fútbol Sala",
      ...CASA,
      titulo: "Finalizar en superioridad ocupando el segundo palo",
      ejercicios: ["jue-4v3-superioridad"],
      idioma: "es",
      duracionSegundos: 216,
      correspondencia: "tema",
      queVer: "Pizarra animada con dos tareas: atacar con ventaja numérica, con pocos pases, y llegar siempre al segundo palo y a la zona del rechace.",
    }),
    youtube("bxBuV0EOh5w", {
      tituloOriginal: "FUTSAL  Ejercicio ATAQUE/DEFENSA Fútbol SALA",
      ...CABEZAS,
      titulo: "3 contra 3 y 2 contra 2 en ataques continuos",
      ejercicios: ["jue-3v3-cambio-al-fallo"],
      idioma: "es",
      duracionSegundos: 197,
      correspondencia: "tema",
      queVer: "Pizarra animada: al acabar un ataque entra enseguida el siguiente grupo, sin pausas, como en el 3 contra 3 con cambio.",
    }),
    youtube("muYmJuqr4j0", {
      tituloOriginal: "Futsal Training. 4V4 Possession Game with Defensive Transitions and Numerical Advantage.",
      ...RENAN,
      titulo: "Posesión 4 contra 4 con apoyos y transición defensiva",
      ejercicios: ["tec-posesion-dos-toques"],
      idioma: "en",
      duracionSegundos: 190,
      correspondencia: "tema",
      queVer: "El entrenador lo explica y luego lo muestra en una pizarra animada: 4 contra 4 con porteros y apoyos en las bandas; al perder, defender de inmediato.",
    }),
    youtube("WRzv31ikZOs", {
      tituloOriginal: "Ejercicio entrenamiento específico porteros fútbol sala.",
      ...RAFA_PORTEROS,
      titulo: "Portero: doble cruz y salida con el pie",
      ejercicios: ["por-cruz"],
      idioma: "es",
      duracionSegundos: 74,
      correspondencia: "tema",
      queVer: "En pista de futsal: el portero sale y hace la cruz dos veces, bajando la rodilla según la pierna con la que va a golpear el que tira; luego vuelve, controla y pasa.",
    }),
    youtube("GtTN6xrcTSo", {
      tituloOriginal: "Video de entrenamiento de porteros de fútbol. Juego con el pie II.",
      ...FUTBOL_EMOTION,
      titulo: "Portero: controlar una cesión con un rival encima y sacarla a zona segura",
      ejercicios: ["por-pies-presion"],
      idioma: "es",
      duracionSegundos: 137,
      correspondencia: "tema",
      queVer: "No es de futsal: es fútbol 11, en hierba. Sirve la idea: recibir con el rival llegando y jugar al lado libre sin dudar.",
    }),
    youtube("ltrY1K8YbEA", {
      tituloOriginal: "T Drill: Sprint",
      ...PLT4M,
      titulo: "Desplazamientos en T: el recorrido con conos",
      ejercicios: ["agi-t"],
      idioma: "en",
      duracionSegundos: 98,
      correspondencia: "tema",
      queVer: "No es específico de futsal: preparación física en hierba. Muestra la colocación de los cuatro conos y el recorrido con frenadas y cambios de dirección.",
    }),
  ].map(lote121),
);

// Lote 122: fragmentos de «Código Futsal» (VTV) con imágenes de partido de la Liga FUTVE Futsal. No se alojan (su
// productor no consta): se ven con el reproductor oficial desde el canal de VTV, empezando en el segundo exacto.
const lote122 = (v: RecursoVideo): RecursoVideo => ({ ...v, verificado: "2026-12-16" });
const VTV = canal("Venezolana de Televisión", "https://www.youtube.com/@VTV-canal8");
const VTV_14_11 = "Código Futsal | Actualidad de la Liga FUTVE Futsal y repaso de las mejores jugadas";
const VTV_07_11 = "Código Futsal | Actualidad y protagonistas de la Liga FUTVE Futsal";

VIDEOS.push(
  ...[
    youtube("AGKO9grz0-M", {
      tituloOriginal: VTV_14_11,
      ...VTV,
      titulo: "El pívot en la Liga FUTVE: proteger el balón y generar espacios",
      ejercicios: ["piv-espaldas-descarga"],
      idioma: "es",
      duracionSegundos: 1600,
      inicioSegundos: 1227,
      correspondencia: "ejemplo",
      queVer: "Desde el minuto 20:27, unos 30 segundos: pívots de la liga en partidos reales; el texto en pantalla resume su papel (proteger el balón, generar espacios y convertir ocasiones).",
      limitaciones: "Montaje de jugadas sueltas para presentar el puesto: no enseña la técnica paso a paso. El programa sigue después con otros temas.",
    }),
    youtube("AGKO9grz0-M", {
      tituloOriginal: VTV_14_11,
      ...VTV,
      titulo: "Error defensivo: dos defensores se tiran al suelo y el atacante llega solo",
      ejercicios: ["def-temporizar-banda", "def-1v1-porteria", "fin-tiro-conduccion"],
      idioma: "es",
      duracionSegundos: 1600,
      inicioSegundos: 1411,
      correspondencia: "ejemplo",
      queVer: "Desde el minuto 23:31, unos 18 segundos: un atacante conduce desde el centro, dos defensores se lanzan al suelo y fallan, y él llega ante el portero y marca. Defender de pie y temporizar habría frenado la jugada.",
      limitaciones: "Es un gol de un resumen: se ve el error, no la forma correcta de defender. Plano general y rápido; repítelo.",
    }),
    youtube("2BVBmx7tX8Q", {
      tituloOriginal: VTV_07_11,
      ...VTV,
      titulo: "Portero: salir al uno contra uno y cerrar abajo el primer palo",
      ejercicios: ["por-salida-1v1", "por-balon-suelto-llegar-antes"],
      idioma: "es",
      duracionSegundos: 1397,
      inicioSegundos: 1249,
      correspondencia: "ejemplo",
      queVer: "Desde el minuto 20:49, unos 13 segundos: el atacante gana la espalda de su defensor y se planta en diagonal; el portero sale, se lanza abajo cerrando el primer palo y desvía. La repetición lo muestra de frente.",
      limitaciones: "Una sola parada de un resumen («Top 5 atajadas»): sirve de ejemplo de la salida, no explica la técnica.",
    }),

    // Lote 122: sistemas, posiciones, balón parado, transiciones y calentamiento. Cada uno revisado en los fotogramas de
    // su storyboard; las frases dicen lo que se ve o lo que dice su descripción.
    youtube("Ave_8m6o8Is", {
      tituloOriginal: "Rotaciones 4-0 en Fútbol Sala | Movimientos para Superar Defensas",
      autor: "Fútbol-Sala: La casa del entrenador",
      canal: "Fútbol-Sala: La casa del entrenador",
      urlCanal: "https://www.youtube.com/@lacasadelentrenadorfs",
      titulo: "Rotaciones en el 4-0: atraer a la defensa y generar ventajas",
      ejercicios: ["tac-rotacion-40"],
      idioma: "es",
      duracionSegundos: 580,
      correspondencia: "tema",
      queVer: "Pizarra animada: las premisas del 4-0 (amplitud, orientación del cuerpo, triángulos), los movimientos cortos para atraer a la defensa y el error principal: perder la amplitud.",
    }),
    youtube("Lfgt_NbUx6c", {
      tituloOriginal: "Ataque en Sistema 4-0 en Fútbol-Sala | Amplitud, Espacios a la Espalda y Finalización",
      autor: "Fútbol-Sala: La casa del entrenador",
      canal: "Fútbol-Sala: La casa del entrenador",
      urlCanal: "https://www.youtube.com/@lacasadelentrenadorfs",
      titulo: "Ataque en 4-0: amplitud, espacios a la espalda y 1 contra 1 sin cobertura",
      ejercicios: ["des-aislar-ala"],
      idioma: "es",
      duracionSegundos: 481,
      correspondencia: "tema",
      queVer: "Pizarra animada: cómo generar el espacio y ocuparlo (cortes largos, puerta atrás) hasta dejar a un compañero en 1 contra 1 sin cobertura, con tres tareas para entrenarlo.",
    }),
    youtube("xNSVJQE4G1I", {
      tituloOriginal: "Rotation for Futsal System 2 2 // Sistema 2x2 no Futsal Movimentação Dicesar",
      autor: "André Caro Futsal",
      canal: "André Caro Futsal",
      urlCanal: "https://www.youtube.com/@andrecarofutsal",
      titulo: "Rotación del 2-2: el movimiento «Dicesar»",
      ejercicios: ["rot-22-sin-oposicion"],
      idioma: "en",
      duracionSegundos: 71,
      correspondencia: "tema",
      queVer: "En pista: el entrenador explica y su equipo ejecuta una rotación del 2-2 que quita la cobertura al defensor para dejar un 1 contra 1.",
    }),
    youtube("NIudxW9-7mY", {
      tituloOriginal: "Futsal rotation 2-2",
      autor: "Soccer Powered By Futsal",
      canal: "Soccer Powered By Futsal",
      urlCanal: "https://www.youtube.com/@soccerpoweredbyfutsal",
      titulo: "Rotación del 2-2: variantes con pase y movimiento",
      ejercicios: ["rot-22-sin-oposicion"],
      idioma: "en",
      duracionSegundos: 42,
      correspondencia: "tema",
      queVer: "Animación corta: variantes de la rotación 2-2 (pasar y moverse) para conservar el balón o romper la defensa.",
      limitaciones: "Animación pequeña y sin explicación hablada: míralo después de la ficha del ejercicio.",
    }),
    youtube("Hto2SeeYG9E", {
      tituloOriginal: "How To Play 2-2 System in Futsal: Breaking Press!",
      autor: "artyomfutsal",
      canal: "artyomfutsal",
      urlCanal: "https://www.youtube.com/@artyomfutsal",
      titulo: "Salir de la presión alta con el 2-2",
      ejercicios: ["jue-salida-presion"],
      idioma: "en",
      duracionSegundos: 602,
      correspondencia: "tema",
      queVer: "Pizarra: cómo usar el 2-2 para superar una presión alta y no regalar goles en campo propio.",
    }),
    youtube("jwNZrK_D83k", {
      tituloOriginal: "5 Estrategias de Saque de Esquina en Fútbol Sala | Ante Cualquier Modelo Defensivo",
      autor: "Fútbol-Sala: La casa del entrenador",
      canal: "Fútbol-Sala: La casa del entrenador",
      urlCanal: "https://www.youtube.com/@lacasadelentrenadorfs",
      titulo: "Saques de esquina: cinco jugadas contra defensa en zona e individual",
      ejercicios: ["jue-corner-pantalla"],
      idioma: "es",
      duracionSegundos: 316,
      correspondencia: "tema",
      queVer: "Pizarra animada: qué buscar ante una defensa en zona y ante una individual en el córner, y cinco jugadas (bloqueo y continuación, cruces, fintas) para cada caso.",
    }),
    youtube("L06x0qKd-so", {
      tituloOriginal: "“El Secreto para Defender el Primer Palo Porteros de Futsal” ⚽️🧤",
      autor: "Cristian Mieles12 🧤",
      canal: "Cristian Mieles12 🧤",
      urlCanal: "https://www.youtube.com/@Cristian.mieles12",
      titulo: "Portero: defender el primer palo en los saques de esquina",
      ejercicios: ["por-segundo-palo-pase"],
      idioma: "es",
      duracionSegundos: 147,
      correspondencia: "tema",
      queVer: "Un portero de fútbol sala muestra con conos dónde colocarse en el primer palo, cómo anticipar el centro y qué error evitar.",
      limitaciones: "Trata sobre todo el primer palo en el córner; el paso al segundo palo del ejercicio no se ve.",
    }),
    youtube("n42Yzw36xes", {
      tituloOriginal: "Fly goalkeeper defence basics | Portero jugador defensa",
      autor: "Damon Shaw",
      canal: "Damon Shaw",
      urlCanal: "https://www.youtube.com/@DamonShaw",
      titulo: "Defender al portero-jugador: reglas básicas",
      ejercicios: ["jue-portero-jugador"],
      idioma: "en",
      duracionSegundos: 92,
      correspondencia: "tema",
      queVer: "Animación en pizarra: las reglas sencillas del autor para defender cuatro contra cinco cuando el rival juega con portero-jugador. Él mismo avisa de que ante rivales mejores hay que ampliarlas.",
      limitaciones: "Muestra el lado defensivo; el ejercicio de la app es el ataque 5 contra 4.",
    }),
    youtube("P-V8bUHR6MY", {
      tituloOriginal: "\"Como ser mejor cierre de futsal\" #1 (consejos)🔒😉👍",
      autor: "Desafío futsal M & fútbol chapas San Vicente R",
      canal: "Desafío futsal M & fútbol chapas San Vicente R",
      urlCanal: "https://www.youtube.com/@Desaf%C3%ADofutsal.M",
      titulo: "El cierre: consejos del puesto",
      ejercicios: ["tac-cobertura"],
      idioma: "es",
      duracionSegundos: 440,
      correspondencia: "tema",
      queVer: "Un jugador da consejos para el puesto de cierre, a cámara y con demostraciones en una pista exterior.",
      limitaciones: "Mezcla explicación a cámara y demostraciones; la imagen es de una pista exterior.",
    }),
    youtube("V-T8OCYhO0U", {
      tituloOriginal: "\"Como tirar desde los diez metros\"",
      autor: "Desafío futsal M & fútbol chapas San Vicente R",
      canal: "Desafío futsal M & fútbol chapas San Vicente R",
      urlCanal: "https://www.youtube.com/@Desaf%C3%ADofutsal.M",
      titulo: "Cómo lanzar desde los 10 metros (el antiguo doble penalti)",
      ejercicios: [],
      guias: ["abp-sin-barrera"],
      idioma: "es",
      duracionSegundos: 263,
      correspondencia: "tema",
      queVer: "Un jugador explica y demuestra formas de lanzar desde la marca de 10 metros, también desde el punto de vista del lanzador.",
      limitaciones: "Pista exterior y sin portero en algunas repeticiones: sirve para la técnica, no para la presión del partido.",
    }),
    youtube("k3sM8e6g9TU", {
      tituloOriginal: "HOW TO SHOOT 10 METRES PENALTIES IN FUTSAL | COMO CHUTAR TIRO LIVRE NO FUTSAL",
      autor: "André Caro Futsal",
      canal: "André Caro Futsal",
      urlCanal: "https://www.youtube.com/@andrecarofutsal",
      titulo: "Lanzar el tiro libre desde 10 metros: técnica y ejemplos",
      ejercicios: [],
      guias: ["abp-sin-barrera"],
      idioma: "en",
      duracionSegundos: 121,
      correspondencia: "tema",
      queVer: "El entrenador explica la técnica del lanzamiento desde 10 metros y la ilustra con tiros de partidos profesionales.",
    }),
    youtube("i6vwGPmdPoI", {
      tituloOriginal: "Análisis doble penalti futsal",
      autor: "Análisis Portero Futsal",
      canal: "Análisis Portero Futsal",
      urlCanal: "https://www.youtube.com/@analisisporterofutsal3375",
      titulo: "Análisis: qué hacen los porteros profesionales ante el tiro desde 10 metros",
      ejercicios: [],
      guias: ["abp-sin-barrera"],
      idioma: "es",
      duracionSegundos: 655,
      correspondencia: "ejemplo",
      queVer: "Análisis de tiros desde 10 metros en partidos profesionales, centrado en la técnica y las decisiones del portero.",
      limitaciones: "Son jugadas de partido comentadas: no es un ejercicio. Útil para porteros que ya dominan la posición base.",
    }),
    youtube("5w9gzmpdOeU", {
      tituloOriginal: "Ejercicio de entrenamiento de fútbol sala: Inicio a 3/1 con bloqueo",
      autor: "Jose Antonio Valle",
      canal: "Jose Antonio Valle",
      urlCanal: "https://www.youtube.com/@VALLEGALLEGO",
      titulo: "2 contra 1 con inicio en 3-1 y bloqueo",
      ejercicios: ["rot-31-pivot-llegada"],
      idioma: "es",
      duracionSegundos: 42,
      correspondencia: "tema",
      queVer: "Pizarra animada: desde la colocación del 3-1, un bloqueo libera al compañero y se ataca en 2 contra 1.",
      limitaciones: "Animación corta y sin voz: lee las indicaciones de la ficha.",
    }),
    youtube("STds7mQWTLI", {
      tituloOriginal: "Micro Análisis de utilización de bloqueo en fútbol sala",
      autor: "Jose Antonio Valle",
      canal: "Jose Antonio Valle",
      urlCanal: "https://www.youtube.com/@VALLEGALLEGO",
      titulo: "Análisis: el bloqueo del pívot para abrir la línea de pase",
      ejercicios: ["jue-pivot-apoyo"],
      idioma: "es",
      duracionSegundos: 17,
      correspondencia: "ejemplo",
      queVer: "Una jugada de partido con dibujos encima: el pívot bloquea al defensor de su compañero y se abre la línea de pase.",
      limitaciones: "Una sola jugada de 17 segundos: ejemplo táctico, no un ejercicio.",
    }),
    youtube("hbGc3O0mSo0", {
      tituloOriginal: "2 tipos de bloqueos ofensivos en el Futsal #futsal #entrenadores",
      autor: "Profive Futsal Academy",
      canal: "Profive Futsal Academy",
      urlCanal: "https://www.youtube.com/@ProfiveFutsalAcademy",
      titulo: "Dos tipos de bloqueo ofensivo: frontal y ciego",
      ejercicios: ["jue-salida-tres-pases-bloqueo"],
      idioma: "es",
      duracionSegundos: 38,
      correspondencia: "tema",
      queVer: "Con fichas en una pizarra: tras pasar, el jugador va hacia el defensor de su compañero y lo bloquea; dos variantes, frontal y ciego (sin que el defensor lo vea llegar).",
    }),
    youtube("JEek2i6GFPI", {
      tituloOriginal: "Rotaciones en el Sistema 3-1 de Fútbol Sala | Cómo Rotar y Moverse según el Objetivo",
      autor: "Fútbol-Sala: La casa del entrenador",
      canal: "Fútbol-Sala: La casa del entrenador",
      urlCanal: "https://www.youtube.com/@lacasadelentrenadorfs",
      titulo: "Rotaciones en el 3-1: separar líneas y conectar con el pívot",
      ejercicios: ["rot-31-pivot-llegada"],
      idioma: "es",
      duracionSegundos: 633,
      correspondencia: "tema",
      queVer: "Pizarra animada: el objetivo de los movimientos del 3-1 (abrir líneas de pase al pívot y separar a la defensa), los tipos de movimiento y cómo continuar la jugada.",
    }),
    youtube("7tAQ0ik2yr4", {
      tituloOriginal: "Defensa zonal en fútbol sala. En qué se basa, y cómo atacarla.",
      autor: "Jorge Palos",
      canal: "Jorge Palos",
      urlCanal: "https://www.youtube.com/@jorgepalosfsala",
      titulo: "La defensa en zona: en qué se basa y cómo atacarla",
      ejercicios: ["def-bloque-medio-franjas"],
      idioma: "es",
      duracionSegundos: 194,
      correspondencia: "tema",
      queVer: "Explicación de la defensa zonal (cada uno defiende un espacio y el dibujo se mantiene) con jugadas de partidos, y las formas de atacarla.",
      limitaciones: "Las jugadas son de partidos profesionales y se ven desde la cámara de televisión.",
    }),
    youtube("owoDz7NIjmw", {
      tituloOriginal: "Cómo Atacar una Defensa en Zona y una Defensa Individual | 4 Ejercicios Prácticos para Entrenar",
      autor: "Fútbol-Sala: La casa del entrenador",
      canal: "Fútbol-Sala: La casa del entrenador",
      urlCanal: "https://www.youtube.com/@lacasadelentrenadorfs",
      titulo: "Cómo atacar una defensa en zona y una defensa individual",
      ejercicios: ["des-vaciar-y-entrar"],
      idioma: "es",
      duracionSegundos: 571,
      correspondencia: "tema",
      queVer: "Pizarra animada: qué deja libre cada defensa (en zona, los espacios entre líneas; en individual, la espalda de quien persigue) y cuatro tareas para atacarlas.",
    }),
    youtube("9YbywW-ycOI", {
      tituloOriginal: "Análisis de ataque ante defensa zonal de fútbol sala",
      autor: "Jose Antonio Valle",
      canal: "Jose Antonio Valle",
      urlCanal: "https://www.youtube.com/@VALLEGALLEGO",
      titulo: "Análisis: atacar la zona con superioridad y el pívot profundo",
      ejercicios: ["jue-4v3-superioridad"],
      idioma: "es",
      duracionSegundos: 24,
      correspondencia: "ejemplo",
      queVer: "Una jugada de partido dibujada: ante una defensa en zona, el equipo ataca con un jugador más y el pívot muy arriba para hundir a la defensa.",
      limitaciones: "Una sola jugada de 24 segundos: ejemplo táctico, no un ejercicio.",
    }),
    youtube("6Wx4xgovdqI", {
      tituloOriginal: "FUTSAL/ EJERCICIO DE TRANSICIONES",
      autor: "Carlos Cabezas Futsal",
      canal: "Carlos Cabezas Futsal",
      urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal",
      titulo: "Transiciones: 2 contra 1 y repliegue",
      ejercicios: ["jue-2v1-repliegue-dos-porterias"],
      idioma: "es",
      duracionSegundos: 192,
      correspondencia: "tema",
      queVer: "Pizarra animada: 2 contra 1 con un jugador que repliega, en 40 × 20 m (se puede adaptar a otras medidas).",
    }),
    youtube("V6AOEKb0Abo", {
      tituloOriginal: "FUTSAL/ EJERCICIO  3x2 + REPLIEGUE/FÚTBOL SALA",
      autor: "Carlos Cabezas Futsal",
      canal: "Carlos Cabezas Futsal",
      urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal",
      titulo: "Transiciones: 3 contra 2 y repliegue",
      ejercicios: ["def-3v2-tercero-toca-poste"],
      idioma: "es",
      duracionSegundos: 171,
      correspondencia: "tema",
      queVer: "Pizarra animada en 28 × 20 m: 3 contra 2 hacia portería y repliegue inmediato tras perder o finalizar.",
    }),
    youtube("nl_DEVFYh-g", {
      tituloOriginal: "Calentamiento de partido en Fútbol Sala | Pre-match Futsal warm up |Futsal",
      autor: "Futsal Training",
      canal: "Futsal Training",
      urlCanal: "https://www.youtube.com/@FutsalTraining",
      titulo: "Calentamiento de partido: activación sin balón y con balón",
      ejercicios: ["fis-calentamiento-balon"],
      idioma: "es",
      duracionSegundos: 287,
      correspondencia: "tema",
      queVer: "Un equipo de fútbol sala en pista cubierta hace el calentamiento antes del partido en dos fases: primero sin balón y después con balón.",
    }),
    youtube("h0yDwPtKgIo", {
      tituloOriginal: "FUTSAL/EJERCICIO 4x4 + BALÓN en la MANO/28x20",
      autor: "Carlos Cabezas Futsal",
      canal: "Carlos Cabezas Futsal",
      urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal",
      titulo: "4 contra 4 con un balón en la mano: atacar en superioridad",
      ejercicios: ["jue-4v3-superioridad"],
      idioma: "es",
      duracionSegundos: 202,
      correspondencia: "tema",
      queVer: "Pizarra animada en 28 × 20 m: un jugador de cada equipo lleva un balón en la mano y no puede defender, así que cada ataque es en superioridad.",
    }),
    youtube("X28OoV4XF9A", {
      tituloOriginal: "FUTSAL/JUEGO DEL BILLAR/ POSESIÓN/EJERCICIO",
      autor: "Carlos Cabezas Futsal",
      canal: "Carlos Cabezas Futsal",
      urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal",
      titulo: "Juego del billar: posesión para el calentamiento",
      ejercicios: ["tec-posesion-dos-toques"],
      idioma: "es",
      duracionSegundos: 116,
      correspondencia: "tema",
      queVer: "Pizarra animada: un juego de posesión que sirve para empezar el calentamiento o como juego en la parte principal, ajustando espacio y reglas.",
    }),
    youtube("NDUuh2i4eLw", {
      tituloOriginal: "Ejercicio de Calentamiento de Fútbol Sala: Segundo Palo",
      autor: "Jose Antonio Valle",
      canal: "Jose Antonio Valle",
      urlCanal: "https://www.youtube.com/@VALLEGALLEGO",
      titulo: "Calentamiento con llegada al segundo palo",
      ejercicios: ["tiro-segundo-palo", "fis-calentamiento-balon"],
      idioma: "es",
      duracionSegundos: 41,
      correspondencia: "tema",
      queVer: "Pizarra animada en media pista: pase, centro y llegada al segundo palo con portero, como ejercicio de calentamiento.",
      limitaciones: "Animación corta y sin voz.",
    }),
    youtube("A5BW9TYab3o", {
      tituloOriginal: "Jugada de estrategia de saque de banda de fútbol sala: Saque de banda contra zona",
      autor: "Jose Antonio Valle",
      canal: "Jose Antonio Valle",
      urlCanal: "https://www.youtube.com/@VALLEGALLEGO",
      titulo: "Saque de banda cercano contra defensa en zona",
      ejercicios: ["jue-banda-pantalla"],
      idioma: "es",
      duracionSegundos: 9,
      correspondencia: "tema",
      queVer: "Pizarra animada de 9 segundos: una jugada de saque de banda cerca del área pensada para una defensa en zona.",
      limitaciones: "Muy corta y sin voz: repítela y sigue cada jugador por separado.",
    }),
    youtube("g5ahmHIueJI", {
      tituloOriginal: "Futsal: Receiving the Ball as a Pivot",
      autor: "James Moore",
      canal: "James Moore",
      urlCanal: "https://www.youtube.com/@JamesMooreFutsal",
      titulo: "El pívot: movimientos para recibir el balón",
      ejercicios: ["piv-espaldas-descarga"],
      idioma: "en",
      duracionSegundos: 228,
      correspondencia: "tema",
      queVer: "Explicación con pizarra y jugadas de partidos: los movimientos y la técnica del pívot para recibir el balón.",
    }),
    youtube("xJ_wVS5L51E", {
      tituloOriginal: "FUTSAL/ EJERCICIO PARA TRABAJAR EL PIVOT.",
      autor: "Carlos Cabezas Futsal",
      canal: "Carlos Cabezas Futsal",
      urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal",
      titulo: "Ataque con pívot usando comodines y miniporterías",
      ejercicios: ["jue-pivot-apoyo"],
      idioma: "es",
      duracionSegundos: 188,
      correspondencia: "tema",
      queVer: "Pizarra animada: un juego de ataque con pívot, con comodines de apoyo y miniporterías.",
    }),
    youtube("p4wR_6cqw6g", {
      tituloOriginal: "EJERCICIO para MEJORAR la FINALIZACIÓN en FÚTBOL SALA",
      autor: "Carlos Cabezas Futsal",
      canal: "Carlos Cabezas Futsal",
      urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal",
      titulo: "Finalizar tras un 1 contra 1, con repliegue",
      ejercicios: ["tac-1v1-porteros"],
      idioma: "es",
      duracionSegundos: 182,
      correspondencia: "tema",
      queVer: "Pizarra animada: un ejercicio de finalización que también trabaja el 1 contra 1 y los repliegues.",
    }),
    youtube("rm_fbSfzNFI", {
      tituloOriginal: "Ejercicios de finalización al segundo palo y contragolpes en Fútbol Sala | Futsal attack drills",
      autor: "Futsal Training",
      canal: "Futsal Training",
      urlCanal: "https://www.youtube.com/@FutsalTraining",
      titulo: "Finalización al segundo palo y contragolpes",
      ejercicios: ["tiro-segundo-palo"],
      idioma: "es",
      duracionSegundos: 224,
      correspondencia: "tema",
      queVer: "Sesión real en pista cubierta: mover el balón para llegar al segundo palo y un ejercicio sencillo de contragolpe.",
      limitaciones: "Grabado con gran angular desde lo alto: los jugadores se ven pequeños.",
    }),
    // Lote 122, segunda ronda: presión, contraataques, tiro, córner, orientación defensiva, saque del portero y faltas.
    youtube("yEHH3VwGtwA", {
      tituloOriginal: "FÚTBOL SALA.Trabajo para mejora de la defensa alta y superioridades",
      autor: "futboltactico",
      canal: "futboltactico",
      urlCanal: "https://www.youtube.com/@futboltactico",
      titulo: "Presión alta en pista: defender la salida rival",
      ejercicios: ["def-presion-salida"],
      idioma: "es",
      duracionSegundos: 29,
      correspondencia: "tema",
      queVer: "Entrenamiento real grabado desde arriba: un equipo saca el balón con sus movimientos de salida y el otro presiona alto según su tipo de defensa.",
      limitaciones: "Plano cenital y corto (29 s): se ve la colocación, no los detalles de cada jugador.",
    }),
    youtube("BYpeRngHevM", {
      tituloOriginal: "Cómo salir de la presión en fútbol sala",
      autor: "DeportesUncomo",
      canal: "DeportesUncomo",
      urlCanal: "https://www.youtube.com/@DeportesUncomo",
      titulo: "Cómo salir de la presión: explicación con pizarra",
      ejercicios: ["jue-salida-presion"],
      idioma: "es",
      duracionSegundos: 170,
      correspondencia: "tema",
      queVer: "Un entrenador en pista explica con una pizarra cómo colocarse y mover el balón para superar la presión del rival en la salida.",
    }),
    youtube("-9ggTfHSUzc", {
      tituloOriginal: "Ejercicio de fútbol sala: 3 contra 2 y 2 contra 1",
      autor: "Jose Antonio Valle",
      canal: "Jose Antonio Valle",
      urlCanal: "https://www.youtube.com/@VALLEGALLEGO",
      titulo: "3 contra 2 y 2 contra 1 por tríos, con repliegue",
      ejercicios: ["jue-transicion-oleadas"],
      idioma: "es",
      duracionSegundos: 24,
      correspondencia: "tema",
      queVer: "Pizarra animada: un trío ataca 3 contra 2; al terminar, dos de ellos repliegan y se juega 2 contra 1 hacia la otra portería.",
      limitaciones: "Animación corta y sin voz: la descripción del vídeo detalla el número de jugadores y el espacio.",
    }),
    youtube("9KE6a_r1bLU", {
      tituloOriginal: "2 Tareas para Mejorar Situaciones 3vs2 en Fútbol-Sala",
      autor: "Fútbol-Sala: La casa del entrenador",
      canal: "Fútbol-Sala: La casa del entrenador",
      urlCanal: "https://www.youtube.com/@lacasadelentrenadorfs",
      titulo: "Dos tareas para mejorar el 3 contra 2",
      ejercicios: ["jue-3v2-finalizar"],
      idioma: "es",
      duracionSegundos: 227,
      correspondencia: "tema",
      queVer: "Pizarra animada: un 3 contra 3 que se convierte en 3 contra 2 más repliegue, y un 4 contra 4 con muchas situaciones de 3 contra 2; amplitud, profundidad y ocupación de espacios.",
    }),
    youtube("RaKeFtR94gY", {
      tituloOriginal: "Futsal Shooting Drill #1 | 3 Variations",
      autor: "La Vida Fútbol",
      canal: "La Vida Fútbol",
      urlCanal: "https://www.youtube.com/@LaVidaFutbol",
      titulo: "Tiro con tres variantes: sin oposición, con oposición parcial y con oposición",
      ejercicios: ["tiro-espacio-reducido"],
      idioma: "en",
      duracionSegundos: 255,
      correspondencia: "tema",
      queVer: "Animación en 3D de la pista: el mismo ejercicio de tiro progresa de sin defensor a defensor que molesta y a defensor real.",
    }),
    youtube("JoG6lDYAM14", {
      tituloOriginal: "JUGADA de CORNER FUTSAL - Bloqueo y pasillo | Estrategia Fútbol sala",
      autor: "Futsal Training",
      canal: "Futsal Training",
      urlCanal: "https://www.youtube.com/@FutsalTraining",
      titulo: "Córner: bloqueo y pasillo",
      ejercicios: ["jue-corner-pantalla"],
      idioma: "es",
      duracionSegundos: 122,
      correspondencia: "tema",
      queVer: "El entrenador la explica con una tableta y después su equipo la ejecuta en pista: un córner con bloqueo y pasillo, como dice su título.",
    }),
    youtube("MG6CpTML72I", {
      tituloOriginal: "¿Tapar el Medio o la Banda? Cómo Orientar la Defensa en Fútbol Sala",
      autor: "Fútbol-Sala: La casa del entrenador",
      canal: "Fútbol-Sala: La casa del entrenador",
      urlCanal: "https://www.youtube.com/@lacasadelentrenadorfs",
      titulo: "¿Tapar el medio o la banda? Orientar la defensa",
      ejercicios: ["def-temporizar-banda"],
      idioma: "es",
      duracionSegundos: 488,
      correspondencia: "tema",
      queVer: "Pizarra animada: hacia dónde llevar al atacante según la altura de la defensa (alta, media o baja) y lo que pide el rival.",
    }),
    youtube("ngKbXpKZ3VU", {
      tituloOriginal: "Portero: saque con las manos | Fútbol",
      autor: "SIKANA Español",
      canal: "SIKANA Español",
      urlCanal: "https://www.youtube.com/@SikanaEspanol",
      titulo: "Portero: sacar el balón con las manos",
      ejercicios: ["por-saque-mano"],
      idioma: "es",
      duracionSegundos: 118,
      correspondencia: "tema",
      queVer: "No es de futsal: un portero en un campo de hierba muestra la técnica del saque con la mano.",
      limitaciones: "Fútbol 11, en hierba y con portería grande: sirve el gesto, no las distancias.",
    }),
    youtube("F81MIbx3mvY", {
      tituloOriginal: "El saque del portero futsal. VÍDEO.  001/007",
      autor: "futboltactico",
      canal: "futboltactico",
      urlCanal: "https://www.youtube.com/@futboltactico",
      titulo: "El saque con la mano del portero de futsal",
      ejercicios: ["por-saque-mano"],
      idioma: "es",
      duracionSegundos: 47,
      correspondencia: "tema",
      queVer: "En pista de futsal: el portero practica el saque con una sola mano, primero sentado y luego de pie, buscando precisión y rapidez para empezar la transición.",
    }),
    youtube("t_nBgbrbyAA", {
      tituloOriginal: "Ejercicio de porteros de fútbol sala: Saque e intervención",
      autor: "Jose Antonio Valle",
      canal: "Jose Antonio Valle",
      urlCanal: "https://www.youtube.com/@VALLEGALLEGO",
      titulo: "Porteros: saque e intervención",
      ejercicios: ["por-saque-segun-distancia"],
      idioma: "es",
      duracionSegundos: 55,
      correspondencia: "tema",
      queVer: "Pizarra animada: tres porteros alternan un saque a un compañero y una intervención en portería.",
      limitaciones: "Animación corta y sin voz.",
    }),
    youtube("a4mvaQJsBx8", {
      tituloOriginal: "Aprende jugada de estrategia de falta en futbol sala",
      autor: "Carlos Cabezas Futsal",
      canal: "Carlos Cabezas Futsal",
      urlCanal: "https://www.youtube.com/@CarlosCabezasfutsal",
      titulo: "Análisis: una jugada ensayada de falta",
      ejercicios: [],
      guias: ["abp-faltas"],
      idioma: "es",
      duracionSegundos: 22,
      correspondencia: "ejemplo",
      queVer: "Una falta de partido analizada con dibujos encima: los movimientos de la jugada ensayada hasta el tiro.",
      limitaciones: "Una sola jugada de 22 segundos: ejemplo táctico, no un ejercicio.",
    }),
    youtube("FaLrF30WB_M", {
      tituloOriginal: "\"Como colocar una barrera en futsal\"😯🤔⚽",
      autor: "Desafío futsal M & fútbol chapas San Vicente R",
      canal: "Desafío futsal M & fútbol chapas San Vicente R",
      urlCanal: "https://www.youtube.com/@Desaf%C3%ADofutsal.M",
      titulo: "Cómo colocar la barrera en una falta cercana",
      ejercicios: [],
      guias: ["abp-faltas"],
      idioma: "es",
      duracionSegundos: 361,
      correspondencia: "tema",
      queVer: "En pista exterior: cómo se colocan los jugadores en la barrera ante una falta cerca de la portería y cómo uno puede hacer de barrera y marcar a la vez.",
      limitaciones: "Mezcla la explicación de la barrera con un tutorial de tiro del autor.",
    }),
  ].map(lote122),
);

// Lote 124: alternativas que SÍ se reproducen insertadas (comprobado con `scripts/video/comprobar-insercion.mjs`) para
// los vídeos bloqueados por su titular: el «11+» de FIFA (demostración completa de The Jackson Clinics, empezando en cada
// ejercicio, y ejercicios sueltos de fisioterapeutas) y las fintas (bloqueado por la música).
const lote124 = (v: RecursoVideo): RecursoVideo => ({ ...v, verificado: "2026-12-16" });
VIDEOS.push(
  ...[
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: abrir y cerrar la cadera en carrera (demostración de fisioterapeutas)",
      ejercicios: ["fis-movilidad-cadera-tobillo"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 30,
      correspondencia: "tema",
      queVer: "Desde el segundo 30: trote hasta el cono, se eleva la rodilla y se abre la cadera hacia fuera; después, hacia dentro. Demostrado por dos deportistas con The Jackson Clinics (fisioterapia).",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: apoyar y cambiar de dirección sin que la rodilla se meta hacia dentro",
      ejercicios: ["vel-frenada-controlada"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 135,
      correspondencia: "tema",
      queVer: "Desde el minuto 2:15: carrera hasta el cono, apoyo y cambio de dirección; la indicación en pantalla es no dejar que la rodilla vaya hacia dentro.",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: planchas frontal y lateral, con sus tres niveles",
      ejercicios: ["fis-core-planchas"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 150,
      correspondencia: "tema",
      queVer: "Desde el minuto 2:30: plancha frontal (fácil, levantando una pierna, y sosteniendo una pierna arriba) y después la plancha lateral en tres niveles. Espalda recta y cadera nivelada.",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: isquiotibiales nórdicos con un compañero",
      ejercicios: ["fis-prevencion-nordico"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 225,
      correspondencia: "tema",
      queVer: "Desde el minuto 3:45: de rodillas, el compañero sujeta los tobillos y el deportista se inclina hacia delante despacio, con el cuerpo recto, hasta donde controle; luego se recoge con las manos.",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: equilibrio a una pierna sujetando el balón",
      ejercicios: ["fis-equilibrio-unipodal"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 275,
      correspondencia: "tema",
      queVer: "Desde el minuto 4:35: apoyo en una pierna, con la cadera y la rodilla un poco flexionadas, sujetando el balón; 30 segundos por pierna.",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: equilibrio a una pierna lanzando el balón a un compañero",
      ejercicios: ["fis-equilibrio-devolver-pases"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 285,
      correspondencia: "tema",
      queVer: "Desde el minuto 4:45: en una pierna, frente a un compañero a 2-3 metros, se lanzan el balón sin perder el equilibrio; la rodilla no se mete hacia dentro.",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: saltos verticales con aterrizaje suave",
      ejercicios: ["fis-prevencion-aterrizajes"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 330,
      correspondencia: "tema",
      queVer: "Desde el minuto 5:30: salto vertical con los dos pies y aterrizaje suave flexionando cadera, rodillas y tobillos, con las rodillas alineadas.",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: saltos laterales a una pierna",
      ejercicios: ["fis-pliometria-laterales"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 340,
      correspondencia: "tema",
      queVer: "Desde el minuto 5:40: salto de un metro hacia el lado, aterrizando en la otra pierna con cadera, rodilla y tobillo flexionados; se sostiene 1-2 segundos.",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("eMpu5GQbF58", {
      tituloOriginal: "FIFA 11+ Injury Prevention Program | The Jackson Clinics Physical Therapy",
      autor: "The Jackson Clinics Physical Therapy",
      canal: "The Jackson Clinics Physical Therapy",
      urlCanal: "https://www.youtube.com/@thejacksonclinics",
      titulo: "«11+»: saltos en cruz adelante, atrás y a los lados",
      ejercicios: ["fis-potencia-saltos-horizontales"],
      idioma: "en",
      duracionSegundos: 371,
      inicioSegundos: 350,
      correspondencia: "tema",
      queVer: "Desde el minuto 5:50: saltos con los dos pies hacia delante, atrás, a los lados y en diagonal sobre una cruz imaginaria, con rodillas, cadera y tobillos flexionados.",
      limitaciones: "Es el programa «11+» completo: empieza en este ejercicio y sigue con los demás. En césped (fútbol 11), con indicaciones en inglés en pantalla.",
    }),
    youtube("Yb6yPPLXMM8", {
      tituloOriginal: "How To Perform A Nordic Curl: Hamstring Strengthening with Mangiarelli Rehabilitation",
      autor: "Mangiarelli Rehabilitation",
      canal: "Mangiarelli Rehabilitation",
      urlCanal: "https://www.youtube.com/@mangiarellirehabilitation",
      titulo: "Isquiotibiales nórdicos: técnica explicada por un fisioterapeuta",
      ejercicios: ["fis-prevencion-nordico"],
      idioma: "en",
      duracionSegundos: 59,
      correspondencia: "tema",
      queVer: "Un fisioterapeuta muestra el nórdico en una pista cubierta: posición de rodillas, bajada lenta con el cuerpo recto y cómo frenar con las manos.",
      limitaciones: "No es específico de futsal: es un ejercicio de fuerza general.",
    }),
    youtube("-4LVK1crLSw", {
      tituloOriginal: "The ULTIMATE Bulgarian Split Squat Tutorial",
      autor: "Squat University",
      canal: "Squat University",
      urlCanal: "https://www.youtube.com/@SquatUniversity",
      titulo: "Sentadilla búlgara: colocación, profundidad e inclinación del tronco",
      ejercicios: ["fue-sentadilla-bulgara"],
      idioma: "en",
      duracionSegundos: 498,
      correspondencia: "tema",
      queVer: "Un fisioterapeuta (Squat University) explica la distancia entre pies, la altura del banco y la inclinación del tronco, con la vista de cerca de los pies y de las rodillas.",
      limitaciones: "No es específico de futsal: es fuerza en gimnasio.",
    }),
    youtube("AzZLYpEc93E", {
      tituloOriginal: "Jump Landing Technique",
      autor: "BSR Physical Therapy",
      canal: "BSR Physical Therapy",
      urlCanal: "https://www.youtube.com/@bsrphysicaltherapy1392",
      titulo: "Aterrizar bien de un salto: rodillas, cadera y tronco",
      ejercicios: ["fis-prevencion-aterrizajes"],
      idioma: "en",
      duracionSegundos: 35,
      correspondencia: "tema",
      queVer: "Un fisioterapeuta muestra el aterrizaje correcto: rodillas flexionadas, cadera atrás, tronco algo adelantado y caída suave.",
      limitaciones: "Corto (35 s) y sin balón.",
    }),
    youtube("glnA5hh4EXs", {
      tituloOriginal: "Single Leg Jumping/Landing Drills",
      autor: "RC Performance Training",
      canal: "RC Performance Training",
      urlCanal: "https://www.youtube.com/@rcperformancetraining",
      titulo: "Tres ejercicios de salto y aterrizaje a una pierna",
      ejercicios: ["fis-pliometria-laterales"],
      idioma: "en",
      duracionSegundos: 182,
      correspondencia: "tema",
      queVer: "Un preparador físico explica y muestra tres ejercicios de salto y aterrizaje a una pierna, en los tres planos de movimiento (empezando por arriba y abajo).",
      limitaciones: "No es específico de futsal.",
    }),
    youtube("YiBqolSvDQg", {
      tituloOriginal: "Deceleration Drills for Sports Performance and Injury Prevention",
      autor: "jfreeperformance",
      canal: "jfreeperformance",
      urlCanal: "https://www.youtube.com/@jfreeperformance",
      titulo: "Ejercicios de frenada para cambiar de dirección sin lesionarse",
      ejercicios: ["vel-frenada-controlada"],
      idioma: "en",
      duracionSegundos: 151,
      correspondencia: "tema",
      queVer: "En césped: carreras con frenada en pocos pasos y cambio de dirección, para aprender a detenerse con control.",
      limitaciones: "No es específico de futsal: es preparación física en hierba.",
    }),
    youtube("FX-PGQSDNP8", {
      tituloOriginal: "Futbol Sala: prevención de lesiones musculares",
      autor: "Egarsat Mutua",
      canal: "Egarsat Mutua",
      urlCanal: "https://www.youtube.com/@EgarsatMutua",
      titulo: "Fútbol sala: calentamiento para prevenir lesiones musculares (FC Barcelona)",
      ejercicios: ["fis-calentamiento-neuromuscular"],
      idioma: "es",
      duracionSegundos: 127,
      correspondencia: "tema",
      queVer: "En pista de fútbol sala, Álex Constantino (FC Barcelona) hace un calentamiento de prevención de lesiones musculares y ejercicios de recuperación.",
    }),
    youtube("Ae82sBA6JGo", {
      tituloOriginal: "Aprende 5 Regates BÁSICOS pero EFECTIVOS para humillar a los rivales en Fútbol Sala",
      autor: "Delantero09",
      canal: "Delantero09",
      urlCanal: "https://www.youtube.com/@Delantero09",
      titulo: "Cinco fintas y regates de fútbol sala, paso a paso",
      ejercicios: ["hab-fintas-cono"],
      idioma: "es",
      duracionSegundos: 703,
      correspondencia: "tema",
      queVer: "Dos jugadores en una pista exterior de fútbol sala: cada finta se explica por pasos (por ejemplo, el amago de tacón: tacón en diagonal al rival, agarrarse en el último instante y salir rápido a por el balón).",
      limitaciones: "Pista exterior; el vídeo es largo (casi 12 min): cada finta va por separado.",
    }),
    youtube("Syvr7sWm3rU", {
      tituloOriginal: "TÉCNICA FUTSAL - Cómo MEJORAR tus REGATES | Coordinación óculo pédica",
      autor: "Futsal Training",
      canal: "Futsal Training",
      urlCanal: "https://www.youtube.com/@FutsalTraining",
      titulo: "Regate con conos: ejercicios técnicos de futsal",
      ejercicios: ["hab-fintas-cono"],
      idioma: "es",
      duracionSegundos: 200,
      correspondencia: "tema",
      queVer: "En pista cubierta de fútbol sala: un jugador encadena regates y cambios de ritmo entre conos, de lo básico a lo intermedio.",
    }),
  ].map(lote124),
);

// Lote 120: los vídeos alojados por la app (licencia libre), en el mismo manifiesto: una sola videoteca.
VIDEOS.push(...VIDEOS_LOCALES);

/**
 * Lote 124: vídeos de YouTube cuyo reproductor insertado muestra un error (comprobado el 2026-12-16 con
 * `scripts/video/comprobar-insercion.mjs`, que carga cada uno en el reproductor oficial desde la propia app). Conservan
 * su id y sus relaciones, pero dejan de ofrecerse como reproducibles en la app: pasan a enlace y la tarjeta dice por qué.
 * Cada ejercicio afectado tiene una alternativa que sí se reproduce (o lo dice el informe del lote 124).
 */
export const BLOQUEOS_INSERCION: Record<string, string> = {
  "yt-ijlZzNkgUSA": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-MY-IC4ptlhU": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-mFpOPRUohgA": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-1FTBApO6WWI": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-gf-XEapqXPU": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-U4qn6CHzZ2Q": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-rfZ-i7erbaY": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-oN15EId6A3U": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-V76W_0EaKcg": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-rPugh9vf9Hg": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt--qLxW9S1CoM": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-q_4OC5tUCro": "Este vídeo tiene contenido de FIFA, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
  "yt-u5-HcEuaQIw": "Este vídeo tiene música de LatinAutor - UMPG, que bloquea su reproducción dentro de otras aplicaciones (comprobado el 2026-12-16).",
};
for (const [i, v] of VIDEOS.entries()) {
  const motivo = BLOQUEOS_INSERCION[v.id];
  if (!motivo) continue;
  VIDEOS[i] = {
    ...v,
    modalidad: "enlace",
    bloqueoInsercion: motivo,
    verificado: "2026-12-16",
    restricciones: [...v.restricciones.filter((r) => !/reproductor oficial/i.test(r)), "Su titular bloquea la reproducción dentro de otras aplicaciones: solo se ve en YouTube, con conexión."],
  };
}

/**
 * Lote 123: si se puede ver sin Internet. Solo los vídeos alojados por la app (licencia que permite copiarlos) se pueden
 * descargar; los de YouTube y los enlaces necesitan conexión siempre (sus condiciones no permiten guardarlos).
 */
export type DisponibilidadVideo = "sin-conexion" | "necesita-descarga" | "necesita-internet" | "solo-enlace" | "no-insertable";
export const TEXTO_DISPONIBILIDAD: Record<DisponibilidadVideo, string> = {
  "sin-conexion": "Disponible sin conexión: guardado en este dispositivo",
  "necesita-descarga": "Necesita descarga: guárdalo para verlo sin conexión",
  "necesita-internet": "Necesita Internet: descarga no permitida por su plataforma",
  "solo-enlace": "Necesita Internet: se abre en su plataforma (descarga no permitida)",
  "no-insertable": "Reproducción no disponible en la app: su titular la bloquea. Se abre en YouTube",
};
export function disponibilidadDe(v: RecursoVideo, guardado: boolean): DisponibilidadVideo {
  if (v.modalidad === "local") return guardado ? "sin-conexion" : "necesita-descarga";
  if (v.bloqueoInsercion) return "no-insertable";
  return v.modalidad === "insercion" ? "necesita-internet" : "solo-enlace";
}

/** Lote 122: vídeos unidos directamente a una ficha de la guía táctica (sin ejercicio que lo practique). */
export function videosDeGuia(guiaId: string): RecursoVideo[] {
  return VIDEOS.filter((v) => v.estado === "integrado" && (v.guias ?? []).includes(guiaId));
}

/** Vídeos de una jugada de la cancha: solo los integrados. */
export function videosDeJugada(jugadaId: string): RecursoVideo[] {
  return VIDEOS.filter((v) => v.estado === "integrado" && (v.jugadas ?? []).includes(jugadaId));
}

/** Vídeos que se muestran en la ficha de un ejercicio: solo los integrados. */
export function videosDeEjercicio(ejercicioId: string): RecursoVideo[] {
  // Lote 124: los que su titular bloquea en la app (solo enlace a YouTube) van después de los que sí se reproducen.
  return VIDEOS.filter((v) => v.estado === "integrado" && v.ejercicios.includes(ejercicioId)).sort((a, b) => Number(Boolean(a.bloqueoInsercion)) - Number(Boolean(b.bloqueoInsercion)));
}

/** Dirección del reproductor insertado: dominio sin cookies de YouTube y sin vídeos de otros canales al terminar. */
export function urlInsercion(v: RecursoVideo): string | null {
  if (v.modalidad !== "insercion" || v.plataforma !== "youtube" || !v.idPlataforma || !/^[\w-]{11}$/.test(v.idPlataforma)) return null;
  const inicio = v.inicioSegundos && Number.isInteger(v.inicioSegundos) && v.inicioSegundos > 0 ? `&start=${v.inicioSegundos}` : "";
  return `https://www.youtube-nocookie.com/embed/${v.idPlataforma}?rel=0${inicio}`;
}

/**
 * Lote 122: qué derechos tiene la app sobre cada recurso, deducido de cómo se incorpora y de su licencia. No hay una
 * categoría «derechos desconocidos»: un recurso así no entra en el manifiesto (lo vigila `videos-derechos.test.ts`).
 */
export type TipoDerechos = "dominio-publico" | "creative-commons" | "autorizacion-expresa" | "reproduccion-oficial" | "solo-enlace";
export interface DerechosVideo {
  tipo: TipoDerechos;
  /** Nombre corto para la tarjeta: «Dominio público», «CC BY 3.0», «Reproductor oficial de YouTube», «Solo enlace». */
  etiqueta: string;
  descargar: boolean;
  modificar: boolean;
  redistribuir: boolean;
  atribucion: boolean;
}

export function derechosDe(v: RecursoVideo): DerechosVideo {
  if (v.modalidad === "local") {
    // Lote 126: permiso por escrito del titular (`autorizaciones.ts`); la prueba exige que cubra este vídeo.
    if (v.autorizacion)
      return { tipo: "autorizacion-expresa", etiqueta: `Autorización expresa de ${v.autor}`, descargar: true, modificar: true, redistribuir: true, atribucion: true };
    if (/^dominio p[uú]blico/i.test(v.licencia))
      return { tipo: "dominio-publico", etiqueta: "Dominio público", descargar: true, modificar: true, redistribuir: true, atribucion: true };
    // CC BY y CC BY-SA permiten las tres cosas; NC o ND no entran como vídeo local.
    return { tipo: "creative-commons", etiqueta: v.licencia, descargar: true, modificar: true, redistribuir: true, atribucion: true };
  }
  if (v.modalidad === "insercion")
    return { tipo: "reproduccion-oficial", etiqueta: `Reproductor oficial de ${NOMBRE_PLATAFORMA[v.plataforma]}`, descargar: false, modificar: false, redistribuir: false, atribucion: true };
  return { tipo: "solo-enlace", etiqueta: "Solo enlace a la publicación original", descargar: false, modificar: false, redistribuir: false, atribucion: true };
}

export function duracionLegible(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return m ? `${m} min${s ? ` ${s} s` : ""}` : `${s} s`;
}

export const NOMBRE_IDIOMA: Record<RecursoVideo["idioma"], string> = { es: "en español", en: "en inglés", pt: "en portugués" };
