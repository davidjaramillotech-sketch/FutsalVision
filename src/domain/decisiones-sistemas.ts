import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { Situacion } from "./decisiones";

/**
 * «Decide tú» del lote 13: el pívot que recibe de espaldas con el defensor pegado. Como todas, las
 * consecuencias muestran lo MÁS PROBABLE en esa situación, no lo único posible. Práctica de campo [P];
 * contexto en la sesión «3-1 system: role of the pivot» del FIFA Training Centre (S31).
 */

const CANCHA = { largo: 40, ancho: 20 };

export const SITUACIONES_SISTEMAS: readonly Situacion[] = [
  {
    id: "decide-pivot",
    titulo: "Pívot de espaldas",
    fase: "ataque",
    pregunta: "Recibes de espaldas con el defensor pegado a tu cuerpo y tu cierre llega desde atrás. ¿Qué haces?",
    cambiaria: "Si nadie llega a apoyarte y el defensor se queda en un lado, gira hacia el otro.",
    base: {
      id: "decide-pivot",
      titulo: "Pívot de espaldas: ¿qué haces?",
      descripcion: "Has recibido el pase del cierre con el defensor encima y el cierre subiendo detrás.",
      cancha: CANCHA,
      requisito: { campo: 5, porteros: 1 },
      entidades: [
        atacante("c", "C", "Cierre", "cierre", [-1, 0.5]),
        atacante("p", "P", "Tú, pívot", "pivot", [10.4, 1.5]),
        atacante("i", "I", "Ala", "ala", [6, -7]),
        defensor("d1", "1", "Primer defensor", [2, -2.2]),
        defensor("d4", "4", "Tu defensor", [11.9, 1.2], "pivot"),
        porteroDe([19.2, 0]),
        pelota([-0.2, 0.5]),
      ],
      fotogramas: [
        ...ruta("c", [1.8, 3, 0.6]),
        ...ruta("p", [1.8, 10.4, 1.5]),
        ...ruta("d1", [1.8, 4, -0.5]),
        ...ruta("d4", [1.8, 11.9, 1.2]),
        ...ruta("balon", [0.3, -0.2, 0.5], [1.2, 10.1, 1.5], [1.8, 10.25, 1.5]),
      ],
      pasos: [
        { t: 0, texto: "El cierre te pasa y tú esperas de espaldas." },
        { t: 1.2, texto: "Recibes con el defensor pegado y tu cierre subiendo. Decide." },
      ],
      duracion: 1.8,
      fuentes: ["S31"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "girar",
        texto: "Girar de golpe",
        correcta: false,
        consecuencia: "Giras antes de proteger el balón y tu defensor, que está pegado, se lo lleva: pierdes la posesión y la defensa sale al contraataque.",
        fotogramas: [
          ...ruta("p", [2.4, 10.6, 3]),
          ...ruta("d4", [2.2, 11.3, 2]),
          ...ruta("balon", [2.4, 11.5, 1.6], [3.4, 4.4, -0.7]),
          ...ruta("d1", [3.4, 4.5, -0.8]),
        ],
        pasos: [
          { t: 1.9, texto: "Giras sin proteger el balón…" },
          { t: 2.4, texto: "…y el defensor te lo quita." },
          { t: 3.4, texto: "Sale rápido hacia su compañero y la defensa contraataca." },
        ],
        duracion: 4.2,
      },
      {
        id: "descargar",
        texto: "Proteger y descargar al cierre que llega",
        correcta: true,
        consecuencia: "Proteges con el cuerpo y descargas de cara al cierre, que llega con la defensa hundida y tira con ventaja.",
        fotogramas: [
          ...ruta("c", [2.6, 7.6, 0.4]),
          ...ruta("d4", [3, 11.6, 2.2]),
          ...ruta("po", [3.4, 19.2, 0.8]),
          ...ruta("balon", [2.2, 10.25, 1.5], [2.7, 7.7, 0.4], [2.8, 7.7, 0.4], [3.5, 20, -1]),
        ],
        pasos: [
          { t: 1.9, texto: "Proteges con el cuerpo y esperas a tu compañero." },
          { t: 2.6, texto: "Descargas de cara al cierre que llega." },
          { t: 3.5, texto: "Tiro a puerta con la defensa de espaldas a la portería." },
        ],
        duracion: 4.4,
      },
      {
        id: "tirar-espaldas",
        texto: "Tirar de espaldas",
        correcta: false,
        consecuencia: "Con el defensor justo detrás, el tiro sale sin ángulo ni fuerza y lo bloquea: el balón queda suelto y sin nadie cerca de tu equipo.",
        fotogramas: [
          ...ruta("d4", [2.4, 11.9, 1.3]),
          ...ruta("balon", [2.2, 10.25, 1.5], [2.45, 11.8, 1.3], [3.4, 12.8, 4.2]),
        ],
        pasos: [
          { t: 1.9, texto: "Tiras sin girar, de espaldas a la portería…" },
          { t: 2.45, texto: "…y el defensor lo bloquea." },
        ],
        duracion: 4.2,
      },
    ],
  },
];
