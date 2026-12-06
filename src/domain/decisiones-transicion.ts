import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { Situacion } from "./decisiones";

/**
 * «Decide tú» del lote 31: contraataque 3 contra 2, presión en tu banda y defensa del portero-jugador. Las
 * consecuencias muestran lo MÁS PROBABLE en esa situación, no lo único posible. Práctica de campo [P]; S3 como
 * contexto de los principios.
 */

const CANCHA = { largo: 40, ancho: 20 };
const comun = { cancha: CANCHA, fuentes: ["S3"], nivelEvidencia: "P" as const };

export const SITUACIONES_TRANSICION: readonly Situacion[] = [
  {
    id: "decide-contra-3v2",
    titulo: "Contraataque 3 contra 2",
    fase: "transicion",
    pregunta: "Conduces por el centro con un compañero en cada banda y dos defensores que aún no han salido a por ti. ¿Qué haces?",
    cambiaria: "Si un defensor sale pronto a por ti, ya no hace falta conducir más: pasa en ese momento al lado que deja libre.",
    base: {
      ...comun,
      id: "decide-contra-3v2",
      titulo: "Contraataque 3 contra 2: ¿qué haces?",
      descripcion: "Tres atacantes llegan contra dos defensores; el balón va por el centro.",
      requisito: { campo: 5, porteros: 1 },
      entidades: [
        atacante("a", "T", "Tú", "ala", [4, 0]),
        atacante("b", "B", "Compañero por un lado", "ala", [4, 6]),
        atacante("c", "C", "Compañero por el otro", "ala", [4, -6]),
        defensor("d1", "1", "Primer defensor", [11, 1.2]),
        defensor("d2", "2", "Segundo defensor", [12.5, -1.5]),
        porteroDe([19.2, 0]),
        pelota([4.9, 0]),
      ],
      fotogramas: [
        ...ruta("a", [1.5, 7.6, 0]),
        ...ruta("b", [1.5, 10, 6.4]),
        ...ruta("c", [1.5, 10, -6.4]),
        ...ruta("d1", [1.5, 11.8, 1]),
        ...ruta("d2", [1.5, 13.5, -1.5]),
        ...ruta("balon", [1.5, 8.5, 0]),
      ],
      pasos: [
        { t: 0, texto: "Recuperáis y sales conduciendo por el centro." },
        { t: 1, texto: "Los dos defensores retroceden sin decidirse. Decide." },
      ],
      duracion: 1.5,
    },
    opciones: [
      {
        id: "pasar-ya",
        texto: "Pasar ya a una banda",
        correcta: false,
        consecuencia: "Ningún defensor se había comprometido contigo: el más cercano tiene tiempo de salir al receptor y la ventaja desaparece.",
        fotogramas: [
          ...ruta("balon", [1.7, 8.5, 0], [2.5, 11.5, 6]),
          ...ruta("b", [2.5, 11.8, 6.4]),
          ...ruta("d1", [2.8, 12.6, 5.2]),
          ...ruta("d2", [2.8, 14, 0]),
        ],
        pasos: [
          { t: 1.7, texto: "El pase sale demasiado pronto." },
          { t: 2.8, texto: "El defensor llega y tapa: ya no hay superioridad." },
        ],
        duracion: 3.8,
      },
      {
        id: "fijar",
        texto: "Seguir hasta que uno salga y pasar al libre",
        correcta: true,
        consecuencia: "Al obligar a un defensor a salir quedan dos compañeros contra uno: el pase llega a quien está libre y remata con ventaja.",
        fotogramas: [
          ...ruta("a", [2.4, 10.2, -0.2]),
          ...ruta("d1", [2.4, 11.6, 0.2]),
          ...ruta("c", [3.1, 13.2, -6.2]),
          ...ruta("d2", [3.1, 14.2, -2.4]),
          ...ruta("po", [3.6, 19, -1]),
          ...ruta("balon", [2.4, 10.9, -0.5], [3.1, 12.9, -5.7], [3.5, 13.8, -5.8], [4.3, 20, 1.2]),
          ...ruta("c", [3.5, 13.4, -6.1]),
        ],
        pasos: [
          { t: 1.8, texto: "Sigues conduciendo hacia el primer defensor." },
          { t: 2.4, texto: "Sale a por ti: pase al lado libre." },
          { t: 3.5, texto: "Tu compañero remata cruzado." },
        ],
        duracion: 4.8,
      },
      {
        id: "tirar",
        texto: "Tirar desde donde estás",
        correcta: false,
        consecuencia: "El tiro sale lejano y con un defensor delante: lo bloquea o llega fácil al portero, teniendo dos compañeros solos.",
        fotogramas: [
          ...ruta("d1", [2.2, 11, 0.4]),
          ...ruta("balon", [1.7, 8.5, 0], [2.2, 10.3, 0.2], [3.2, 7, -3]),
        ],
        pasos: [
          { t: 1.7, texto: "Armas el tiro desde lejos…" },
          { t: 2.2, texto: "…y el defensor lo bloquea." },
        ],
        duracion: 3.8,
      },
    ],
  },
  {
    id: "decide-presion-banda",
    titulo: "Presionado en tu banda",
    fase: "ataque",
    pregunta: "Recibes en tu mitad, de espaldas y pegado a la banda, con un rival encima. Tu cierre está detrás. ¿Qué haces?",
    cambiaria: "Si el rival se queda lejos y ves campo delante, sí conviene girar con el primer toque y avanzar.",
    base: {
      ...comun,
      id: "decide-presion-banda",
      titulo: "Presionado en tu banda: ¿qué haces?",
      descripcion: "El cierre te pasa a la banda en vuestra mitad y un rival salta a por ti.",
      requisito: { campo: 5, porteros: 0 },
      entidades: [
        atacante("c", "C", "Tu cierre", "cierre", [-14, 2]),
        atacante("t", "T", "Tú", "ala", [-9, 8]),
        atacante("o", "O", "Ala del otro lado", "ala", [-8, -7]),
        defensor("p", "1", "Quien te presiona", [-6, 7], "ala"),
        defensor("m", "2", "Rival por dentro", [-5, 1]),
        pelota([-13.2, 2.5]),
      ],
      fotogramas: [
        ...ruta("c", [1.4, -14, 3]),
        ...ruta("p", [1.4, -7.7, 7.6]),
        ...ruta("balon", [0.2, -13.2, 2.5], [1.4, -9.6, 7.6]),
      ],
      pasos: [
        { t: 0, texto: "El cierre te la pasa a la banda." },
        { t: 1.2, texto: "El rival llega a tu espalda. Decide." },
      ],
      duracion: 1.6,
    },
    opciones: [
      {
        id: "girar",
        texto: "Girar con el balón hacia dentro",
        correcta: false,
        consecuencia: "Giras justo hacia donde llega el rival: te quita el balón y sale hacia vuestra portería con tu cierre solo.",
        fotogramas: [
          ...ruta("p", [2.3, -8.9, 7], [3.6, -12.5, 4.5]),
          ...ruta("balon", [2, -9.2, 7], [2.3, -9.3, 6.4], [3.6, -13.3, 4]),
        ],
        pasos: [
          { t: 1.9, texto: "Intentas girar…" },
          { t: 2.3, texto: "…y te roban de cara a tu portería." },
        ],
        duracion: 4,
      },
      {
        id: "apoyar",
        texto: "Proteger y devolver al cierre",
        correcta: true,
        consecuencia: "Con el cuerpo entre el rival y el balón no puede robarlo; el apoyo por detrás cambia el juego al lado donde hay sitio.",
        fotogramas: [
          ...ruta("c", [2.4, -13, 3.5]),
          ...ruta("o", [3.6, -5, -7.5]),
          ...ruta("m", [3.4, -7, 1]),
          ...ruta("balon", [2.2, -9.9, 7.7], [3, -12.4, 3.8], [3.3, -12.4, 3.8], [4.4, -5.8, -7.2]),
        ],
        pasos: [
          { t: 1.9, texto: "Pones el cuerpo y pisas el balón." },
          { t: 2.2, texto: "Devuelves al cierre, que se ha mostrado." },
          { t: 3.3, texto: "El cierre cambia al ala libre del otro lado." },
        ],
        duracion: 5,
      },
      {
        id: "ciego",
        texto: "Pasar de primera al centro sin mirar",
        correcta: false,
        consecuencia: "No habías visto al rival que esperaba por dentro: intercepta en la zona más peligrosa.",
        fotogramas: [
          ...ruta("m", [2.3, -8.2, 3.4], [3.4, -10, 2.5]),
          ...ruta("balon", [1.8, -9.6, 7.5], [2.3, -8.6, 4.1], [3.4, -10.7, 2.6]),
        ],
        pasos: [
          { t: 1.8, texto: "Golpeas hacia dentro sin mirar." },
          { t: 2.3, texto: "El rival cruza e intercepta." },
        ],
        duracion: 4,
      },
    ],
  },
  {
    id: "decide-portero-jugador-rival",
    titulo: "Defiendes al portero-jugador",
    fase: "defensa",
    pregunta: "El rival ataca con cinco y el balón va a su ala, en tu zona. Sois cuatro. ¿Qué haces?",
    cambiaria: "Si el que recibe controla mal o queda de espaldas, el más cercano puede saltar a robar mientras los otros tres cierran el centro.",
    base: {
      ...comun,
      id: "decide-portero-jugador-rival",
      titulo: "Defiendes al portero-jugador: ¿qué haces?",
      descripcion: "Cuatro defensores contra cinco atacantes que circulan por fuera.",
      requisito: { campo: 9, porteros: 1 },
      entidades: [
        atacante("a1", "PJ", "Portero-jugador", "cierre", [3, 0]),
        atacante("a2", "A", "Ala con el siguiente pase", "ala", [9, 8]),
        atacante("a3", "B", "Ala contraria", "ala", [9, -8]),
        atacante("a4", "C", "Jugador junto al área", "pivot", [17, 5.5]),
        atacante("a5", "D", "Jugador del palo lejano", "pivot", [17, -5.5]),
        defensor("d1", "1", "Defensor adelantado", [7.5, 0]),
        defensor("t", "T", "Tú", [11, 3.5], "ala"),
        defensor("d3", "3", "Defensor del otro lado", [11, -3.5], "ala"),
        defensor("d4", "4", "Defensor más retrasado", [15, 0.5]),
        porteroDe([19.2, 0]),
        pelota([3.9, 0]),
      ],
      fotogramas: [
        ...ruta("balon", [0.4, 3.9, 0], [1.4, 8.6, 7.4]),
        ...ruta("d1", [1.4, 8, 2]),
      ],
      pasos: [
        { t: 0, texto: "El portero-jugador empieza la circulación." },
        { t: 1.2, texto: "El balón llega al ala de tu zona. Decide." },
      ],
      duracion: 1.6,
    },
    opciones: [
      {
        id: "doblar",
        texto: "Ir dos a por el balón",
        correcta: false,
        consecuencia: "Con uno menos, doblar deja a dos rivales sin vigilar: el balón cruza al palo lejano y rematan solos.",
        fotogramas: [
          ...ruta("t", [2.4, 10.1, 7.3]),
          ...ruta("d1", [2.4, 7.9, 6.8]),
          ...ruta("d4", [2.4, 13.6, -1.6]),
          ...ruta("a5", [2.8, 17.5, -2]),
          ...ruta("balon", [2, 8.6, 7.4], [2.8, 17, -1.7], [3, 17, -1.7], [3.4, 20, -0.6]),
        ],
        pasos: [
          { t: 1.9, texto: "Tú y otro compañero saltáis al balón." },
          { t: 2, texto: "El pase cruza al palo lejano." },
          { t: 3, texto: "Rematan sin oposición." },
        ],
        duracion: 4,
      },
      {
        id: "bloque",
        texto: "Salir solo yo y desplazarnos juntos cerrando el centro",
        correcta: true,
        consecuencia: "El poseedor no encuentra pase por dentro y tiene que volver atrás: ganáis tiempo y seguís protegiendo la portería.",
        fotogramas: [
          ...ruta("t", [2.6, 9.6, 6]),
          ...ruta("d1", [2.6, 8.5, 3.5], [4, 6.5, 1.2]),
          ...ruta("d3", [2.6, 11.5, -0.5]),
          ...ruta("d4", [2.6, 15, 2.5]),
          ...ruta("po", [2.6, 19.2, 0.8]),
          ...ruta("balon", [2.6, 8.6, 7.4], [3.8, 3.9, 0.4]),
        ],
        pasos: [
          { t: 1.9, texto: "Sales tú, sin lanzarte, y los otros tres basculan." },
          { t: 2.6, texto: "No hay pase interior: el balón vuelve atrás." },
        ],
        duracion: 4.6,
      },
      {
        id: "perseguir",
        texto: "Marcar cada uno a un rival y seguirlo",
        correcta: false,
        consecuencia: "Sois cuatro para cinco: al seguir a los de fuera se abre el centro y por ahí llega el pase al que quedó libre.",
        fotogramas: [
          ...ruta("t", [2.6, 10.2, 7.6]),
          ...ruta("d3", [2.6, 9.4, -6.8]),
          ...ruta("d4", [2.6, 16, -4.5]),
          ...ruta("a4", [2.6, 14.5, 1.5]),
          ...ruta("balon", [2, 8.6, 7.4], [2.8, 13.8, 1.7], [3.1, 13.8, 1.7], [3.8, 20, -1.2]),
        ],
        pasos: [
          { t: 1.9, texto: "Cada uno se va con su rival." },
          { t: 2, texto: "El centro queda vacío y entra el pase." },
          { t: 3.1, texto: "El que quedó libre tira de cara." },
        ],
        duracion: 4.4,
      },
    ],
  },
];
