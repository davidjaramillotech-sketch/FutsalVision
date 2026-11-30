import type { Ejercicio } from "./types";

/**
 * Balón parado y portero-jugador (lote 5 de la ampliación). La demostración de cada uno es la jugada
 * de cancha entera del mismo nombre (`escenas-ampliacion.ts`). PRÁCTICA DE CAMPO [P]; las reglas
 * citadas son de S24 (2026-27). Sin revisión de un entrenador titulado.
 */

const SOLO = "No se puede hacer solo: es una jugada de equipo. Otro trabajo: repasa la jugada en «Cancha y táctica» y entrena el pase raso a una diana.";
const CHOQUE = {
  riesgo: "Choque, empujón o agarrón en pantallas y marcas",
  precaucion: "La pantalla se hace quieto y con los brazos pegados al cuerpo; nadie empuja ni agarra.",
};
const BALONAZO = {
  riesgo: "Balonazo a quien está en la trayectoria del tiro",
  precaucion: "Primeras repeticiones con tiro a media fuerza y la barrera avisada.",
};
const PORTERO = {
  riesgo: "Choque con el portero cerca de la portería",
  precaucion: "El portero avisa al salir; nadie disputa a tope un balón que él tiene más cerca.",
};

export const BALON_PARADO: Ejercicio[] = [
  {
    id: "jue-corner-pantalla",
    titulo: "Córner ensayado: arrastre y pantalla",
    categoria: "tactica",
    temas: ["tac-balon-parado", "tac-combinaciones", "tiro-primera"],
    etiquetas: ["córner", "saque de esquina", "jugada ensayada", "pantalla", "balón parado"],
    espacio: "Media pista con una portería",
    alternativaIndividual: SOLO,
    varianteGrupal: "Ensayad la misma jugada desde las dos esquinas.",
    posiciones: [],
    nivel: "intermedio",
    intensidad: "media",
    objetivo: "Ejecutar un saque de esquina ensayado que deja libre a un tirador, en menos de 4 segundos.",
    explicacion: [
      "Cuatro atacantes contra tres defensores y portero; el balón, en la esquina. Los rivales, a 5 metros o más.",
      "Antes de colocar el balón, acordad una señal y el papel de cada uno.",
      "Un atacante corre al primer palo para arrastrar a un defensor.",
      "Otro se coloca quieto junto al defensor del tirador, haciendo de pantalla sin empujar.",
      "El sacador pasa raso al tirador antes de 4 segundos y este remata de primera.",
      "Seis saques por serie; cambiad de sacador y de tirador.",
    ],
    material: ["balon", "porteria"],
    participantes: { minCampo: 7, minPorteros: 1 },
    dosis: { series: 3, reps: 6, segundosPorRep: 25, descansoSeg: 60 },
    zonasCarga: ["cadera", "ingle"],
    erroresFrecuentes: [
      "Colocar el balón sin señal acordada y gastar los 4 segundos.",
      "Pantalla en movimiento que choca: es falta.",
      "El sacador mira al tirador desde el principio y la defensa lo lee.",
    ],
    progresion: "La defensa puede cambiar de marca: el sacador elige entre dos opciones.",
    regresion: "Primero sin defensores, después con defensores pasivos.",
    adaptacionFatiga: "Dos series de cuatro saques.",
    riesgos: [CHOQUE, BALONAZO, PORTERO],
    multimedia: { escenaId: "corner-bloqueo" },
    fuentes: ["S24", "S3"],
    nivelEvidencia: "P",
  },
  {
    id: "jue-banda-pantalla",
    titulo: "Saque de banda ensayado: salir de la pantalla",
    categoria: "tactica",
    temas: ["tac-balon-parado", "tac-combinaciones"],
    etiquetas: ["saque de banda", "jugada ensayada", "pantalla", "balón parado"],
    espacio: "Media pista con una portería",
    alternativaIndividual: SOLO,
    varianteGrupal: "Añadid una segunda salida: si tapan al tirador, el sacador juega con el cierre.",
    posiciones: [],
    nivel: "intermedio",
    intensidad: "media",
    objetivo: "Crear un remate desde un saque de banda con una pantalla y un cierre de seguridad.",
    explicacion: [
      "Cuatro atacantes contra tres defensores y portero; el balón sobre la línea de banda, cerca del área.",
      "Los rivales se colocan a 5 metros o más; el saque se hace con el pie y en 4 segundos.",
      "Un atacante hace una pantalla al defensor del tirador, quieto y sin empujar.",
      "El tirador sale de la pantalla en el momento del pase.",
      "Un cierre queda atrás por si se pierde el balón.",
      "Seis saques por serie y rotación de papeles.",
    ],
    material: ["balon", "porteria"],
    participantes: { minCampo: 7, minPorteros: 1 },
    dosis: { series: 3, reps: 6, segundosPorRep: 25, descansoSeg: 60 },
    zonasCarga: ["cadera", "ingle"],
    erroresFrecuentes: [
      "El tirador sale antes de que el sacador esté listo.",
      "Nadie queda atrás: una pérdida es contraataque.",
      "Tirar directo desde el saque: de banda no vale gol directo.",
    ],
    progresion: "El sacador elige entre tirador y pantalla que gira tras bloquear.",
    regresion: "Defensores pasivos.",
    adaptacionFatiga: "Dos series de cuatro saques.",
    riesgos: [CHOQUE, BALONAZO, PORTERO],
    multimedia: { escenaId: "banda-pantalla" },
    fuentes: ["S24", "S3"],
    nivelEvidencia: "P",
  },
  {
    id: "jue-portero-jugador",
    titulo: "Portero-jugador: 5 contra 4",
    categoria: "tactica",
    temas: ["tac-superioridades", "tac-rotaciones", "tiro-segundo-palo"],
    etiquetas: ["portero-jugador", "5 contra 4", "superioridad", "alto riesgo"],
    espacio: "Media pista rival con una portería; la propia portería, vacía",
    alternativaIndividual: SOLO,
    varianteGrupal: "Tras cada pérdida, el equipo que defiende puede tirar a la portería vacía: así se entrena también el repliegue.",
    posiciones: [],
    nivel: "avanzado",
    intensidad: "media",
    objetivo: "Circular con un jugador más hasta encontrar el segundo palo y asumir el riesgo de la portería vacía.",
    explicacion: [
      "Cinco atacantes (uno hace de portero-jugador) contra cuatro defensores y portero, en campo rival.",
      "Colocaos en dos alturas: tres por fuera y dos cerca de los palos.",
      "Circulad rápido de lado a lado sin pérdidas en el centro.",
      "Buscad el pase al segundo palo cuando la defensa se desplaza.",
      "Si se pierde, todos repliegan: la portería propia está vacía.",
      "Ataques de 25 segundos; cambiad de portero-jugador cada serie.",
    ],
    material: ["balon", "porteria"],
    participantes: { minCampo: 9, minPorteros: 1 },
    dosis: { series: 3, reps: 4, segundosPorRep: 30, descansoSeg: 90 },
    zonasCarga: ["rodilla", "ingle"],
    erroresFrecuentes: [
      "Perder el balón en el centro con la portería vacía.",
      "Tirar de lejos sin ventaja.",
      "Todos en la misma línea: la defensa no tiene que elegir.",
    ],
    progresion: "Limitad los toques del portero-jugador a dos.",
    regresion: "Los defensores no pueden salir de su mitad.",
    adaptacionFatiga: "Ataques de 20 segundos y 2 minutos de descanso.",
    riesgos: [CHOQUE, BALONAZO, PORTERO],
    multimedia: { escenaId: "portero-jugador-5v4" },
    fuentes: ["S24", "S3"],
    nivelEvidencia: "P",
  },
];
