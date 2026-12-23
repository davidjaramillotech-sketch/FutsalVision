import type { FichaSaber } from "./saber-tipos";

/**
 * Mentalidad, formación de entrenadores e historia (expansión de la IA propia, 2026-12-17).
 *
 * Mentalidad: pautas generales de psicología deportiva aplicada [P], no terapia; remite a Mente y Flow (que no se
 * modifica) y, ante ansiedad que bloquea o malestar persistente, a un profesional.
 * Historia: solo hechos generales y palmarés de la Copa Mundial de Futsal de la FIFA hasta 2024 y de la Eurocopa de
 * Futsal hasta 2022; la respuesta advierte que puede haber ediciones posteriores. Sin estadísticas ni biografías.
 */
const MENTE = { texto: "Mente y Flow", href: "/mente" };
const AVISO_MENTE = "Si los nervios o el malestar te bloquean a menudo o afectan a tu vida fuera del deporte, habla con un profesional de la psicología.";

export const SABER_PSICOLOGIA: FichaSaber[] = [
  {
    id: "men-concentracion",
    area: "psicologia",
    sub: "Concentración",
    titulo: "Concentración y atención durante el partido",
    claves: ["concentracion", "concentrarme", "desconcentro", "atencion", "despistes", "estar atento", "foco", "me distraigo"],
    nivel: "principiante",
    directa: "En fútbol sala la concentración se pierde en los momentos de transición y tras un error; ayudan las rutinas cortas (una palabra clave, una respiración) y fijarse en tareas concretas («perfil», «mira antes») en lugar de en el resultado.",
    explicacion:
      "El juego es tan rápido que un segundo de desconexión es un gol. No se trata de estar tenso todo el partido, sino de saber volver a centrarse rápido: en cada saque, tras cada cambio y después de un fallo.",
    pasos: ["Elige una palabra clave para cada momento (por ejemplo «perfil» en defensa).", "Usa las pausas (cambios, saques) para respirar y reenfocar.", "Atiende a lo que depende de ti, no al marcador.", "Entrena la atención con tareas que obliguen a mirar y decidir."],
    ejercicios: ["tec-mirar-antes", "vel-reaccion-color"],
    enlaces: [MENTE],
    profundizar: ["¿Cómo gestiono un error durante el partido?", "¿Cómo me preparo mentalmente antes de un partido?"],
    preguntas: ["¿Cómo mejoro mi concentración en los partidos?", "¿Cómo mantengo la concentración en los últimos minutos?"],
    evitar: AVISO_MENTE,
  },
  {
    id: "men-errores",
    area: "psicologia",
    sub: "Errores y confianza",
    titulo: "Gestionar los errores y la confianza",
    claves: ["error", "errores", "fallo", "falle", "confianza", "autoconfianza", "seguridad en mi mismo", "me hundo", "despues de fallar", "miedo a fallar"],
    nivel: "principiante",
    directa: "Tras un error, lo que importa es la siguiente acción: reconócelo en un segundo, usa una rutina para soltarlo (respiración, gesto, palabra) y vuelve a la tarea; la confianza se construye con preparación y con pequeños éxitos, no esperando a sentirse seguro.",
    explicacion:
      "En fútbol sala se cometen muchos errores porque hay muchas acciones. Los jugadores que rinden no fallan menos: se recuperan antes. Analizar el error se hace después, en frío; durante el partido solo toca la siguiente jugada.",
    pasos: ["Rutina de un segundo tras el error.", "Siguiente tarea concreta («repliego», «pido el balón»).", "Después del partido: qué pasó y qué entrenar, sin juzgarte.", "Lleva un registro de lo que te sale bien."],
    enlaces: [MENTE],
    profundizar: ["¿Cómo controlo los nervios antes de un partido importante?", "¿Cómo mejoro mi concentración en los partidos?"],
    preguntas: ["¿Cómo gestiono un error durante el partido?", "¿Cómo gano confianza en mí mismo?"],
    evitar: AVISO_MENTE,
  },
  {
    id: "men-nervios",
    area: "psicologia",
    sub: "Presión y nervios",
    titulo: "Nervios y presión competitiva",
    claves: ["nervios", "nervioso", "ansiedad", "presion competitiva", "partido importante", "final", "me bloqueo", "miedo escenico", "estres", "agobio", "me agobio", "publico", "presion del publico", "ambiente hostil"],
    nivel: "principiante",
    directa: "Los nervios antes de un partido son normales y pueden ayudar; si molestan, funcionan la respiración lenta (exhalar más largo que inhalar), una rutina previa fija y centrar la atención en las primeras acciones sencillas.",
    explicacion:
      "La activación no es mala: prepara el cuerpo. El problema aparece cuando bloquea. Una rutina conocida da sensación de control, y empezar con acciones simples (un pase seguro, una buena defensa) ayuda a entrar en el partido.",
    pasos: ["Rutina previa igual en cada partido (calentamiento, música, palabras clave).", "Respiración: inspirar 4 segundos, espirar 6, varias veces.", "Objetivos de tarea para el inicio, no de resultado.", "Recuerda lo que has preparado."],
    enlaces: [MENTE],
    profundizar: ["¿Cómo me preparo mentalmente antes de un partido?", "¿Cómo gestiono un error durante el partido?"],
    preguntas: ["¿Cómo controlo los nervios antes de un partido importante?"],
    evitar: AVISO_MENTE,
  },
  {
    id: "men-preparacion",
    area: "psicologia",
    sub: "Preparación mental",
    titulo: "Preparación mental antes del partido y motivación",
    claves: ["preparacion mental", "antes del partido", "visualizacion", "visualizar", "motivacion", "motivarme", "disciplina", "constancia", "mentalidad competitiva", "mentalidad", "preparo mentalmente", "mantengo la motivacion", "mantener la motivacion"],
    nivel: "intermedio",
    directa: "Prepararse mentalmente es repasar el plan (qué hago en ataque, en defensa y en los saques), visualizar dos o tres acciones clave y fijar objetivos de tarea; la motivación sostenida nace de objetivos propios y de ver progreso.",
    explicacion:
      "La mentalidad competitiva no es gritar más, sino estar preparado y centrado en lo que depende de uno. La visualización (imaginar con detalle acciones propias) y la rutina previa son herramientas sencillas. La disciplina se apoya en hábitos pequeños y repetidos.",
    pasos: ["La víspera: repasa el plan y tu papel.", "Visualiza 2-3 acciones (salida de presión, defensa del 1 contra 1, un saque).", "Objetivos de tarea para el partido.", "Después: valora el cumplimiento de esos objetivos."],
    enlaces: [MENTE, { texto: "Plan de partido (guía)", href: "/conceptos#guia-lec-plan-partido" }],
    profundizar: ["¿Cómo controlo los nervios antes de un partido importante?", "¿Cómo mejoro mi concentración en los partidos?"],
    preguntas: ["¿Cómo me preparo mentalmente antes de un partido?", "¿Cómo mantengo la motivación durante la temporada?"],
    evitar: AVISO_MENTE,
  },
  {
    id: "men-comunicacion",
    area: "psicologia",
    sub: "Equipo y liderazgo",
    titulo: "Comunicación, liderazgo y trabajo en equipo",
    claves: ["comunicacion", "comunicarse", "hablar en pista", "liderazgo", "lider", "capitan", "trabajo en equipo", "equipo unido", "companeros", "ambiente"],
    nivel: "intermedio",
    directa: "En pista, la comunicación útil es corta, a tiempo y acordada («¡cambio!», «¡solo!», «¡vuelve!»); el liderazgo se demuestra ayudando a los compañeros a rendir: organizar, animar tras un error y dar ejemplo en el esfuerzo.",
    explicacion:
      "Con cinco jugadores y mucho ruido, las instrucciones largas no sirven. Un código común de palabras acelera la coordinación. Fuera de la pista, un buen ambiente se construye con normas claras y respeto.",
    pasos: ["Acordad un vocabulario corto para defensa, ataque y saques.", "Habla antes de la acción, no después.", "Tras el error de un compañero: ánimo y la siguiente tarea.", "Normas del grupo claras y compartidas."],
    enlaces: [MENTE],
    guias: ["pt-juego-pies"],
    profundizar: ["¿Qué debe decir el portero durante el partido?", "¿Cómo gestiono un grupo de jugadores?"],
    preguntas: ["¿Cómo mejoro la comunicación en pista?", "¿Qué hace un buen capitán?"],
  },
];

export const SABER_ENTRENADORES: FichaSaber[] = [
  {
    id: "ent-modelo-juego",
    area: "entrenadores",
    sub: "Modelo de juego",
    titulo: "Construir una identidad y un modelo de juego",
    claves: ["modelo de juego", "identidad de juego", "estilo de juego", "idea de juego", "filosofia", "principios de juego", "como quiero que juegue mi equipo", "forma de jugar", "manera de jugar", "como quiero jugar"],
    nivel: "entrenador",
    directa: "Un modelo de juego define qué quieres que haga tu equipo en cada momento (ataque, defensa, transiciones, balón parado) con pocos principios claros, adaptados a tus jugadores; después se entrena con tareas que obligan a cumplirlos.",
    explicacion:
      "No hay un sistema mejor que otro: depende de los jugadores (¿hay pívot?, ¿son rápidos?, ¿técnicos?). El modelo da coherencia a los entrenamientos y a los partidos y ayuda a corregir: comparas lo que pasa con lo que quieres.",
    pasos: ["Analiza tu plantilla: fortalezas y carencias.", "Elige 2-3 principios por momento del juego.", "Elige sistema y variantes que encajen.", "Diseña tareas que repitan esos principios.", "Revisa cada bloque de semanas."],
    guias: ["sis-elegir", "sis-31", "sis-40", "sis-22"],
    profundizar: ["¿Qué sistema me recomiendas para mi equipo?", "¿Cómo planifico una temporada de fútbol sala?"],
    preguntas: ["¿Cómo construyo un modelo de juego?", "¿Qué sistema elijo si mis jugadores son técnicos pero lentos?"],
    fuentes: ["S3"],
  },
  {
    id: "ent-corregir",
    area: "entrenadores",
    sub: "Enseñar y corregir",
    titulo: "Corregir y explicar conceptos a los jugadores",
    claves: ["corregir", "correccion", "como corrijo", "explicar conceptos", "ensenar", "como explico", "feedback", "dar instrucciones", "pedagogia", "hablar a mis jugadores", "que digo en un tiempo muerto", "en un tiempo muerto"],
    nivel: "entrenador",
    directa: "Corrige poco y concreto: una idea por vez, centrada en lo que debe hacer (no solo en lo que hizo mal), en el momento oportuno y comprobando que se ha entendido; para explicar, muestra (cancha, demostración) más que hablar.",
    explicacion:
      "Los jugadores aprenden más cuando descubren la solución en una tarea bien diseñada que con largas charlas. Las preguntas («¿dónde estaba el compañero libre?») ayudan a que piensen. La corrección constante desde la banda satura.",
    pasos: ["Explica en menos de un minuto y con imagen (pizarra, cancha táctica, demostración).", "Diseña la tarea para que el concepto aparezca muchas veces.", "Corrige una cosa, en positivo, y deja practicar.", "Pregunta para comprobar que se ha entendido."],
    enlaces: [{ texto: "Cancha y táctica", href: "/cancha" }],
    profundizar: ["¿Cómo diseño una sesión de entrenamiento?", "¿Cómo desarrollo a jugadores jóvenes?"],
    preguntas: ["¿Cómo corrijo a un jugador sin bloquearle?", "¿Cómo explico un concepto táctico a mis jugadores?"],
    fuentes: ["S3"],
  },
  {
    id: "ent-grupo",
    area: "entrenadores",
    sub: "Dirigir un equipo",
    titulo: "Dirigir y gestionar un grupo",
    claves: ["dirigir un equipo", "gestionar un grupo", "gestion de grupo", "como entrenador", "entrenador de futsal", "convivencia", "minutos de juego", "rotaciones de jugadores", "normas del equipo", "gestiono un grupo", "gestionar un vestuario"],
    nivel: "entrenador",
    directa: "Dirigir un equipo es combinar normas claras, comunicación honesta (qué se espera de cada uno y por qué juega o no) y un reparto de minutos coherente con la categoría: en base, la prioridad es que todos jueguen y aprendan.",
    explicacion:
      "En fútbol sala los cambios ilimitados facilitan repartir minutos. La confianza del grupo depende de que las decisiones se entiendan. Hablar individualmente, aunque sea poco, evita muchos conflictos.",
    pasos: ["Normas pocas y conocidas desde el principio.", "Explica roles y expectativas a cada jugador.", "Reparte minutos según la etapa y los objetivos.", "Gestiona los conflictos pronto y en privado."],
    profundizar: ["¿Cómo desarrollo a jugadores jóvenes?", "¿Cómo preparo un partido?"],
    preguntas: ["¿Cómo gestiono un grupo de jugadores?"],
    fuentes: ["S3"],
  },
  {
    id: "ent-preparar-partido",
    area: "entrenadores",
    sub: "Preparar partidos",
    titulo: "Preparar un partido",
    claves: ["preparar un partido", "preparacion del partido", "plan de partido", "charla previa", "convocatoria", "estudiar al rival", "antes del partido entrenador", "preparo un partido", "preparar el partido"],
    nivel: "entrenador",
    directa: "Prepara el partido con pocas ideas: dos o tres claves del rival, tu plan en ataque, defensa y balón parado, y qué harás en los escenarios previsibles (ir por delante, por detrás, cinco faltas, portero-jugador).",
    explicacion:
      "La preparación empieza en la semana (tareas que se parecen a lo que pedirá el partido) y termina en una charla corta. Tener decidido qué hacer en el final evita improvisar con prisas.",
    pasos: ["Analiza al rival (si es posible) y elige 2-3 claves.", "Entrena en la semana esas situaciones.", "Prepara las jugadas de balón parado y quién hace cada cosa.", "Define el plan de final de partido.", "Charla breve y clara antes de salir."],
    guias: ["lec-plan-partido", "lec-ritmo-marcador", "lec-leer-rival"],
    profundizar: ["¿Cómo analizo un partido de fútbol sala?", "¿Cómo gestiono los últimos minutos del partido?"],
    preguntas: ["¿Cómo preparo un partido?", "¿Qué digo en la charla antes del partido?", "¿Cómo hago la convocatoria del partido?"],
    fuentes: ["S3"],
  },
  {
    id: "ent-jovenes",
    area: "entrenadores",
    sub: "Formación de jóvenes",
    titulo: "Desarrollar jugadores jóvenes",
    claves: ["jovenes", "ninos", "base", "categorias inferiores", "escuela", "alevin", "infantil", "cadete", "formacion de jugadores", "iniciacion", "especializar", "especializar a un jugador"],
    nivel: "entrenador",
    directa: "En formación, prioriza muchas acciones con balón, juegos reducidos, que pasen por todas las posiciones y el disfrute; la táctica se introduce a través de juegos con reglas, y el físico, con juegos de coordinación y velocidad, sin cargas de adulto.",
    explicacion:
      "Los jóvenes aprenden jugando y repitiendo decisiones. Especializar pronto o competir por el resultado limita el desarrollo. El fútbol sala es un gran entorno de formación por el número de contactos con el balón.",
    pasos: ["Juegos reducidos (2 contra 2, 3 contra 3) con muchas acciones.", "Rotación de posiciones, también en portería.", "Reglas que provoquen el concepto (por ejemplo, gol tras pared vale doble).", "Feedback positivo y concreto.", "Físico a través de juegos; la fuerza, con el propio peso y técnica."],
    ejercicios: ["res-2v2", "jue-3v3-porteros", "reg-1v1", "tec-rondo"],
    profundizar: ["¿Cómo corrijo a un jugador sin bloquearle?", "¿Qué entreno si solo vienen cuatro jugadores?"],
    preguntas: ["¿Cómo desarrollo a jugadores jóvenes?", "¿A qué edad conviene especializar a un jugador en una posición?"],
    fuentes: ["S3"],
  },
];

const ACTUALIZABLE = "Datos hasta la última edición que conoce esta app (Mundial 2024 y Eurocopa 2022). Puede haber ediciones o resultados posteriores: comprueba los datos recientes en las fuentes oficiales de la FIFA y la UEFA.";

export const SABER_HISTORIA: FichaSaber[] = [
  {
    id: "his-origen",
    area: "historia",
    sub: "Orígenes",
    titulo: "Origen y evolución del fútbol sala",
    claves: ["historia", "origen", "origenes", "quien invento", "como nacio", "montevideo", "uruguay", "ceriani", "futbol de salon", "fifusa", "amf", "futsal fifa", "fifa y el futbol de salon"],
    nivel: "principiante",
    directa: "El fútbol sala nació en Montevideo (Uruguay) en los años treinta, atribuido a Juan Carlos Ceriani en el entorno de la Asociación Cristiana de Jóvenes (YMCA); se desarrolló sobre todo en Sudamérica y pasó a tener dos organizaciones: la del fútbol de salón (FIFUSA, después AMF) y la FIFA, que organiza su Copa Mundial de Futsal desde 1989.",
    explicacion:
      "Las reglas han ido cambiando para hacerlo más rápido y técnico: balón con poco bote, cambios ilimitados, cuatro segundos y faltas acumuladas. Tácticamente, el juego evolucionó del 2-2 a sistemas más dinámicos como el 3-1 y el 4-0, y al uso cada vez más frecuente del portero-jugador.",
    actualizable: "Resumen general; para detalles históricos concretos, consulta fuentes especializadas.",
    profundizar: ["¿Qué selecciones han ganado el Mundial de fútbol sala?", "¿Cómo ha evolucionado la táctica del fútbol sala?"],
    preguntas: ["¿Cuál es el origen del fútbol sala?", "¿Qué diferencia hay entre el futsal FIFA y el fútbol de salón?", "¿Quién inventó el fútbol sala?"],
  },
  {
    id: "his-mundiales",
    area: "historia",
    sub: "Competiciones",
    titulo: "La Copa Mundial de Futsal de la FIFA",
    claves: ["mundial", "mundiales", "copa del mundo", "campeones del mundo", "quien gano el mundial", "copa mundial de futsal", "brasil campeon", "seleccion campeona"],
    nivel: "principiante",
    directa: "Campeones de la Copa Mundial de Futsal de la FIFA: Brasil (1989, 1992, 1996, 2008, 2012 y 2024), España (2000 y 2004), Argentina (2016) y Portugal (2021).",
    explicacion:
      "Brasil es la selección más laureada. España dominó a principios de los 2000, Argentina ganó en 2016 y Portugal en 2021, señal de que el nivel se ha repartido más. Las sedes fueron, por orden: Países Bajos, Hong Kong, España, Guatemala, Taipéi Chino, Brasil, Tailandia, Colombia, Lituania y Uzbekistán.",
    actualizable: ACTUALIZABLE,
    profundizar: ["¿Qué selecciones han ganado la Eurocopa de fútbol sala?", "¿Qué escuelas de juego existen en el fútbol sala?"],
    preguntas: ["¿Qué selecciones han ganado el Mundial de fútbol sala?"],
  },
  {
    id: "his-europa",
    area: "historia",
    sub: "Competiciones",
    titulo: "La Eurocopa de Futsal y las competiciones de clubes",
    claves: ["eurocopa", "europeo", "campeonato de europa", "uefa futsal", "champions de futsal", "liga de campeones", "competiciones de clubes", "lnfs", "liga espanola"],
    nivel: "principiante",
    directa: "En la Eurocopa de Futsal de la UEFA, España es la selección con más títulos; también la han ganado Rusia (1999), Italia (2003 y 2014) y Portugal (2018 y 2022). En clubes, la UEFA organiza la Liga de Campeones de Futsal, y hay ligas nacionales fuertes como las de España, Portugal o Brasil.",
    explicacion:
      "España ganó las ediciones de 1996, 2001, 2005, 2007, 2010, 2012 y 2016. Las ligas profesionales europeas y la brasileña concentran a muchos de los mejores jugadores del mundo.",
    actualizable: ACTUALIZABLE,
    profundizar: ["¿Qué selecciones han ganado el Mundial de fútbol sala?", "¿Qué escuelas de juego existen en el fútbol sala?"],
    preguntas: ["¿Qué selecciones han ganado la Eurocopa de fútbol sala?", "¿Qué competiciones de clubes de fútbol sala existen?"],
  },
  {
    id: "his-escuelas",
    area: "historia",
    sub: "Escuelas y evolución táctica",
    titulo: "Escuelas de juego y evolución táctica",
    claves: ["escuelas de juego", "estilos", "estilo brasileno", "estilo espanol", "estilo portugues", "evolucion tactica", "como ha evolucionado", "futsal moderno", "por que brasil", "futsal brasileno", "brasil juega"],
    nivel: "intermedio",
    directa: "A grandes rasgos, la escuela brasileña se asocia a la creatividad y el 1 contra 1, la española al juego posicional, la organización y las rotaciones, y la portuguesa a una combinación de ambas; el fútbol sala moderno tiende a sistemas dinámicos, presión alta y uso frecuente del portero-jugador.",
    explicacion:
      "Son tendencias generales, no reglas: hay equipos de cada país con estilos muy distintos y la globalización de entrenadores y jugadores ha mezclado las escuelas. La evolución táctica ha ido del 2-2 clásico al 3-1 con pívot y al 4-0 de rotaciones, con más protagonismo del portero en el juego.",
    actualizable: "Descripción general de tendencias; no es un análisis de equipos concretos.",
    guias: ["sis-31", "sis-40", "sis-22", "pos-portero-jugador"],
    profundizar: ["¿Cuál es la diferencia entre el 3-1 y el 4-0?", "¿Cómo se ataca con portero-jugador?"],
    preguntas: ["¿Qué escuelas de juego existen en el fútbol sala?", "¿Cómo ha evolucionado la táctica del fútbol sala?", "¿Cómo ha evolucionado el fútbol sala táctico?"],
  },
];
