import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { Situacion } from "./decisiones";

/**
 * «Decide tú» del lote 20: el defensor del lado lejano, la reacción tras perder el balón y dejar espacio al
 * compañero que encara. Las consecuencias muestran lo MÁS PROBABLE en esa situación, no lo único posible.
 * Práctica de campo [P]; S3 como contexto de los principios.
 */

const CANCHA = { largo: 40, ancho: 20 };
const comun = { cancha: CANCHA, fuentes: ["S3"], nivelEvidencia: "P" as const };

export const SITUACIONES_DEFENSA: readonly Situacion[] = [
  {
    id: "decide-lado-lejano",
    titulo: "Defiendes lejos del balón",
    fase: "defensa",
    pregunta: "El balón se va a la banda contraria y tú marcas al ala del lado lejano. ¿Dónde te colocas?",
    cambiaria: "Si tu marca está cerca del balón o el pase hacia ella es corto, quédate más pegado.",
    base: {
      ...comun,
      id: "decide-lado-lejano",
      titulo: "Defiendes lejos del balón: ¿dónde te colocas?",
      descripcion: "El balón llega al ala contraria, que tiene delante a tu compañero.",
      requisito: { campo: 6, porteros: 1 },
      entidades: [
        atacante("i", "A", "Ala con balón", "ala", [7, 7.5]),
        atacante("c", "B", "Cierre", "cierre", [1, 0]),
        atacante("r", "C", "Tu marca", "ala", [6, -7]),
        defensor("d1", "1", "Defensor del balón", [9.2, 6], "ala"),
        defensor("d2", "2", "Defensor del cierre", [3.5, 0.3]),
        defensor("t", "T", "Tú, lado lejano", [8, -6], "ala"),
        porteroDe([19.2, 0.4]),
        pelota([1.7, 0.2]),
      ],
      fotogramas: [...ruta("balon", [0.3, 1.7, 0.2], [1.2, 7.4, 6.8])],
      pasos: [
        { t: 0, texto: "El cierre cambia el balón al ala contraria." },
        { t: 1.2, texto: "El ala controla y encara. Decide." },
      ],
      duracion: 1.8,
    },
    opciones: [
      {
        id: "pegado",
        texto: "Quedarme pegado a mi marca",
        correcta: false,
        consecuencia: "Tu marca está muy lejos del balón y no necesitaba tanta vigilancia. Cuando tu compañero es superado, nadie cubre el centro y el ala tira.",
        fotogramas: [
          ...ruta("i", [2.6, 8.2, 4.4], [3.2, 12.6, 3]),
          ...ruta("d1", [2.6, 9.4, 6], [3.2, 10.4, 5.2]),
          ...ruta("po", [3.8, 19.2, 0.7]),
          ...ruta("balon", [2.6, 8.9, 4.1], [3.2, 13.2, 2.7], [3.3, 13.2, 2.7], [3.9, 20, -1]),
        ],
        pasos: [
          { t: 1.9, texto: "Sigues pegado a tu marca, lejos de todo." },
          { t: 2.6, texto: "El ala supera a tu compañero por dentro…" },
          { t: 3.3, texto: "…y tira sin que nadie le salga." },
        ],
        duracion: 4.4,
      },
      {
        id: "cerrar",
        texto: "Cerrarme hacia el centro viendo balón y marca",
        correcta: true,
        consecuencia: "Desde ahí ves las dos cosas y llegas a cubrir cuando tu compañero es superado. Tu marca queda a un pase largo y lento, que te da tiempo a volver.",
        fotogramas: [
          ...ruta("t", [3.2, 11.2, 1.8], [3.5, 11.3, 2.6]),
          ...ruta("i", [2.6, 8.2, 4.4], [3.2, 9.9, 3.8]),
          ...ruta("d1", [2.6, 9.4, 6], [3.2, 9.8, 5.4]),
          ...ruta("balon", [2.6, 8.9, 4.1], [3.2, 10.7, 3.3], [3.5, 11, 2.9], [4.1, 9, -2]),
        ],
        pasos: [
          { t: 1.9, texto: "Te cierras: un ojo en el balón y otro en tu marca." },
          { t: 2.6, texto: "El ala supera a tu compañero, pero tú ya estás en su camino." },
          { t: 3.5, texto: "Le quitas el balón y lo sacas de la zona de peligro." },
        ],
        duracion: 4.4,
      },
      {
        id: "al-balon",
        texto: "Ir a ayudar encima del balón",
        correcta: false,
        consecuencia: "Sois dos sobre el mismo atacante y tu marca queda sola: un pase al segundo palo y remata sin oposición.",
        fotogramas: [
          ...ruta("t", [3.2, 9.8, 3.6]),
          ...ruta("r", [3.3, 15, -3.4]),
                    ...ruta("balon", [2.2, 7.7, 7], [3.3, 15, -3], [3.4, 15, -3], [3.9, 20, -0.8]),
        ],
        pasos: [
          { t: 1.9, texto: "Dejas a tu marca y corres hacia el balón." },
          { t: 2.2, texto: "El ala ve el hueco y cruza el pase." },
          { t: 3.3, texto: "Tu marca llega sola al segundo palo y remata." },
        ],
        duracion: 4.4,
      },
    ],
  },
  {
    id: "decide-tras-perdida",
    titulo: "Acabas de perder el balón",
    fase: "transicion",
    pregunta: "Te quitan el balón en la banda y tienes un compañero detrás que puede cubrir. ¿Qué haces?",
    cambiaria: "Si no hay nadie detrás que cubra, no te lances: retrocede entre el balón y tu portería.",
    base: {
      ...comun,
      id: "decide-tras-perdida",
      titulo: "Acabas de perder el balón: ¿qué haces?",
      descripcion: "El rival te roba en la banda; tu compañero está por detrás, entre el balón y vuestra portería.",
      requisito: { campo: 6, porteros: 1 },
      entidades: [
        atacante("t", "T", "Tú", "ala", [6, 6]),
        atacante("c", "C", "Compañero que cubre", "cierre", [1, 2]),
        atacante("e", "E", "Otro compañero", "ala", [-1, -3.5]),
        defensor("x", "1", "Rival que roba", [7.8, 5.2], "ala"),
        defensor("y", "2", "Rival por la banda", [-2, 7], "ala"),
        defensor("z", "3", "Rival lejano", [0, -5.5]),
        porteroDe([-19.2, 0], "A"),
        pelota([6.6, 5.9]),
      ],
      fotogramas: [...ruta("balon", [0.9, 7.3, 5.4])],
      pasos: [
        { t: 0, texto: "Llevas el balón por la banda." },
        { t: 0.9, texto: "El rival te lo quita. Decide." },
      ],
      duracion: 1.6,
    },
    opciones: [
      {
        id: "protestar",
        texto: "Quedarme parado pidiendo falta",
        correcta: false,
        consecuencia: "Mientras esperas el silbato, el rival juega: su compañero recibe libre, avanza y tira. El juego no se detiene hasta que pita el árbitro.",
        fotogramas: [
          ...ruta("y", [2.4, -2, 7], [3.8, -11.4, 4.6]),
          ...ruta("c", [2.4, 1, 2], [3.8, -5, 2]),
          ...ruta("po", [4.4, -19.2, 0.6]),
          ...ruta("balon", [1.8, 7.9, 4.2], [2.4, -2.4, 6.6], [3.8, -12.2, 4.2], [3.9, -12.2, 4.2], [4.5, -20, -0.8]),
        ],
        pasos: [
          { t: 1.7, texto: "Te quedas parado mirando al árbitro." },
          { t: 2.4, texto: "El rival saca el balón a su compañero libre…" },
          { t: 3.9, texto: "…que llega y tira." },
        ],
        duracion: 5,
      },
      {
        id: "presionar",
        texto: "Presionar al instante con la cobertura detrás",
        correcta: true,
        consecuencia: "El rival aún no ha levantado la cabeza y le cuesta salir. Con tu presión solo le queda un pase previsible, y tu compañero lo corta.",
        fotogramas: [
          ...ruta("t", [2.2, 6.9, 6.1]),
          ...ruta("c", [3, 0.2, 5.6]),
          ...ruta("balon", [2.4, 7.2, 5.2], [3.1, 0.5, 5.8], [4, 2, 4.6]),
          ...ruta("c", [4, 1.6, 4.8]),
        ],
        pasos: [
          { t: 1.7, texto: "Reaccionas en el momento y le cierras el giro." },
          { t: 2.4, texto: "Solo puede pasar hacia atrás por la banda." },
          { t: 3.1, texto: "Tu compañero, que se ha adelantado a esa línea, lo intercepta." },
        ],
        duracion: 4.6,
      },
      {
        id: "correr-sin-mirar",
        texto: "Correr a mi portería sin mirar el balón",
        correcta: false,
        consecuencia: "Dejas al rival sin presión y con la cabeza alta: elige el pase con calma y tu compañero, solo contra dos, no puede con todo.",
        fotogramas: [
          ...ruta("t", [3.4, -5, 3.4]),
          ...ruta("x", [3, 1.4, 5.2]),
          ...ruta("y", [3.4, -9, 6.2]),
          ...ruta("po", [4.4, -19.2, 0.6]),
          ...ruta("balon", [3, 0.6, 5.2], [3.6, -9.4, 6], [4, -9.8, 5.6], [4.6, -20, -0.8]),
        ],
        pasos: [
          { t: 1.7, texto: "Das la espalda al balón y corres." },
          { t: 2.4, texto: "El rival avanza sin nadie que le incomode." },
          { t: 3.4, texto: "Pasa a su compañero por la banda, que tira." },
        ],
        duracion: 5,
      },
    ],
  },
  {
    id: "decide-dejar-espacio",
    titulo: "Tu compañero va a encarar",
    fase: "ataque",
    pregunta: "Tu ala recibe en la banda para encarar a su defensor y tú estás muy cerca, con el tuyo detrás. ¿Qué haces?",
    cambiaria: "Si tu compañero está tapado y no puede encarar, acércate a ofrecerle un apoyo.",
    base: {
      ...comun,
      id: "decide-dejar-espacio",
      titulo: "Tu compañero va a encarar: ¿qué haces?",
      descripcion: "El ala tiene el balón y a su defensor delante; tú estás a pocos metros.",
      requisito: { campo: 6, porteros: 1 },
      entidades: [
        atacante("i", "A", "Ala con balón", "ala", [6, 7]),
        atacante("t", "T", "Tú", "pivot", [7, 3.5]),
        atacante("c", "C", "Cierre", "cierre", [1, 0]),
        defensor("di", "1", "Defensor del ala", [8.4, 6], "ala"),
        defensor("dm", "2", "Tu defensor", [8.5, 3.2], "pivot"),
        defensor("dc", "3", "Defensor del cierre", [3.5, 0]),
        porteroDe([19.2, 0.3]),
        pelota([1.7, 0.2]),
      ],
      fotogramas: [...ruta("balon", [0.3, 1.7, 0.2], [1.2, 6.2, 6.4])],
      pasos: [
        { t: 0, texto: "El cierre pasa al ala." },
        { t: 1.2, texto: "El ala controla y mira a su defensor. Decide." },
      ],
      duracion: 1.8,
    },
    opciones: [
      {
        id: "acercarme",
        texto: "Acercarme a pedir el balón",
        correcta: false,
        consecuencia: "Metes a tu defensor en el espacio que tu compañero necesitaba: ahora tiene dos rivales encima y pierde el balón.",
        fotogramas: [
          ...ruta("t", [2.8, 6.6, 5.2]),
          ...ruta("dm", [2.8, 8, 4.5], [3.8, 5.6, 3.1]),
          ...ruta("balon", [2.4, 6.8, 6.6], [3, 7.8, 5], [3.8, 5, 2.6]),
        ],
        pasos: [
          { t: 1.9, texto: "Te acercas y tu defensor viene contigo." },
          { t: 3, texto: "El ala no tiene por dónde salir y le quitan el balón." },
        ],
        duracion: 4.4,
      },
      {
        id: "quedarme",
        texto: "Quedarme donde estoy",
        correcta: false,
        consecuencia: "Sin moverte, tu defensor puede ayudar sin dejarte: está a dos pasos del balón y corta el regate por dentro.",
        fotogramas: [
          ...ruta("i", [2.8, 7.2, 5.3]),
          ...ruta("dm", [2.8, 8.2, 4.3], [3.9, 9.4, 2.8]),
          ...ruta("balon", [2.8, 7.9, 5], [3.1, 8.1, 4.6], [3.9, 10, 2.4]),
        ],
        pasos: [
          { t: 1.9, texto: "Esperas en el mismo sitio." },
          { t: 2.8, texto: "El ala sale por dentro y se encuentra con tu defensor." },
          { t: 3.1, texto: "Corta el balón sin haberte perdido de vista." },
        ],
        duracion: 4.4,
      },
      {
        id: "alejarme",
        texto: "Irme al segundo palo llevándome a mi defensor",
        correcta: true,
        consecuencia: "Tu compañero se queda en un uno contra uno limpio. Si gana, tiene tu pase al segundo palo; si tu defensor se queda a ayudar, tú quedas libre.",
        fotogramas: [
          ...ruta("t", [3.2, 14, -2.6]),
          ...ruta("dm", [3.2, 15.8, -1.1]),
          ...ruta("i", [2.6, 9.2, 8.6], [3.4, 12.8, 6.8]),
          ...ruta("di", [2.6, 9, 6.8], [3.4, 11.4, 5.6]),
          ...ruta("po", [3.4, 19.2, 1], [4.6, 19.2, 0.2]),
          ...ruta("balon", [2.6, 9.9, 8.5], [3.4, 13.4, 6.6], [3.5, 13.4, 6.6], [4.1, 14.4, -2.4], [4.2, 14.4, -2.4], [4.7, 20, -0.9]),
        ],
        pasos: [
          { t: 1.9, texto: "Te vas lejos y tu defensor te sigue." },
          { t: 2.6, texto: "El ala encara con todo el espacio y gana la banda." },
          { t: 3.5, texto: "Pase cruzado al segundo palo." },
          { t: 4.2, texto: "Remate de primera." },
        ],
        duracion: 5.4,
      },
    ],
  },
];
