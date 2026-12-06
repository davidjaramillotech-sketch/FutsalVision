import type { Ejercicio } from "./types";

/**
 * Lote 35: tres planes de sesión de portero de FUTSAL de la FIFA (Training Centre, texto y dibujo vistos completos)
 * adaptados a una pista de entrenamiento con pocos compañeros: el reloj de 3 segundos del atacante en el borde del área,
 * leer el primer toque en un tiro de media distancia y defender desde la línea de meta con dos opciones de ataque.
 * De cada plan solo se toma la regla que cambia la decisión del portero; el reparto, la dosis, las progresiones y los
 * riesgos son propios. PRÁCTICA DE CAMPO [P] respaldada por plan oficial, sin revisión de un entrenador de porteros.
 */

const BALONAZO = {
  riesgo: "Balonazo a corta distancia",
  precaucion: "El atacante tira abajo y raso; el portero lleva guantes y se calienta antes de la primera serie.",
};
const CHOQUE = {
  riesgo: "Choque entre portero y atacante en una salida",
  precaucion: "El portero avisa en voz alta cuando sale y el atacante se aparta del balón; nada de entradas.",
};
const SUELO = {
  riesgo: "Rozadura, golpe contra el suelo o torcedura de tobillo y rodilla al caer o desplazarse",
  precaucion: "Calzado de sala, suelo seco, rodilleras si hay caídas y calentamiento previo.",
};

export const PORTERO_FIFA: Ejercicio[] = [
  {
    id: "por-borde-area-tres-segundos",
    titulo: "Borde del área: el atacante tiene 3 segundos y el portero solo sale a despejar",
    categoria: "portero",
    temas: ["por-1v1", "por-posicion", "por-blocaje"],
    etiquetas: ["borde del área", "reloj de 3 segundos", "salir solo a despejar", "rechace"],
    espacio: "Zona de 15 × 20 metros con una portería y una línea de conos a 9 metros de la línea de meta",
    alternativaIndividual: "Solo no hay atacante que te marque el reloj: practica «Moverse en arco: entre el balón y la portería» y «Atrapar y reiniciar rápido».",
    varianteGrupal: "Con varios porteros, el que defiende pasa al final de la fila y entra el siguiente; si el portero atrapa, pasa raso al siguiente atacante.",
    posiciones: ["portero"],
    nivel: "avanzado",
    intensidad: "alta",
    objetivo: "Defender un remate cerca del área sabiendo que el atacante dispone de poco tiempo, y salir de la portería solo para despejar o desviar con el pie.",
    explicacion: [
      "Marca una línea discontinua de conos a 9 metros de la línea de meta. Un atacante espera un metro detrás; otro compañero hace de sacador desde una banda, con un balón.",
      "El sacador envía el balón con el pie a la franja entre la línea de 9 metros y el borde del área, para que el atacante lo controle.",
      "El atacante tiene 3 segundos y los toques que quiera para terminar la jugada. Si el portero rechaza y el balón vuelve al atacante, solo tiene dos toques.",
      "El portero se queda en su área: solo sale para despejar el balón o desviarlo con el pie y evitar el gol.",
      "La jugada acaba cuando el balón sale, el portero lo atrapa o hay gol. Si el portero atrapa, pasa raso al siguiente atacante.",
    ],
    material: ["balon", "conos", "porteria"],
    participantes: { minCampo: 2, minPorteros: 1, adaptacion: "Con un solo atacante, él mismo recoge el balón del sacador y repite." },
    dosis: { series: 3, reps: 8, segundosPorRep: 15, descansoSeg: 75 },
    zonasCarga: ["rodilla", "tobillo", "ingle"],
    erroresFrecuentes: [
      "Salir de la línea para disputar el control y dejar la portería vacía.",
      "Esperar al atacante parado y no ajustar la posición cuando controla.",
      "Mirar al balón rechazado y perder de vista al atacante que vuelve a tocarlo.",
      "Tirarse al suelo antes de que el atacante arme el golpeo.",
    ],
    progresion: "Un segundo sacador en la banda contraria: el atacante elige desde qué banda quiere recibir el balón.",
    regresion: "Sin límite de tiempo y con el pase del sacador con la mano y avisado.",
    adaptacionFatiga: "Dos series de seis repeticiones y más descanso entre ellas.",
    riesgos: [BALONAZO, CHOQUE, SUELO],
    multimedia: {},
    fuentes: ["S53"],
    nivelEvidencia: "P",
  },
  {
    id: "por-leer-primer-toque-media-distancia",
    titulo: "Media distancia: salir cuando el atacante controla, quedarse si tira de primeras",
    categoria: "portero",
    temas: ["por-posicion", "por-1v1", "por-blocaje"],
    etiquetas: ["media distancia", "leer el primer toque", "control orientado", "salir de la línea"],
    espacio: "Media pista con una portería en cada extremo y una franja central de 2 × 20 metros",
    alternativaIndividual: "Solo: lanza un balón contra una pared alta, déjalo botar una vez y colócate como si el rebote fuera el control del atacante.",
    varianteGrupal: "Con tres atacantes en la franja, ellos deciden entre sí quién remata y si lo hace de primeras o tras un control orientado.",
    posiciones: ["portero"],
    nivel: "avanzado",
    intensidad: "media",
    objetivo: "Decidir a tiempo si el atacante va a tirar de primeras o a controlar y encararte, y salir de la línea solo en el segundo caso.",
    explicacion: [
      "Marca una franja central de 2 × 20 metros. Un atacante espera dentro; los demás hacen fila en la banda, a la altura de la franja, cada uno con un balón.",
      "El primero de la fila pasa al atacante. Este elige entre disparar de primeras o hacer un control orientado para salir de la franja y encarar al portero, con 3 segundos para rematar.",
      "El portero observa el primer contacto: si el atacante controla en lugar de rematar, sale de su línea de meta; si dispara de primeras, se queda en posición base.",
      "Si el atacante marca, se queda en la franja y recibe otro pase. Si falla, se pone al final de la fila y entra el siguiente.",
      "Con una portería en cada extremo, el atacante elige a cuál ir y los dos porteros leen al mismo atacante.",
    ],
    material: ["balon", "conos", "porteria"],
    participantes: { minCampo: 2, minPorteros: 1, adaptacion: "Con un solo portero, el atacante siempre va contra su portería." },
    dosis: { series: 3, reps: 8, segundosPorRep: 15, descansoSeg: 75 },
    zonasCarga: ["rodilla", "tobillo", "ingle"],
    erroresFrecuentes: [
      "Salir antes de ver si el atacante controla: si tira de primeras, el balón entra por encima.",
      "Quedarse en la línea cuando el atacante ha controlado y ya te encara.",
      "No distinguir un control orientado de un remate de primeras por mirar solo el balón.",
      "Salir de frente y sin frenar, dando al atacante el hueco por los lados.",
    ],
    progresion: "El atacante puede habilitar a un compañero para que remate de primeras desde dentro del área.",
    regresion: "El atacante avisa en voz alta si va a controlar o rematar, hasta que la lectura sea clara.",
    adaptacionFatiga: "Dos series de seis repeticiones, y el segundo portero descansa mientras el otro defiende.",
    riesgos: [BALONAZO, CHOQUE, SUELO],
    multimedia: {},
    fuentes: ["S55"],
    nivelEvidencia: "P",
  },
  {
    id: "por-linea-meta-dos-opciones",
    titulo: "Desde la línea de meta: balón al área o balón a la banda",
    categoria: "portero",
    temas: ["por-posicion", "por-1v1", "por-blocaje"],
    etiquetas: ["línea de meta", "segundo palo", "paso de valla", "entre el balón y la portería"],
    espacio: "Zona de 15 × 20 metros con una portería, una línea de conos a 9 metros y dos zonas de banda de 5 metros de ancho",
    alternativaIndividual: "Solo: «Moverse en arco: entre el balón y la portería», sin atacantes, con un balón en cada punto.",
    varianteGrupal: "Con cuatro porteros, el que inicia pasa, el que defiende se coloca al final de la fila y todos avanzan un puesto.",
    posiciones: ["portero"],
    nivel: "avanzado",
    intensidad: "alta",
    objetivo: "Ajustar siempre la posición entre el balón y la línea de meta ante un balón que puede acabar en remate de primeras, en tiro tras control o en pase al segundo palo.",
    explicacion: [
      "Marca una línea discontinua de conos a 9 metros y dos zonas de banda de 5 metros de ancho. Un atacante espera en el área, cerca del segundo palo; una pareja de atacantes se coloca en cada zona de banda, un metro detrás de la línea.",
      "Un compañero inicia pasando el balón al atacante del área, que remata de primeras, o a un jugador de banda.",
      "El jugador de banda controla, avanza y puede rematar directamente o pasar al compañero del área, en la zona del segundo palo.",
      "El portero ajusta su posición en cada momento para quedar entre el balón y la línea de meta. En el paso de valla, desliza el talón por el suelo.",
      "La jugada acaba cuando el balón sale, el portero lo atrapa o hay gol. Cualquier atacante puede rematar con un máximo de dos toques.",
    ],
    material: ["balon", "conos", "porteria"],
    participantes: { minCampo: 3, minPorteros: 1, adaptacion: "Con tres compañeros: uno inicia, otro en el área y otro en una banda; cambiad de papel cada serie." },
    dosis: { series: 3, reps: 8, segundosPorRep: 15, descansoSeg: 75 },
    zonasCarga: ["rodilla", "ingle", "cadera", "tobillo"],
    erroresFrecuentes: [
      "Quedarse pegado a un palo al ver el pase a la banda y dejar libre el segundo.",
      "Cruzar los pies en el desplazamiento lateral en lugar de deslizar el talón.",
      "Llegar al segundo palo en movimiento cuando tira el atacante del área.",
      "Mirar solo al jugador de banda y perder al atacante que se ofrece dentro del área.",
    ],
    progresion: "El atacante del área tiene tres toques como máximo y, si el portero atrapa, se juega un 2 contra 1 con un defensor.",
    regresion: "Un solo atacante en el área y un balón por turno, con el pase anunciado en voz alta.",
    adaptacionFatiga: "Dos series de seis repeticiones y la salida a ritmo medio, sin esfuerzo máximo.",
    riesgos: [BALONAZO, CHOQUE, SUELO],
    multimedia: {},
    fuentes: ["S54"],
    nivelEvidencia: "P",
  },
];
