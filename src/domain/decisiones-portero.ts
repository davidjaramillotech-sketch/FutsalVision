import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { Situacion } from "./decisiones";

/**
 * Lote 111: «Decide tú» de portero para las competencias que no tenían ninguna situación interactiva
 * (desplazamientos y blocaje, caídas y figuras). Cada decisión sale de la ficha del ejercicio que la practica
 * («Del primer palo al segundo en el pase cruzado», «Desviar hacia la banda» y «La cruz: tapar el tiro cercano»), y
 * la consecuencia es lo más probable, no lo único que puede pasar [P][S4]. Tu portería está en x = +20.
 */
const CANCHA = { largo: 40, ancho: 20 };

export const SITUACIONES_PORTERO: readonly Situacion[] = [
  {
    id: "decide-portero-segundo-palo",
    titulo: "Portero: el pase cruzado al segundo palo",
    fase: "defensa",
    pregunta:
      "Eres el portero. Cubrías el primer palo porque el ala rival iba a tirar desde la banda, pero acaba de pasar cruzado a su pívot, que entra solo al segundo palo. ¿Qué haces?",
    cambiaria:
      "Si el pase es raso y muy rápido y el pívot remata de primeras pegado al palo, no llegarás de pie: estira la pierna del lado lejano (apertura en X). Si tu cierre corta el pase, vuelve a tu posición base frente al balón.",
    base: {
      id: "decide-portero-segundo-palo",
      titulo: "Pase cruzado al segundo palo: ¿qué haces?",
      descripcion: "El ala rival amenaza el tiro desde la banda y tú cubres el primer palo; de pronto pasa cruzado a su pívot, que entra al segundo palo.",
      cancha: CANCHA,
      requisito: { campo: 4, porteros: 1 },
      entidades: [
        atacante("a", "A", "Ala rival con balón", "ala", [12, -7]),
        atacante("p", "P", "Pívot rival", "pivot", [12.5, 3.5]),
        defensor("d1", "A", "Tu ala", [10.8, -6.2], "ala"),
        defensor("d2", "C", "Tu cierre, un paso tarde", [11, 2.2]),
        { ...porteroDe([18.9, 0]), nombre: "Tú, portero" },
        pelota([12.4, -6.9]),
      ],
      fotogramas: [
        ...ruta("a", [1.2, 14.5, -6]),
        ...ruta("p", [1.2, 16.5, 2.4]),
        ...ruta("d1", [1.2, 13.2, -5]),
        ...ruta("d2", [1.2, 14.3, 1]),
        ...ruta("po", [1.2, 18.8, -0.9]),
        ...ruta("balon", [1.2, 14.9, -5.9], [1.45, 15.627, -2.127]),
      ],
      pasos: [
        { t: 0, texto: "El ala rival conduce por la banda: tú cierras el primer palo, mirando el balón." },
        { t: 1.2, texto: "Pasa cruzado a su pívot, que entra solo al segundo palo. Decide." },
      ],
      duracion: 1.45,
      fuentes: ["S4"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "lateral",
        texto: "Desplazarte al segundo palo con pasos laterales, de frente al balón",
        correcta: true,
        consecuencia:
          "Te mueves en cuanto sale el pase, sin cruzar los pies y de frente al balón: llegas al segundo palo en posición base cuando el pívot remata, y el tiro te da en el cuerpo. Moverte antes del pase habría dejado libre el primer palo.",
        fotogramas: [...ruta("po", [1.85, 18.8, 1]), ...ruta("balon", [1.75, 16.5, 2.4], [2, 18.55, 1.05])],
        pasos: [
          { t: 1.45, texto: "Sales en cuanto sale el pase, con pasos laterales…" },
          { t: 1.75, texto: "…llegas de frente al segundo palo cuando el pívot remata…" },
          { t: 2, texto: "…y lo paras con el cuerpo." },
        ],
        duracion: 2.6,
      },
      {
        id: "quedarse",
        texto: "Quedarte cubriendo el primer palo",
        correcta: false,
        consecuencia:
          "El primer palo ya no tiene peligro: el balón está al otro lado. El pívot recibe solo en el segundo palo y empuja a una portería que nadie cubre.",
        fotogramas: [...ruta("po", [2.2, 18.8, -0.9]), ...ruta("balon", [1.75, 16.5, 2.4], [2, 20, 1])],
        pasos: [
          { t: 1.45, texto: "Te quedas en el primer palo…" },
          { t: 1.75, texto: "…el pívot recibe solo en el segundo…" },
          { t: 2, texto: "…y marca a portería vacía." },
        ],
        duracion: 2.6,
      },
      {
        id: "salir",
        texto: "Salir a por el pívot",
        correcta: false,
        consecuencia:
          "El pívot está a dos metros del palo y remata de primeras: no te da tiempo a llegar. Al salir dejas libre el palo y el balón entra pegado a él. Salir solo sirve si llegas antes que el balón.",
        fotogramas: [...ruta("po", [1.9, 17.98, 0.5]), ...ruta("balon", [1.75, 16.5, 2.4], [2.05, 20, 1.2])],
        pasos: [
          { t: 1.45, texto: "Sales a por el pívot…" },
          { t: 1.75, texto: "…él remata de primeras antes de que llegues…" },
          { t: 2.05, texto: "…y entra pegado al palo que has dejado." },
        ],
        duracion: 2.6,
      },
    ],
  },
  {
    id: "decide-portero-rechace",
    titulo: "Portero: un tiro fuerte que no puedes atrapar",
    fase: "defensa",
    pregunta:
      "Eres el portero. Te llega un tiro fuerte y raso, a un lado, desde la frontal, y otro atacante corre hacia el centro del área por si hay rechace. No puedes atraparlo con seguridad. ¿Qué haces?",
    cambiaria:
      "Si el tiro llega flojo o a tu cuerpo, atrápalo: un blocaje seguro es mejor que un desvío. Si no hay ningún atacante cerca para el rechace, desviarlo a córner también vale, pero no al centro.",
    base: {
      id: "decide-portero-rechace",
      titulo: "Tiro fuerte con un segundo atacante: ¿qué haces?",
      descripcion: "El tirador remata fuerte desde la frontal; otro atacante corre hacia el centro del área buscando el rechace.",
      cancha: CANCHA,
      requisito: { campo: 4, porteros: 1 },
      entidades: [
        atacante("a", "T", "Tirador rival", "ala", [9.5, -1]),
        atacante("p", "P", "Segundo atacante", "pivot", [11, 3.5]),
        defensor("d1", "C", "Tu cierre, tarde", [12, -1.8]),
        defensor("d2", "A", "Tu ala, persiguiendo", [12.5, 4.2], "ala"),
        { ...porteroDe([18.6, -0.2]), nombre: "Tú, portero" },
        pelota([10, -1]),
      ],
      fotogramas: [
        ...ruta("a", [0.85, 10.2, -0.9]),
        ...ruta("p", [1.3, 14.2, 2]),
        ...ruta("d1", [0.85, 11.6, -1.6]),
        ...ruta("d2", [1.3, 14.8, 3.6]),
        ...ruta("po", [1.3, 18.7, 0.3]),
        ...ruta("balon", [0.85, 10.2, -0.9], [1.3, 17.58, 0.72]),
      ],
      pasos: [
        { t: 0, texto: "El tirador recibe en la frontal y se prepara para rematar." },
        { t: 0.85, texto: "Remata fuerte y raso, a un lado, y otro atacante corre al centro del área por si hay rechace. No puedes atraparlo con seguridad. Decide." },
      ],
      duracion: 1.3,
      fuentes: ["S4"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "banda",
        texto: "Desviarlo hacia la banda",
        correcta: true,
        consecuencia:
          "Desvías el balón hacia un lado, lejos del centro: el segundo atacante no llega y no hay segundo remate. Te levantas enseguida en posición base por si vuelve.",
        fotogramas: [...ruta("po", [1.65, 18.6, 0.6]), ...ruta("p", [1.85, 14.8, 1.6]), ...ruta("balon", [1.35, 18.4, 0.95], [2, 15.5, 9.5])],
        pasos: [
          { t: 1.3, texto: "Llegas con la mano y lo desvías hacia la banda…" },
          { t: 1.65, texto: "…lejos del segundo atacante…" },
          { t: 2, texto: "…y ya no hay rechace que rematar." },
        ],
        duracion: 2.65,
      },
      {
        id: "atrapar",
        texto: "Intentar atraparlo igualmente",
        correcta: false,
        consecuencia:
          "El tiro es demasiado fuerte para blocarlo: se te escapa de las manos y queda suelto delante de la portería. El segundo atacante llega antes que tú y remata el rechace.",
        fotogramas: [
          ...ruta("po", [1.75, 18.6, 0.6]),
          ...ruta("p", [1.75, 14.7, 1.9]),
          ...ruta("balon", [1.35, 18.4, 0.95], [1.7, 15, 1.6], [2.05, 20, -0.9]),
        ],
        pasos: [
          { t: 1.3, texto: "Intentas atraparlo…" },
          { t: 1.55, texto: "…se te escapa y queda suelto delante…" },
          { t: 2.05, texto: "…y el segundo atacante remata el rechace." },
        ],
        duracion: 2.65,
      },
      {
        id: "centro",
        texto: "Despejarlo de puños hacia delante",
        correcta: false,
        consecuencia:
          "El despeje sale hacia el centro, justo la zona más peligrosa: le cae al tirador, que remata otra vez mientras tú te recolocas.",
        fotogramas: [
          ...ruta("po", [1.85, 18.7, 0.3]),
          ...ruta("a", [1.75, 11.2, -0.6]),
          ...ruta("balon", [1.35, 18.4, 0.95], [1.75, 12, -0.3], [2.45, 20, 1.2]),
        ],
        pasos: [
          { t: 1.3, texto: "Despejas hacia delante…" },
          { t: 1.75, texto: "…el balón cae en el centro, al tirador…" },
          { t: 2.45, texto: "…que remata de nuevo." },
        ],
        duracion: 3.05,
      },
    ],
  },
  {
    id: "decide-portero-cruz",
    titulo: "Portero: remate de primeras desde muy cerca",
    fase: "defensa",
    pregunta:
      "Eres el portero. El ala rival llega a la línea de fondo y pasa atrás; un atacante remata de primeras a unos cuatro metros de ti. No hay tiempo para estirarte. ¿Qué haces?",
    cambiaria:
      "Si el atacante controla en vez de rematar y el balón se le separa del pie, sí puedes salir a por él. Si el remate llega raso junto al palo, la figura es la apertura en X, no la cruz.",
    base: {
      id: "decide-portero-cruz",
      titulo: "Remate de primeras desde cerca: ¿qué haces?",
      descripcion: "El ala rival pasa atrás desde la línea de fondo y un atacante remata de primeras a unos cuatro metros del portero.",
      cancha: CANCHA,
      requisito: { campo: 4, porteros: 1 },
      entidades: [
        atacante("a", "A", "Ala rival", "ala", [15.5, -7.5]),
        atacante("r", "R", "Rematador rival", "pivot", [12, -0.5]),
        defensor("d1", "A", "Tu ala", [14.2, -7.4], "ala"),
        defensor("d2", "C", "Tu cierre, tarde", [11.2, 1.4]),
        { ...porteroDe([18.9, -0.3]), nombre: "Tú, portero" },
        pelota([15.8, -7.3]),
      ],
      fotogramas: [
        ...ruta("a", [0.7, 17.4, -6.4]),
        ...ruta("d1", [0.7, 16.1, -6.6]),
        ...ruta("r", [1.25, 15.6, -1.2]),
        ...ruta("d2", [1.25, 14.2, 0.4]),
        ...ruta("po", [0.7, 18.9, -0.9], [1.25, 18.8, -0.7]),
        ...ruta("balon", [0.7, 17.6, -6.2], [1.25, 15.6, -1.4]),
      ],
      pasos: [
        { t: 0, texto: "El ala rival llega a la línea de fondo: tú cierras el primer palo." },
        { t: 0.7, texto: "Pasa atrás y un atacante va a rematar de primeras, a unos cuatro metros. Decide." },
      ],
      duracion: 1.25,
      fuentes: ["S4"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "cruz",
        texto: "Bajar a la cruz en el momento del golpeo",
        correcta: true,
        consecuencia:
          "Esperas de frente al balón y bajas a la cruz justo cuando golpea: tronco recto, brazos abiertos y el hueco entre las piernas cerrado. Ocupas tanta portería que el remate te da en el cuerpo. Después, te levantas enseguida.",
        fotogramas: [...ruta("po", [1.4, 18.75, -0.75]), ...ruta("balon", [1.5, 18.45, -0.8])],
        pasos: [
          { t: 1.25, texto: "Esperas de frente y bajas a la cruz justo al golpeo…" },
          { t: 1.5, texto: "…ocupas la portería y el remate te da en el cuerpo." },
        ],
        duracion: 2.2,
      },
      {
        id: "estirada",
        texto: "Estirarte hacia un lado",
        correcta: false,
        consecuencia:
          "Desde tan cerca no hay tiempo de adivinar: te lanzas a un lado antes del golpeo y el rematador lo pone en el otro. A cuatro metros, hacerse grande y esperar ocupa más portería que una estirada.",
        fotogramas: [...ruta("po", [1.55, 18.9, 0.6]), ...ruta("balon", [1.55, 20, -1])],
        pasos: [
          { t: 1.25, texto: "Te lanzas hacia un lado…" },
          { t: 1.55, texto: "…y el remate va al otro." },
        ],
        duracion: 2.2,
      },
      {
        id: "salir",
        texto: "Salir corriendo a sus pies",
        correcta: false,
        consecuencia:
          "Remata de primeras: no hay balón que disputar. Te pilla corriendo hacia él, sin poder bajar ni cerrarte, y el balón pasa a tu lado. Salir sirve cuando el balón se separa del pie, no ante un remate de primeras.",
        fotogramas: [...ruta("po", [1.45, 17.7, -0.9]), ...ruta("balon", [1.6, 20, 1.1])],
        pasos: [
          { t: 1.25, texto: "Sales a sus pies…" },
          { t: 1.45, texto: "…te pilla en carrera, sin bajar…" },
          { t: 1.6, texto: "…y el remate pasa a tu lado." },
        ],
        duracion: 2.2,
      },
    ],
  },
];
