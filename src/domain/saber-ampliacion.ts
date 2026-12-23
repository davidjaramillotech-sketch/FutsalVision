import type { FichaSaber } from "./saber-tipos";

/**
 * Ampliación del conocimiento de la IA propia (2026-12-21): las áreas que se quedaron cortas en la primera expansión
 * (reglamento, análisis, mentalidad, entrenadores, historia, posiciones, balón parado, porteros y nutrición).
 *
 * Mismos criterios que el resto: conocimiento redactado y revisado, sin cifras dudosas; reglamento según las Reglas de
 * Juego de Futsal de la FIFA 2026-27 (S24) y pidiendo comprobar la edición vigente; mentalidad como pautas generales
 * que remiten a Mente y Flow y, si hace falta, a un profesional; historia sin biografías y marcada como actualizable;
 * nutrición y salud como pautas generales que no sustituyen a un profesional. Las referencias (ejercicios, lecciones,
 * conceptos, guía y rutas) existen: lo vigila `tests/unit/saber.test.ts`.
 */

const REGLA = "Reglas de Juego de Futsal de la FIFA, edición 2026-27. Consulta siempre la edición vigente y las normas de tu competición, que pueden adaptarlas (sobre todo en categorías de base).";
const MENTE = { texto: "Mente y Flow", href: "/mente" };
const AVISO_MENTE = "Si los nervios o el malestar te bloquean a menudo o afectan a tu vida fuera del deporte, habla con un profesional de la psicología.";

export const SABER_TACTICA_2: FichaSaber[] = [
  {
    id: "def-1v1",
    area: "tactica",
    sub: "Defensa",
    titulo: "Defender el 1 contra 1",
    claves: ["defender el 1 contra 1", "defender un 1 contra 1", "me encaran", "me encara", "me regatean", "me superan", "me gana el regate", "defensa individual del atacante", "temporizar al atacante", "perfil defensivo", "me pasan siempre", "me desbordan"],
    nivel: "principiante",
    directa: "Defender el 1 contra 1 es frenar, no entrar: llega rápido pero acaba con pasos cortos, colócate entre el atacante y tu portería con un perfil (un pie adelantado) que le oriente hacia la banda o hacia tu ayuda, mira el balón y no el cuerpo, y entra solo cuando el balón se separe de su pie.",
    explicacion:
      "En fútbol sala el atacante está cerca de la portería y con poco espacio: si entras y fallas, queda solo. Temporizar (retrasarle sin entrar) da tiempo a que llegue la ayuda y le empuja a zonas peores. Con faltas acumuladas, además, defender sin contacto es imprescindible.",
    pasos: [
      "Aproximación rápida y frenada con pasos cortos a uno o dos metros.",
      "Perfil: un pie adelantado para orientarle hacia la banda o hacia tu compañero.",
      "Peso en la parte delantera de los pies y rodillas flexionadas.",
      "Mira el balón; las fintas del cuerpo engañan.",
      "Entra cuando el balón se separa del pie o cuando llega la ayuda.",
    ],
    cuando: "En cualquier zona, pero sobre todo cerca del área y por banda, cuando el atacante recibe de cara y encara.",
    ejemplo: "El ala rival recibe en banda y te encara: frenas a un metro, perfil hacia la línea de banda, le dejas conducir hacia fuera y entras cuando toca el balón largo; tu cierre ya cierra el centro.",
    errores: [
      { error: "Entrar de lejos o lanzarse al suelo.", correccion: "Frena y espera el momento: entra cuando el balón se separa." },
      { error: "Ponerse de frente, con los pies en línea.", correccion: "Perfil con un pie adelantado para orientar." },
      { error: "Mirar las fintas del cuerpo.", correccion: "Mira el balón." },
    ],
    mejorar: ["Trabaja la frenada y el desplazamiento lateral sin cruzar los pies.", "Entrena 1 contra 1 con portería y luego con un compañero que llega a ayudar."],
    evitar: "Con cinco faltas acumuladas, cualquier contacto puede costar un tiro sin barrera: temporiza todavía más.",
    ejercicios: ["def-perfil-desplazamientos", "def-temporizar-banda", "def-1v1-porteria", "def-1v1-apoyo-diagonal", "tac-1v1-porteros"],
    lecciones: ["uno-contra-uno-defensivo", "temporizar", "perfil-corporal", "entre-balon-y-porteria"],
    guias: ["dm-presion", "dm-coberturas-ayudas"],
    profundizar: ["¿Cómo defiendo sin hacer faltas?", "¿Qué es hacer la cobertura a un compañero?"],
    preguntas: ["¿Cómo defiendo un 1 contra 1?", "¿Qué hago si siempre me regatean?"],
    fuentes: ["S3", "S37"],
  },
];

export const SABER_REGLAMENTO_2: FichaSaber[] = [
  {
    id: "reg-gol",
    area: "reglamento",
    sub: "Reglas fundamentales",
    titulo: "Cuándo es gol y desde qué saques se puede marcar directamente",
    claves: ["cuando es gol", "gol valido", "gol directo", "marcar directamente", "gol de saque de banda", "gol de corner", "gol de saque de esquina", "gol del portero", "gol de saque de centro", "puede marcar el portero", "se puede marcar de banda"],
    nivel: "principiante",
    directa: "Es gol cuando el balón entero cruza la línea de meta entre los postes y por debajo del larguero, sin infracción previa. Desde un saque de esquina o de centro se puede marcar directamente; desde un saque de banda, no, y el portero tampoco puede marcar lanzando con la mano a la portería rival.",
    explicacion:
      "Saber qué saques permiten gol directo cambia cómo se preparan: el saque de banda obliga a un segundo toque (por eso tantas jugadas de banda son de pase y remate), mientras que en un córner un golpeo directo y cerrado puede acabar dentro.",
    pasos: [
      "Gol: el balón entero sobre la línea de meta, entre postes y bajo el larguero.",
      "Saque de banda: no vale el gol directo; si entra sin que nadie la toque, se reanuda con saque de meta (o de esquina si entra en la propia).",
      "Saque de esquina y saque de centro: se puede marcar directamente al rival.",
      "Saque del portero con la mano: no se puede marcar directamente en la portería rival.",
    ],
    cuando: REGLA,
    evitar: "Las competiciones de base pueden tener normas propias (por ejemplo, sobre el saque del portero): comprueba las de la tuya.",
    conceptos: ["cuatro-segundos"],
    guias: ["abp-banda", "abp-corner"],
    profundizar: ["¿Qué jugadas de saque de banda funcionan?", "¿Cómo se ataca un saque de esquina?"],
    preguntas: ["¿Se puede marcar gol directo de saque de banda?", "¿Cuándo es gol en fútbol sala?"],
    fuentes: ["S24"],
  },
  {
    id: "reg-prorroga",
    area: "reglamento",
    sub: "Cambios y tiempo",
    titulo: "Empate, prórroga y tanda de penaltis",
    claves: ["prorroga", "empate", "tanda de penaltis", "penaltis al final", "tiempo extra", "que pasa si empatan", "desempate", "eliminatoria empatada", "faltas en la prorroga"],
    nivel: "intermedio",
    directa: "Si la competición exige un ganador, tras el empate se juega una prórroga (en el reglamento FIFA, dos partes de 5 minutos) y, si sigue el empate, una tanda de penaltis desde la marca de 6 metros. Las faltas acumuladas de la segunda parte siguen contando en la prórroga.",
    explicacion:
      "Muchas ligas aceptan el empate; las eliminatorias no. Que las faltas de la segunda parte sigan contando es clave para la estrategia: un equipo cargado de faltas al final del partido llega a la prórroga con poco margen para defender con contacto.",
    pasos: [
      "Empate en partido que necesita ganador: prórroga, si lo dice la competición.",
      "Prórroga: dos partes cortas; el reloj se para como en el resto del partido.",
      "Las faltas acumuladas de la segunda parte continúan en la prórroga.",
      "Si persiste el empate: tanda de penaltis desde los 6 metros, alternando lanzadores.",
    ],
    cuando: REGLA,
    evitar: "Duraciones y formato (prórroga sí o no, número de lanzamientos) los fija cada competición: compruébalo antes del partido.",
    conceptos: ["tiempo", "faltas-acumuladas"],
    lecciones: ["gestionar-el-final", "faltas-acumuladas"],
    guias: ["lec-plan-partido", "lec-ritmo-marcador"],
    profundizar: ["¿Cómo gestiono los últimos minutos del partido?", "¿Qué pasa desde la sexta falta acumulada?"],
    preguntas: ["¿Qué pasa si un partido de fútbol sala acaba en empate?", "¿Las faltas acumuladas cuentan en la prórroga?"],
    fuentes: ["S24"],
  },
];

export const SABER_ANALISIS_2: FichaSaber[] = [
  {
    id: "an-datos",
    area: "analisis",
    sub: "Analizar un partido",
    titulo: "Qué datos registrar en un partido y cómo leerlos",
    claves: ["datos del partido", "registrar datos", "estadisticas del partido", "contar tiros", "perdidas y recuperaciones", "hoja de partido", "metricas", "numeros del partido", "que apunto en un partido", "estadisticas de futsal", "que estadisticas", "registrar en un partido"],
    nivel: "entrenador",
    directa: "Pocos datos y bien elegidos: tiros (a puerta y fuera), pérdidas y recuperaciones por zona, faltas cometidas por parte, goles por situación (ataque organizado, transición, balón parado) y minutos por jugador. Un número solo dice qué pasó; el porqué lo da el vídeo o la observación.",
    explicacion:
      "En fútbol sala pasan muchas cosas en poco espacio: si apuntas todo, no lees nada. Agrupar los goles por situación responde a la pregunta más útil (¿dónde ganamos y dónde perdemos los partidos?) y las pérdidas por zona dicen si el problema es la salida de presión o el último pase.",
    pasos: [
      "Elige 4 o 5 datos para toda la temporada y regístralos siempre igual.",
      "Goles a favor y en contra por situación: ataque organizado, transición, balón parado, portero-jugador.",
      "Pérdidas y recuperaciones por tercio de pista (salida, medio, ataque).",
      "Faltas por parte (la sexta cambia el partido) y minutos por jugador.",
      "Después, busca patrones de varios partidos, no de uno.",
    ],
    cuando: "Al preparar el siguiente partido, en el descanso (dos o tres datos, no más) y en las revisiones de cada mes.",
    ejemplo: "Tras cinco partidos, 7 de los 10 goles en contra llegan en transición tras pérdida en la salida: el trabajo de la semana es la salida de presión y el equilibrio, no la defensa posicional.",
    errores: [
      { error: "Medir mucho y no decidir nada.", correccion: "Cada dato tiene que responder a una pregunta concreta del entrenamiento." },
      { error: "Sacar conclusiones de un solo partido.", correccion: "Mira tendencias de varios partidos." },
    ],
    guias: ["tr-evitar-contras", "at-contra-presion"],
    enlaces: [{ texto: "Estadísticas", href: "/estadisticas" }],
    profundizar: ["¿Cómo analizo un partido de fútbol sala?", "¿Qué ajustes hago en el descanso?"],
    preguntas: ["¿Qué estadísticas debo registrar en un partido?", "¿Qué datos me ayudan a entender por qué perdemos?"],
    fuentes: ["S3"],
  },
  {
    id: "an-video",
    area: "analisis",
    sub: "Analizar un partido",
    titulo: "Usar vídeo para analizar y enseñar",
    claves: ["video", "grabar el partido", "analisis de video", "cortes de video", "clips", "videoanalisis", "ver video con el equipo", "grabar los entrenamientos", "editar video"],
    nivel: "entrenador",
    directa: "Graba desde alto y con la pista entera, marca los momentos clave durante o justo después del partido y enseña pocos clips (de 3 a 6) por tema, con una idea por clip y alternando ejemplos buenos y malos.",
    explicacion:
      "El vídeo convence más que la palabra, pero cansa rápido. Lo que se aprende de él depende de la selección: un clip que muestra a la vez el error y la solución vale más que diez minutos seguidos de partido.",
    pasos: [
      "Cámara alta y fija con toda la pista: se ven las distancias y las líneas de pase.",
      "Marca el minuto de las acciones clave (goles, pérdidas, transiciones) para no revisarlo todo.",
      "Agrupa por tema (salida de presión, repliegue, balón parado).",
      "Sesiones cortas con el equipo: pocos clips, una idea cada uno y la pregunta «¿qué ves?» antes de explicar.",
      "Enseña también lo que sale bien: refuerza lo que quieres que se repita.",
    ],
    cuando: "En la semana, antes del entrenamiento que trabaja ese tema, y con jugadores concretos para corregir su posición.",
    errores: [
      { error: "Sesiones largas de vídeo.", correccion: "10-15 minutos y pocos clips." },
      { error: "Usar el vídeo solo para señalar errores de una persona delante de todos.", correccion: "Los errores individuales, mejor en privado; en grupo, situaciones de equipo." },
    ],
    enlaces: [{ texto: "Biblioteca de vídeos y ejercicios", href: "/biblioteca" }],
    profundizar: ["¿Cómo corrijo a un jugador sin que se desmotive?", "¿Qué datos registrar en un partido?"],
    preguntas: ["¿Cómo uso el vídeo para analizar a mi equipo?", "¿Cuántos clips enseño en una charla de vídeo?"],
    fuentes: ["S3"],
  },
  {
    id: "an-autoanalisis",
    area: "analisis",
    sub: "Analizar un jugador",
    titulo: "Analizar tu propio partido como jugador",
    claves: ["analizar mi partido", "autoanalisis", "evaluar mi partido", "como he jugado", "revisar mi partido", "mis errores en el partido", "mejorar despues del partido", "analizarme", "mi propio partido", "despues de un mal partido", "un mal partido"],
    nivel: "intermedio",
    directa: "Después del partido, con calma, responde tres preguntas: qué hice bien (dos acciones), qué decisión cambiaría (una) y qué voy a entrenar esta semana para mejorarla. Si hay vídeo, mírate sin balón: posición, perfil y si llegaste a tiempo.",
    explicacion:
      "Analizarte en caliente suele acabar en juzgarte. Hacerlo con un guion corto separa lo que pasó de cómo te sientes y convierte el partido en un objetivo de entrenamiento. Mirarte sin balón es donde más se aprende, porque es la mayor parte del partido.",
    pasos: [
      "Espera unas horas o al día siguiente.",
      "Dos acciones buenas y por qué salieron.",
      "Una decisión que cambiarías y qué opción tenías.",
      "Un objetivo de entrenamiento para la semana.",
      "Con vídeo: sigue tu posición sin balón durante un par de minutos seguidos.",
    ],
    errores: [
      { error: "Quedarse solo con el error más visible.", correccion: "Busca también las decisiones buenas que no salieron por poco." },
      { error: "Analizar el resultado, no tus decisiones.", correccion: "Pregúntate si la decisión era buena con lo que veías en ese momento." },
    ],
    enlaces: [MENTE, { texto: "Evaluación", href: "/evaluacion" }],
    profundizar: ["¿Cómo gestiono un error durante el partido?", "¿Cómo sé si estoy mejorando?"],
    preguntas: ["¿Cómo analizo mi propio partido?", "¿Qué hago después de un mal partido para mejorar?"],
    fuentes: ["S3"],
  },
  {
    id: "an-rival-balon-parado",
    area: "analisis",
    sub: "Analizar un partido",
    titulo: "Estudiar el balón parado y las salidas del rival",
    claves: ["balon parado del rival", "estudiar el corner rival", "jugadas ensayadas del rival", "saques del rival", "como saca el rival", "salida del rival", "salida de balon del rival", "como presiona el rival", "patrones del rival"],
    nivel: "entrenador",
    directa: "Del rival, apunta tres cosas repetibles: cómo saca de banda y de esquina (quién saca, dónde se colocan, a quién buscan), cómo sale ante presión (por quién y por qué lado) y cuándo usa el portero-jugador. Son patrones que se repiten y que se pueden entrenar a la contra.",
    explicacion:
      "El balón parado decide muchos partidos igualados y es lo más fácil de prever: los equipos repiten sus jugadas. Lo mismo pasa con la salida de balón: casi todos tienen un jugador o un lado preferido.",
    pasos: [
      "Mira dos o tres partidos del rival, mejor recientes.",
      "Saques de banda y esquina: colocación, primer movimiento y dónde acaba el balón.",
      "Salida ante presión: quién recibe primero y hacia qué lado gira.",
      "Final de partido: cuándo y cómo sale con portero-jugador.",
      "Lleva a la sesión solo lo que se repite y el ajuste para cada cosa.",
    ],
    errores: [{ error: "Preparar el partido solo contra el rival.", correccion: "Primero tu modelo de juego; el rival ajusta detalles." }],
    ejercicios: ["jue-corner-pantalla", "jue-banda-pantalla", "def-presion-salida"],
    guias: ["abp-defender", "lec-leer-rival", "dm-superioridad-inferioridad"],
    profundizar: ["¿Cómo se defiende un saque de esquina?", "¿Cómo defiendo al portero-jugador rival?"],
    preguntas: ["¿Cómo estudio las jugadas de estrategia del rival?", "¿Qué observo en la salida de balón del rival?"],
    fuentes: ["S3", "S60"],
  },
];

export const SABER_PSICOLOGIA_2: FichaSaber[] = [
  {
    id: "men-objetivos",
    area: "psicologia",
    sub: "Preparación mental",
    titulo: "Fijar objetivos que ayuden a mejorar",
    claves: ["objetivos", "metas", "fijar objetivos", "ponerme metas", "objetivos de temporada", "objetivos de tarea", "objetivos de resultado", "que objetivos me pongo"],
    nivel: "principiante",
    directa: "Combina un objetivo de temporada (a dónde quieres llegar) con objetivos de tarea para cada semana y partido, concretos y que dependan de ti: «tres desmarques de apoyo por posesión» ayuda más que «jugar bien» o «ganar».",
    explicacion:
      "El resultado no depende solo de ti; la tarea, sí. Los objetivos de tarea dan algo concreto en qué concentrarse, reducen los nervios y permiten medir el progreso aunque el equipo pierda.",
    pasos: [
      "Uno de temporada, ambicioso pero realista.",
      "Uno o dos por semana, ligados a lo que entrenas.",
      "Para cada partido, una o dos tareas observables.",
      "Revisa cada semana: cumplido, a medias o no, y por qué.",
    ],
    errores: [
      { error: "Objetivos vagos («mejorar»).", correccion: "Que se puedan observar o contar." },
      { error: "Solo objetivos de resultado.", correccion: "Añade objetivos de tarea que dependan de ti." },
    ],
    enlaces: [MENTE, { texto: "Evaluación", href: "/evaluacion" }],
    profundizar: ["¿Cómo mantengo la motivación durante la temporada?", "¿Cómo me preparo mentalmente antes de un partido?"],
    preguntas: ["¿Qué objetivos me pongo para la temporada?", "¿Cómo fijo objetivos para un partido?"],
    evitar: AVISO_MENTE,
  },
  {
    id: "men-suplente",
    area: "psicologia",
    sub: "Equipo y liderazgo",
    titulo: "Jugar pocos minutos o empezar en el banquillo",
    claves: ["suplente", "banquillo", "no juego", "juego pocos minutos", "no me saca", "entrar desde el banquillo", "salir del banquillo", "pocos minutos", "no cuenta conmigo", "cuando no juego", "si no juego"],
    nivel: "principiante",
    directa: "En fútbol sala los cambios son constantes: entrar bien desde el banquillo es una habilidad. Mantente activo y atento al partido (qué hace el rival, qué falta), prepara tu primera acción y, si quieres más minutos, pregunta al entrenador qué necesita ver de ti.",
    explicacion:
      "Los cambios ilimitados hacen que casi todos jueguen, pero en ratos cortos y a máxima intensidad. Quien sale del banquillo frío o desconectado tarda en entrar en el partido. Pedir una explicación concreta al entrenador convierte la frustración en un objetivo.",
    pasos: [
      "En el banquillo, sigue el partido: tu par, el lado débil del rival, las faltas.",
      "Mantén el calor: movilidad en la zona de calentamiento si la competición lo permite.",
      "Entra con una primera acción sencilla y clara.",
      "Habla con el entrenador en privado: «¿qué tengo que mejorar para jugar más?».",
    ],
    errores: [{ error: "Desconectar del partido en el banquillo.", correccion: "Ponte una tarea de observación mientras esperas." }],
    enlaces: [MENTE],
    profundizar: ["¿Cómo mantengo la motivación durante la temporada?", "¿Cómo gano confianza en mí mismo?"],
    preguntas: ["¿Qué hago si casi no juego?", "¿Cómo entro bien al partido desde el banquillo?"],
    evitar: AVISO_MENTE,
  },
  {
    id: "men-emociones",
    area: "psicologia",
    sub: "Presión y nervios",
    titulo: "Controlar el enfado: árbitro, rivales y frustración",
    claves: ["enfado", "me enfado", "frustracion", "protestar", "protestas", "arbitro me pita", "pierdo los nervios", "control emocional", "me calienta", "provocaciones", "me provocan", "discuto con el arbitro", "discutir con el arbitro", "protesto", "discuto"],
    nivel: "intermedio",
    directa: "El enfado gasta atención y trae tarjetas. Usa una rutina corta: reconocer («estoy enfadado»), soltar (respiración larga) y volver a la tarea siguiente; protestar no cambia la decisión del árbitro y te saca del partido.",
    explicacion:
      "En fútbol sala el juego no se para: mientras protestas, el rival saca en cuatro segundos. Una tarjeta por protestar puede dejar al equipo con uno menos o sumar una falta en el peor momento. El control no es no sentir, sino no dejar que la emoción decida tu siguiente acción.",
    pasos: [
      "Ponle nombre a lo que sientes en un segundo.",
      "Respira: espira más largo de lo que inspiras.",
      "Una palabra clave que te devuelva a la tarea («repliego», «balón»).",
      "Habla con el árbitro solo el capitán y con calma, si la competición lo permite.",
    ],
    errores: [
      { error: "Protestar mientras el rival saca.", correccion: "Primero repliega; si hay que hablar, después." },
      { error: "Responder a provocaciones.", correccion: "La mejor respuesta es la siguiente buena acción." },
    ],
    enlaces: [MENTE],
    conceptos: ["cuatro-segundos"],
    profundizar: ["¿Cómo controlo los nervios antes de un partido importante?", "¿Cómo gestiono un error durante el partido?"],
    preguntas: ["¿Cómo controlo el enfado con el árbitro?", "¿Qué hago si un rival me provoca?"],
    evitar: AVISO_MENTE,
  },
  {
    id: "men-derrotas",
    area: "psicologia",
    sub: "Errores y confianza",
    titulo: "Rachas de derrotas y volver a competir",
    claves: ["derrota", "derrotas", "perdemos siempre", "mala racha", "racha de derrotas", "despues de perder", "perder un partido", "desanimado", "levantarse", "equipo hundido", "bajon", "sin ganar", "partidos sin ganar", "no ganamos"],
    nivel: "intermedio",
    directa: "Tras una derrota, separa el resultado del rendimiento: qué se hizo bien, qué falló y qué se entrena esta semana. En una mala racha, vuelve a objetivos pequeños de tarea y celebra los avances, aunque el marcador tarde en cambiar.",
    explicacion:
      "Las rachas negativas cargan de presión cada partido y llevan a jugar con miedo, que es jugar peor. Centrarse en lo controlable (las tareas, el esfuerzo, la preparación) devuelve la sensación de control y suele ser lo que rompe la racha.",
    pasos: [
      "Deja pasar unas horas antes de analizar.",
      "Dos cosas buenas, una a mejorar, un objetivo para la semana.",
      "En equipo: objetivos de tarea comunes y visibles.",
      "Recuerda los partidos y entrenamientos en los que sí salió.",
    ],
    errores: [{ error: "Buscar culpables.", correccion: "Analiza situaciones, no personas." }],
    enlaces: [MENTE],
    profundizar: ["¿Cómo gano confianza en mí mismo?", "¿Qué objetivos me pongo para la temporada?"],
    preguntas: ["¿Cómo salimos de una mala racha?", "¿Qué hago después de perder un partido importante?"],
    evitar: AVISO_MENTE,
  },
];

export const SABER_ENTRENADORES_2: FichaSaber[] = [
  {
    id: "ent-disenar-tareas",
    area: "entrenadores",
    sub: "Enseñar y corregir",
    titulo: "Diseñar tareas: espacio, número de jugadores y reglas",
    claves: ["disenar tareas", "disenar un ejercicio", "crear ejercicios", "variables de la tarea", "modificar un ejercicio", "hacer mas dificil un ejercicio", "hacer mas facil un ejercicio", "progresion de una tarea", "reglas de provocacion", "condicionar el juego", "disenar una tarea", "una tarea para entrenar", "se aburren", "entrenamientos aburridos", "entrenamientos divertidos"],
    nivel: "entrenador",
    directa: "Una tarea se ajusta con cuatro mandos: espacio (más grande, más tiempo para decidir), número (superioridad facilita, igualdad o inferioridad exige), reglas (toques, zonas, comodines, puntos dobles) y tiempo o marcador. Cambia un mando cada vez y observa si aparece la conducta que buscas.",
    explicacion:
      "Las reglas «de provocación» hacen que la tarea obligue a lo que quieres entrenar sin tener que parar a explicarlo: si el gol solo vale tras pase al pívot, el equipo buscará al pívot. Así se entrena la decisión en contexto, que es lo que pasa en el partido.",
    pasos: [
      "Define el objetivo en una frase (por ejemplo, fijar y pasar en superioridad).",
      "Elige el formato más pequeño que lo contenga (2 contra 1, 3 contra 2…).",
      "Añade una regla que lo provoque (gol doble tras pared, zona prohibida…).",
      "Si sale demasiado fácil o difícil, cambia un solo mando.",
      "Observa y corrige con preguntas; para el juego lo menos posible.",
    ],
    ejemplo: "Para la salida de presión: 3 contra 2 en media pista; si se supera la línea central conduciendo, 1 punto; si se supera con pase al compañero que entra, 2 puntos.",
    errores: [
      { error: "Cambiar varias reglas a la vez.", correccion: "Un mando cada vez, para saber qué funciona." },
      { error: "Tareas sin oposición para enseñar decisiones.", correccion: "La decisión necesita un rival, aunque sea pasivo al principio." },
    ],
    ejercicios: ["jue-2v1-fijar", "jue-3v2-finalizar", "jue-4v4-condicionado", "jue-salida-presion"],
    enlaces: [{ texto: "Biblioteca de ejercicios", href: "/biblioteca" }],
    profundizar: ["¿Cómo diseño una sesión de entrenamiento?", "¿Qué entreno si solo vienen cuatro jugadores?"],
    preguntas: ["¿Cómo hago un ejercicio más difícil o más fácil?", "¿Cómo diseño una tarea para entrenar una idea de juego?"],
    fuentes: ["S3", "S34"],
  },
  {
    id: "ent-dirigir-partido",
    area: "entrenadores",
    sub: "Dirigir un equipo",
    titulo: "Dirigir durante el partido: cambios, tiempo muerto y faltas",
    claves: ["dirigir el partido", "dirigir durante el partido", "hacer cambios", "hago cambios", "cada cuanto hago cambios", "cuando hago cambios", "rotar jugadores", "usar el tiempo muerto", "cuando pido tiempo muerto", "gestionar las faltas", "banquillo del entrenador", "quintetos"],
    nivel: "entrenador",
    directa: "Durante el partido el entrenador gestiona tres cosas: la energía (cambios frecuentes, a menudo cada pocos minutos, para jugar siempre a alta intensidad), la información (un tiempo muerto con una o dos instrucciones claras) y el riesgo (faltas acumuladas, tarjetas y cuándo usar portero-jugador).",
    explicacion:
      "En fútbol sala los cambios son ilimitados y volantes: el que está cansado defiende peor y llega tarde a las transiciones. El tiempo muerto es escaso (uno por parte en el reglamento FIFA) y sirve para corregir algo concreto o cortar la racha del rival.",
    pasos: [
      "Planifica antes los quintetos o parejas y su duración aproximada.",
      "Cambia antes de que el cansancio se note en el repliegue.",
      "Tiempo muerto: dos instrucciones máximo, una de ellas táctica y clara.",
      "Vigila las faltas por parte: con cinco, avisa de defender sin contacto.",
      "Decide de antemano en qué situación de marcador usarás portero-jugador.",
    ],
    errores: [
      { error: "Gastar el tiempo muerto pronto sin un motivo claro.", correccion: "Guárdalo para corregir algo o para el final." },
      { error: "Dar diez instrucciones en un minuto.", correccion: "Una o dos, y que las repita un jugador." },
    ],
    conceptos: ["faltas-acumuladas", "portero-jugador", "tiempo"],
    lecciones: ["gestionar-el-final"],
    guias: ["lec-plan-partido", "lec-ritmo-marcador", "pos-portero-jugador"],
    profundizar: ["¿Cuándo conviene sacar al portero-jugador?", "¿Cómo gestiono los últimos minutos del partido?"],
    preguntas: ["¿Cada cuánto hago cambios en fútbol sala?", "¿Cuándo pido un tiempo muerto?"],
    fuentes: ["S3", "S24"],
  },
  {
    id: "ent-metodologia",
    area: "entrenadores",
    sub: "Modelo de juego",
    titulo: "Metodología: aprender jugando frente a repetición analítica",
    claves: ["metodologia", "global o analitico", "ejercicios analiticos", "juego reducido", "aprender jugando", "entrenamiento integrado", "repeticion", "juegos reducidos", "tareas globales", "metodo de entrenamiento"],
    nivel: "entrenador",
    directa: "Lo más útil es combinar: tareas globales y juegos reducidos (con rival, decisiones y reglas que provocan lo que buscas) como base, y repetición analítica corta para el gesto que falla, volviendo enseguida al juego para aplicarlo.",
    explicacion:
      "El fútbol sala es un deporte de decisión rápida en poco espacio: un gesto perfecto sin rival no garantiza usarlo bien en el partido. Pero un jugador que no domina el gesto tampoco puede decidir bien. Por eso funciona el ciclo juego → aislar lo que falla → volver al juego.",
    pasos: [
      "Empieza con un juego que muestre el problema.",
      "Aísla el gesto o la decisión que falla en una tarea corta.",
      "Vuelve al juego con una regla que obligue a usarlo.",
      "Termina con partido o juego libre para comprobarlo.",
    ],
    errores: [{ error: "Sesiones enteras de filas y conos.", correccion: "Reduce las esperas y añade rival y decisión cuanto antes." }],
    ejercicios: ["jue-3v3-porteros", "jue-4v3-superioridad", "tec-rondo", "pas-rombo-primera"],
    enlaces: [{ texto: "Biblioteca de ejercicios", href: "/biblioteca" }],
    profundizar: ["¿Cómo diseño una tarea para entrenar una idea de juego?", "¿Cómo diseño una sesión de entrenamiento?"],
    preguntas: ["¿Es mejor entrenar con juegos o con ejercicios analíticos?", "¿Qué metodología uso para entrenar fútbol sala?"],
    fuentes: ["S3"],
  },
  {
    id: "ent-familias",
    area: "entrenadores",
    sub: "Formación de jóvenes",
    titulo: "Familias, grada y ambiente en el deporte de base",
    claves: ["padres", "familias", "los padres gritan", "padres en la grada", "relacion con los padres", "ambiente en la grada", "reunion con padres", "presion de los padres"],
    nivel: "entrenador",
    directa: "Establece las normas desde el principio con una reunión: qué objetivos tiene el equipo (formar), cómo se reparten los minutos y qué se espera en la grada (animar, no dar instrucciones). Y mantén un canal tranquilo para hablar fuera de los partidos.",
    explicacion:
      "Un niño que oye instrucciones distintas del entrenador y de la grada se bloquea. Las familias suelen colaborar cuando conocen las reglas y los motivos; la mayoría de los conflictos nacen de expectativas que nadie explicó.",
    pasos: [
      "Reunión inicial: objetivos, minutos, normas de la grada y del vestuario.",
      "Durante el partido: la grada anima; las instrucciones, solo del banquillo.",
      "Un momento y un canal para hablar, nunca en caliente tras el partido.",
      "Reconoce públicamente el buen ambiente cuando lo haya.",
    ],
    errores: [{ error: "Discutir con una familia al acabar el partido.", correccion: "Emplaza la conversación para otro día." }],
    profundizar: ["¿Qué priorizo al entrenar a niños?", "¿Cómo gestiono un grupo?"],
    preguntas: ["¿Cómo gestiono a los padres que gritan instrucciones?", "¿Qué explico en la reunión con las familias?"],
    fuentes: ["S3"],
  },
];

export const SABER_HISTORIA_2: FichaSaber[] = [
  {
    id: "his-reglas-evolucion",
    area: "historia",
    sub: "Escuelas y evolución táctica",
    titulo: "Cómo han cambiado las reglas y el juego",
    claves: ["evolucion de las reglas", "cambios de reglas", "reglas antiguas", "historia del reglamento", "por que el balon bota poco", "siempre hubo portero-jugador", "como era antes el futsal", "han cambiado las reglas", "cambiado las reglas"],
    nivel: "intermedio",
    directa: "El juego ha cambiado con sus reglas: el balón de bote reducido favoreció el juego por el suelo y la técnica con la suela; los saques con límite de cuatro segundos aceleraron las reanudaciones; y el uso del portero-jugador convirtió los finales de partido en una fase táctica propia.",
    explicacion:
      "Las reglas no son neutrales: cada cambio premia un tipo de jugador o de táctica. Por eso conviene leer la historia del juego junto a la del reglamento, y por eso las competiciones de base adaptan algunas reglas a la edad.",
    pasos: [
      "Balón más pequeño y con menos bote: juego por el suelo, control con la suela.",
      "Límite de cuatro segundos en saques y para el portero: decisiones rápidas.",
      "Faltas acumuladas: castigo a defender con contacto continuo.",
      "Portero-jugador: finales de partido en superioridad numérica.",
    ],
    conceptos: ["balon", "cuatro-segundos", "faltas-acumuladas", "portero-jugador"],
    guias: ["pos-portero-jugador"],
    profundizar: ["¿Cuál es el origen del fútbol sala?", "¿Cómo ha evolucionado el fútbol sala táctico?"],
    preguntas: ["¿Cómo han cambiado las reglas del fútbol sala?", "¿Por qué el balón de fútbol sala bota menos?"],
    actualizable: "Resumen general de tendencias; para fechas y detalles concretos de cada cambio, consulta las ediciones históricas del reglamento de la FIFA.",
  },
  {
    id: "his-femenino",
    area: "historia",
    sub: "Competiciones",
    titulo: "El fútbol sala femenino",
    claves: ["futsal femenino", "futbol sala femenino", "mundial femenino", "mujeres", "chicas", "liga femenina", "seleccion femenina", "eurocopa femenina"],
    nivel: "principiante",
    directa: "El fútbol sala femenino ha crecido mucho en clubes y selecciones, con ligas nacionales, una Eurocopa femenina de la UEFA y la primera Copa Mundial Femenina de Futsal de la FIFA, disputada en 2025.",
    explicacion:
      "El reglamento es el mismo y los principios tácticos también. Las diferencias están en el contexto: menos años de tradición en muchos países y, en la base, equipos mixtos o pocos equipos femeninos, que hacen que la formación y la prevención de lesiones merezcan atención propia.",
    pasos: ["Mismas reglas y mismos principios tácticos.", "Competiciones propias de clubes y selecciones.", "En la base, atención a la prevención de lesiones y a la continuidad deportiva."],
    guias: ["ft-fuerza-prevencion"],
    profundizar: ["¿Quién ha ganado más mundiales de fútbol sala?", "¿Cómo puedo prevenir lesiones?"],
    preguntas: ["¿Hay Mundial de fútbol sala femenino?", "¿Cómo está el fútbol sala femenino?"],
    fuentes: ["S17"],
    actualizable: "Resumen general hasta 2025; para resultados y ediciones posteriores, comprueba los datos recientes en las fuentes oficiales de la FIFA y la UEFA.",
  },
];

export const SABER_POSICIONES_2: FichaSaber[] = [
  {
    id: "pos-universal",
    area: "posiciones",
    sub: "Elegir y cambiar de posición",
    titulo: "El jugador universal (polivalente)",
    claves: ["jugador universal", "polivalente", "jugar en todas las posiciones", "jugador completo", "sin posicion fija", "universal", "especializarse en una posicion", "jugar en todas"],
    nivel: "intermedio",
    directa: "El jugador universal puede ocupar cualquier puesto de campo según el momento: cierra cuando hace falta, abre como ala y fija como pívot. Es la base del 4-0 y de las rotaciones, donde nadie tiene una posición fija.",
    explicacion:
      "En fútbol sala la posición es más una función que un sitio: con rotaciones y transiciones constantes, el que llega a un espacio cumple su función. Por eso, en la formación, conviene que todos pasen por todas las posiciones antes de especializarse.",
    pasos: [
      "Domina los fundamentos de todos: pase, control orientado, protección y defensa 1 contra 1.",
      "Aprende la función de cada zona: equilibrar (cierre), dar amplitud (ala), fijar (pívot).",
      "Comunica al rotar: quién ocupa el hueco que dejas.",
    ],
    errores: [{ error: "Especializarse demasiado pronto.", correccion: "En la base, rota posiciones; la especialización llega después." }],
    ejercicios: ["tac-rotacion-40", "rot-22-sin-oposicion", "tec-rondo"],
    guias: ["sis-40", "at-rotaciones", "pos-cierre", "pos-ala", "pos-pivot"],
    profundizar: ["¿Cómo se ejecuta correctamente el sistema 4-0?", "¿Cómo se hacen las rotaciones?"],
    preguntas: ["¿Qué es un jugador universal en fútbol sala?", "¿Es mejor especializarse en una posición o jugar en todas?"],
    fuentes: ["S3", "S32"],
  },
  {
    id: "pos-elegir",
    area: "posiciones",
    sub: "Elegir y cambiar de posición",
    titulo: "Qué posición me va: cierre, ala o pívot",
    claves: ["que posicion me va", "en que posicion juego", "que posicion elijo", "cual es mi posicion", "cambiar de posicion", "mi posicion ideal", "donde juego mejor", "en que posicion debo jugar", "que posicion debo jugar"],
    nivel: "principiante",
    directa: "Orienta la elección por lo que haces bien: si lees el juego, pasas seguro y defiendes con calma, cierre; si eres rápido y te gusta encarar, ala; si proteges el balón de espaldas y rematas rápido, pívot. Pero en fútbol sala todos defienden y atacan: prueba varias.",
    explicacion:
      "Las posiciones piden perfiles distintos, aunque se solapan mucho. Probar varias posiciones te hace mejor en la tuya, porque entiendes qué necesitan tus compañeros. Tu entrenador ve cosas que tú no: pregúntale.",
    pasos: [
      "Cierre: lectura, pase seguro, calma y defensa del centro.",
      "Ala: velocidad, regate, cambio de ritmo y vuelta en defensa por tu banda.",
      "Pívot: fuerza para proteger, control de espaldas, giro y remate.",
      "Portero: valentía, reflejos, colocación y juego con los pies.",
    ],
    ejercicios: ["piv-espaldas-descarga", "reg-1v1", "tac-cobertura"],
    guias: ["pos-cierre", "pos-ala", "pos-pivot", "pos-portero"],
    enlaces: [{ texto: "Tu perfil", href: "/perfil" }],
    profundizar: ["¿Qué hace un buen cierre?", "¿Cómo sé si encajo como pívot?"],
    preguntas: ["¿Qué posición me va mejor en fútbol sala?", "¿Cómo sé en qué posición debo jugar?"],
    fuentes: ["S3"],
  },
];

export const SABER_BALON_PARADO_2: FichaSaber[] = [
  {
    id: "bp-penalti",
    area: "balon-parado",
    sub: "Penaltis",
    titulo: "Lanzar y parar penaltis (6 metros)",
    claves: ["lanzar un penalti", "tirar un penalti", "parar un penalti", "penalti", "penaltis", "como tiro un penalti", "portero en el penalti", "tanda de penaltis", "lanzador de penalti"],
    nivel: "intermedio",
    directa: "Lanzador: decide el lado antes de colocar el balón y no lo cambies, golpea seco y raso, mejor cerca del palo. Portero: aguanta de pie lo máximo posible, lee el pie de apoyo y la cadera, y reacciona en el último momento; adivinar antes facilita el gol.",
    explicacion:
      "A 6 metros, un golpeo bien colocado es muy difícil de parar, así que el lanzador gana si no duda. El portero gana tiempo si el lanzador cambia de idea o golpea flojo; tirarse antes de tiempo le regala el otro lado.",
    pasos: [
      "Lanzador: rutina fija (respiración, carrera corta, mirada).",
      "Lado decidido antes; golpe raso y fuerte, o con el interior colocado cerca del palo.",
      "Portero: posición base en la línea, peso adelante, lee el pie de apoyo.",
      "Tras el lanzamiento, todos atentos al rechace.",
    ],
    errores: [
      { error: "Cambiar de lado en la carrera.", correccion: "Decide antes y confía." },
      { error: "Portero que se tira antes del golpeo.", correccion: "Aguanta y reacciona; si adivinas, que sea en el último instante." },
    ],
    ejercicios: ["tiro-interior-colocado", "tiro-puntera-dianas", "por-pasito-antes-del-tiro"],
    guias: ["abp-sin-barrera", "pt-paradas"],
    profundizar: ["¿Cómo se lanza el tiro desde 10 metros?", "¿Cómo leo el disparo del atacante?"],
    preguntas: ["¿Cómo tiro un penalti en fútbol sala?", "¿Cómo para un portero un penalti?"],
    fuentes: ["S4", "S24"],
  },
  {
    id: "bp-saque-centro",
    area: "balon-parado",
    sub: "Balón parado",
    titulo: "Saque de centro y saques del portero como jugada preparada",
    claves: ["saque de centro", "saque inicial", "jugada de saque de centro", "saque del portero preparado", "jugada ensayada de saque", "empezar el partido", "despues de un gol", "ensayar el saque de centro", "ensayar el saque", "despues de marcar", "despues de encajar"],
    nivel: "intermedio",
    directa: "El saque de centro y el saque del portero también se pueden preparar: una jugada corta con un pase atrás o a un lado para atraer la presión y un segundo pase al espacio, o un envío largo del portero al pívot si el rival presiona alto.",
    explicacion:
      "Tras un gol, el rival suele estar desordenado o presionando con mucha intensidad. Tener dos o tres salidas ensayadas evita perder el balón justo después de marcar o de encajar.",
    pasos: [
      "Acordad dos salidas: una corta (atraer y cambiar de lado) y una larga (al pívot).",
      "El que saca mira la presión antes de elegir.",
      "Ocupa amplitud desde el primer pase.",
    ],
    ejercicios: ["jue-salida-presion", "por-saque-mano", "por-saque-segun-distancia"],
    guias: ["at-contra-presion", "pt-juego-pies"],
    profundizar: ["¿Cómo salimos de la presión alta?", "¿Cómo juega el portero con los pies?"],
    preguntas: ["¿Se puede ensayar el saque de centro?", "¿Qué hacemos después de marcar para no perder el balón?"],
    fuentes: ["S3", "S57"],
  },
];

export const SABER_PORTEROS_2: FichaSaber[] = [
  {
    id: "por-entrenar",
    area: "porteros",
    sub: "Entrenar al portero",
    titulo: "Cómo entrenar al portero de fútbol sala",
    claves: ["entrenar al portero", "entrenamiento de porteros", "ejercicios de portero", "sesion de portero", "entrenar porteria", "portero solo", "ejercicios para porteros", "entrenar a un portero", "entrenar a los porteros"],
    nivel: "entrenador",
    directa: "Una sesión de portero combina desplazamientos y posición base, figuras de parada según la distancia (blocaje, cruz, apertura en X), salidas al 1 contra 1, juego con los pies y saque con la mano, y siempre algo de decisión con atacantes reales.",
    explicacion:
      "El portero de fútbol sala para tiros cercanos y rápidos, sale a menudo y juega con los pies como un jugador más. Entrenarle solo con tiros desde lejos no prepara lo que vive en el partido.",
    pasos: [
      "Activación: desplazamientos cortos y posición base.",
      "Figuras: blocaje y desvío, cruz y apertura en X según la distancia.",
      "Salidas: cuándo salir y cuándo aguantar ante el 1 contra 1.",
      "Pies y mano: pase con presión y saque rápido a contraataque.",
      "Integración: tareas de equipo donde tenga que decidir.",
    ],
    errores: [{ error: "Usar al portero solo para recibir tiros en la sesión de los demás.", correccion: "Que cada tarea tenga un objetivo también para él." }],
    ejercicios: ["por-desplazamientos", "por-cruz", "por-apertura-x", "por-salida-1v1", "por-pies-presion", "por-saque-mano"],
    lecciones: ["portero-angulo", "portero-desplazamientos", "portero-blocar-desviar", "portero-uno-contra-uno", "portero-pies-y-reloj"],
    guias: ["pt-colocacion", "pt-paradas", "pt-salidas", "pt-juego-pies"],
    profundizar: ["¿Cuándo uso la cruz y cuándo la apertura en X?", "¿Cómo debe salir el portero en un uno contra uno?"],
    preguntas: ["¿Qué ejercicios hago para entrenar a un portero?", "¿Cómo organizo una sesión para el portero?"],
    fuentes: ["S4"],
  },
  {
    id: "por-valentia",
    area: "porteros",
    sub: "Paradas y lectura",
    titulo: "Perder el miedo al balón y a los golpes",
    claves: ["miedo al balon", "miedo como portero", "me da miedo", "valentia", "portero miedoso", "miedo a los golpes", "me aparto", "cerrar los ojos"],
    nivel: "principiante",
    directa: "El miedo al balón se pierde con progresión: balones suaves y a poca distancia, técnica correcta (manos, brazos y cuerpo detrás del balón) y aumentar velocidad y cercanía poco a poco. La técnica protege: un buen blocaje o una cruz bien hecha duele menos.",
    explicacion:
      "Es normal apartarse o cerrar los ojos al principio: el balón llega rápido y cerca. Saltarse pasos solo aumenta el miedo. La confianza aparece al comprobar que la técnica funciona, y con material adecuado (rodilleras, ropa acolchada) si hace falta.",
    pasos: [
      "Empieza con lanzamientos con la mano, suaves.",
      "Asegura la técnica de blocaje: manos detrás del balón y cuerpo detrás de las manos.",
      "Sube la velocidad y luego reduce la distancia, no las dos a la vez.",
      "Usa protecciones si te dan seguridad.",
    ],
    errores: [{ error: "Empezar recibiendo tiros fuertes de cerca.", correccion: "Progresión de suave a fuerte, de lejos a cerca." }],
    ejercicios: ["por-blocaje", "por-caidas", "por-cruz"],
    lecciones: ["portero-blocar-desviar"],
    enlaces: [MENTE],
    profundizar: ["¿Cómo mejoro los reflejos como portero?", "¿Cuándo uso la cruz y cuándo la apertura en X?"],
    preguntas: ["¿Cómo pierdo el miedo al balón siendo portero?", "¿Qué hago si me aparto cuando me tiran?"],
    fuentes: ["S4"],
  },
];

export const SABER_FISICO_2: FichaSaber[] = [
  {
    id: "fis-alimentacion",
    area: "fisico",
    sub: "Recuperación",
    titulo: "Comer e hidratarse para entrenar y jugar",
    claves: ["alimentacion", "comer", "que como antes de un partido", "dieta", "nutricion", "hidratacion", "beber agua", "que como despues", "desayuno antes de jugar", "bebidas", "comida", "que comer", "la noche antes"],
    nivel: "principiante",
    directa: "Pautas generales: comida principal 3-4 horas antes (con hidratos de carbono y poca grasa), algo ligero si queda poco tiempo, bebe a sorbos antes, durante los descansos y después, y tras jugar combina hidratos y proteína. Para un plan personal, un profesional de la nutrición.",
    explicacion:
      "El fútbol sala es intermitente y muy intenso: necesita energía disponible (hidratos) y buena hidratación, porque deshidratarse empeora la toma de decisiones y la técnica. Nada de probar comidas nuevas el día del partido.",
    pasos: [
      "Antes: comida conocida y digestiva unas horas antes.",
      "Si hay poco tiempo: algo pequeño y fácil (fruta, pan).",
      "Durante: agua a sorbos en cada parada o cambio.",
      "Después: hidratos y proteína en las horas siguientes, y recupera líquidos.",
    ],
    errores: [
      { error: "Probar algo nuevo el día del partido.", correccion: "Solo lo que ya has probado en entrenamientos." },
      { error: "Esperar a tener sed para beber.", correccion: "Sorbos pequeños y frecuentes." },
    ],
    enlaces: [{ texto: "Rutinas de recuperación", href: "/recuperacion" }],
    profundizar: ["¿Cómo me recupero después de un partido?", "¿Qué exige físicamente el fútbol sala?"],
    preguntas: ["¿Qué como antes de un partido de fútbol sala?", "¿Cuánta agua bebo durante un partido?"],
    evitar: "Son pautas generales para personas sanas. Con alergias, enfermedades, objetivos de peso o en menores, consulta a un profesional de la nutrición o de la medicina.",
    fuentes: ["S29"],
  },
];

export const FICHAS_AMPLIACION: readonly FichaSaber[] = [
  ...SABER_TACTICA_2,
  ...SABER_REGLAMENTO_2,
  ...SABER_ANALISIS_2,
  ...SABER_PSICOLOGIA_2,
  ...SABER_ENTRENADORES_2,
  ...SABER_HISTORIA_2,
  ...SABER_POSICIONES_2,
  ...SABER_BALON_PARADO_2,
  ...SABER_PORTEROS_2,
  ...SABER_FISICO_2,
];
