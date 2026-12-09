/**
 * Casos tácticos de equipos reales (lotes T1 y siguientes). No es un módulo nuevo de la app: los casos se muestran
 * dentro de la cancha, las lecciones, los ejercicios y los dos entrenadores.
 *
 * Cada afirmación de un caso lleva su TIPO, para que nadie confunda lo documentado con lo interpretado:
 * - `hecho`: lo dice una fuente verificable (FIFA, UEFA, federaciones…). Siempre con fuentes.
 * - `analisis`: lectura táctica razonada a partir de lo documentado. Es una interpretación.
 * - `hipotesis`: alternativa propuesta para aprender. No implica que hubiera cambiado el resultado.
 * - `didactico`: situación inventada para enseñar un principio; nunca se atribuye a un equipo real.
 *
 * Reglas (las comprueban las pruebas): un caso de un equipo real tiene al menos un hecho con fuente; no hay fechas,
 * minutos, resultados ni alineaciones que la fuente no dé; un resultado adverso no se presenta como prueba de un error.
 * Las recreaciones en la cancha son simplificaciones pedagógicas: no hay seguimiento de posiciones reales.
 */

export type TipoAfirmacion = "hecho" | "analisis" | "hipotesis" | "didactico";

export const NOMBRE_TIPO_AFIRMACION: Record<TipoAfirmacion, string> = {
  hecho: "Hecho documentado",
  analisis: "Análisis interpretativo",
  hipotesis: "Corrección hipotética",
  didactico: "Ejemplo didáctico original",
};

export interface Afirmacion {
  texto: string;
  tipo: TipoAfirmacion;
  /** Ids de `fuentes.ts`. Obligatorias en los hechos; en análisis y propuestas, opcionales. */
  fuentes?: string[];
}

export type FaseCaso = "ataque" | "defensa" | "transicion" | "portero-jugador" | "balon-parado";

export const NOMBRE_FASE_CASO: Record<FaseCaso, string> = {
  ataque: "Ataque organizado",
  defensa: "Defensa organizada",
  transicion: "Transiciones",
  "portero-jugador": "Portero-jugador",
  "balon-parado": "Balón parado",
};

export interface CasoTactico {
  id: string;
  titulo: string;
  equipo: string;
  tipoEquipo: "seleccion" | "club" | "didactico";
  rival?: string;
  competicion?: string;
  /** Solo si la fuente lo dice. */
  temporada?: string;
  fecha?: string;
  fase: FaseCaso;
  /** Sistema u organización, en palabras de la app (3-1, 4-0, portero-jugador, presión alta…). */
  sistema?: string;
  /** El principio táctico que enseña, en una frase. */
  principio: string;
  /** Qué tipo de ejemplo es: una buena decisión, un error, o un comportamiento que enseña sin juzgar. */
  valoracion: "acierto" | "error" | "referencia";
  /** Qué sucedió o qué hacía el equipo. */
  queSucedio: Afirmacion[];
  /** Por qué funciona o por qué puede ser un problema. */
  porQue: Afirmacion[];
  /** Qué opciones había o qué alternativa se puede practicar. */
  alternativa: Afirmacion[];
  /** Perspectiva del rival (lote 74): cómo se puede contrarrestar lo que hizo el equipo. Análisis o propuestas. */
  comoContrarrestarlo?: Afirmacion[];
  /** Entrenador, solo si la fuente recoge sus palabras o su planteamiento. */
  entrenador?: string;
  /** Cómo reconocer lo mismo en un partido propio. */
  reconocerlo: string;
  certeza: "alta" | "media" | "baja";
  /** Lo que las fuentes NO permiten concluir. */
  limites: string;
  fuentes: string[];
  // Conexiones con el contenido existente (ids que existen; lo comprueban las pruebas).
  competencias: string[];
  lecciones: string[];
  ejercicios: string[];
  jugadas: string[];
  situaciones: string[];
}

export const CASOS_TACTICOS: readonly CasoTactico[] = [
  {
    id: "argentina-2024-presion-portero-jugador",
    titulo: "Argentina presiona al portero-jugador de Kazajistán",
    equipo: "Argentina",
    tipoEquipo: "seleccion",
    rival: "Kazajistán",
    competicion: "Copa Mundial de Futsal 2024, cuartos de final",
    temporada: "2024",
    fase: "portero-jugador",
    sistema: "Defensa del portero-jugador con presión alta coordinada",
    principio: "Contra el portero-jugador, presionar todos a la vez y con una señal clara, no a medias.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "Según el análisis del Grupo de Estudio Técnico de FIFA, Argentina defendió alternando bloque medio y presión alta en un dibujo 1-3.", fuentes: ["S58"] },
      { tipo: "hecho", texto: "La presión empezaba con una señal: un jugador salía al primer pase y, enseguida, un ala y un delantero cerraban las líneas de pase cercanas mientras el defensor cortaba el pase al pívot.", fuentes: ["S58"] },
      { tipo: "hecho", texto: "El análisis destaca que los que presionaban llegaban al contacto con el poseedor y que Kazajistán usó bastante menos su portero-jugador que en partidos anteriores; Argentina ganó 6-1.", fuentes: ["S58"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Si solo presiona uno, el portero-jugador encuentra al libre: el 5 contra 4 está pensado para eso. Si salen todos a la vez y se cierran los pases cercanos, el poseedor tiene que decidir con prisa y lejos de la portería rival." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: acordar una sola señal (el primer pase lento o el control de espaldas) y que nadie salte antes ni después; si la señal no llega, mantener el bloque medio cerrando el centro." },
    ],
    comoContrarrestarlo: [{ tipo: "analisis", texto: "Contra una presión así, el portero-jugador tiene que jugar rápido al libre del lado contrario antes de que la presión se cierre, o volver a meter al portero y salir con un pase largo." }],
    reconocerlo: "Si el rival saca a su portero y vuestra presión llega de uno en uno, el balón siempre encuentra a un libre. Mirad si saltáis juntos o por turnos.",
    certeza: "alta",
    limites: "El análisis no da minutos ni posiciones exactas, y no permite concluir que este plan funcione contra cualquier rival. No se han visto los vídeos del análisis.",
    fuentes: ["S58"],
    competencias: ["def-presion", "def-inferioridad"],
    lecciones: ["presion-alta", "portero-jugador"],
    ejercicios: ["def-presion-senal-pase-lento", "def-presion-salida"],
    jugadas: ["presion-alta", "portero-jugador-5v4"],
    situaciones: ["decide-presion-portero-jugador", "decide-portero-jugador-rival"],
  },
  {
    id: "espana-2024-paciencia-4-0",
    titulo: "España mantiene la paciencia en su 4-0 tras ir por detrás",
    equipo: "España",
    tipoEquipo: "seleccion",
    rival: "Nueva Zelanda",
    competicion: "Copa Mundial de Futsal 2024, fase de grupos",
    temporada: "2024",
    fase: "ataque",
    sistema: "4-0 con rotaciones",
    principio: "Ir por detrás no obliga a abandonar el plan: la posesión paciente sigue creando ocasiones si se mantienen las rotaciones.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "Según el análisis de FIFA, España usó un 4-0 con rotaciones y cambios inmediatos de papel, y empezaba los ataques conduciendo para cruzar el medio campo.", fuentes: ["S59"] },
      { tipo: "hecho", texto: "Nueva Zelanda marcó primero y el descanso llegó con empate; España casi no usó balones largos, mantuvo la posesión y ganó 7-1 con la mayoría de los goles en la segunda parte.", fuentes: ["S59"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "En un 4-0, cada pase y corte mueve a la defensa. Si el equipo se precipita tras recibir un gol, rompe las rotaciones y pierde la seguridad atrás; si las mantiene, las ocasiones siguen llegando." },
      { tipo: "analisis", texto: "El análisis señala que la primera parte tuvo muchos tiros y poca eficacia: el problema era la finalización, no el plan." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: un 4 contra 4 en el que, al encajar, el equipo tiene que completar varios pases con rotación antes de poder tirar." },
    ],
    comoContrarrestarlo: [{ tipo: "analisis", texto: "Contra un 4-0 paciente, defender compacto y cerrar el centro obliga a circular por fuera; la clave es no perder la concentración cuando los cortes se repiten." }],
    reconocerlo: "Tras encajar, ¿empezáis a tirar de lejos y a pasar largo? Si es así, habéis dejado vuestro plan por la prisa.",
    certeza: "alta",
    limites: "El análisis no describe errores tácticos ni posiciones exactas, ni cuándo cambiaba de sistema. Las cifras de tiros y pases están en la fuente.",
    fuentes: ["S59"],
    competencias: ["ata-rotaciones"],
    lecciones: ["sistemas-juego"],
    ejercicios: ["tac-rotacion-40", "jue-4v4-condicionado"],
    jugadas: ["rotacion-40"],
    situaciones: ["decide-dejar-espacio"],
  },
  {
    id: "brasil-2024-corneres",
    titulo: "Brasil saca partido de los córneres; la defensa de Cuba se deja arrastrar",
    equipo: "Brasil",
    tipoEquipo: "seleccion",
    rival: "Cuba",
    competicion: "Copa Mundial de Futsal 2024, fase de grupos",
    temporada: "2024",
    fase: "balon-parado",
    sistema: "Córneres ensayados con bloqueos y arrastres",
    principio: "En el balón parado, un compañero arrastra o bloquea y otro aparece libre; defendiendo, cada uno cuida su zona o su marca y no se deja arrastrar.",
    valoracion: "error",
    queSucedio: [
      { tipo: "hecho", texto: "El análisis de FIFA describe córneres con un jugador que bloquea a un rival mientras el balón va al compañero más retrasado, y otro que atrae a varios defensores hacia el córner antes de una pared.", fuentes: ["S60"] },
      { tipo: "hecho", texto: "El mismo análisis señala errores de la defensa de Cuba: un defensor abandona su zona, otro se queda parado y tres defensores se dejan atraer hacia el córner.", fuentes: ["S60"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Cuando tres defensores van al mismo atacante, otro queda libre en el borde del área. El córner ensayado busca justo eso: mover a la defensa para liberar al tirador." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para defenderlo: repartir antes del saque quién marca a quién y quién cubre el borde del área, y no seguir a un atacante que arrastra si eso deja libre tu zona." },
    ],
    reconocerlo: "Si en un córner rival varios defensores miran al mismo atacante, alguien está libre. Contad antes del saque.",
    certeza: "alta",
    limites: "La fuente no da minutos ni dice cuál de las jugadas terminó en gol. No describe movimientos al segundo palo. No se han visto los vídeos del análisis.",
    fuentes: ["S60"],
    competencias: ["ata-balon-parado"],
    lecciones: ["corner-ensayado"],
    ejercicios: ["jue-corner-pantalla", "bp-banda-cuatro-segundos"],
    jugadas: ["corner-bloqueo"],
    situaciones: [],
  },
  {
    id: "palma-2023-defensa-1-3-portero-jugador",
    titulo: "Palma defiende el portero-jugador de Benfica con un 1-3",
    equipo: "Palma Futsal",
    tipoEquipo: "club",
    rival: "SL Benfica",
    competicion: "UEFA Futsal Champions League 2022/23, semifinal",
    temporada: "2022/23",
    fase: "portero-jugador",
    sistema: "Defensa 1-3 contra el 5 contra 4",
    principio: "Contra el portero-jugador, un defensor corta el pase cruzado y los otros tres marcan: se defiende el pase que más daño hace.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "Según el análisis táctico de UEFA, contra el portero-jugador Palma pasaba a un 1-3: un jugador cortaba el pase cruzado y los tres de atrás marcaban.", fuentes: ["S61"] },
      { tipo: "hecho", texto: "El observador técnico de UEFA dice que funcionó en la primera parte de la semifinal, hasta que el entrenador de Benfica encontró una solución tras el descanso. Palma ganó 4-3.", fuentes: ["S61"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "En el 5 contra 4, el pase cruzado al lado contrario es el que deja libre al rematador del segundo palo. Si un defensor lo corta, el ataque tiene que buscar pases más lentos y previsibles." },
      { tipo: "analisis", texto: "Que el rival encontrara una solución recuerda que ninguna defensa sirve para todo el partido: hay que estar preparados para ajustar." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: un 5 contra 4 en el que el defensor de delante solo tiene una tarea, tapar el pase cruzado, y los demás defienden su zona cerca de la portería." },
    ],
    comoContrarrestarlo: [{ tipo: "analisis", texto: "Contra un 1-3 que corta el pase cruzado, el ataque puede atraer al defensor de delante a un lado y cambiar el juego con dos pases cortos, o meter un jugador más cerca del área." }],
    reconocerlo: "Si el rival con portero-jugador os marca siempre con un pase de lado a lado, nadie está cortando ese pase.",
    certeza: "alta",
    limites: "La fuente no explica qué cambió Benfica tras el descanso ni da minutos ni posiciones exactas.",
    fuentes: ["S61"],
    competencias: ["def-inferioridad"],
    lecciones: ["defender-inferioridad", "portero-jugador"],
    ejercicios: ["jue-portero-jugador"],
    jugadas: ["portero-jugador-5v4"],
    situaciones: ["decide-portero-jugador-rival", "decide-presion-portero-jugador"],
  },
  {
    id: "sporting-2026-robo-al-portero-jugador",
    titulo: "Sporting roba al portero-jugador de Palma y marca",
    equipo: "Sporting CP",
    tipoEquipo: "club",
    rival: "Palma Futsal",
    competicion: "UEFA Futsal Champions League 2025/26, final",
    temporada: "2025/26",
    fecha: "2026-05-10",
    fase: "transicion",
    sistema: "Defensa del 5 contra 4 y transición con portería vacía",
    principio: "Con portero-jugador, una pérdida cerca de la banda puede acabar en gol con la portería vacía: la circulación tiene que ser segura.",
    valoracion: "referencia",
    queSucedio: [
      { tipo: "hecho", texto: "Según la crónica de UEFA, con Palma jugando con portero-jugador a pocos minutos del final, un jugador de Sporting robó el balón cerca de la banda y el balón acabó en la portería vacía; Sporting ganó 2-0.", fuentes: ["S62"] },
      { tipo: "hecho", texto: "La crónica describe el portero-jugador de Palma como una apuesta arriesgada que no salió bien, y el entrenador de Sporting dijo que su equipo defendió muy bien.", fuentes: ["S62"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Ir por detrás al final justifica asumir riesgos: el portero-jugador no fue un error por sí mismo. El riesgo está en perder el balón donde el rival tiene camino directo a la portería vacía." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: circular en el 5 contra 4 con la regla de no jugar pases horizontales cerca de la banda si un defensor está a menos de dos metros; ante la duda, el balón vuelve al portero-jugador." },
    ],
    reconocerlo: "Cuando juguéis con portero-jugador, ¿quién se queda más cerca de vuestra portería si se pierde el balón? Si nadie, cada pérdida es una ocasión rival.",
    certeza: "media",
    limites: "Es una crónica, no un análisis técnico: documenta el robo y el gol, pero no cómo estaba colocado Palma ni cómo defendía Sporting. No permite afirmar que usar el portero-jugador fuera un error.",
    fuentes: ["S62"],
    competencias: ["ata-superioridades", "ata-transiciones"],
    lecciones: ["portero-jugador", "primer-segundo"],
    ejercicios: ["jue-portero-jugador"],
    jugadas: ["perdida-portero-jugador", "portero-jugador-5v4"],
    situaciones: ["decide-portero-jugador-propio"],
  },
  {
    id: "kazajistan-2022-perdida-portero-jugando",
    titulo: "El portero que juega como uno más: pérdidas que acaban en gol",
    equipo: "Kazajistán",
    tipoEquipo: "seleccion",
    rival: "Eslovenia",
    competicion: "EURO de Futsal 2022, fase de grupos",
    temporada: "2022",
    fase: "portero-jugador",
    sistema: "Portero como jugador de campo en la salida",
    principio: "El portero que sale a jugar suma un jugador, pero cada pérdida suya deja la portería vacía.",
    valoracion: "error",
    queSucedio: [
      { tipo: "hecho", texto: "El análisis táctico de UEFA de la fase de grupos destaca el portero como jugador de campo como la gran tendencia del torneo, con el portero de Kazajistán como modelo.", fuentes: ["S63"] },
      { tipo: "hecho", texto: "El mismo análisis recoge que, contra Eslovenia, al portero de Kazajistán le robaron el balón en una conducción y Eslovenia marcó el 1-0, y que Bosnia y Herzegovina perdió el balón con su portero adelantado antes del empate de Georgia.", fuentes: ["S63"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Conducir con el portero adelantado atrae a la presión rival. Si el robo llega, no hay nadie para defender la portería." },
      { tipo: "analisis", texto: "La misma fuente señala que el portero de Kazajistán también creó goles conduciendo: es un recurso valioso con un riesgo alto, no un error en sí." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: el portero sale a jugar, pero solo conduce si no tiene un rival a menos de cinco metros; si lo tiene, pasa a un compañero libre." },
    ],
    reconocerlo: "Si vuestro portero conduce hacia la presión en lugar de pasar, cada robo es un gol casi seguro.",
    certeza: "media",
    limites: "La fuente no da minutos ni estadísticas y no analiza cada pérdida: documenta las jugadas, pero no por qué se produjeron.",
    fuentes: ["S63"],
    competencias: ["por-juego-pies", "ata-superioridades"],
    lecciones: ["portero-pies-y-reloj", "portero-jugador"],
    ejercicios: ["por-pies-presion"],
    jugadas: ["portero-jugador-5v4", "perdida-portero-jugador"],
    situaciones: ["decide-portero-jugador-propio"],
  },
  {
    id: "portugal-2022-4-0-y-pivot",
    titulo: "Portugal: 4-0 como base y un solo pívot",
    equipo: "Portugal",
    tipoEquipo: "seleccion",
    competicion: "EURO de Futsal 2022",
    temporada: "2022",
    fase: "ataque",
    sistema: "4-0 como sistema base, con 3-1 cuando entraba el pívot",
    principio: "Ningún sistema es mejor en sí mismo: el 4-0 da circulación y salida de la presión, pero puede volverse previsible y le falta una referencia arriba.",
    valoracion: "referencia",
    queSucedio: [
      { tipo: "hecho", texto: "Según el análisis táctico de UEFA, Portugal, campeona del torneo, usó el 4-0 como sistema base y tenía un solo pívot específico.", fuentes: ["S64"] },
      { tipo: "hecho", texto: "Los observadores de UEFA destacan su circulación rápida y su capacidad para salir de la presión alta, pero también que sus movimientos coordinados del 4-0 se volvieron previsibles y crearon pocas ocasiones claras.", fuentes: ["S64"] },
      { tipo: "hecho", texto: "El análisis señala que una parte importante de los goles llegó con el pívot en la pista, aunque jugaba pocos minutos por partido.", fuentes: ["S64"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "El 4-0 vacía el centro y facilita salir de la presión, pero sin una referencia arriba cuesta terminar contra defensas cerradas. Alternar con el 3-1 da al equipo las dos herramientas." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: el mismo ataque en 4-0 y en 3-1, y comparar en qué situaciones llega antes el remate." },
    ],
    reconocerlo: "Si vuestro 4-0 mueve bien el balón pero no llegáis al remate, puede faltar una referencia arriba o variar los movimientos.",
    certeza: "alta",
    limites: "Que hubiera más goles con el pívot en la pista no demuestra que fueran gracias a él. La fuente no da datos de cada partido.",
    fuentes: ["S64"],
    competencias: ["ata-rotaciones", "ata-pivot"],
    lecciones: ["sistemas-juego", "jugar-con-pivot"],
    ejercicios: ["tac-rotacion-40", "jue-pivot-apoyo"],
    jugadas: ["rotacion-40", "sistema-31"],
    situaciones: ["decide-4-0-o-pivot", "decide-pivot"],
  },
  {
    id: "mundial-2021-presion-y-marcas",
    titulo: "Presión alta en el Mundial 2021: saltar tarde y pasarse las marcas",
    equipo: "Japón",
    tipoEquipo: "seleccion",
    rival: "España",
    competicion: "Copa Mundial de Futsal 2021",
    temporada: "2021",
    fase: "defensa",
    sistema: "Bloque alto y presión alta",
    principio: "La presión alta funciona cuando se pasa a tiempo del bloque a la presión y cada uno sigue a su rival sin pasarle la marca a otro.",
    valoracion: "error",
    queSucedio: [
      { tipo: "hecho", texto: "El análisis técnico de FIFA del Mundial 2021 señala que Japón, contra España, tardaba en pasar del bloque alto a la presión.", fuentes: ["S65"] },
      { tipo: "hecho", texto: "El mismo análisis advierte de que pasar la marca de un rival a un compañero durante la presión abría huecos, y pone como buenos ejemplos la presión inmediata de Portugal y la presión en pareja de otros equipos.", fuentes: ["S65"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Si la presión llega tarde, el rival ya ha girado y elegido el pase. Si en mitad de la presión se intercambian las marcas, durante ese instante un rival queda libre." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: presionar a una señal acordada y que cada uno siga a su rival hasta el final de la jugada, sin intercambios." },
    ],
    reconocerlo: "Si cuando llegáis a presionar el rival ya está de cara, saltáis tarde; si se oye «¡tuyo!» en mitad de la presión, os estáis pasando marcas.",
    certeza: "media",
    limites: "La fuente casi no da cifras ni minutos, y no describe cada jugada del partido.",
    fuentes: ["S65"],
    competencias: ["def-presion"],
    lecciones: ["presion-alta", "presionar-y-cubrir"],
    ejercicios: ["def-presion-senal-pase-lento", "def-salto-cambio-par"],
    jugadas: ["presion-alta"],
    situaciones: ["decide-tras-perdida"],
  },
  {
    id: "brasil-2024-defensa-y-alternancia",
    titulo: "Brasil campeón: defensa organizada y alternancia entre 3-1 y 4-0",
    equipo: "Brasil",
    tipoEquipo: "seleccion",
    competicion: "Copa Mundial de Futsal 2024",
    temporada: "2024",
    entrenador: "Marquinhos Xavier",
    fase: "ataque",
    sistema: "Alternancia entre 3-1 y 4-0, con bloque variable",
    principio: "Un equipo completo cambia de sistema y de altura defensiva según el momento, en lugar de jugar siempre igual.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "En una entrevista de FIFA tras el título, el seleccionador dijo que todo empieza con una defensa bien organizada, que su equipo quiere tanto el balón que va a recuperarlo a campo rival y que buscó jugadores capaces de rendir en más de una posición.", fuentes: ["S67"] },
      { tipo: "hecho", texto: "La previa técnica de FIFA de la final describe a Brasil alternando con disciplina entre el 3-1 y el 4-0, defendiendo en bloque bajo y medio, y subiendo a bloque alto contra Ucrania.", fuentes: ["S68"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Si el rival se prepara contra un solo sistema, cambiar entre 3-1 y 4-0 le obliga a reajustar las marcas. Tener jugadores para varios puestos permite cambiar sin perder calidad cuando falta un pívot." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: un 4 contra 4 en el que, a la señal del entrenador, el equipo pasa del 4-0 al 3-1 sin detener la posesión." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra un equipo que alterna sistemas, defender al hombre con comunicación permite seguir los cambios; lo peligroso es quedarse con referencias de zona que el ataque ya ha vaciado." },
    ],
    reconocerlo: "Si vuestro rival juega cada partido igual, os está dando ventaja; si sois vosotros, preparad un segundo sistema para cuando el primero se atasque.",
    certeza: "media",
    limites: "La entrevista recoge la filosofía del entrenador, no jugadas concretas. La previa es una opinión del grupo técnico antes de la final, no un análisis de cómo se jugó.",
    fuentes: ["S67", "S68"],
    competencias: ["ata-rotaciones", "def-presion"],
    lecciones: ["sistemas-juego", "presion-alta"],
    ejercicios: ["tac-rotacion-40", "jue-pivot-apoyo"],
    jugadas: ["sistema-31", "rotacion-40"],
    situaciones: ["decide-pivot"],
  },
  {
    id: "argentina-2024-pase-directo-al-pivot",
    titulo: "Argentina: 3-1 y pase directo al pívot para saltar la presión",
    equipo: "Argentina",
    tipoEquipo: "seleccion",
    competicion: "Copa Mundial de Futsal 2024",
    temporada: "2024",
    fase: "ataque",
    sistema: "3-1 con cambio rápido al 4-0 y pase largo al pívot",
    principio: "Si el rival presiona arriba, un pase directo al pívot salta la presión; el pívot protege y los demás llegan.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "Según la previa técnica de FIFA de la final, Argentina jugaba sobre todo en 3-1, con cambio rápido al 4-0, y fue el equipo del torneo que más balones largos lanzó, dirigidos a sus pívots.", fuentes: ["S68"] },
      { tipo: "hecho", texto: "La misma previa describe su defensa como marcaje individual que cambiaba entre dibujos 1-2-1 y 1-2-2 según la estructura del rival.", fuentes: ["S68"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Contra una presión alta, cada pase corto es una oportunidad de robo. Un pase largo y preciso al pívot salta esa presión de golpe, y si el pívot protege, sus compañeros llegan de cara." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: salida contra presión con una regla, si hay dos rivales encima del poseedor, el pase va directo al pívot, que tiene que proteger y descargar." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra el pase directo al pívot, presionar al pasador para que no pueda levantar la cabeza y anticipar al pívot con un compañero en cobertura detrás; si el pase llega, impedir el giro." },
    ],
    reconocerlo: "Si el rival os presiona arriba y vosotros siempre salís con pases cortos, buscad antes al pívot; si defendéis, mirad quién puede lanzar largo.",
    certeza: "media",
    limites: "Es una opinión del grupo técnico antes de la final. No da minutos ni posiciones, ni dice cuántos balones largos acabaron bien.",
    fuentes: ["S68"],
    competencias: ["ata-pivot", "ata-salida-presion"],
    lecciones: ["jugar-con-pivot", "salida-de-presion"],
    ejercicios: ["jue-pivot-apoyo", "piv-espaldas-descarga"],
    jugadas: ["sistema-31", "pivot-girar-y-tirar"],
    situaciones: ["decide-pivot"],
  },
  {
    id: "rfu-2021-4-0-desmarque-hacia-atras",
    titulo: "El 4-0 de la RFU: bajar de espaldas y abrir al otro lado",
    equipo: "RFU (Rusia)",
    tipoEquipo: "seleccion",
    competicion: "Copa Mundial de Futsal 2021",
    temporada: "2021",
    fase: "ataque",
    sistema: "4-0 con desmarque vertical hacia atrás",
    principio: "Un jugador que baja a recibir de espaldas atrae a su defensor y deja espacio para que un compañero del otro lado salga solo hacia la portería.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "El análisis técnico de FIFA del ataque en el Mundial 2021 describe que, en el 4-0 de la RFU, un jugador adelantado retrocedía en vertical, recibía de espaldas y abría el balón al lado contrario para que un compañero saliera solo hacia portería.", fuentes: ["S69"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Al bajar, el jugador arrastra a su defensor y vacía la zona de atrás. Si el balón cambia de lado enseguida, la defensa tiene que bascular cuando el compañero ya está atacando ese espacio." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: un 4 contra 4 en el que vale doble el gol que llega tras un pase a un jugador que ha bajado de espaldas y un cambio de lado." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Para defenderlo: el defensor que sigue al que baja no debe ir más allá de la línea del balón, y el del lado contrario vigila la espalda; si el defensor se queda, el que baja recibe de cara." },
    ],
    reconocerlo: "Si vuestro defensor os sigue siempre cuando bajáis a recibir, dejáis espacio detrás: que un compañero lo ataque.",
    certeza: "media",
    limites: "El análisis describe el movimiento en general: no da partidos, minutos ni cuántas veces salió bien.",
    fuentes: ["S69"],
    competencias: ["ata-rotaciones", "ata-amplitud-profundidad"],
    lecciones: ["sistemas-juego", "amplitud-y-profundidad"],
    ejercicios: ["tac-rotacion-40", "jue-4v4-condicionado"],
    jugadas: ["pivot-baja-y-ruptura", "rotacion-40"],
    situaciones: ["decide-dejar-espacio"],
  },
  {
    id: "portugal-2021-sistemas-flexibles",
    titulo: "Portugal 2021: varios sistemas en un mismo partido",
    equipo: "Portugal",
    tipoEquipo: "seleccion",
    rival: "Tailandia",
    competicion: "Copa Mundial de Futsal 2021",
    temporada: "2021",
    fase: "ataque",
    sistema: "1-3, 3-1, 2-2 y 4-0 según el momento",
    principio: "Cambiar de sistema dentro del partido según el rival: los sistemas rígidos durante todo el partido ya no son lo habitual.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "Según el análisis técnico de FIFA, Portugal usó 1-3, 3-1, 2-2 y 4-0 dentro de las mismas fases de juego, y contra Tailandia pasó del 4-0 al 2-2.", fuentes: ["S69"] },
      { tipo: "hecho", texto: "El grupo técnico opina que los sistemas rígidos durante todo el partido ya no son habituales y que no está convencido de que un sistema sea más eficaz que otro: importa más la flexibilidad.", fuentes: ["S69"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Cada sistema plantea problemas distintos al rival. Cambiar cuando el rival ya se ha ajustado le obliga a resolver un problema nuevo." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: posesiones cortas en las que el equipo tiene que pasar por dos sistemas distintos antes de poder tirar." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra un rival flexible, fijarse en sus señales de cambio (quién baja, quién se queda arriba) y comunicarlo para reajustar las marcas a tiempo." },
    ],
    reconocerlo: "Si vuestro rival os ha cogido el truco a mitad del partido, es el momento de cambiar de sistema.",
    certeza: "media",
    limites: "El análisis no dice en qué minuto cambió Portugal contra Tailandia ni con qué efecto.",
    fuentes: ["S69"],
    competencias: ["ata-rotaciones"],
    lecciones: ["sistemas-juego"],
    ejercicios: ["tac-rotacion-40", "jue-3v3-porteros"],
    jugadas: ["rotacion-40", "sistema-22"],
    situaciones: ["decide-dejar-espacio"],
  },
  {
    id: "marruecos-2021-salida-en-4-0",
    titulo: "Salida de presión en 4-0: atraer al rival y mantener el dibujo",
    equipo: "Marruecos",
    tipoEquipo: "seleccion",
    rival: "Portugal",
    competicion: "Copa Mundial de Futsal 2021",
    temporada: "2021",
    fase: "ataque",
    sistema: "4-0 en la salida de balón",
    principio: "Para salir de la presión, el 4-0 atrae a los rivales y abre espacios; el portero puede sumarse como quinto en los saques cerca de su portería.",
    valoracion: "referencia",
    queSucedio: [
      { tipo: "hecho", texto: "El análisis de FIFA sobre la salida de balón en el Mundial 2021 pone el partido Portugal-Marruecos como ejemplo del 4-0 para atraer al rival, y señala que Marruecos mantuvo el 4-0 en cualquier zona del campo.", fuentes: ["S70"] },
      { tipo: "hecho", texto: "El mismo análisis describe que, en los saques de banda cerca de su portería, el portero actuaba como quinto jugador en el lado contrario, y que los equipos usaban señales preparadas antes del partido.", fuentes: ["S70"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Con cuatro jugadores a la misma altura, cada presionador deja a alguien libre detrás. Mantener el dibujo hace que la salida no dependa de un solo pase." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: salida 4 contra 3 con portero, en la que el portero puede ser el quinto apoyo en los saques de banda." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra una salida en 4-0, presionar solo con una señal y orientar hacia una banda; presionar a cuatro con tres deja siempre uno libre." },
    ],
    reconocerlo: "Si os presionan y vuestros jugadores se acercan todos al balón, nadie queda libre detrás: abríos y mantened el dibujo.",
    certeza: "media",
    limites: "El análisis no da datos ni diagramas, no dice si la salida de Marruecos tuvo éxito ni da el resultado del partido.",
    fuentes: ["S70"],
    competencias: ["ata-salida-presion"],
    lecciones: ["salida-de-presion"],
    ejercicios: ["jue-salida-presion"],
    jugadas: ["rotacion-40", "presion-alta"],
    situaciones: ["decide-salida", "decide-saque-banda"],
  },
  {
    id: "palma-2023-4-0-para-controlar",
    titulo: "Palma pasa al 4-0 para controlar el partido con ventaja",
    equipo: "Palma Futsal",
    tipoEquipo: "club",
    rival: "Sporting CP",
    competicion: "UEFA Futsal Champions League 2022/23, final",
    temporada: "2022/23",
    entrenador: "Antonio Vadillo",
    fase: "ataque",
    sistema: "Alternancia entre 3-1 y 4-0; el 4-0 para frenar el ritmo",
    principio: "Con ventaja en el marcador, el 4-0 sirve para guardar el balón y poner a prueba la marca individual del rival sin arriesgar.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "Según el análisis táctico de UEFA, con 1-0 a favor y poco antes del descanso, Palma pasó al 4-0 y encadenó nueve pases con movilidad y rotaciones que pusieron a prueba la marca individual de Sporting, hasta un tiro peligroso al segundo palo.", fuentes: ["S61"] },
      { tipo: "hecho", texto: "El observador técnico de UEFA elogia que el entrenador de Palma alternara el 3-1 y el 4-0, usando el 4-0 para frenar el ritmo cuando iba por delante. En las mismas finales, el 3-1 fue el sistema más usado.", fuentes: ["S61"] },
      { tipo: "hecho", texto: "El mismo análisis describe que el 1-0 llegó tras una conducción del portero de Palma, que superó a la pareja que presionaba y creó superioridad.", fuentes: ["S61"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Contra una defensa al hombre, las rotaciones del 4-0 obligan a cada defensor a seguir a su rival por todo el campo; con ventaja, además, cada posesión larga es tiempo que el rival no tiene el balón." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: un 4 contra 4 en el que el equipo que va ganando tiene que completar ocho pases con rotación antes de poder tirar." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra un 4-0 que guarda el balón, apretar la marca y presionar a una señal compartida: si se espera, el reloj juega a favor del que va ganando." },
    ],
    reconocerlo: "Si vais ganando y el partido se rompe, pensad en un sistema que os deje guardar el balón en vez de correr de área a área.",
    certeza: "alta",
    limites: "El análisis no da cuánto tiempo jugó cada equipo en 4-0 ni el minuto exacto. Palma ganó la final en los penaltis: el 4-0 no explica por sí solo el resultado.",
    fuentes: ["S61"],
    competencias: ["ata-rotaciones"],
    lecciones: ["sistemas-juego", "gestionar-el-final"],
    ejercicios: ["tac-rotacion-40", "jue-4v4-condicionado"],
    jugadas: ["rotacion-40"],
    situaciones: ["decide-4-0-o-pivot"],
  },
  {
    id: "paraguay-2021-cambio-a-zona",
    titulo: "Paraguay cambia a un 2-2 zonal para frenar a los regateadores de España",
    equipo: "Paraguay",
    tipoEquipo: "seleccion",
    rival: "España",
    competicion: "Copa Mundial de Futsal 2021",
    temporada: "2021",
    fase: "defensa",
    sistema: "Cambio rápido a defensa zonal 2-2",
    principio: "Una defensa puede cambiar de organización durante el partido para responder a la amenaza concreta del rival.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "El análisis técnico de FIFA sobre el bloque bajo en el Mundial 2021 describe que Paraguay hizo un cambio defensivo rápido a un 2-2 zonal ante la amenaza de España por las bandas, para frenar a sus mejores regateadores.", fuentes: ["S71"] },
      { tipo: "hecho", texto: "El análisis del bloque alto del mismo torneo señala que Paraguay presionó arriba en la primera parte de los octavos contra Argentina y obligó a Argentina a trabajar más para salir; Argentina ganó el partido.", fuentes: ["S65"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Contra regateadores, la defensa individual deja duelos uno contra uno en las bandas; una zona con ayudas pone siempre a un segundo defensor cerca del que regatea." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: un 4 contra 4 en el que, a la señal del entrenador, la defensa pasa de individual a zonal sin dejar de defender." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra un 2-2 zonal, mover rápido el balón de lado a lado y atacar el hueco entre las dos líneas, donde dudan quién sale." },
    ],
    reconocerlo: "Si un regateador rival gana todos sus duelos en la banda, quizá no necesitáis un defensor mejor, sino una ayuda más cerca.",
    certeza: "media",
    limites: "El análisis no da minutos ni dice cuánto duró el cambio ni con qué efecto en el marcador. La presión contra Argentina no evitó la derrota.",
    fuentes: ["S71", "S65"],
    competencias: ["def-basculacion", "def-coberturas"],
    lecciones: ["basculacion", "presionar-y-cubrir"],
    ejercicios: ["def-basculacion", "def-bloque-medio-franjas"],
    jugadas: ["basculacion-bloque"],
    situaciones: ["decide-regateador-ayuda", "decide-lado-lejano"],
  },
  {
    id: "marruecos-2024-bloque-alto-tras-perdida",
    titulo: "Marruecos mantiene el bloque alto después de perder el balón",
    equipo: "Marruecos",
    tipoEquipo: "seleccion",
    rival: "Portugal",
    competicion: "Copa Mundial de Futsal 2024",
    temporada: "2024",
    fase: "transicion",
    sistema: "Bloque alto y presión tras pérdida",
    principio: "Tras perder el balón, presionar de inmediato y cerca del balón impide que el rival salga cómodo.",
    valoracion: "referencia",
    queSucedio: [
      { tipo: "hecho", texto: "Según el balance de la fase de grupos de FIFA, Marruecos fue el equipo que más usó el bloque alto y la presión alta.", fuentes: ["S72"] },
      { tipo: "hecho", texto: "El balance final de FIFA del torneo muestra a Marruecos manteniendo el bloque alto tras perder el balón contra Portugal, cerca del balón y presionando a la vez a todos los jugadores portugueses.", fuentes: ["S73"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Justo después de perder, el rival aún no está colocado para salir: si se presiona en ese instante y todos a la vez, cualquier error suyo ocurre cerca de su portería." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: rondos en los que, al perder el balón, el equipo tiene cinco segundos para recuperarlo presionando todos a la vez." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra una presión tras pérdida, el primer pase tiene que ir lejos de la zona del robo o a un pívot que proteja; conducir hacia la presión es lo que busca el rival." },
    ],
    reconocerlo: "Si al perder el balón vuestro equipo se queda mirando, el rival sale cómodo: los primeros segundos deciden.",
    certeza: "media",
    limites: "El análisis no da el marcador ni dice si esa presión acabó en gol. El mismo balance señala que la presión alta bajó en todo el torneo respecto a 2021.",
    fuentes: ["S72", "S73"],
    competencias: ["def-presion", "ata-transiciones"],
    lecciones: ["primer-segundo", "presion-alta"],
    ejercicios: ["jue-presion-tras-perdida", "def-presion-salida"],
    jugadas: ["presion-alta"],
    situaciones: ["decide-tras-perdida"],
  },
  {
    id: "francia-2024-romper-la-presion",
    titulo: "Francia rompe la presión de Argentina con regates y desmarques a la espalda",
    equipo: "Francia",
    tipoEquipo: "seleccion",
    rival: "Argentina",
    competicion: "Copa Mundial de Futsal 2024, semifinal",
    temporada: "2024",
    fase: "ataque",
    sistema: "Salida contra presión alta",
    principio: "Contra una presión individual, el regate que supera a un rival y el desmarque por la espalda del defensor rompen la presión.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "La previa técnica de FIFA de la final describe que Francia rompió la presión de Argentina en la semifinal con regates eficaces y desmarques por la espalda de los defensores, y lo pone como modelo para superar esa presión.", fuentes: ["S68"] },
      { tipo: "hecho", texto: "La misma previa recoge que un gol de Argentina en ese partido llegó con un pase directo al pívot, que la dejó de cara para un compañero.", fuentes: ["S68"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Una presión al hombre deja duelos individuales: si un jugador gana el suyo con un regate, su equipo queda en superioridad lejos de la presión." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: salida contra presión en la que vale doble superar a un rival con un regate y pasar al compañero que ha desmarcado por la espalda." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra un buen regateador bajo presión, ayudas cercanas y orientar hacia la banda; contra los desmarques a la espalda, el defensor ve a su rival y el balón a la vez." },
    ],
    reconocerlo: "Si os presionan al hombre y siempre buscáis el pase, probad el regate del jugador que mejor desborda: un rival superado es un hombre libre.",
    certeza: "media",
    limites: "Es una valoración del grupo técnico de FIFA en la previa de la final, sin minutos ni recuento de cuántas veces salió bien.",
    fuentes: ["S68"],
    competencias: ["ata-salida-presion", "tec-regate"],
    lecciones: ["salida-de-presion", "cuando-regatear"],
    ejercicios: ["jue-salida-presion", "reg-2v2-calle"],
    jugadas: ["presion-alta"],
    situaciones: ["decide-salida"],
  },
  {
    id: "uzbekistan-2024-power-play",
    titulo: "El power play de Uzbekistán encierra a Paraguay en su área",
    equipo: "Uzbekistán",
    tipoEquipo: "seleccion",
    rival: "Paraguay",
    competicion: "Copa Mundial de Futsal 2024",
    temporada: "2024",
    fase: "portero-jugador",
    sistema: "5 contra 4 con circulación larga",
    principio: "Con un jugador más, la circulación paciente encierra al rival y prepara el tiro con alguien preparado para el rechace.",
    valoracion: "acierto",
    queSucedio: [
      { tipo: "hecho", texto: "El balance final de FIFA del Mundial 2024 muestra un power play de Uzbekistán contra Paraguay en el que hace circular el balón más de un minuto, encierra a Paraguay cerca de su área, tira y recoge el rechace.", fuentes: ["S73"] },
      { tipo: "hecho", texto: "El mismo balance señala que en 2024 el uso del portero-jugador y del power play creció respecto a 2021.", fuentes: ["S73"] },
    ],
    porQue: [
      { tipo: "analisis", texto: "Con cinco contra cuatro, cada pase obliga a bascular a la defensa; si la circulación es paciente, el cansancio abre el hueco y el rechace queda para el atacante mejor colocado." },
    ],
    alternativa: [
      { tipo: "hipotesis", texto: "Para practicarlo: 5 contra 4 en el que el tiro solo vale si antes el balón ha cambiado dos veces de lado y hay un compañero cerca del área para el rechace." },
    ],
    comoContrarrestarlo: [
      { tipo: "analisis", texto: "Contra un power play paciente, no saltar sin señal, proteger la zona del rechace y, si la defensa se cansa, usar el tiempo muerto." },
    ],
    reconocerlo: "Si con portero-jugador tiráis enseguida y sin nadie para el rechace, desperdiciáis la superioridad.",
    certeza: "media",
    limites: "El balance no dice el resultado del partido ni si esa acción acabó en gol; no se han visto los vídeos.",
    fuentes: ["S73"],
    competencias: ["ata-superioridades"],
    lecciones: ["portero-jugador", "superioridad"],
    ejercicios: ["jue-portero-jugador", "jue-4v3-superioridad"],
    jugadas: ["portero-jugador-5v4"],
    situaciones: ["decide-portero-jugador-propio"],
  },
];

export const casoPorId = (id: string) => CASOS_TACTICOS.find((c) => c.id === id);

/** Casos que enlazan con una jugada de la cancha. */
export const casosDeJugada = (jugadaId: string) => CASOS_TACTICOS.filter((c) => c.jugadas.includes(jugadaId));
/** Casos que enlazan con una lección. */
export const casosDeLeccion = (leccionId: string) => CASOS_TACTICOS.filter((c) => c.lecciones.includes(leccionId));
/** Casos que enlazan con una situación de «Decide tú». */
export const casosDeSituacion = (situacionId: string) => CASOS_TACTICOS.filter((c) => c.situaciones.includes(situacionId));
/** Casos que comparten alguna jugada con una lista (por ejemplo, las de una ficha defensiva). */
export const casosDeJugadas = (jugadas: readonly string[]) => CASOS_TACTICOS.filter((c) => c.jugadas.some((j) => jugadas.includes(j)));
/** Casos que enlazan con un ejercicio. */
export const casosDeEjercicio = (ejercicioId: string) => CASOS_TACTICOS.filter((c) => c.ejercicios.includes(ejercicioId));

/** Texto completo de un caso, para buscarlo y para dárselo al modelo como documento. */
export function textoDeCaso(c: CasoTactico): string {
  const partes = (xs: Afirmacion[]) => xs.map((a) => a.texto).join(" ");
  return [c.titulo, c.equipo, c.rival, c.competicion, c.temporada, c.sistema, c.principio, partes(c.queSucedio), partes(c.porQue), partes(c.alternativa)]
    .filter(Boolean)
    .join(" ");
}

// ───────── Para los entrenadores (lote T9) ─────────

const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Equipos que la gente puede nombrar. Los que no tienen casos están para poder decir con honestidad que la app no
 * tiene nada documentado de ellos, en vez de inventarlo.
 */
const EQUIPOS: readonly { nombre: string; re: RegExp }[] = [
  { nombre: "Brasil", re: /\bbrasil\b/ },
  { nombre: "España", re: /\bespana\b/ },
  { nombre: "Portugal", re: /\bportugal\b/ },
  { nombre: "Argentina", re: /\bargentina\b/ },
  { nombre: "Kazajistán", re: /\bkaza(j|k)(i|h)stan\b/ },
  { nombre: "Japón", re: /\bjapon\b/ },
  { nombre: "Marruecos", re: /\bmarruecos\b/ },
  { nombre: "Irán", re: /\biran\b/ },
  { nombre: "Paraguay", re: /\bparaguay\b/ },
  { nombre: "Francia", re: /\bfrancia\b/ },
  { nombre: "Palma Futsal", re: /\bpalma\b/ },
  { nombre: "Sporting CP", re: /\bsporting\b/ },
  { nombre: "SL Benfica", re: /\bbenfica\b/ },
  { nombre: "FC Barcelona", re: /\bbarcelona\b|\bbarca\b/ },
  { nombre: "Inter Movistar", re: /\binter( movistar)?\b|\bmovistar\b/ },
  { nombre: "ElPozo Murcia", re: /\belpozo\b|\bel pozo\b/ },
  { nombre: "Kairat Almaty", re: /\bkairat\b/ },
];

/** Equipos nombrados en una consulta. */
export function equiposMencionados(consulta: string): string[] {
  const q = sinTildes(consulta);
  return EQUIPOS.filter((e) => e.re.test(q)).map((e) => e.nombre);
}

/** Casos en los que participa un equipo (como protagonista o como rival). */
export const casosDeEquipo = (equipo: string) => CASOS_TACTICOS.filter((c) => c.equipo === equipo || c.rival === equipo);

/**
 * Resumen para los entrenadores: cada frase con su tipo, para que el modelo no presente un análisis como un hecho.
 * Corto a propósito (pocos tokens): lo que pasó, el porqué y los límites.
 */
export function resumenDeCaso(c: CasoTactico): string {
  const linea = (a: Afirmacion) => `${a.tipo === "hecho" ? "Hecho documentado" : a.tipo === "analisis" ? "Análisis" : "Propuesta"}: ${a.texto}`;
  // Los límites van antes de los hechos: el resumen se recorta y nunca deben perderse.
  return [`${c.equipo}${c.rival ? ` contra ${c.rival}` : ""}, ${c.competicion ?? ""}.`, `Límites: ${c.limites}`, ...c.queSucedio.map(linea), ...c.porQue.slice(0, 1).map(linea), ...(c.comoContrarrestarlo ?? []).slice(0, 1).map((a) => `Para contrarrestarlo (análisis): ${a.texto}`)].join(" ");
}
