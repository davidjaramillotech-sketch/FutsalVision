import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { Situacion } from "./decisiones";

/**
 * Lote 113: «Decide tú» para competencias que no tenían ninguna situación interactiva (pase, recepción, finalización
 * y reglas). Cada una sale de un error de su lección: «Pasar al pie más cercano al defensor» (Pasa a la pierna que
 * toca), «Controlar hacia el lado del defensor» (Perfílate antes de recibir), «Tirar desde un ángulo muy cerrado con
 * un compañero solo en el segundo palo» (Elige el remate) y «Cortar un contraataque lejano con una falta cuando ya
 * lleváis cinco» (Faltas acumuladas). La consecuencia es la más probable, no la única [P]. La portería rival de quien
 * ataca está en x = +20.
 */
const CANCHA = { largo: 40, ancho: 20 };

export const SITUACIONES_TECNICA: readonly Situacion[] = [
  {
    id: "decide-pase-pierna",
    titulo: "Pase al pívot: ¿a qué pie?",
    fase: "ataque",
    pregunta:
      "Tienes el balón de cierre y tu pívot baja a recibir de espaldas. Su defensor le aprieta por un lado, el de la banda izquierda. ¿Cómo le pasas?",
    cambiaria:
      "Si el defensor se queda lejos o detrás, cualquier pie sirve y lo mejor es un pase tenso al pie que le deje girarse. Si le cubre por los dos lados, mejor no pasarle: busca al ala.",
    base: {
      id: "decide-pase-pierna",
      titulo: "Pase al pívot: ¿a qué pie?",
      descripcion: "El cierre conduce; el pívot baja a recibir de espaldas con su defensor pegado por el lado de la banda izquierda.",
      cancha: CANCHA,
      requisito: { campo: 6, porteros: 1 },
      entidades: [
        { ...atacante("t", "C", "Tú, cierre con balón", "cierre", [-8, 0]), nombre: "Tú, cierre con balón" },
        atacante("p", "P", "Tu pívot", "pivot", [9, 1]),
        atacante("a", "A", "Tu ala", "ala", [2, -7]),
        defensor("d1", "1", "Defensor del pívot", [10, 1.9], "pivot"),
        defensor("d2", "2", "Defensor que te presiona", [-3, -1.5], "ala"),
        defensor("d3", "3", "Defensor del centro", [2, 2.2], "ala"),
        porteroDe([19.2, 0]),
        pelota([-7.5, 0]),
      ],
      fotogramas: [
        ...ruta("t", [1, -6, 0]),
        ...ruta("balon", [1, -5.5, 0]),
        ...ruta("p", [1, 8, 1]),
        ...ruta("d1", [1, 8.9, 1.9]),
        ...ruta("d2", [1, -4.5, -0.9]),
      ],
      pasos: [
        { t: 0, texto: "Conduces de cierre. Tu pívot baja a recibir de espaldas." },
        { t: 1, texto: "Su defensor le aprieta por el lado de la banda izquierda. Decide el pase." },
      ],
      duracion: 1.3,
      fuentes: ["S3"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "pie-alejado",
        texto: "Pase tenso al pie alejado del defensor",
        correcta: true,
        consecuencia:
          "El balón llega al pie que el defensor no alcanza: tu pívot protege con el cuerpo, se gira por el lado libre y remata. El pase iba a donde el defensor no estaba.",
        fotogramas: [
          ...ruta("balon", [2, 7.45, 0.55], [2.6, 9.2, -0.8], [3.1, 20, -1.1]),
          ...ruta("p", [2.6, 8.6, -0.6]),
          ...ruta("d1", [2.6, 9.2, 1]),
        ],
        pasos: [
          { t: 1.3, texto: "Pasas tenso al pie alejado del defensor…" },
          { t: 2, texto: "…tu pívot protege y se gira por el lado libre…" },
          { t: 2.6, texto: "…y remata." },
        ],
        duracion: 3.6,
      },
      {
        id: "pie-cercano",
        texto: "Pase al pie del lado del defensor",
        correcta: false,
        consecuencia: "El balón va justo al lado por el que aprieta el defensor: se adelanta, lo corta y sale con el balón. Pasar al pie más cercano al defensor es regalárselo.",
        fotogramas: [
          ...ruta("balon", [2, 7.6, 1.6], [2.8, 3, 5]),
          ...ruta("d1", [1.9, 8.05, 1.95], [2.8, 3.6, 4.6]),
        ],
        pasos: [
          { t: 1.3, texto: "Pasas al pie del lado del defensor…" },
          { t: 2, texto: "…se adelanta y lo corta…" },
          { t: 2.8, texto: "…y sale con el balón." },
        ],
        duracion: 3.4,
      },
      {
        id: "flojo",
        texto: "Pase flojo por el centro",
        correcta: false,
        consecuencia: "El balón tarda tanto que el defensor del centro tiene tiempo de cruzarse: lo intercepta antes de que llegue a tu pívot. Cerca de rivales, el pase tiene que ser tenso.",
        fotogramas: [
          ...ruta("balon", [2.6, 3.5, 0.5]),
          ...ruta("d3", [2.5, 3.4, 1.05]),
        ],
        pasos: [
          { t: 1.3, texto: "Pasas flojo por el centro…" },
          { t: 2, texto: "…el balón tarda…" },
          { t: 2.6, texto: "…y el defensor del centro lo intercepta." },
        ],
        duracion: 3.2,
      },
    ],
  },
  {
    id: "decide-control-orientado",
    titulo: "Recibes en la banda con el defensor llegando por dentro",
    fase: "ataque",
    pregunta: "Eres ala en la banda y te llega el pase del cierre. Su defensor sale hacia ti por dentro y tienes espacio por delante, junto a la banda. ¿Cómo controlas?",
    cambiaria:
      "Si el defensor llegara por fuera, pegado a la banda, el control bueno sería hacia dentro. Y si ya está encima y no hay espacio, juega de primera atrás o a un apoyo.",
    base: {
      id: "decide-control-orientado",
      titulo: "Control con el defensor llegando por dentro: ¿qué haces?",
      descripcion: "El cierre pasa al ala en la banda; el defensor sale hacia ella por dentro.",
      cancha: CANCHA,
      requisito: { campo: 5, porteros: 1 },
      entidades: [
        atacante("c", "C", "Tu cierre", "cierre", [-8, -2]),
        { ...atacante("t", "A", "Tú, ala", "ala", [0, -8.5]), nombre: "Tú, ala" },
        atacante("p", "P", "Tu pívot", "pivot", [8, 0.5]),
        defensor("d", "1", "Defensor que sale a por ti", [3, -4], "ala"),
        defensor("d2", "2", "Defensor del pívot", [9.2, 1.1], "pivot"),
        porteroDe([19.2, 0]),
        pelota([-7.6, -2.2]),
      ],
      fotogramas: [
        ...ruta("balon", [0.3, -7.6, -2.2], [1.25, -0.76, -7.9]),
        ...ruta("d", [1.2, 1.4, -6.2]),
      ],
      pasos: [
        { t: 0, texto: "Tu cierre te pasa a la banda." },
        { t: 0.6, texto: "Su defensor sale hacia ti por dentro; por delante, junto a la banda, hay espacio. Decide el control." },
      ],
      duracion: 1.25,
      fuentes: ["S3"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "adelante",
        texto: "Controlar orientado hacia delante, por la banda",
        correcta: true,
        consecuencia:
          "Con el primer toque llevas el balón lejos del defensor y hacia el espacio libre: él llega tarde y tú ya estás de cara, conduciendo. El control eligió el lado antes de recibir.",
        fotogramas: [
          ...ruta("t", [2.3, 3.5, -8.8]),
          ...ruta("balon", [1.7, 1.6, -8.6], [2.4, 4.3, -8.8]),
          ...ruta("d", [2.3, 2.2, -7.4]),
        ],
        pasos: [
          { t: 1.25, texto: "Orientas el control hacia delante, lejos del defensor…" },
          { t: 1.7, texto: "…él llega tarde…" },
          { t: 2.3, texto: "…y tú ya conduces de cara." },
        ],
        duracion: 3,
      },
      {
        id: "parado",
        texto: "Parar el balón debajo del cuerpo",
        correcta: false,
        consecuencia: "El balón se queda parado y el defensor llega encima: ya no puedes girarte y tienes que jugar atrás. No lo has perdido, pero has perdido la ventaja.",
        fotogramas: [
          ...ruta("balon", [1.4, 0.1, -8.4], [2.3, 0.1, -8.4], [3, -7, -2.5]),
          ...ruta("d", [1.8, 0.9, -7.6]),
          ...ruta("t", [2.3, 0, -8.5]),
        ],
        pasos: [
          { t: 1.25, texto: "Paras el balón bajo el cuerpo…" },
          { t: 1.8, texto: "…el defensor llega encima…" },
          { t: 2.3, texto: "…y tienes que jugar atrás." },
        ],
        duracion: 3.2,
      },
      {
        id: "adentro",
        texto: "Controlar hacia dentro",
        correcta: false,
        consecuencia: "Llevas el balón justo hacia donde llega el defensor: se lo encuentra y sale con él. Controlar hacia el lado del defensor es la pérdida más fácil.",
        fotogramas: [
          ...ruta("t", [1.8, 0.4, -8.3]),
          ...ruta("balon", [1.7, 1.2, -7.4], [2.6, -1, -3]),
          ...ruta("d", [1.7, 1.3, -6.6], [2.6, -1.5, -3.4]),
        ],
        pasos: [
          { t: 1.25, texto: "Controlas hacia dentro…" },
          { t: 1.7, texto: "…justo hacia el defensor…" },
          { t: 2.6, texto: "…que se queda el balón." },
        ],
        duracion: 3,
      },
    ],
  },
  {
    id: "decide-remate-angulo",
    titulo: "Ángulo cerrado y un compañero solo en el segundo palo",
    fase: "ataque",
    pregunta:
      "Conduces por la banda derecha hasta cerca de la línea de fondo, con el ángulo ya muy cerrado. El portero tapa el primer palo y tu compañero llega solo al segundo. ¿Qué haces?",
    cambiaria:
      "Si tu compañero estuviera marcado o no llegara, el pase no tendría destino: entonces tira raso y fuerte al cuerpo del portero buscando el rechace, o protege y espera apoyo. Si el portero se adelanta al segundo palo, el primero queda libre.",
    base: {
      id: "decide-remate-angulo",
      titulo: "Remate desde ángulo cerrado: ¿qué haces?",
      descripcion: "Conduces por la banda hasta cerca de la línea de fondo; tu compañero llega solo al segundo palo y el portero tapa el primero.",
      cancha: CANCHA,
      requisito: { campo: 5, porteros: 1 },
      entidades: [
        { ...atacante("t", "A", "Tú, ala con balón", "ala", [12, -6.5]), nombre: "Tú, ala con balón" },
        atacante("p", "P", "Tu compañero", "pivot", [12, 3.5]),
        atacante("c", "C", "Tu cierre", "cierre", [2, 0]),
        defensor("d1", "1", "Defensor que te persigue", [10.8, -6.8], "ala"),
        defensor("d2", "2", "Defensor que llega tarde", [11, 4.5], "ala"),
        porteroDe([19, 0]),
        pelota([12.5, -6.4]),
      ],
      fotogramas: [
        ...ruta("t", [1.3, 16.4, -5.6]),
        ...ruta("balon", [1.3, 16.9, -5.5]),
        ...ruta("p", [1.3, 16.8, 2.4]),
        ...ruta("d1", [1.3, 15, -6.2]),
        ...ruta("d2", [1.3, 14.4, 3.6]),
        ...ruta("po", [1.3, 19.2, -0.9]),
      ],
      pasos: [
        { t: 0, texto: "Conduces por la banda hacia la línea de fondo." },
        { t: 0.9, texto: "El ángulo se cierra, el portero tapa el primer palo y tu compañero llega solo al segundo. Decide." },
      ],
      duracion: 1.3,
      fuentes: ["S3"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "pase",
        texto: "Pase raso al segundo palo",
        correcta: true,
        consecuencia: "El portero está en el primer palo y no llega al segundo: tu compañero solo empuja a portería casi vacía. Desde un ángulo tan cerrado, el pase vale más que el tiro.",
        fotogramas: [
          ...ruta("balon", [1.75, 17.2, 2.2], [2, 20, 1]),
          ...ruta("po", [2, 19.2, -0.2]),
        ],
        pasos: [
          { t: 1.3, texto: "Das el pase raso al segundo palo…" },
          { t: 1.75, texto: "…tu compañero llega solo…" },
          { t: 2, texto: "…y empuja a portería." },
        ],
        duracion: 2.8,
      },
      {
        id: "fuerte",
        texto: "Tiro fuerte al primer palo",
        correcta: false,
        consecuencia: "El portero ya tapa el primer palo: el tiro le llega al cuerpo y lo ataja. Buscar potencia donde no hay hueco es el error más habitual.",
        fotogramas: [...ruta("balon", [1.6, 19.05, -1])],
        pasos: [
          { t: 1.3, texto: "Tiras fuerte al primer palo…" },
          { t: 1.6, texto: "…y el portero, que lo tapaba, lo ataja." },
        ],
        duracion: 2.6,
      },
      {
        id: "colocado",
        texto: "Tiro colocado al palo largo",
        correcta: false,
        consecuencia: "Desde tan cerca de la línea de fondo, el hueco es mínimo y el portero llega con un paso: lo desvía a córner. Tu compañero estaba solo.",
        fotogramas: [
          ...ruta("balon", [1.8, 19.3, 0.9], [2.3, 19.8, 5]),
          ...ruta("po", [1.8, 19.3, 0.5]),
        ],
        pasos: [
          { t: 1.3, texto: "Tiras colocado al palo largo…" },
          { t: 1.8, texto: "…el portero llega con un paso…" },
          { t: 2.3, texto: "…y lo desvía a córner." },
        ],
        duracion: 2.8,
      },
    ],
  },
  {
    id: "decide-cinco-faltas",
    titulo: "Lleváis cinco faltas y el rival sale a la contra",
    fase: "defensa",
    pregunta:
      "Tu equipo lleva cinco faltas en este tiempo. Un rival conduce al contraataque desde el medio campo; tú retrocedes delante de él y tu cierre vuelve corriendo. ¿Qué haces?",
    cambiaria:
      "Si lleváis menos de cinco faltas, cortar lejos del área cuesta menos (un tiro libre con barrera), aunque sigue sin ser buen juego. Con cinco, cualquier falta regala un tiro sin barrera: acompañar es casi siempre mejor.",
    base: {
      id: "decide-cinco-faltas",
      titulo: "Contraataque con cinco faltas: ¿qué haces?",
      descripcion: "Tu equipo lleva cinco faltas; un rival conduce al contraataque y tu cierre vuelve corriendo.",
      cancha: CANCHA,
      requisito: { campo: 4, porteros: 1 },
      entidades: [
        atacante("a", "A", "Rival que conduce", "ala", [-2, -2]),
        atacante("a2", "B", "Otro rival", "pivot", [-4, 4]),
        { ...defensor("t", "T", "Tú", [6, -1.5], "ala"), nombre: "Tú" },
        defensor("c", "C", "Tu cierre, volviendo", [0, 3]),
        porteroDe([19.2, 0]),
        pelota([-1.5, -2]),
      ],
      fotogramas: [
        ...ruta("a", [1.2, 3, -2]),
        ...ruta("balon", [1.2, 3.5, -2]),
        ...ruta("a2", [1.2, 0, 3.6]),
        ...ruta("c", [1.2, 3.6, 2.4]),
      ],
      pasos: [
        { t: 0, texto: "Lleváis cinco faltas. El rival sale al contraataque conduciendo." },
        { t: 0.8, texto: "Retrocedes delante de él; tu cierre vuelve corriendo. Decide." },
      ],
      duracion: 1.25,
      fuentes: ["S24"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "acompanar",
        texto: "Acompañarle sin entrar, cerrando el centro",
        correcta: true,
        consecuencia:
          "Retrocedes de cara al balón y le cierras el camino por dentro: el rival pierde velocidad y tu cierre llega a ayudar. Sin falta, sin tiro libre: ganar esos segundos era lo importante.",
        fotogramas: [
          ...ruta("t", [2.6, 10, -1.2]),
          ...ruta("a", [2.6, 7, -3]),
          ...ruta("balon", [2.6, 7.5, -3]),
          ...ruta("c", [2.6, 9.5, 1.5]),
          ...ruta("a2", [2.6, 5, 3.5]),
        ],
        pasos: [
          { t: 1.25, texto: "Retrocedes de cara, cerrando el centro…" },
          { t: 1.9, texto: "…el rival pierde velocidad…" },
          { t: 2.6, texto: "…y tu cierre ya está a tu lado." },
        ],
        duracion: 3.2,
      },
      {
        id: "falta",
        texto: "Cortarlo con una falta",
        correcta: false,
        consecuencia:
          "Es la sexta falta acumulada: tiro libre directo sin barrera desde el segundo punto penal, a 10 metros. Has cambiado un contraataque lejano por un tiro a puerta sin nadie delante.",
        fotogramas: [
          ...ruta("t", [1.6, 4.6, -1.8], [1.9, 4.8, -3.3]),
          ...ruta("a", [1.6, 3.6, -2], [1.8, 3.9, -0.8], [2.6, 9.4, -0.3]),
          ...ruta("balon", [1.6, 4, -2], [1.9, 4, -2], [2.6, 10, 0], [3, 10, 0], [3.4, 20, 0.9]),
        ],
        pasos: [
          { t: 1.25, texto: "Le cortas con una falta…" },
          { t: 1.8, texto: "…es la sexta: tiro libre sin barrera desde 10 metros…" },
          { t: 3, texto: "…y el lanzador solo tiene al portero delante." },
        ],
        duracion: 3.8,
      },
      {
        id: "entrar",
        texto: "Entrar al balón con todo",
        correcta: false,
        consecuencia:
          "Te lanzas y el rival te supera con un toque: queda solo hacia tu portería. Y si al entrar le tocas a él y no al balón, encima es la sexta falta.",
        fotogramas: [
          ...ruta("t", [1.6, 4.6, -2.9]),
          ...ruta("a", [1.8, 5, -1.2], [2.6, 8.5, -1]),
          ...ruta("balon", [1.8, 5.4, -1.2], [2.6, 9, -1], [3.2, 20, -1]),
        ],
        pasos: [
          { t: 1.25, texto: "Entras al balón con todo…" },
          { t: 1.8, texto: "…te supera con un toque…" },
          { t: 2.6, texto: "…y queda solo hacia tu portería." },
        ],
        duracion: 3.6,
      },
    ],
  },
  {
    id: "decide-regatear-ultimo",
    titulo: "Eres el último y te presionan: ¿regatear o pasar?",
    fase: "ataque",
    pregunta:
      "Tienes el balón de cierre en tu campo: eres el último jugador de campo. Un rival sale a presionarte y tu ala está libre en la banda. ¿Qué haces?",
    cambiaria:
      "Si estuvieras en campo rival con un compañero cubriendo detrás y espacio a la espalda del defensor, el regate sí sería una buena opción. Si el ala estuviera marcada, juega con tu portero o protege con la suela.",
    base: {
      id: "decide-regatear-ultimo",
      titulo: "Último jugador presionado: ¿qué haces?",
      descripcion: "El cierre tiene el balón en su campo, sin nadie detrás salvo el portero; un rival sale a presionarle y el ala está libre.",
      cancha: CANCHA,
      requisito: { campo: 5, porteros: 1 },
      entidades: [
        { ...atacante("t", "C", "Tú, cierre con balón", "cierre", [-9, 0]), nombre: "Tú, cierre con balón" },
        atacante("a", "A", "Tu ala, libre", "ala", [-4, -7]),
        atacante("p", "P", "Tu pívot, marcado", "pivot", [6.5, 1.6]),
        defensor("d1", "1", "Rival que te presiona", [-4, 1], "pivot"),
        defensor("d2", "2", "Defensor de tu pívot", [5.4, 2.6], "cierre"),
        { ...porteroDe([-19, 0], "A"), nombre: "Tu portero" },
        pelota([-8.5, 0]),
      ],
      fotogramas: [
        ...ruta("t", [1.2, -8, 0]),
        ...ruta("balon", [1.2, -7.5, 0]),
        ...ruta("d1", [1.2, -6.4, 1.4]),
        ...ruta("a", [1.2, -3.3, -7]),
      ],
      pasos: [
        { t: 0, texto: "Tienes el balón de cierre, en tu campo: detrás de ti solo está tu portero." },
        { t: 0.7, texto: "Un rival sale a presionarte y tu ala está libre en la banda. Decide." },
      ],
      duracion: 1.25,
      fuentes: ["S3"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "pase-ala",
        texto: "Pasar al ala, que está libre",
        correcta: true,
        consecuencia:
          "El pase supera a quien te presionaba y tu ala recibe libre en la banda, ya en ventaja. Siendo el último, la pérdida es un gol en contra: el pase seguro al compañero libre era la decisión.",
        fotogramas: [
          ...ruta("balon", [1.8, -3.5, -6.6], [2.6, 0.4, -7.5]),
          ...ruta("a", [2.6, 0, -7.5]),
        ],
        pasos: [
          { t: 1.25, texto: "Pasas al ala libre…" },
          { t: 1.8, texto: "…el pase supera a quien te presionaba…" },
          { t: 2.6, texto: "…y tu ala avanza con ventaja." },
        ],
        duracion: 3.2,
      },
      {
        id: "regatear",
        texto: "Regatear al que te presiona",
        correcta: false,
        consecuencia:
          "El regate sale mal y el rival te roba: detrás de ti solo queda tu portero y el rival tira solo. Regatear siendo el último jugador de campo arriesga un gol a cambio de muy poco.",
        fotogramas: [
          ...ruta("t", [1.6, -6.9, -1.5]),
          ...ruta("d1", [1.6, -6.4, -0.4], [2, -7.4, -0.3]),
          ...ruta("balon", [1.6, -6.2, -0.6], [2, -7.8, -0.4], [2.6, -20, -1]),
        ],
        pasos: [
          { t: 1.25, texto: "Intentas regatearle…" },
          { t: 1.6, texto: "…te roba el balón…" },
          { t: 2, texto: "…y tira con solo tu portero delante." },
        ],
        duracion: 3.2,
      },
      {
        id: "pase-pivot",
        texto: "Pase largo al pívot marcado",
        correcta: false,
        consecuencia: "Tu pívot está marcado y su defensor está por delante: corta el pase y tu equipo queda descolocado. Antes de un pase largo, mira si el receptor está libre.",
        fotogramas: [
          ...ruta("balon", [2, 5, 1.4], [2.8, 2, 4]),
          ...ruta("d2", [2, 5, 1.4], [2.8, 2.4, 3.6]),
        ],
        pasos: [
          { t: 1.25, texto: "Pasas largo al pívot…" },
          { t: 2, texto: "…su defensor, que estaba por delante, lo corta…" },
          { t: 2.8, texto: "…y sale con el balón." },
        ],
        duracion: 3.4,
      },
    ],
  },
];
