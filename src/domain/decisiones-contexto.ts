import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { ContextoDecision, RamaDecision, Situacion } from "./decisiones";
import type { Entidad, Fotograma } from "./escenas";

/**
 * Situaciones con contexto (lote 39): la MISMA jugada y las mismas opciones con un solo dato distinto, que
 * cambia la decisión preferible. Piloto: anticipar el pase al pívot con o sin un compañero en cobertura.
 * Las dos gemelas comparten el pase y los movimientos; solo cambia dónde está el compañero 3 (`d3`), así la
 * animación enseña el efecto de esa variable y nada más. Práctica de campo [P]; S3 como contexto.
 *
 * Coordenadas como en el resto: el rival ataca hacia +x y tu portería está en x = 20.
 */

const CANCHA = { largo: 40, ancho: 20 };
const comun = { cancha: CANCHA, fuentes: ["S3"], nivelEvidencia: "P" as const };

const BASE_DURACION = 1.4;

function entidades(cobertura: boolean): Entidad[] {
  return [
    atacante("a", "A", "Ala rival con el balón", "ala", [6.5, 6.5]),
    atacante("pv", "P", "Pívot rival", "pivot", [13, 0.5]),
    atacante("b", "B", "Ala rival del otro lado", "ala", [8.5, -6.5]),
    defensor("t", "T", "Tú", [14.2, 0.9]),
    defensor("d2", "2", "Compañero que marca al ala", [9, 5.6], "ala"),
    cobertura
      ? defensor("d3", "3", "Compañero en cobertura, detrás de ti", [15.8, -1.9], "cierre")
      : defensor("d3", "3", "Compañero que marca al otro ala, lejos de ti", [9.9, -5.4], "ala"),
    porteroDe([19.2, 0]),
    pelota([7, 6.5]),
  ];
}

const baseFotogramas: Fotograma[] = [...ruta("a", [BASE_DURACION, 7.1, 6.1]), ...ruta("balon", [BASE_DURACION, 7.6, 6]), ...ruta("d2", [BASE_DURACION, 10, 4.7])];

/** Te adelantas a la línea de pase; el ala tarda y pasa al otro lado del pívot, que se gira. Igual en las dos gemelas. */
const anticiparComun: Fotograma[] = [
  ...ruta("t", [1.75, 12.3, 2], [3, 13.6, 1.2]),
  ...ruta("a", [1.9, 7.7, 5.5]),
  ...ruta("pv", [2.4, 13.4, -0.1], [3.2, 15, -0.9]),
];

/** Te quedas pegado: recibe de espaldas y descarga atrás. Igual en las dos gemelas. */
const detras: Omit<RamaDecision, "correcta" | "consecuencia"> = {
  id: "detras",
  texto: "Quedarte pegado a su espalda, sin dejarle girar",
  fotogramas: [
    ...ruta("t", [1.8, 14, 0.75]),
    ...ruta("a", [2.4, 8.6, 4.3]),
    ...ruta("balon", [2, 12.5, 0.6], [2.4, 12.5, 0.6], [3, 9, 4]),
  ],
  pasos: [
    { t: 1.5, texto: "Te quedas pegado a su espalda." },
    { t: 2, texto: "Recibe, pero no puede girarse." },
    { t: 2.5, texto: "Descarga atrás, al ala." },
  ],
  duracion: 3.4,
};

/** Te separas un paso: controla, se gira y tira. La cobertura no llega a tapar el tiro. */
const flotar = (): RamaDecision => ({
  id: "flotar",
  texto: "Separarte un paso para verlo de frente",
  correcta: false,
  consecuencia: "Con ese metro de espacio, el pívot controla, se gira y tira de cara a la portería antes de que nadie llegue a taparlo.",
  fotogramas: [
    ...ruta("t", [1.9, 15.9, 1.5]),
    ...ruta("pv", [2.5, 13.2, 0.2]),
    ...ruta("d3", [2.7, 15, -1.2]),
    ...ruta("po", [2.95, 19.1, -0.5]),
    ...ruta("balon", [2, 12.5, 0.6], [2.6, 13.6, 0], [2.8, 13.6, 0], [3.1, 20, 1.2]),
  ],
  pasos: [
    { t: 1.5, texto: "Te separas un paso para verlo de frente." },
    { t: 2, texto: "Con espacio, controla y se gira." },
    { t: 2.8, texto: "Tira con tiempo." },
  ],
  duracion: 3.6,
});

const VARIABLE = "¿Tienes un compañero en cobertura detrás de ti?";
const EVITAR = "Separarte para verlo de frente: le regalas el control y el giro.";

const contexto = (valor: string, importa: string, alternativa: string): ContextoDecision => ({
  grupo: "defender-pivot-cobertura",
  variable: VARIABLE,
  valor,
  difiere: ["d3"],
  importa,
  alternativa,
  evitar: EVITAR,
});

const situacion = (cobertura: boolean): Situacion => {
  const sufijo = cobertura ? "con-cobertura" : "sin-cobertura";
  const titulo = cobertura ? "Anticipar al pívot, con cobertura" : "Anticipar al pívot, sin cobertura";
  return {
    id: `decide-anticipar-pivot-${sufijo}`,
    titulo,
    fase: "defensa",
    pregunta: "El ala rival va a pasar a su pívot, que te da la espalda. Antes del pase, mira quién hay detrás de ti. ¿Qué haces?",
    cambiaria: cobertura
      ? "Si tu compañero de cobertura sale a otro jugador y te quedas sin nadie detrás, quédate pegado a la espalda del pívot."
      : "Si un compañero se coloca detrás de ti cubriendo, adelantarte al pase pasa a ser una buena opción.",
    contexto: cobertura
      ? contexto(
          "Con cobertura",
          "Quién hay detrás de ti. Con un compañero cubriendo tu espalda, adelantarte al pase es un riesgo con red: aunque no llegues, él sale al pívot.",
          "Quedarte pegado a su espalda también es razonable: no robas, pero tampoco arriesgas.",
        )
      : contexto(
          "Sin cobertura",
          "Quién hay detrás de ti. Sin nadie cubriendo, si te adelantas y no llegas, el pívot se queda solo ante el portero.",
          "Adelantarte solo compensa si el pase es lento o malo y llegas seguro antes que él.",
        ),
    base: {
      ...comun,
      id: `decide-anticipar-pivot-${sufijo}`,
      titulo: `${titulo}: ¿qué haces?`,
      descripcion: cobertura
        ? "El ala rival busca a su pívot, que te da la espalda; tu compañero 3 está detrás de ti, entre el pívot y la portería."
        : "El ala rival busca a su pívot, que te da la espalda; tu compañero 3 está lejos, marcando al otro ala.",
      requisito: { campo: 6, porteros: 1 },
      entidades: entidades(cobertura),
      fotogramas: baseFotogramas,
      pasos: [
        { t: 0, texto: "El ala rival levanta la cabeza: busca a su pívot, que te da la espalda." },
        { t: 0.8, texto: cobertura ? "Detrás de ti, tu compañero 3 cubre. Decide." : "Detrás de ti no hay nadie: tu compañero 3 marca al otro ala. Decide." },
      ],
      duracion: BASE_DURACION,
    },
    opciones: [
      {
        id: "anticipar",
        texto: "Adelantarte a cortar el pase por delante del pívot",
        correcta: cobertura,
        consecuencia: cobertura
          ? "Te adelantas y el ala tiene que pasar más tarde y peor. El pívot llega a girarse, pero tu compañero de cobertura le sale de frente y recupera el balón."
          : "Te adelantas y el ala pasa más tarde, al otro lado del pívot. Se gira y, sin nadie detrás de ti, se queda solo ante el portero.",
        fotogramas: cobertura
          ? [
              ...anticiparComun,
              ...ruta("d3", [3, 16.1, -1.7]),
              ...ruta("balon", [1.9, 8.2, 5.4], [2.45, 13.6, -0.35], [3.2, 15.4, -1], [3.45, 15.65, -1.4]),
            ]
          : [
              ...anticiparComun,
              ...ruta("po", [3.3, 19, -0.6]),
              ...ruta("balon", [1.9, 8.2, 5.4], [2.45, 13.6, -0.35], [3.2, 15.4, -1], [3.45, 20, 0.9]),
            ],
        pasos: cobertura
          ? [
              { t: 1.5, texto: "Te adelantas a la línea de pase." },
              { t: 1.9, texto: "El ala tarda y pasa al otro lado del pívot." },
              { t: 2.5, texto: "El pívot se gira… pero tu compañero de cobertura le sale de frente." },
              { t: 3.2, texto: "Recupera el balón." },
            ]
          : [
              { t: 1.5, texto: "Te adelantas a la línea de pase." },
              { t: 1.9, texto: "El ala tarda y pasa al otro lado del pívot." },
              { t: 2.5, texto: "El pívot se gira y no hay nadie detrás de ti." },
              { t: 3.2, texto: "Solo ante el portero: tira." },
            ],
        duracion: 4,
      },
      {
        ...detras,
        correcta: !cobertura,
        consecuencia: cobertura
          ? "No es un error: el pívot recibe de espaldas y solo puede descargar. Pero con un compañero cubriendo detrás de ti, podías haber arriesgado para robar."
          : "Sin nadie detrás, lo seguro es no dejarle girar: recibe de espaldas, solo puede descargar y tu portería sigue protegida.",
      },
      flotar(),
    ],
  };
};

// ── Lote 47: defender 1 contra 2 con el balón pegado o con un toque largo ──
//
// La gemela de «Defender 1 contra 2» (decisiones.ts): los dos atacantes, tú y el portero hacéis lo mismo hasta
// el momento de decidir; solo cambia el balón, que al poseedor se le va largo. Con el balón suelto más cerca de
// ti que de él, salir a robar pasa a ser lo preferible. Práctica de campo [P]; S3 como contexto.

const VARIABLE_1V2 = "¿El poseedor lleva el balón pegado al pie?";

/** Contexto de la situación original (balón pegado), que vive en decisiones.ts. */
export const CONTEXTO_1V2_PEGADO: ContextoDecision = {
  grupo: "defender-1v2-control",
  variable: VARIABLE_1V2,
  valor: "Balón pegado al pie",
  difiere: ["balon"],
  importa: "Dónde está el balón respecto al poseedor. Pegado a su pie, si sales a por él te supera con un pase y el otro atacante llega solo.",
  alternativa: "Si el poseedor se queda de espaldas o duda, puedes dar un paso adelante para presionarle sin lanzarte.",
  evitar: "Lanzarte a por el balón cuando el poseedor lo controla: un pase te deja fuera de la jugada.",
};

const CONTEXTO_1V2_LARGO: ContextoDecision = {
  ...CONTEXTO_1V2_PEGADO,
  valor: "Toque largo",
  importa: "La distancia entre el balón y el poseedor. Con un toque largo, el balón suelto está más cerca de ti que de él: llegas antes.",
  alternativa: "Si dudas de llegar primero, retroceder sigue siendo seguro: no recuperas, pero tampoco te superan.",
  evitar: "Quedarte esperando ante un balón suelto: es el momento de robar, no de retroceder.",
};

const decide1v2Largo: Situacion = {
  id: "decide-defensa-1v2-toque-largo",
  titulo: "Defender 1 contra 2: toque largo",
  fase: "defensa",
  pregunta: "Eres el único defensor y el poseedor avanza. Mira dónde lleva el balón. ¿Qué haces?",
  cambiaria: "Si el poseedor lleva el balón pegado al pie, no salgas: retrocede por el centro y amaga.",
  contexto: CONTEXTO_1V2_LARGO,
  base: {
    ...comun,
    id: "decide-defensa-1v2-toque-largo",
    titulo: "1 contra 2 con toque largo: ¿qué haces?",
    descripcion: "Dos atacantes avanzan contra un defensor y el portero; el poseedor se da un toque demasiado largo.",
    requisito: { campo: 3, porteros: 1 },
    entidades: [
      atacante("a", "A", "Atacante con balón", "ala", [3, 3]),
      atacante("b", "B", "Atacante sin balón", "ala", [3, -4]),
      defensor("d", "1", "Tú", [11, 0]),
      porteroDe([19.2, 0]),
      pelota([4, 3]),
    ],
    fotogramas: [
      ...ruta("a", [1.5, 7, 2.5]),
      ...ruta("b", [1.5, 8.5, -4]),
      ...ruta("d", [1.5, 11.6, 0.2]),
      ...ruta("balon", [1, 6.4, 2.7], [1.5, 10, 1.6]),
    ],
    pasos: [
      { t: 0, texto: "Los dos atacantes avanzan." },
      { t: 1, texto: "El poseedor se da un toque demasiado largo. Decide." },
    ],
    duracion: 1.5,
  },
  opciones: [
    {
      id: "salir",
      texto: "Salir a quitarle el balón",
      correcta: true,
      consecuencia: "El balón suelto está más cerca de ti: llegas antes que el poseedor, lo proteges y sales conduciendo hacia la banda.",
      fotogramas: [
        ...ruta("d", [1.95, 10.5, 1.3], [3, 13, 5.2]),
        ...ruta("balon", [1.95, 10.2, 1.5], [3, 13.4, 5.5]),
        ...ruta("a", [3, 9.6, 3.6]),
        ...ruta("b", [3, 11, -3]),
      ],
      pasos: [
        { t: 1.6, texto: "Sales al balón suelto." },
        { t: 1.95, texto: "Llegas antes que el poseedor." },
        { t: 2.4, texto: "Proteges el balón y sales conduciendo hacia la banda." },
      ],
      duracion: 3.4,
    },
    {
      id: "marcar",
      texto: "Pegarte al atacante sin balón",
      correcta: false,
      consecuencia: "Te vas con el que no tiene el balón: el poseedor recupera su toque largo y avanza libre hasta tirar.",
      fotogramas: [
        ...ruta("d", [2.8, 11, -3]),
        ...ruta("b", [2.8, 11.5, -4.8]),
        ...ruta("a", [2.3, 9.9, 1.9], [3, 13, 1.5]),
        ...ruta("po", [3.6, 19, 0.7]),
        ...ruta("balon", [2.3, 10.4, 1.6], [3, 13.9, 1.4], [3.2, 14, 1.35], [3.8, 20, -0.9]),
      ],
      pasos: [
        { t: 1.8, texto: "Te vas con el que no tiene el balón." },
        { t: 2.3, texto: "El poseedor recupera su balón." },
        { t: 3.2, texto: "Tira solo y marca." },
      ],
      duracion: 4.2,
    },
    {
      id: "retroceder",
      texto: "Retroceder por el centro y amagar",
      correcta: false,
      consecuencia: "No es un error grave: proteges la portería. Pero el balón suelto era tuyo y le dejas recuperarlo: el 2 contra 1 sigue.",
      fotogramas: [
        ...ruta("d", [2.4, 13.4, 0.8], [3.2, 14.8, 1]),
        ...ruta("a", [2.3, 9.9, 1.9], [3.2, 12.6, 4.6]),
        ...ruta("b", [3.2, 13.5, -3.5]),
        ...ruta("po", [3.4, 19.2, 0.8]),
        ...ruta("balon", [2.3, 10.4, 1.6], [3.2, 13.4, 4.4], [3.4, 13.5, 4.35], [4.2, 19, 1.1]),
      ],
      pasos: [
        { t: 1.7, texto: "Retrocedes entre el balón y la portería." },
        { t: 2.3, texto: "El poseedor recupera su toque largo." },
        { t: 3.4, texto: "Sigue la jugada: tira desde la banda y el portero la para." },
      ],
      duracion: 4.6,
    },
  ],
};

export const SITUACIONES_CONTEXTO: readonly Situacion[] = [situacion(true), situacion(false), decide1v2Largo];
