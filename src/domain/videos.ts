/**
 * Manifiesto audiovisual de la biblioteca (lotes 90–91). Datos del código: no se guardan ni viajan en las copias.
 *
 * Tres modalidades, y la app las distingue siempre:
 * - `insercion`: el reproductor oficial de la plataforma (YouTube, dominio sin cookies), cargado SOLO cuando la persona
 *   lo pide. Necesita conexión. El archivo no se descarga, no se copia y no se guarda para verlo sin conexión.
 * - `enlace`: solo un enlace a la página original.
 * - `local`: un archivo alojado por la app (`public/media`). Solo con una licencia o autorización que permita copiarlo y
 *   distribuirlo; hoy NO hay ninguno.
 *
 * Qué está verificado de cada recurso: que existe, quién lo publica (nombre y dirección del canal) y que su autor
 * permite insertarlo (el servicio oEmbed de YouTube responde 200; responde 401 cuando el autor desactiva la inserción),
 * en la fecha indicada. Lo que NO: la calidad técnica de cada gesto. Los vídeos de divulgación se estudiaron por su
 * transcripción (ver `fuentes.ts`) y las imágenes no las ha revisado nadie del proyecto: por eso la ficha dice que el
 * vídeo trata el tema y no que sea la demostración validada del ejercicio.
 */

export type EstadoVideo = "verificado" | "pendiente" | "descartado" | "integrado" | "no-disponible";
export type ModalidadVideo = "insercion" | "enlace" | "local";
/** `exacta`: muestra este mismo ejercicio. `tema`: trata el gesto o la idea, con otros montajes. */
export type Correspondencia = "exacta" | "tema";

export interface RecursoVideo {
  id: string;
  /** Ejercicios de la biblioteca a los que acompaña. */
  ejercicios: string[];
  /** Jugadas de la cancha a las que acompaña (lote 99): el mismo registro se reutiliza, sin duplicar la procedencia. */
  jugadas?: string[];
  /** Título en español para la ficha (traducido si el original está en otro idioma). */
  titulo: string;
  /** Título exacto en la plataforma (según oEmbed), el que se usa en la atribución. */
  tituloOriginal: string;
  /** Quién lo publica, tal y como figura en la plataforma (el nombre del canal según oEmbed). */
  autor: string;
  canal: string;
  urlCanal: string;
  url: string;
  plataforma: "youtube" | "fifa-training-centre" | "propia";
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
}

const HOY = "2026-12-09";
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
  datos: Pick<RecursoVideo, "ejercicios" | "titulo" | "tituloOriginal" | "autor" | "idioma" | "duracionSegundos" | "correspondencia" | "queVer"> & {
    canal: string;
    urlCanal: string;
    fuente?: string;
  },
): RecursoVideo {
  return {
    id: `yt-${id}`,
    plataforma: "youtube",
    idPlataforma: id,
    url: `https://www.youtube.com/watch?v=${id}`,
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

/** Vídeos de una jugada de la cancha: solo los integrados. */
export function videosDeJugada(jugadaId: string): RecursoVideo[] {
  return VIDEOS.filter((v) => v.estado === "integrado" && (v.jugadas ?? []).includes(jugadaId));
}

/** Vídeos que se muestran en la ficha de un ejercicio: solo los integrados. */
export function videosDeEjercicio(ejercicioId: string): RecursoVideo[] {
  return VIDEOS.filter((v) => v.estado === "integrado" && v.ejercicios.includes(ejercicioId));
}

/** Dirección del reproductor insertado: dominio sin cookies de YouTube y sin vídeos de otros canales al terminar. */
export function urlInsercion(v: RecursoVideo): string | null {
  if (v.modalidad !== "insercion" || v.plataforma !== "youtube" || !v.idPlataforma || !/^[\w-]{11}$/.test(v.idPlataforma)) return null;
  return `https://www.youtube-nocookie.com/embed/${v.idPlataforma}?rel=0`;
}

export function duracionLegible(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return m ? `${m} min${s ? ` ${s} s` : ""}` : `${s} s`;
}

export const NOMBRE_IDIOMA: Record<RecursoVideo["idioma"], string> = { es: "en español", en: "en inglés", pt: "en portugués" };
