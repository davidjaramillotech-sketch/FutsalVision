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

/** Última comprobación de todo el manifiesto (oEmbed, inserción permitida y páginas de FIFA con 200). */
const HOY = "2026-12-10";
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
  datos: Pick<RecursoVideo, "ejercicios" | "jugadas" | "titulo" | "tituloOriginal" | "autor" | "idioma" | "duracionSegundos" | "correspondencia" | "queVer"> & {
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

/**
 * Lote 107: táctica ofensiva y defensiva, portero-jugador, estrategia y la cruz del portero. Comprobado el 2026-12-10 para
 * cada vídeo: oEmbed 200, la página pública dice `playableInEmbed: true` y estado OK, y su duración. Lo que dice cada
 * «Qué mirar» sale del título y de la descripción que publica el autor (capítulos incluidos); las imágenes no las ha
 * revisado nadie del proyecto. Descartados en esta búsqueda: «Cómo entrenar la defensa en zona» (Acadef Fútbol: no
 * consta que sea fútbol sala), una jugada de 6 s sin explicación y dos vídeos que repetían un tema ya cubierto.
 */
const DIA_107 = "2026-12-10";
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
      ejercicios: ["hab-proteccion-suela", "hab-proteccion-cono"],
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
