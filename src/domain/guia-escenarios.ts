/**
 * Lote 118: situaciones para aprender a pensar. Cada escenario recorre lo que está pasando, qué mirar, varias opciones
 * válidas (con su ventaja, su riesgo y la respuesta probable del rival), qué hacer si falla y qué aprendizaje deja.
 *
 * Son análisis de entrenamiento (nivel «P»): no hay una única respuesta correcta y cada opción depende de los jugadores
 * y del rival. Ninguno describe un partido real. Se añaden a las fichas en `guia-tactica.ts`.
 */
export interface OpcionEscenario {
  opcion: string;
  ventaja: string;
  riesgo: string;
  /** Lo que puede hacer el rival si eliges esta opción. */
  rival: string;
}

export interface EscenarioGuia {
  situacion: string;
  observar: string[];
  opciones: OpcionEscenario[];
  siFalla: string;
  aprendizaje: string;
}

export const ESCENARIOS_GUIA: Readonly<Record<string, EscenarioGuia>> = {
  "sis-40": {
    situacion: "Atacáis en 4-0 contra un rival que os espera en media pista: no presiona vuestra salida y cierra el centro.",
    observar: [
      "Si los defensores siguen a quien corta (al hombre) o lo entregan (zona).",
      "Qué espacio queda libre cuando un compañero corta: el centro, la banda o la espalda del cierre rival.",
      "Si alguno de los vuestros se queda siempre por detrás del balón.",
    ],
    opciones: [
      {
        opcion: "Rotar con cortes hacia delante y ocupar el hueco que deja cada uno.",
        ventaja: "Si siguen al que corta, el centro se vacía y el siguiente puede recibir de cara.",
        riesgo: "Si la defensa entrega las marcas, mueves jugadores pero no defensores, y una pérdida con todos en movimiento os deja sin equilibrio.",
        rival: "Cambiar de marca avisando y cerrar el centro con el cierre.",
      },
      {
        opcion: "Meter un pívot durante la jugada (paso a 3-1).",
        ventaja: "Da una referencia arriba que fija a un defensor y permite paredes y descargas.",
        riesgo: "Si el pívot recibe sin apoyo cerca, queda aislado de espaldas.",
        rival: "Anticiparse al pívot si tiene cobertura o presionar al pasador.",
      },
      {
        opcion: "Circular más rápido de lado a lado y atacar al defensor que llega tarde.",
        ventaja: "Contra media pista, el cambio de lado rápido suele dejar a un defensor saliendo tarde.",
        riesgo: "Los pases horizontales lentos se pueden interceptar y la pérdida es cerca de vuestro campo.",
        rival: "Bascular sin saltar y esperar el pase flojo para robar.",
      },
    ],
    siFalla: "Si nada abre espacio, conservad el balón, volved al cierre y cambiad el plan (pívot fijo, bloqueo) en vez de forzar el pase interior.",
    aprendizaje: "El 4-0 no crea espacio solo: lo crea cuando un defensor sigue a alguien. Primero se lee cómo defienden; después se elige entre rotar, fijar o meter pívot.",
  },
  "sis-31": {
    situacion: "Vuestro pívot recibe de espaldas en la frontal con su defensor pegado; vuestras alas están abiertas y el cierre detrás.",
    observar: [
      "Hacia qué lado carga el defensor del pívot.",
      "Si algún ala llega de cara o al segundo palo.",
      "Si otro defensor viene a ayudar (dos contra el pívot).",
    ],
    opciones: [
      {
        opcion: "Girar hacia el lado contrario al que carga el defensor y rematar.",
        ventaja: "Remate cercano y rápido.",
        riesgo: "Si el defensor no se ha comprometido, el giro choca contra él y se pierde.",
        rival: "Aguantar detrás sin dejar girar y esperar la ayuda.",
      },
      {
        opcion: "Descargar de cara al compañero que llega.",
        ventaja: "El que llega remata de cara con el defensor del pívot ya fijado.",
        riesgo: "Si la descarga es lenta o a los pies equivocados, el defensor del que llega interviene.",
        rival: "Cerrar al que llega en vez de al pívot.",
      },
      {
        opcion: "Si vienen dos al pívot, pasar al compañero que ha quedado libre.",
        ventaja: "Superioridad en otra zona.",
        riesgo: "El pase sale con presión y puede ser interceptado.",
        rival: "Doblar solo cuando el pase de salida está tapado.",
      },
    ],
    siFalla: "Si no hay giro ni descarga, el pívot protege y devuelve atrás: perder el balón ahí da un contraataque.",
    aprendizaje: "El valor del pívot no es solo rematar: es atraer defensores. La decisión depende de lo que hace su defensor.",
  },
  "dm-segun-sistema": {
    situacion: "El rival ataca en 4-0 y su ala, después de pasar, corta hacia el centro de vuestra defensa.",
    observar: [
      "Quién queda libre si sigues al que corta.",
      "Dónde está tu cierre y si puede quedarse con el que entra.",
      "Si el poseedor puede pasar al hueco que deja el corte.",
    ],
    opciones: [
      {
        opcion: "Seguir al que corta (marca individual).",
        ventaja: "Nadie recibe solo en el centro.",
        riesgo: "Vacías tu zona y el rival puede entrar en ella; os arrastran hasta vuestra área.",
        rival: "Que otro ataque el espacio que dejas.",
      },
      {
        opcion: "Entregar la marca avisando («¡cambio!») y quedarte en tu zona.",
        ventaja: "La defensa mantiene su forma y no se deja arrastrar.",
        riesgo: "Si no se avisa o el compañero llega tarde, el que corta queda libre un instante.",
        rival: "Cortar y volver rápido para aprovechar la duda.",
      },
    ],
    siFalla: "Si el que corta recibe solo, el más cercano sale a frenarlo sin entrar y el resto se cierra a la zona de remate.",
    aprendizaje: "Contra el 4-0 la clave es acordar antes cuándo se sigue y cuándo se entrega: las dos opciones valen si todo el equipo hace lo mismo.",
  },
  "tr-contraataque": {
    situacion: "Robáis en vuestro campo y salís tres contra dos: tú conduces por el centro.",
    observar: [
      "Si un defensor sale a por ti o los dos se quedan atrás.",
      "Si tus compañeros ocupan las bandas o se juntan.",
      "Si viene un rival por detrás para igualar.",
    ],
    opciones: [
      {
        opcion: "Conducir hacia un defensor hasta fijarlo y pasar al compañero libre.",
        ventaja: "Convierte la superioridad en un remate claro.",
        riesgo: "Si pasas antes de que salga, el otro defensor llega a tapar.",
        rival: "Que ninguno salga y esperen cerca del área.",
      },
      {
        opcion: "Si no sale nadie, seguir conduciendo y rematar.",
        ventaja: "Castigas que esperen tan atrás.",
        riesgo: "Tiro con menos ángulo si conduces demasiado.",
        rival: "Que el portero salga a reducir el ángulo.",
      },
      {
        opcion: "Si llega un rival por detrás, parar y asegurar.",
        ventaja: "No pierdes el balón sin ventaja.",
        riesgo: "Se pierde la ocasión de la superioridad.",
        rival: "Reorganizarse en defensa.",
      },
    ],
    siFalla: "Si la superioridad desaparece, se pasa al ataque posicional sin perder el balón.",
    aprendizaje: "La superioridad dura segundos: primero se cuenta, después se fija y por último se pasa o se remata.",
  },
  "at-contra-presion": {
    situacion: "Sacáis de vuestra área y el rival presiona al hombre en toda la pista; vuestro portero tiene el balón.",
    observar: [
      "Cuántos rivales presionan y si queda alguno libre de los vuestros.",
      "Si el pívot o un ala pueden recibir largo de espaldas.",
      "Cuánto tiempo queda de los cuatro segundos del portero.",
    ],
    opciones: [
      {
        opcion: "Salida en corto con apoyos (por ejemplo en 4-0) y el portero como un apoyo más.",
        ventaja: "Si hay uno libre, superáis la primera línea y atacáis el espacio que deja la presión.",
        riesgo: "Una pérdida en vuestro campo es casi un gol en contra.",
        rival: "Saltar al primer receptor y tapar el pase de vuelta al portero.",
      },
      {
        opcion: "Pase largo al pívot o al ala más adelantada.",
        ventaja: "Salta la presión de una vez y deja el balón lejos de vuestra portería.",
        riesgo: "Si no gana el balón, el rival recupera arriba pero lejos de vuestra portería.",
        rival: "Anticiparse al receptor largo o defender la segunda jugada.",
      },
    ],
    siFalla: "Si no hay pase seguro, mejor balón fuera de banda en su campo que perderlo en el vuestro.",
    aprendizaje: "Contra la presión alta, contar es lo primero: si presionan con tantos como tenéis, el pase largo vale tanto como la salida en corto.",
  },
  "lec-ritmo-marcador": {
    situacion: "Ganáis por un gol, queda un minuto, lleváis cinco faltas y el rival saca a su portero-jugador.",
    observar: [
      "Cuántas faltas lleváis: la siguiente es un tiro sin barrera.",
      "Si os queda tiempo muerto.",
      "Dónde circula el rival y cuál es su pase más peligroso.",
    ],
    opciones: [
      {
        opcion: "Defender cerca del área, en rombo o en cuadrado, sin entrar al balón.",
        ventaja: "Protegéis la zona de remate y evitáis la sexta falta.",
        riesgo: "El rival puede tirar desde fuera con gente para el rechace.",
        rival: "Circular con paciencia y buscar el segundo palo.",
      },
      {
        opcion: "Saltar a presionar solo con una señal clara (pase lento o control malo).",
        ventaja: "Un robo puede acabar en gol a portería vacía.",
        riesgo: "Si saltáis sin coordinación, queda un rival libre cerca de la portería.",
        rival: "Atraer la presión y pasar al libre.",
      },
    ],
    siFalla: "Si os superan, el más cercano tapa el tiro sin hacer falta y el portero se prepara para el rechace; el tiempo muerto sirve para ordenar la última defensa.",
    aprendizaje: "El marcador, el reloj y las faltas cambian la decisión correcta: con cinco faltas y un gol de ventaja, no hacer falta vale tanto como robar.",
  },
};
