import type { NivelEvidencia } from "./types";

export type TipoConcepto = "regla" | "posicion" | "tactica" | "tecnica" | "fisico";

export interface Concepto {
  id: string;
  tipo: TipoConcepto;
  titulo: string;
  resumen: string;
  detalle: string;
  escenaId?: string;
  /** Lote 111: lecciones donde se aprende y ejercicios donde se practica (ids existentes; lo vigilan las pruebas). */
  lecciones?: string[];
  ejercicios?: string[];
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
  {
    id: "sistema-variante-disposicion",
    tipo: "tactica",
    titulo: "Sistema, variante y disposición",
    resumen: "Un sistema es la forma estable de repartir a los jugadores; una variante cambia cómo funciona; una disposición es solo el dibujo de un momento.",
    detalle:
      "El 3-1, el 4-0 y el 2-2 son sistemas: reparten a los cuatro jugadores de campo y dan a cada uno una función. Una variante mantiene el sistema pero cambia cómo funciona, como un 3-1 con el pívot que baja a recibir o un 4-0 con un falso pívot que entra unos segundos. Una disposición es el dibujo de un instante: el rombo o 1-2-1 es el 3-1 visto desde arriba, no otro sistema. Los informes técnicos no escriben siempre igual: algunos cuentan al portero (1-4-0 es el 4-0) y otros describen la defensa (1-3: uno adelantado y tres atrás). Durante una misma posesión un equipo puede pasar por varias disposiciones sin cambiar de sistema.",
    escenaId: "sistema-31",
    fuentes: ["S3", "S64"],
    nivelEvidencia: "P",
  },
  {
    id: "individual-zonal-mixta",
    tipo: "tactica",
    titulo: "Defensa individual, zonal y mixta",
    resumen: "Individual: cada uno sigue a un rival. Zonal: cada uno protege un espacio. Mixta: combina las dos según la zona o el rival.",
    detalle:
      "En la defensa individual cada defensor sigue a su rival, con ayudas y coberturas; es la más habitual en el fútbol sala de alto nivel y exige comunicar los cambios de marca. En la zonal cada uno defiende un espacio y toma al rival que entra en él; ahorra carreras y protege el centro, pero deja huecos si el balón circula rápido. La mixta combina las dos: por ejemplo, individual cerca del balón y zona lejos de él, o un jugador pegado a un pívot peligroso y el resto en zona. Contra la individual funcionan los cortes y bloqueos que obligan a pasarse las marcas; contra la zonal, mover rápido el balón y atacar el hueco entre dos defensores. El análisis de FIFA del Mundial 2021 advierte de que pasarse las marcas en plena presión abre huecos.",
    escenaId: "cobertura-2v2",
    fuentes: ["S3", "S61", "S65"],
    nivelEvidencia: "P",
  },
  {
    id: "alturas-defensa",
    tipo: "tactica",
    titulo: "Presión alta, media y bloque bajo",
    resumen: "La altura de la defensa decide dónde se quiere robar: arriba, en el medio campo o cerca de la propia área.",
    detalle:
      "Con presión alta se defiende cerca de la portería rival para robar donde el gol queda cerca; exige saltar todos a la vez y deja espacio a la espalda. Con presión media se espera en el medio campo, se cierran los pases por dentro y se salta a una señal (un pase lento, un control de espaldas). Con bloque bajo se protege la propia área y el centro, se cede el balón y se busca la contra; resiste mejor el cansancio y el portero-jugador, pero concede tiros. Muchos equipos cambian de altura durante el partido según el marcador, el cansancio o el rival. Pasar de presión alta a repliegue exige una señal clara: si uno presiona y otro repliega, el equipo se parte.",
    escenaId: "presion-alta",
    fuentes: ["S3", "S65"],
    nivelEvidencia: "P",
  },
  {
    id: "cambios-de-organizacion",
    tipo: "tactica",
    titulo: "Cambiar de organización durante la jugada",
    resumen: "Los equipos pasan de un sistema a otro, del ataque a la contra o de presionar a replegar según señales del juego, no de forma automática.",
    detalle:
      "Cada cambio necesita una señal, alguien que lo inicie y equilibrio detrás del balón. Del 3-1 al 4-0: el pívot baja a apoyar y un compañero ataca el espacio que deja. Del 4-0 al 3-1: quien corta hacia dentro se queda arriba como pívot. Del ataque posicional a la contra: al robar, el primero en ver el espacio ataca y dos acompañan por los lados. De presión alta a repliegue: si la presión se supera, todos vuelven por dentro protegiendo primero el centro. De individual a zonal: cerca del área, para no persecución larga. Del ataque normal al portero-jugador, y vuelta: con el balón asegurado, nunca en mitad de una pérdida. La respuesta del rival puede anular el cambio, por eso ninguno es automático.",
    escenaId: "rotacion-40",
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "superioridades-reglamento",
    tipo: "regla",
    titulo: "Superioridades e inferioridades: qué permite el reglamento",
    resumen: "El 5 contra 4 con portero-jugador es reglamentario; las inferioridades por expulsión duran hasta que pasan dos minutos o hasta que el rival marca.",
    detalle:
      "El portero puede salir de su área y jugar en todo el campo, y un jugador de campo puede hacer de portero-jugador con camiseta de portero: así un equipo ataca cinco contra cuatro. En su propia mitad, el portero tiene restricciones de tiempo (cuatro segundos con el balón controlado) y de cuándo puede volver a tocarlo; conviene revisarlas en el reglamento. Si expulsan a un jugador, su equipo juega con uno menos; puede completarse cuando pasan dos minutos o antes si el rival, que tiene más jugadores, marca. Las superioridades también aparecen sin expulsiones: un 4 contra 3 o un 3 contra 2 en una contra duran solo unos segundos, hasta que el rival repliega.",
    escenaId: "portero-jugador-5v4",
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
  // ── Lote 111: conceptos que faltaban (la permuta no: ya la explica «Cobertura») ──
  {
    id: "bloqueo-pantalla",
    tipo: "tactica",
    titulo: "Bloqueo o pantalla",
    resumen: "Un atacante se coloca quieto en el camino del defensor de un compañero para que este quede libre.",
    detalle:
      "Quien bloquea llega antes, se planta y no se mueve en el contacto: sin empujar ni agarrar. Moverse para chocar con el defensor es falta. El compañero sale pegado a la pantalla en el momento justo, por ejemplo al sacar de banda o de esquina. Es especialmente útil contra la defensa individual, porque obliga a los defensores a chocar, a pasarse las marcas o a dejar a alguien libre. Para defenderlo, los defensores se avisan y cambian de marca en el cruce.",
    escenaId: "banda-pantalla",
    lecciones: ["corner-ensayado", "marcaje-al-hombre"],
    ejercicios: ["jue-banda-pantalla", "def-cambio-marca"],
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "figuras-portero",
    tipo: "tecnica",
    titulo: "Las figuras del portero",
    resumen: "Cada tipo de tiro tiene su gesto: blocar, desviar, la cruz, la apertura en X y la caída lateral.",
    detalle:
      "Todo empieza en la posición base: rodillas flexionadas, peso adelante y manos por delante. Si puedes atrapar con seguridad, blocas con las manos detrás del balón. Si no, lo desvías hacia la banda, nunca al centro. Ante un tiro cercano, la cruz (tronco recto, una rodilla cerca del suelo, brazos abiertos y el hueco entre las piernas cerrado) hace el cuerpo grande. Ante un tiro raso junto al poste, la apertura en X o split desliza una pierna por el suelo. Para los balones a un lado, la caída lateral apoya muslo, cadera y costado, en ese orden. Elegir la figura es leer el tiro: distancia, altura y lado.",
    lecciones: ["portero-blocar-desviar", "portero-uno-contra-uno"],
    ejercicios: ["por-cruz", "por-apertura-x", "por-desvio-banda", "por-caidas"],
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },
];

/**
 * Lote 111: relaciones de los conceptos que ya existían con las lecciones y los ejercicios que los trabajan. Aparte,
 * para no tocar cada registro; los ids los comprueba `conceptos-relaciones.test.ts`.
 */
const RELACIONES: Readonly<Record<string, Pick<Concepto, "lecciones" | "ejercicios">>> = {
  tiempo: { lecciones: ["gestionar-el-final"] },
  "cuatro-segundos": { lecciones: ["saques-cuatro-segundos", "portero-pies-y-reloj"], ejercicios: ["bp-banda-cuatro-segundos", "por-pies-pared"] },
  "faltas-acumuladas": { lecciones: ["faltas-acumuladas", "gestionar-el-final"] },
  balon: { lecciones: ["la-suela"] },
  posiciones: { lecciones: ["sistemas-juego", "jugar-con-pivot"] },
  sistemas: { lecciones: ["sistemas-juego"], ejercicios: ["tac-rotacion-40", "rot-22-sin-oposicion"] },
  pared: { lecciones: ["la-pared"], ejercicios: ["tac-pared", "hab-paredes-movimiento"] },
  "paralela-diagonal": { lecciones: ["paralela-y-diagonal"], ejercicios: ["tac-paralela-diagonal"] },
  cobertura: { lecciones: ["presionar-y-cubrir"], ejercicios: ["tac-cobertura", "def-cambio-marca"] },
  "portero-jugador": { lecciones: ["portero-jugador"], ejercicios: ["jue-portero-jugador"] },
  suela: { lecciones: ["la-suela"], ejercicios: ["reg-suela", "pas-suela-companero"] },
  "esfuerzo-intermitente": { ejercicios: ["res-intermitente", "res-sprints-repetidos-balon"] },
  lesiones: { ejercicios: ["fis-calentamiento-neuromuscular", "fis-prevencion-aductores"] },
  "sistema-variante-disposicion": { lecciones: ["sistemas-juego"] },
  "individual-zonal-mixta": { lecciones: ["marcaje-al-hombre", "basculacion"], ejercicios: ["def-bloque-medio-franjas"] },
  "alturas-defensa": { lecciones: ["presion-alta", "repliegue"], ejercicios: ["def-presion-salida", "def-presion-bloque-bajo-pase-banda"] },
  "cambios-de-organizacion": { lecciones: ["primer-segundo", "leer-el-juego"] },
  "superioridades-reglamento": { lecciones: ["superioridad", "defender-inferioridad"], ejercicios: ["jue-4v3-superioridad"] },
};
for (const c of CONCEPTOS) Object.assign(c, RELACIONES[c.id]);
