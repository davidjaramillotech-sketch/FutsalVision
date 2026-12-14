import type { Ejercicio } from "./types";

/**
 * Lote 65: salidas del portero (competencia «Salidas y 1 contra 1», que tenía menos de tres ejercicios como tema
 * principal). Uno con un atacante y otro para el portero solo, con una pared. La regla que se entrena es la del
 * manual de porteros de FIFA (S4): salir cuando el balón se separa del pie del atacante y, si lo lleva pegado,
 * achicar unos pasos y frenar sin tirarse. Reparto, dosis, progresiones y riesgos: PRÁCTICA DE CAMPO [P] propia,
 * sin revisión de un entrenador de porteros.
 */

const CHOQUE = {
  riesgo: "Choque entre portero y atacante en la salida",
  precaucion: "El portero avisa en voz alta cuando sale; el atacante no entra al balón si el portero llega antes y nunca hay entradas con la plancha.",
};
const SUELO = {
  riesgo: "Rozadura o golpe al caer sobre el balón, y torcedura de tobillo o rodilla al frenar",
  precaucion: "Calzado de sala, suelo seco, rodilleras y coderas si se cae a menudo, y calentamiento previo con desplazamientos.",
};
const PARED = {
  riesgo: "Golpe contra la pared o con el rebote a corta distancia",
  precaucion: "Pared lisa y sin objetos cerca; lanza con el pie y sin fuerza máxima, a no menos de 4 metros.",
};

export const PORTERO_ACADEMIA: Ejercicio[] = [
  {
    id: "por-balon-suelto-llegar-antes",
    titulo: "Salir cuando el balón se separa del pie, achicar cuando va pegado",
    categoria: "portero",
    temas: ["por-1v1", "por-posicion"],
    etiquetas: ["salida del portero", "toque largo", "achicar", "uno contra uno", "balón suelto"],
    espacio: "Media pista con una portería y un cono a 12 metros de la línea de meta",
    alternativaIndividual: "Solo: practica «Portero solo: salir al rebote lento, quedarte ante el fuerte» con una pared.",
    varianteGrupal: "Con varios atacantes en fila, cada uno sale al terminar el anterior; con dos porteros, se alternan cada repetición.",
    posiciones: ["portero"],
    nivel: "intermedio",
    intensidad: "media",
    objetivo: "Distinguir a tiempo si el atacante lleva el balón pegado o se lo ha dejado largo, y salir a ganarlo solo en el segundo caso.",
    explicacion: [
      "El portero se coloca en posición base, a un paso de la línea de meta. El atacante sale desde el cono de los 12 metros, conduciendo hacia la portería.",
      "A unos 9 metros, el atacante elige sin avisar: o se deja el balón largo (un toque fuerte que lo separa del pie) o sigue con el balón pegado.",
      "Si el balón se separa, el portero sale decidido y lo atrapa o lo despeja antes de que el atacante vuelva a tocarlo.",
      "Si el balón va pegado, el portero da solo unos pasos para reducir el ángulo, frena antes del golpeo y se hace grande, sin tirarse.",
      "El atacante termina con un tiro raso o con un regate. Se cuenta un punto para quien gane cada duelo y se cambia de atacante.",
    ],
    material: ["balon", "conos", "porteria"],
    participantes: { minCampo: 1, minPorteros: 1, adaptacion: "Con más atacantes, haced fila; el que termina recoge su balón y vuelve al final." },
    dosis: { series: 3, reps: 8, segundosPorRep: 10, descansoSeg: 90 },
    zonasCarga: ["rodilla", "tobillo", "cadera"],
    erroresFrecuentes: [
      "Salir siempre, también cuando el balón va pegado: el atacante solo tiene que esquivarte.",
      "Quedarse en la línea cuando el balón se ha separado y dejar que el atacante lo recupere con tiempo.",
      "Seguir corriendo en el momento del tiro en vez de frenar y estar apoyado.",
      "Tirarse al suelo antes de que el atacante toque el balón.",
    ],
    progresion: "Un defensor sale detrás del atacante: si llega a tiempo, el portero puede quedarse y dejar que defienda su compañero; hay que hablar para decidir quién va.",
    regresion: "El atacante avisa en voz alta «largo» o «pegado» un instante antes, hasta que la lectura sea clara; luego deja de avisar.",
    adaptacionFatiga: "Dos series de seis duelos, con tiros solo rasos y más descanso; si hay molestias en rodilla o cadera, sin caídas: el portero solo despeja con el pie.",
    riesgos: [CHOQUE, SUELO],
    multimedia: { escenaId: "uno-contra-portero" },
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },
  {
    id: "por-salida-solo-rebote",
    titulo: "Portero solo: salir al rebote lento, quedarte ante el fuerte",
    categoria: "portero",
    temas: ["por-1v1", "por-blocaje"],
    etiquetas: ["portero solo", "pared", "salida", "rebote", "decidir cuándo salir"],
    espacio: "Una pared lisa y 8 metros libres delante, con una línea de conos a medio camino entre la pared y el portero",
    alternativaIndividual: "Se hace solo tal cual: la pared hace de lanzador.",
    varianteGrupal: "Con un compañero, él lanza contra la pared y el portero reacciona; así el portero no sabe cómo saldrá el rebote.",
    posiciones: ["portero"],
    nivel: "iniciacion",
    intensidad: "media",
    objetivo: "Decidir en cada balón si salir a ganarlo o quedarte en posición base, practicando la salida aunque no tengas compañeros.",
    explicacion: [
      "Colócate a 5 metros de la pared, en posición base. La línea de conos, a medio camino, marca la zona del «atacante»: si el balón la cruza antes de que lo atrapes, lo ha ganado él.",
      "Golpea el balón con el pie contra la pared, unas veces suave y otras más fuerte, sin decidir antes cuál será.",
      "Si el rebote vuelve lento y se queda lejos de ti, sal rápido y atrápalo antes de que cruce la línea de conos, como si te adelantaras al atacante.",
      "Si el rebote viene fuerte hacia ti, no salgas: quédate apoyado en los dos pies y blócalo con las manos detrás del balón.",
      "Vuelve a la posición base después de cada balón, con pasos laterales cortos.",
    ],
    material: ["balon", "pared", "conos"],
    participantes: { minCampo: 0, minPorteros: 1, adaptacion: "Sin pared, un compañero rueda el balón hacia ti a distintas velocidades." },
    dosis: { series: 3, reps: 10, segundosPorRep: 6, descansoSeg: 60 },
    zonasCarga: ["rodilla", "tobillo"],
    erroresFrecuentes: [
      "Decidir antes de ver el rebote: sales aunque el balón venga fuerte.",
      "Salir despacio a un balón lento y llegar tarde a la línea de conos.",
      "Blocar con las manos a los lados del balón en vez de detrás.",
      "Quedarte donde atrapaste el balón en vez de volver a la posición base.",
    ],
    progresion: "Acerca la línea de conos a la pared: tienes que correr más y el balón la cruza antes, así que la decisión tiene que ser más rápida.",
    regresion: "Golpea siempre suave hasta dominar la salida y luego mezcla los rebotes fuertes.",
    adaptacionFatiga: "Dos series de seis balones, sin caídas y con más descanso.",
    riesgos: [PARED, SUELO],
    multimedia: { demos: ["por-salida-solo-rebote"] },
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },
];
