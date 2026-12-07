import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { Situacion } from "./decisiones";

/**
 * «Decide tú» del lote 36: defender al pívot que recibe de espaldas y atacar con portero-jugador (5 contra 4).
 * Las consecuencias muestran lo MÁS PROBABLE en esa situación, no lo único posible. Práctica de campo [P]; S3 como
 * contexto de los principios.
 */

const CANCHA = { largo: 40, ancho: 20 };
const comun = { cancha: CANCHA, fuentes: ["S3"], nivelEvidencia: "P" as const };

export const SITUACIONES_POSICIONAL: readonly Situacion[] = [
  {
    id: "decide-defender-pivot",
    titulo: "Defiendes al pívot",
    fase: "defensa",
    pregunta: "El rival pasa a su pívot, que recibe de espaldas y pegado a ti, a unos 7 metros de tu portería. ¿Qué haces?",
    cambiaria: "Si el pívot controla mal y deja el balón lejos del cuerpo, sí merece la pena saltar a robarlo mientras un compañero cubre el hueco.",
    base: {
      ...comun,
      id: "decide-defender-pivot",
      titulo: "Defiendes al pívot: ¿qué haces?",
      descripcion: "El pívot rival recibe de espaldas a la portería, con un defensor detrás y dos alas rivales por fuera.",
      requisito: { campo: 6, porteros: 1 },
      entidades: [
        atacante("pv", "P", "Pívot rival", "pivot", [13, 0.4]),
        atacante("a2", "A", "Ala rival con el balón", "ala", [6.5, 7.5]),
        atacante("a3", "B", "Ala rival del otro lado", "ala", [9, -6.5]),
        defensor("t", "T", "Tú", [14.2, 0.9]),
        defensor("d2", "2", "Compañero de tu lado", [10.6, 5.6], "ala"),
        defensor("d3", "3", "Compañero del otro lado", [11.4, -5], "ala"),
        porteroDe([19.2, 0]),
        pelota([7.1, 7.5]),
      ],
      fotogramas: [
        ...ruta("balon", [1.4, 12.55, 0.7]),
        ...ruta("a3", [1.4, 10.4, -6.2]),
        ...ruta("d2", [1.4, 10.9, 4.7]),
      ],
      pasos: [
        { t: 0, texto: "Un ala rival pasa al pívot, que te da la espalda." },
        { t: 1.2, texto: "Controla de espaldas, pegado a ti. Decide." },
      ],
      duracion: 1.6,
    },
    opciones: [
      {
        id: "pegarse",
        texto: "Pegarte a su espalda con el cuerpo, sin agarrarlo",
        correcta: true,
        consecuencia: "Sin poder girarse, el pívot tiene que devolver el balón al ala: tu equipo sube sin sufrir y tú sigues entre él y la portería.",
        fotogramas: [
          ...ruta("t", [2.2, 14, 0.8]),
          ...ruta("balon", [2.6, 12.6, 0.6], [3.6, 7.6, 6.7]),
          ...ruta("a2", [3.6, 7.4, 6.9]),
          ...ruta("d2", [3.6, 9.2, 6.2]),
          ...ruta("d3", [3.6, 10.4, -3.4]),
        ],
        pasos: [
          { t: 1.8, texto: "Te pegas a su espalda, sin agarrarlo ni empujarlo." },
          { t: 2.6, texto: "No puede girarse: devuelve el balón al ala." },
          { t: 3.6, texto: "Tu bloque sube a por ella y tú sigues entre el pívot y la portería." },
        ],
        duracion: 4.4,
      },
      {
        id: "saltar",
        texto: "Saltar por delante a quitarle el balón",
        correcta: false,
        consecuencia: "Si no llegas, el pívot gira hacia el hueco que has dejado y se queda de cara a la portería con tiempo para tirar.",
        fotogramas: [
          ...ruta("t", [2.2, 12.3, 2.4]),
          ...ruta("pv", [2.6, 13.6, -0.5]),
          ...ruta("d3", [3.4, 12.9, -3.6]),
          ...ruta("po", [3.4, 19.1, -0.9]),
          ...ruta("balon", [2.6, 13.2, -0.2], [3.4, 20, 1]),
        ],
        pasos: [
          { t: 1.8, texto: "Saltas a quitarle el balón por delante." },
          { t: 2.6, texto: "Se protege y gira hacia el hueco que dejaste." },
          { t: 3.4, texto: "Tira de cara a la portería." },
        ],
        duracion: 4.2,
      },
      {
        id: "dar-espacio",
        texto: "Apartarte un paso para verlo de frente",
        correcta: false,
        consecuencia: "Con espacio, el pívot controla, levanta la cabeza y juega en diagonal al ala que entra por el palo lejano.",
        fotogramas: [
          ...ruta("t", [2.4, 15.8, 1.8]),
          ...ruta("a3", [3.3, 16.4, -4.6]),
          ...ruta("po", [4, 19.1, 0.4]),
          ...ruta("balon", [2.4, 13.1, 0.5], [3.3, 16.2, -4.4], [4.1, 20, -1]),
        ],
        pasos: [
          { t: 1.9, texto: "Te apartas: el pívot controla y levanta la cabeza." },
          { t: 3, texto: "Pase en diagonal al ala que entra por el palo lejano." },
          { t: 4, texto: "Remata de primeras." },
        ],
        duracion: 4.8,
      },
    ],
  },
  {
    id: "decide-portero-jugador-propio",
    titulo: "Atacas con portero-jugador",
    fase: "ataque",
    pregunta: "Jugáis con portero-jugador: cinco contra cuatro. Recibes en la banda con el rival escorado hacia ti. ¿Qué haces?",
    cambiaria: "Si el rival deja a un jugador tuyo solo dentro del área, un pase directo a él vale más que seguir circulando.",
    base: {
      ...comun,
      id: "decide-portero-jugador-propio",
      titulo: "Atacas con portero-jugador: ¿qué haces?",
      descripcion: "Cinco atacantes con el portero-jugador contra cuatro defensores que se cierran hacia el balón.",
      requisito: { campo: 9, porteros: 1 },
      entidades: [
        atacante("a1", "PJ", "Portero-jugador", "cierre", [2, 0]),
        atacante("t", "T", "Tú", "ala", [8.5, 7.8]),
        atacante("a3", "B", "Ala del otro lado", "ala", [8.5, -7.8]),
        atacante("a4", "C", "Jugador del palo cercano", "pivot", [16.5, 5.5]),
        atacante("a5", "D", "Jugador del palo lejano", "pivot", [16.8, -5.6]),
        defensor("d1", "1", "Defensor adelantado", [10.8, 3]),
        defensor("d2", "2", "Defensor de tu lado", [12.5, 6.5], "ala"),
        defensor("d3", "3", "Defensor central", [13.2, -1.6]),
        defensor("d4", "4", "Defensor del lado lejano", [15.4, -4.4], "ala"),
        porteroDe([19.2, 0]),
        pelota([2.6, 0]),
      ],
      fotogramas: [
        ...ruta("balon", [1.2, 9.1, 7.7]),
        ...ruta("d1", [1.4, 10.6, 4.2]),
        ...ruta("d2", [1.4, 12.2, 6.8]),
      ],
      pasos: [
        { t: 0, texto: "El portero-jugador te da el balón en la banda." },
        { t: 1.2, texto: "El rival se cierra hacia ti. Decide." },
      ],
      duracion: 1.4,
    },
    opciones: [
      {
        id: "tirar-ya",
        texto: "Tirar a puerta desde la banda",
        correcta: false,
        consecuencia: "El ángulo es muy cerrado y el portero lo para sin problema; si lo atrapa, tu portero-jugador está lejos de su portería.",
        fotogramas: [
          ...ruta("po", [2.4, 19, 1]),
          ...ruta("balon", [2.4, 19.1, 1.1]),
        ],
        pasos: [
          { t: 1.6, texto: "Tiras desde un ángulo muy cerrado." },
          { t: 2.4, texto: "El portero lo atrapa fácil." },
        ],
        duracion: 3.4,
      },
      {
        id: "circular",
        texto: "Devolver al portero-jugador y cambiar de lado",
        correcta: true,
        consecuencia: "Al cambiar de lado, los cuatro defensores tienen que correr y alguien queda sin vigilar: el balón llega al palo lejano con tiempo para rematar.",
        fotogramas: [
          ...ruta("balon", [2.2, 3, 0.4], [3.1, 3.2, 0.4], [4.2, 8.9, -7.6], [4.9, 8.9, -7.6], [5.9, 16.8, -5.6], [6.4, 16.8, -5.6], [7.1, 20, -1]),
          ...ruta("d1", [4.2, 10.4, -1.6]),
          ...ruta("d2", [4.2, 12.6, 1.8]),
          ...ruta("d3", [4.2, 14, -4.2]),
          ...ruta("d4", [4.2, 15, -1.2]),
          ...ruta("po", [6.8, 19.1, -0.6]),
        ],
        pasos: [
          { t: 1.8, texto: "Devuelves al portero-jugador." },
          { t: 3.1, texto: "Cambia de lado hacia el ala contraria." },
          { t: 4.9, texto: "Los defensores llegan tarde: pase al palo lejano." },
          { t: 6.4, texto: "Remata con el rival aún reajustándose." },
        ],
        duracion: 7.6,
      },
      {
        id: "conducir",
        texto: "Conducir hacia el centro",
        correcta: false,
        consecuencia: "Los cuatro defensores cierran el pasillo central y te rodean: pierdes el balón y el rival tiene la portería vacía.",
        fotogramas: [
          ...ruta("t", [2.4, 9.9, 5.3]),
          ...ruta("d1", [2.4, 10.3, 4]),
          ...ruta("balon", [2.4, 10, 4.8], [3.4, 10.5, 3.9], [4.8, -20, 0.5]),
        ],
        pasos: [
          { t: 1.6, texto: "Conduces hacia el centro." },
          { t: 2.4, texto: "El defensor te corta y roba el balón." },
          { t: 3.4, texto: "Tiro largo a tu portería vacía." },
        ],
        duracion: 5.2,
      },
    ],
  },
];
