import type { Ejercicio } from "./types";

/**
 * Lote 111: protección del balón. La competencia solo tenía ejercicios de iniciación (el «Rondo 3 contra 1» la
 * tapaba por error: su tema principal es el pase). Práctica de campo [P] sin revisión de un entrenador titulado.
 */
const SUPERFICIE = {
  riesgo: "Resbalón en superficie mojada o con polvo",
  precaucion: "Revisa el suelo y usa calzado de sala con suela limpia.",
};
const TOBILLO = {
  riesgo: "Torcedura de tobillo en apoyos, frenadas y giros",
  precaucion: "Calienta antes y empieza a ritmo medio.",
};
const CHOQUE = {
  riesgo: "Contacto con agarrones o empujones al proteger",
  precaucion: "Se siente al rival con el antebrazo, sin agarrar ni empujar; el defensor juega al balón, nunca por detrás.",
};

export const PROTECCION: Ejercicio[] = [
  // Lote 111: la protección no tenía ningún ejercicio intermedio (el rondo la tapaba por error). Sale de la
  // competencia «Protección del balón» y de la lección «Pívot: proteger, girar o descargar».
  {
    id: "hab-proteccion-espaldas-puertas",
    titulo: "Proteger de espaldas ante un defensor y salir por una puerta",
    categoria: "tecnica",
    temas: ["hab-proteccion", "hab-giros", "hab-bajo-presion"],
    etiquetas: ["protección", "de espaldas", "giro", "1 contra 1", "pívot"],
    espacio: "Un cuadrado de 6 × 6 metros con una puerta de conos de 2 metros en cada esquina del fondo",
    alternativaIndividual: "No se puede hacer solo: necesita un defensor que apriete. Otro trabajo: «Proteger el balón alrededor de un rival imaginario».",
    varianteGrupal: "En tríos: uno pasa, otro protege y el tercero defiende; rotad tras cada repetición.",
    posiciones: ["pivot", "ala"],
    nivel: "intermedio",
    intensidad: "media",
    objetivo: "Aguantar el balón de espaldas ante un defensor que aprieta y girarte hacia el lado libre para salir conduciendo.",
    explicacion: [
      "Las dos puertas quedan detrás del defensor. El atacante recibe en el centro, de espaldas a ellas, con el defensor pegado detrás.",
      "Protege con el cuerpo entre el defensor y el balón: el balón en el pie más alejado y las rodillas flexionadas.",
      "Siente al defensor con el antebrazo, sin agarrar ni empujar, para saber hacia qué lado se inclina.",
      "Cuando cargue hacia un lado, gírate hacia el otro y sal conduciendo por la puerta de ese lado.",
      "El defensor gana si toca el balón o si no sales en 8 segundos. Cambiad los papeles en cada repetición.",
    ],
    material: ["balon", "conos"],
    participantes: { minCampo: 2, minPorteros: 0, adaptacion: "Con un tercero, uno pasa desde fuera del cuadrado para que el atacante reciba ya presionado." },
    dosis: { series: 4, reps: 6, segundosPorRep: 10, descansoSeg: 60 },
    zonasCarga: ["tobillo", "rodilla", "espalda"],
    erroresFrecuentes: [
      "Dejar el balón en el pie más cercano al defensor.",
      "Agarrar o empujar con el brazo: en un partido es falta.",
      "Girarse hacia el lado por el que carga el defensor.",
    ],
    progresion: "El defensor puede robar desde el primer segundo y las puertas se estrechan a 1 metro.",
    regresion: "El defensor solo apoya el pecho en la espalda del atacante, sin intentar robar.",
    adaptacionFatiga: "Tres series y 90 segundos de descanso.",
    riesgos: [CHOQUE, TOBILLO, SUPERFICIE],
    multimedia: { demos: ["tec-proteccion-espaldas-puertas"] },
    fuentes: [],
    nivelEvidencia: "P",
  },
];
