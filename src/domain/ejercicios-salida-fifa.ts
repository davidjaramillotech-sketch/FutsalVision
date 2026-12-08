import type { Ejercicio } from "./types";

/**
 * Lote 46: plan de sesión de FUTSAL de la FIFA «Sacar el balón jugado bajo presión» (S57, texto y dibujo vistos
 * completos). Se parece a «El pívot como salida por zonas» (S52), pero cambia el problema: allí el pívot es un
 * apoyo que devuelve; aquí los tres de la salida deben encadenar tres pases y usar bloqueos sin balón antes de
 * buscar al pívot, que después ataca el 1 contra 1. Las medidas, dosis, progresiones y riesgos son propios.
 * El otro plan pendiente, «Control de la pelota bajo presión» (S56), ya estaba cubierto por «Posesión 4 contra
 * 4 con comodín» y solo amplía su ficha. PRÁCTICA DE CAMPO [P], sin revisión de un entrenador titulado.
 */

export const SALIDA_FIFA: Ejercicio[] = [
  {
    id: "jue-salida-tres-pases-bloqueo",
    titulo: "Salida por mitades: tres pases y un bloqueo antes de buscar al pívot",
    categoria: "tactica",
    temas: ["tac-salida-presion", "tac-combinaciones", "hab-bajo-presion", "por-juego-pies", "tac-pivot"],
    etiquetas: ["salida de balón", "bloqueo", "tres pases", "pívot", "presión", "portero"],
    espacio: "Pista completa: la línea de medio campo separa las dos mitades",
    alternativaIndividual:
      "No se puede hacer solo: la presión y los bloqueos dependen de los compañeros. Otro trabajo: «Control orientado» contra la pared, mirando antes de recibir, y repasa las jugadas de salida en «Cancha y táctica».",
    varianteGrupal: "Con más jugadores, rotad equipos de cuatro cada dos minutos; quien espera observa dónde se abren las líneas de pase.",
    posiciones: ["cierre", "ala", "pivot", "portero"],
    nivel: "avanzado",
    intensidad: "alta",
    objetivo:
      "Superar una presión de tres en la propia mitad con paciencia y bloqueos sin balón, y conectar con el pívot cuando se abra una línea de pase limpia.",
    explicacion: [
      "Pista completa, 4 contra 4 más los dos porteros. Cada equipo pone a tres jugadores en su mitad y a su pívot en la mitad rival: 3 contra 3 en una mitad y 1 contra 1 en la otra.",
      "Empieza el portero, que saca en corto a un compañero de su propia mitad.",
      "Los tres de la salida deben encadenar tres pases seguidos antes de buscar al pívot en la otra mitad.",
      "Sin balón, colócate en el camino del defensor de un compañero para que este quede libre: llega antes, quédate quieto y no empujes.",
      "El pívot se mueve hacia el espacio que se abre. Cuando recibe, ataca la portería y sus compañeros pueden subir a ayudarle.",
      "Si el equipo que sale pierde el balón, la jugada vuelve a empezar desde el portero rival.",
    ],
    material: ["balon", "porteria"],
    participantes: { minCampo: 8, minPorteros: 2 },
    dosis: { series: 3, reps: 5, segundosPorRep: 40, descansoSeg: 90 },
    zonasCarga: ["tobillo", "rodilla"],
    erroresFrecuentes: [
      "Moverse al camino del rival en el último momento o empujarle: el árbitro puede pitar falta. El bloqueo se hace quieto y con los brazos pegados al cuerpo.",
      "Buscar al pívot antes de los tres pases, o con un rival delante de la línea de pase.",
      "Los tres en la misma línea: sin anchura ni profundidad, la presión los cierra a todos a la vez.",
      "El pívot quieto esperando el balón, sin leer dónde se abre el espacio.",
    ],
    progresion: "El pase al pívot solo vale si llega justo después de un bloqueo; o la salida, con dos toques como máximo.",
    regresion: "Uno de los tres rivales no presiona: 3 contra 2 en la salida.",
    adaptacionFatiga: "Repeticiones de 25 segundos y rotad antes al pívot y a quien presiona.",
    riesgos: [
      {
        riesgo: "Golpe al chocar con quien bloquea, sobre todo si no se le ve llegar",
        precaucion: "Bloqueos de pie, quietos y con los brazos pegados al cuerpo. En la iniciación, sin contacto: basta con ocupar el camino.",
      },
      {
        riesgo: "Torcedura de tobillo o sobrecarga de rodilla en frenadas y cambios de dirección",
        precaucion: "Calentad antes, la primera serie a ritmo medio y frenad con pasos cortos.",
      },
      { riesgo: "Choque con el portero cerca de la portería", precaucion: "El portero avisa en voz alta cuando sale; los defensores le dejan el balón." },
    ],
    multimedia: {},
    fuentes: ["S57"],
    nivelEvidencia: "P",
  },
];
