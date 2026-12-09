import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import type { Escena } from "./escenas";

/**
 * Jugadas de sistemas (lote 13): el pívot que protege, gira y tira con cobertura atrás (3-1) y vaciar el centro
 * contra un marcaje al hombre (4-0). Inspiradas en las sesiones «3-1 system: role of the pivot» y «4-0
 * system: creating space in behind» del FIFA Training Centre (S31 y S32), leídas completas; el dibujo es propio
 * y muestra UNA forma de resolver la situación. Práctica de campo [P].
 */

const CANCHA = { largo: 40, ancho: 20 };

export const ESCENAS_SISTEMAS: Escena[] = [
  {
    id: "pivot-girar-y-tirar",
    titulo: "Pívot: proteger, girar y tirar",
    descripcion: "El pívot recibe de espaldas con el defensor pegado, lo protege con el cuerpo, gira hacia fuera y tira mientras el cierre cubre atrás.",
    cancha: CANCHA,
    requisito: { campo: 5, porteros: 1 },
    entidades: [
      atacante("c", "C", "Cierre", "cierre", [0, 0.5]),
      atacante("p", "P", "Pívot", "pivot", [10.4, 1.5]),
      atacante("i", "I", "Ala", "ala", [6, -7]),
      defensor("d1", "1", "Primer defensor", [2, -2.2]),
      defensor("d4", "4", "Defensor del pívot", [11.9, 1.2], "pivot"),
      porteroDe([19.2, 0]),
      pelota([0.8, 0.5]),
    ],
    fotogramas: [
      ...ruta("c", [1.3, 1.5, 0.5], [2.8, 3.5, 0]),
      ...ruta("p", [1.3, 10.4, 1.5], [2.5, 11.1, 3.3]),
      ...ruta("d1", [1.3, 3.2, -1.4], [2.8, 4.6, -1]),
      ...ruta("d4", [1.3, 11.9, 1.2], [2.5, 12.2, 1.7]),
      ...ruta("po", [3, 19.2, 0.1], [3.6, 19.2, 0.9]),
      ...ruta("balon", [0.3, 0.8, 0.5], [1.3, 10.1, 1.5], [1.4, 10.1, 1.5], [2.5, 11.0, 3.3], [2.9, 11.1, 3.3], [3.5, 20, -1]),
    ],
    pasos: [
      { t: 0, texto: "El cierre pasa al pívot, que espera de espaldas con el defensor pegado." },
      { t: 1.4, texto: "El pívot protege el balón con el cuerpo y no se deja robar." },
      { t: 2.5, texto: "Gira hacia fuera, por el lado donde el defensor no puede cerrar. El cierre se coloca atrás por si se pierde." },
      { t: 2.9, texto: "Tiro cruzado a la media vuelta." },
    ],
    duracion: 4.4,
    fuentes: ["S31"],
    nivelEvidencia: "P",
  },
  {
    id: "marcaje-vaciar-y-entrar",
    titulo: "Contra marcaje al hombre: vaciar el centro y entrar",
    descripcion: "El atacante central se abre y arrastra a su marca; el ala contraria corta en diagonal al espacio que deja y remata de primera.",
    cancha: CANCHA,
    requisito: { campo: 6, porteros: 1 },
    entidades: [
      atacante("a", "A", "Con balón", "cierre", [0, 6.5]),
      atacante("b", "B", "Central", "pivot", [6.5, 0]),
      atacante("c", "C", "Ala contraria", "ala", [3, -6.5]),
      defensor("da", "1", "Marca de A", [1.4, 7.7]),
      defensor("db", "2", "Marca de B", [7.8, 0.9], "pivot"),
      defensor("dc", "3", "Marca de C", [3.9, -7.9]),
      porteroDe([19.2, 0]),
      pelota([0.6, 6.5]),
    ],
    fotogramas: [
      ...ruta("a", [1.6, 0, 6.5], [2.4, 3.6, 4.6]),
      ...ruta("b", [1.6, 8.5, -5.5]),
      ...ruta("c", [1.4, 4, -6.5], [2.4, 10.3, -0.6]),
      ...ruta("da", [1.6, 1.8, 7.3], [2.4, 4.6, 5.7]),
      ...ruta("db", [1.6, 9.4, -4.5]),
      ...ruta("dc", [1.4, 4.9, -7.3], [2.4, 9.1, -2.7]),
      ...ruta("po", [2.6, 19.2, 0.1], [3.4, 19.2, -0.8]),
      ...ruta("balon", [1.6, 0.7, 6.5], [1.7, 0.7, 6.5], [2.4, 10.3, -0.6], [2.5, 10.3, -0.6], [3.2, 20, 1.1]),
    ],
    pasos: [
      { t: 0, texto: "Marcaje al hombre: cada atacante lleva un defensor pegado." },
      { t: 1.6, texto: "El central se abre a la banda y arrastra a su marca: el centro queda vacío." },
      { t: 1.7, texto: "El ala contraria corta en diagonal hacia ese espacio; el pase va al hueco, no a los pies." },
      { t: 2.5, texto: "Remate de primera, antes de que su marca se recomponga." },
    ],
    duracion: 4.2,
    fuentes: ["S32"],
    nivelEvidencia: "P",
  },
  {
    // Lote 75: cambio de sistema durante la jugada. Simulación didáctica inspirada en el 4-0 con desmarque vertical
    // hacia atrás que describe FIFA (S69); no reconstruye ningún partido.
    id: "pivot-baja-y-ruptura",
    titulo: "Del 3-1 al 4-0: el pívot baja y el ala ataca su espacio",
    descripcion: "Simulación didáctica, no la recreación de un partido: el pívot baja a recibir, su defensor le sigue y el ala contraria ataca la zona que queda vacía.",
    cancha: CANCHA,
    requisito: { campo: 8, porteros: 1 },
    entidades: [
      atacante("c", "C", "Cierre", "cierre", [-2, 0]),
      atacante("a1", "A", "Ala", "ala", [4, -6.5]),
      atacante("a2", "B", "Ala contraria", "ala", [3, 8]),
      atacante("p", "P", "Pívot", "pivot", [13, 0.5]),
      defensor("dc", "1", "Defensor del cierre", [0.5, -1.6]),
      defensor("d1", "2", "Defensor del ala", [6, -5.2], "ala"),
      defensor("d2", "3", "Defensor del ala contraria", [6, 5], "ala"),
      defensor("dp", "4", "Defensor del pívot", [14.4, 0.3]),
      porteroDe([19.2, 0]),
      pelota([-1.6, 0]),
    ],
    fotogramas: [
      ...ruta("c", [1.2, -1, 0]),
      ...ruta("balon", [1.2, -0.6, 0], [2.4, -0.6, 0], [2.9, 7.6, 0.95], [3.1, 7.6, 0.95], [3.5, 13.2, 3], [3.8, 13.4, 2.9], [4.3, 20, -0.9]),
      ...ruta("p", [1.2, 13, 0.5], [2.4, 8, 1]),
      ...ruta("dp", [1.2, 14.4, 0.3], [2.4, 9.3, 0.6]),
      ...ruta("a2", [1.6, 3, 8], [2.6, 9, 7], [3.4, 13.5, 3]),
      ...ruta("d2", [2.6, 6, 5], [3.4, 11.6, 4.6]),
      ...ruta("po", [3.8, 18.9, 1.2]),
    ],
    pasos: [
      { t: 0, texto: "Ataque en 3-1: el pívot está fijado por su defensor." },
      { t: 1.2, texto: "El pívot baja a recibir y su defensor le sigue: por un momento el equipo está en 4-0." },
      { t: 1.6, texto: "El ala contraria ve vacía la zona del pívot y la ataca en diagonal." },
      { t: 2.4, texto: "El cierre pasa al pívot, que juega de primeras al espacio." },
      { t: 3.5, texto: "El ala recibe sola de cara a la portería y tira." },
    ],
    duracion: 4.8,
    fuentes: ["S69", "S3"],
    nivelEvidencia: "P",
  },
];
