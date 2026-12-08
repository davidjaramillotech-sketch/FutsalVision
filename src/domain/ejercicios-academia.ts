import type { Ejercicio } from "./types";

/**
 * Lote 66: primeros pasos (iniciación) para dos competencias que solo tenían ejercicios de un nivel. «Presión» tenía
 * únicamente ejercicios avanzados de 4 a 10 personas; «Balón parado», solo jugadas ensayadas de nivel intermedio.
 * Reglas del saque de banda: Reglas de Juego de Futsal 2026-27 (S24). Lo demás es PRÁCTICA DE CAMPO [P] propia, con
 * las fuentes citadas como contexto y sin revisión de un entrenador titulado.
 */

const CHOQUE = {
  riesgo: "Choque o pisotón al llegar a presionar",
  precaucion: "El defensor frena antes de llegar y presiona a un brazo de distancia, sin entrar al balón con la plancha; nada de empujones.",
};
const SPRINT = {
  riesgo: "Tirón muscular en sprints repetidos, sobre todo en la parte posterior del muslo",
  precaucion: "Solo después de un calentamiento completo con dos o tres aceleraciones progresivas. Para en cuanto notes un pinchazo y no lo hagas con molestias en la pierna.",
};
const CAMBIOS = {
  riesgo: "Torcedura de tobillo o rodilla en arrancadas y frenadas",
  precaucion: "Calzado de sala, suelo seco y calentamiento con desplazamientos y cambios de ritmo antes de empezar.",
};

export const EJERCICIOS_ACADEMIA: Ejercicio[] = [
  {
    id: "def-presion-senal-pase-lento",
    titulo: "Saltar a presionar con la señal: el pase lento",
    categoria: "tactica",
    temas: ["def-presion", "def-robo"],
    etiquetas: ["señal de presión", "pase lento", "presionar en curva", "tapar el pase de vuelta"],
    espacio: "Un cuadrado de unos 10 × 8 metros",
    alternativaIndividual: "Solo no se puede presionar a nadie: repasa la jugada «Presión alta a la salida de portería» en Cancha y táctica y fíjate en cuándo salta cada defensor.",
    varianteGrupal: "Con seis, dos tríos a la vez; cada tres repeticiones cambia el defensor. Con más, un segundo defensor que cubre al primero.",
    posiciones: [],
    nivel: "iniciacion",
    intensidad: "media",
    objetivo: "Reconocer una señal para presionar (el pase lento) y llegar al receptor mientras controla, en curva, tapándole el pase de vuelta.",
    explicacion: [
      "Dos atacantes se colocan a 6 metros y se pasan el balón. El defensor espera a un lado, a unos 2 metros de la línea de pase.",
      "Mientras los pases sean tensos, el defensor no sale: se mueve un poco hacia el lado del balón y espera.",
      "Cuando un pase sale lento, salta enseguida, mientras el balón todavía viaja, y corre en curva para tapar el pase de vuelta al compañero.",
      "Frena antes de llegar y presiona a un brazo de distancia, obligando al atacante a girarse hacia fuera.",
      "El atacante tiene dos toques para devolver el balón; si no puede, gana el defensor. Cada atacante decide sin avisar si pasa tenso o lento.",
    ],
    material: ["balon"],
    participantes: { minCampo: 3, minPorteros: 0, adaptacion: "Con más personas, los que esperan se suman como atacantes y el defensor salta solo al pase lento." },
    dosis: { series: 4, segundos: 60, descansoSeg: 60 },
    zonasCarga: ["tobillo", "rodilla"],
    erroresFrecuentes: [
      "Salir a todos los pases: llegas tarde y te cansas sin robar.",
      "Correr en línea recta al receptor y dejarle libre el pase de vuelta.",
      "Llegar sin frenar y pasarse de largo: el atacante te regatea con un toque.",
      "Salir cuando el balón ya ha llegado: la señal hay que verla mientras viaja.",
    ],
    progresion: "Añade una segunda señal, el control de espaldas: el defensor también salta si el receptor controla mirando hacia su compañero en vez de hacia delante.",
    regresion: "El pase lento se hace siempre rodado con la mano, para que la señal sea muy clara.",
    adaptacionFatiga: "Bloques de 40 segundos con el mismo descanso; el defensor cambia en cada bloque.",
    riesgos: [CHOQUE, CAMBIOS],
    multimedia: { demos: ["def-presion-senal"] },
    fuentes: ["S39", "S3"],
    nivelEvidencia: "P",
  },
  {
    id: "bp-banda-cuatro-segundos",
    titulo: "Saque de banda en cuatro segundos: saca al compañero libre",
    categoria: "tactica",
    temas: ["tac-balon-parado", "pas-precision"],
    etiquetas: ["saque de banda", "cuatro segundos", "reglamento", "elegir el pase"],
    espacio: "Media pista junto a una banda",
    alternativaIndividual: "Solo: coloca el balón sobre la línea, cuenta en voz alta hasta cuatro y pasa a uno de dos conos (uno cerca y otro lejos) antes de llegar a cuatro.",
    varianteGrupal: "Con más personas, dos receptores marcados y uno libre que cambia en cada saque; el defensor elige a quién marcar.",
    posiciones: [],
    nivel: "iniciacion",
    intensidad: "baja",
    objetivo: "Sacar de banda dentro de los cuatro segundos eligiendo al compañero libre, con el balón parado sobre la línea.",
    explicacion: [
      "El sacador coloca el balón parado sobre la línea de banda y cuenta en voz alta hasta cuatro. Así lo exige el reglamento: el saque se hace con el pie y en cuatro segundos.",
      "Dos receptores intentan soltarse. Un defensor marca a uno de ellos y no puede acercarse a menos de 5 metros del balón hasta que se saca.",
      "El sacador mira a los dos y saca al que esté libre antes de llegar a cuatro. Si llega a cuatro sin sacar, el saque pasa al otro equipo.",
      "El receptor controla orientado y devuelve el balón al sacador, que ya ha entrado en la pista.",
      "Cambiad de papeles en cada saque: sacador, receptores y defensor.",
    ],
    material: ["balon"],
    participantes: { minCampo: 4, minPorteros: 0, adaptacion: "Con tres, sin defensor: el sacador saca al receptor que levante la mano." },
    dosis: { series: 3, reps: 8, segundosPorRep: 10, descansoSeg: 45 },
    zonasCarga: ["tobillo"],
    erroresFrecuentes: [
      "Esperar al compañero marcado hasta que se acaban los cuatro segundos.",
      "Sacar sin mirar y dar el balón al defensor.",
      "Sacar con el balón en movimiento o fuera de la línea, lo que no es válido.",
      "Que el receptor espere quieto en vez de moverse para ofrecerse.",
    ],
    progresion: "El defensor puede cambiar de marca en el último momento: el sacador tiene que mirar dos veces antes de sacar.",
    regresion: "Sin defensor y contando hasta seis, hasta que la rutina de mirar y sacar sea natural; luego vuelve a cuatro.",
    adaptacionFatiga: "Es un ejercicio de baja intensidad: si hay cansancio, sirve como pausa activa entre bloques intensos.",
    riesgos: [CAMBIOS],
    multimedia: { demos: ["bp-banda-cuatro-segundos"] },
    fuentes: ["S24", "S46"],
    nivelEvidencia: "P",
  },
  {
    id: "res-sprints-repetidos-balon",
    titulo: "Esfuerzos repetidos con balón: sprint corto y pausa incompleta",
    categoria: "resistencia",
    temas: ["fis-resistencia", "hab-conduccion"],
    etiquetas: ["sprints repetidos", "pausa incompleta", "final de partido", "conducción a velocidad"],
    espacio: "Una calle de unos 18 × 4 metros con un cono en cada extremo",
    varianteGrupal: "En grupo, una salida por calle cada 30 segundos; quien llega el último no penaliza: lo que cuenta es frenar con el balón controlado.",
    posiciones: ["cierre", "ala", "pivot"],
    nivel: "avanzado",
    intensidad: "alta",
    objetivo: "Repetir esfuerzos muy intensos con poca recuperación sin que se estropee el control del balón, como en los minutos finales de un partido.",
    explicacion: [
      "Marca una calle de unos 15 metros con un cono de salida y otro final. Empieza con el balón en el cono de salida.",
      "Sal conduciendo a la máxima velocidad que puedas controlar hasta el cono final, en unos 3 segundos.",
      "Frena con la suela antes del cono con el balón controlado. Si se te escapa, esa repetición no cuenta.",
      "Vuelve andando con el balón al cono de salida: tienes unos 25 segundos hasta la siguiente salida.",
      "Seis salidas forman una serie. Descansa 3 minutos entre series, andando y bebiendo agua.",
    ],
    material: ["balon", "conos"],
    participantes: { minCampo: 1, minPorteros: 0, adaptacion: "Pensado para jugadores de campo; en grupo, una calle por persona o salidas escalonadas." },
    dosis: { series: 3, reps: 6, segundosPorRep: 28, descansoSeg: 180 },
    zonasCarga: ["tobillo", "rodilla", "cadera"],
    erroresFrecuentes: [
      "Salir tan rápido que el balón se separa del pie y hay que perseguirlo.",
      "Frenar de golpe sobre una pierna estirada en vez de bajar el centro de gravedad.",
      "Acortar la pausa por ir con prisa: el ejercicio está pensado con esa pausa.",
      "Seguir con la serie cuando la velocidad o el control ya han caído claramente.",
    ],
    progresion: "Reduce la pausa de 25 a 20 segundos y mantén las mismas seis salidas.",
    regresion: "Haz las salidas sin balón, o alarga la pausa a 35 segundos.",
    adaptacionFatiga: "Si la velocidad o el control caen claramente, termina la serie: importa la calidad, no acabar a toda costa. Con fatiga alta o mal descanso, cámbialo por la carrera intermitente 15 por 15 a ritmo moderado.",
    riesgos: [SPRINT, CAMBIOS],
    multimedia: { demos: ["res-sprints-repetidos-balon"] },
    fuentes: ["S6", "S29"],
    nivelEvidencia: "P",
  },
];
