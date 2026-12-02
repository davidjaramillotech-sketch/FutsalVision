import type { NivelEvidencia } from "./types";

export type TipoConcepto = "regla" | "posicion" | "tactica" | "tecnica" | "fisico";

export interface Concepto {
  id: string;
  tipo: TipoConcepto;
  titulo: string;
  resumen: string;
  detalle: string;
  escenaId?: string;
  fuentes: string[];
  nivelEvidencia: NivelEvidencia;
}

export const NOMBRE_TIPO: Record<TipoConcepto, string> = {
  regla: "Reglas de juego",
  posicion: "Posiciones",
  tactica: "Táctica",
  tecnica: "Técnica",
  fisico: "Preparación física",
};

/**
 * Conceptos de futsal. Las reglas proceden de las Reglas de Juego de Futsal 2026-27 de la FIFA (S24, en vigor desde
 * el 22 de octubre de 2026; comprobadas apartado a apartado el 2026-12-02) y la táctica
 * del manual de entrenamiento FIFA (S3, S4), parafraseados. Lo que no tiene
 * fuente se marca como práctica de campo.
 */
export const CONCEPTOS: Concepto[] = [
  {
    id: "cancha",
    tipo: "regla",
    titulo: "La cancha",
    resumen: "Entre 25 y 42 metros de largo y entre 16 y 25 de ancho.",
    detalle:
      "En partidos internacionales mide de 38 a 42 metros de largo y de 20 a 25 de ancho, y cada competición puede fijar la medida exacta dentro de esos límites. La cancha táctica de la app usa 40 × 20 metros, dentro de ese rango.",
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
  {
    id: "jugadores",
    tipo: "regla",
    titulo: "Cinco por equipo",
    resumen: "Cada equipo juega con un máximo de cinco jugadores, uno de ellos portero.",
    detalle:
      "Los cambios son ilimitados y se hacen sin parar el juego. Un partido no empieza ni continúa si un equipo tiene menos de tres jugadores (sin contar las reducciones numéricas de dos minutos por una expulsión).",
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
  {
    id: "tiempo",
    tipo: "regla",
    titulo: "Dos tiempos de 20 minutos",
    resumen: "El reloj se para cuando el balón no está en juego.",
    detalle:
      "Según el reglamento de la FIFA son dos tiempos iguales de 20 minutos de juego efectivo, así que un partido dura bastante más de 40 minutos de reloj. Las competiciones pueden reducirlos, y muchas ligas de base y aficionadas usan otros formatos.",
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
  {
    id: "cuatro-segundos",
    tipo: "regla",
    titulo: "Los cuatro segundos del portero",
    resumen: "El portero no puede controlar el balón más de cuatro segundos en su propia mitad.",
    detalle:
      "Por eso el portero necesita decidir rápido y jugar bien con los pies. Hay además restricciones para volver a tocar el balón tras soltarlo.",
    fuentes: ["S24", "S4"],
    nivelEvidencia: "E",
  },
  {
    id: "faltas-acumuladas",
    tipo: "regla",
    titulo: "Faltas acumuladas",
    resumen: "Desde la sexta falta acumulada de un equipo en un tiempo, el rival lanza un tiro libre directo sin barrera.",
    detalle:
      "Se acumulan las faltas castigadas con tiro libre directo, por equipo y por tiempo. A partir de la sexta, el tiro se lanza sin barrera, desde la marca de 10 metros (el segundo punto penal), y quien lo lanza debe intentar marcar. Si la falta ocurrió entre la línea de fondo y una línea imaginaria a 10 metros de ella, puede lanzarse también desde el lugar de la falta. Por eso defender sin hacer falta es parte de la táctica.",
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
  {
    id: "balon",
    tipo: "regla",
    titulo: "El balón",
    resumen: "Más pequeño y con menos bote que el de fútbol.",
    detalle: "Tiene entre 62 y 64 centímetros de circunferencia y pesa entre 400 y 440 gramos. Al soltarlo desde 2 metros no puede botar menos de 50 ni más de 65 centímetros: bota poco, lo que favorece el juego raso y el control con la suela.",
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
  {
    id: "posiciones",
    tipo: "posicion",
    titulo: "Portero, cierre, alas y pívot",
    resumen: "Cuatro papeles que se intercambian durante el juego.",
    detalle:
      "El cierre es el último jugador de campo y organiza la salida. Las alas ocupan las bandas y dan amplitud. El pívot es la referencia más adelantada, a menudo de espaldas a la portería. El portero defiende la portería y participa con los pies.",
    fuentes: ["S3", "S4"],
    nivelEvidencia: "P",
  },
  {
    id: "sistemas",
    tipo: "tactica",
    titulo: "Sistemas 3-1, 4-0 y 2-2",
    resumen: "Formas de repartir a los cuatro jugadores de campo.",
    detalle:
      "El 3-1 juega con un pívot adelantado. El 4-0 no tiene referencia fija y se basa en la movilidad. El 2-2 reparte dos atrás y dos delante. Los equipos pasan de uno a otro durante el partido. No hay evidencia de que un sistema sea mejor que otro: depende de los jugadores y del rival.",
    escenaId: "rotacion-40",
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "pared",
    tipo: "tactica",
    titulo: "Pared",
    resumen: "Pasar y moverse para recibir la devolución por delante del defensor.",
    detalle: "También se llama uno-dos. Funciona si quien pasa acelera nada más soltar el balón y quien devuelve juega a un toque y al espacio.",
    escenaId: "pared",
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "paralela-diagonal",
    tipo: "tactica",
    titulo: "Paralela y diagonal",
    resumen: "Dos desmarques: uno pegado a la banda y otro cortando hacia el centro.",
    detalle: "La paralela estira a la defensa a lo largo de la banda. La diagonal ataca el espacio interior. Combinadas, obligan a los defensores a elegir a quién seguir.",
    escenaId: "paralela-diagonal",
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "cobertura",
    tipo: "tactica",
    titulo: "Cobertura",
    resumen: "Un defensor presiona al balón y otro protege su espalda.",
    detalle: "El que cubre se coloca en diagonal por detrás del que presiona. Si este es superado, el que cubre sale al balón y el superado vuelve a cubrir; a ese intercambio se le llama permuta.",
    escenaId: "cobertura-2v2",
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "portero-jugador",
    tipo: "tactica",
    titulo: "Portero-jugador",
    resumen: "Atacar con cinco jugadores de campo, adelantando al portero.",
    detalle: "Da superioridad numérica en ataque, pero deja la portería vacía si se pierde el balón. Se considera un recurso de riesgo.",
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "suela",
    tipo: "tecnica",
    titulo: "Control con la suela",
    resumen: "El gesto más característico del fútbol sala.",
    detalle: "Pisar el balón permite pararlo en seco, protegerlo y cambiar de dirección en poco espacio. Se entrena con ambas piernas.",
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "esfuerzo-intermitente",
    tipo: "fisico",
    titulo: "Un deporte de esfuerzos cortos",
    resumen: "El juego alterna acciones muy intensas con pausas breves.",
    detalle:
      "Las revisiones describen el futsal como intermitente y de alta intensidad. Por eso las sesiones de la app usan esfuerzos cortos con descanso, en lugar de carrera continua larga.",
    fuentes: ["S6"],
    nivelEvidencia: "E",
  },
  {
    id: "lesiones",
    tipo: "fisico",
    titulo: "Qué se sabe sobre prevenir lesiones",
    resumen: "Calentar y fortalecer es razonable, pero la evidencia en futsal es limitada.",
    detalle:
      "Las lesiones de futsal afectan sobre todo a las piernas, con el tobillo entre las zonas más citadas. Los programas de ejercicio mejoran fuerza y potencia, pero muy pocos estudios han medido si reducen lesiones en futsal, y la certeza es muy baja. La app no promete prevenir lesiones.",
    fuentes: ["S10", "S17"],
    nivelEvidencia: "E",
  },
];
