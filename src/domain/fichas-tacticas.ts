/**
 * Ficha pedagógica de cada jugada de la cancha táctica (`escenas.ts`): para qué sirve, en qué fijarse
 * para decidir, los errores habituales y con qué ejercicios se practica. Práctica de campo [P].
 */

export type TipoJugada = "ataque" | "defensa" | "sistema" | "transicion" | "balon-parado" | "portero";

export const NOMBRE_TIPO_JUGADA: Record<TipoJugada, string> = {
  ataque: "Ataque",
  defensa: "Defensa",
  sistema: "Sistema",
  transicion: "Transición",
  "balon-parado": "Balón parado",
  portero: "Portero",
};

/** Orden en que la cancha táctica presenta las categorías. */
export const ORDEN_TIPOS_JUGADA: readonly TipoJugada[] = ["ataque", "defensa", "sistema", "transicion", "balon-parado", "portero"];

/** Nombre de cada categoría en los filtros y en los grupos de la lista. */
export const NOMBRE_GRUPO_JUGADA: Record<TipoJugada, string> = {
  ataque: "Ataque",
  defensa: "Defensa",
  sistema: "Sistemas",
  transicion: "Transiciones",
  "balon-parado": "Balón parado",
  portero: "Portero",
};

export interface FichaTactica {
  tipo: TipoJugada;
  objetivo: string;
  /** En qué fijarse para decidir bien. */
  claves: string[];
  errores: string[];
  /** Ejercicios de la biblioteca para practicarla. */
  ejercicios: string[];
  /** Solo en los sistemas (lote 69): el sistema entero, para entenderlo, usarlo y defenderlo. */
  sistema?: FichaSistema;
}

/** Práctica de campo [P] con los planes de sesión de FIFA (S30, S31, S32) y el manual (S3) como contexto. */
export interface FichaSistema {
  organizacion: string;
  /** Qué hace cada papel. */
  responsabilidades: string[];
  rotaciones: string;
  ventajas: string[];
  desventajas: string[];
  comoAtacar: string[];
  /** Cómo defenderlo cuando lo usa el rival. */
  comoDefenderlo: string[];
}

export const FICHAS_TACTICAS: Readonly<Record<string, FichaTactica>> = {
  "pivot-girar-y-tirar": {
    tipo: "ataque",
    objetivo: "Que el pívot reciba de espaldas con un defensor encima, conserve el balón y gire hacia el lado libre para tirar, sin dejar al equipo expuesto a un contraataque.",
    claves: [
      "Cuerpo entre el defensor y el balón al recibir, con el brazo libre midiendo la distancia sin empujar.",
      "Girar hacia el lado por el que el defensor no puede cerrar, no hacia donde tiene el cuerpo.",
      "El jugador más retrasado se coloca atrás para cubrir si se pierde el balón.",
    ],
    errores: [
      "Girar de golpe antes de proteger el balón y dejárselo al defensor.",
      "Recibir con el cuerpo de frente al pase y sin ver la portería.",
      "Que nadie cubra atrás cuando el pívot gira.",
    ],
    ejercicios: ["jue-pivot-apoyo", "hab-giros-espalda", "hab-proteccion-cono"],
  },
  "marcaje-vaciar-y-entrar": {
    tipo: "ataque",
    objetivo: "Crear espacio contra un marcaje al hombre: uno se lleva a su marca fuera y otro entra en el hueco que deja.",
    claves: [
      "Quien se abre lo hace con convicción, para que su marca lo siga de verdad.",
      "El que entra arranca justo cuando el espacio se abre, no antes ni después.",
      "El pase va al hueco, a la carrera del compañero, y no a sus pies.",
    ],
    errores: [
      "Dos atacantes entran en el mismo espacio y se estorban.",
      "Abrirse despacio: la marca no sigue y no se crea el hueco.",
      "Pasar a los pies de quien entra, que frena y deja llegar a su marca.",
    ],
    ejercicios: ["tac-paralela-diagonal", "tac-pared", "jue-2v1-fijar"],
  },
  "basculacion-bloque": {
    tipo: "defensa",
    objetivo: "Que los cuatro defensores se muevan juntos con el balón: uno aprieta y los demás se cierran para que no haya paso por el centro.",
    claves: [
      "Moverse mientras el balón viaja, no cuando ya ha llegado.",
      "Solo uno aprieta al poseedor; el resto se coloca detrás y más hacia el centro.",
      "Ver a la vez el balón y al atacante que tienes cerca.",
    ],
    errores: [
      "Salir dos a por el mismo atacante.",
      "Quedarse pegado a un rival lejano y dejar el centro abierto.",
      "Esperar a que el pase llegue para empezar a moverse.",
    ],
    ejercicios: ["def-basculacion", "def-rombo", "def-salto-cambio-par"],
  },
  "inferioridad-temporizar": {
    tipo: "defensa",
    objetivo: "Ganar tiempo cuando defiendes solo contra dos: impedir el pase fácil y dejar un tiro lejano o con poco ángulo.",
    claves: [
      "Retroceder entre los dos atacantes, sin lanzarse a por el balón.",
      "Tapar con la posición la línea de pase al segundo atacante.",
      "Empujar al poseedor hacia la banda y dejar su tiro al portero.",
    ],
    errores: [
      "Entrar a por el balón y quedar superado con un solo pase.",
      "Retroceder hasta encima del portero y taparle la visión.",
      "Irse del todo con el poseedor y dejar libre al otro en el centro.",
    ],
    ejercicios: ["def-inferioridad-1v2", "def-temporizar-banda", "def-interceptar-lineas"],
  },
  "aislar-ala": {
    tipo: "ataque",
    objetivo: "Dar a un buen regateador un uno contra uno sin ayudas, llevando a los demás defensores al lado contrario.",
    claves: [
      "Marcharse con decisión para que las marcas sigan de verdad.",
      "El ala espera a que el espacio esté libre antes de encarar.",
      "Alguien debe poder equilibrar atrás si se pierde el balón.",
    ],
    errores: [
      "Acercarse al ala a pedirle el balón y traerle otro defensor.",
      "Encarar antes de que los compañeros se hayan ido.",
      "Irse todos arriba y dejar el contraataque sin vigilancia.",
    ],
    ejercicios: ["def-1v1-apoyo-diagonal", "jue-2v1-fijar", "jue-amaga-y-pide"],
  },
  "repliegue-3v2": {
    tipo: "transicion",
    objetivo: "Volver a defender cuando atacan con uno más: proteger primero el centro y después frenar el balón.",
    claves: [
      "Correr hacia la portería mirando el balón.",
      "El primero en llegar protege el centro, no persigue al balón.",
      "Quien está más cerca del poseedor lo frena sin entrar.",
    ],
    errores: [
      "Correr los dos a por el balón.",
      "Dar la espalda a la jugada al replegar.",
      "Dejar el centro libre por seguir a un atacante de banda.",
    ],
    ejercicios: ["def-repliegue", "jue-2v1-repliegue-dos-porterias", "def-inferioridad-1v2"],
  },
  "zigzag-tiro": {
    tipo: "ataque",
    objetivo: "Conducir cambiando de dirección y terminar en tiro sin perder el control.",
    claves: ["Balón cerca del pie al girar.", "Cabeza arriba antes del último cono para mirar la portería."],
    errores: ["Toques largos entre conos.", "Frenar del todo antes de tirar."],
    ejercicios: ["reg-zigzag", "fin-tiro-conduccion"],
  },
  pared: {
    tipo: "ataque",
    objetivo: "Superar a un defensor combinando a un toque con un compañero.",
    claves: ["Acelerar nada más pasar.", "La devolución va al espacio, no a los pies."],
    errores: ["Esperar a ver llegar el pase para correr.", "Correr por el lado donde está el defensor."],
    ejercicios: ["tac-pared", "hab-paredes-movimiento"],
  },
  "pared-tiro": {
    tipo: "ataque",
    objetivo: "Usar al pívot como apoyo para llegar de cara a la portería y finalizar.",
    claves: ["El pívot deja el balón de cara.", "Mirar al portero antes de golpear."],
    errores: ["Pívot que controla y se la queda con el ala ya lanzada.", "Tirar siempre al primer palo."],
    ejercicios: ["fin-pared-tiro", "jue-pivot-apoyo"],
  },
  "paralela-diagonal": {
    tipo: "ataque",
    objetivo: "Abrir una línea de pase con dos desmarques distintos y complementarios.",
    claves: ["Leer dónde se coloca tu defensor.", "Moverse cuando el poseedor puede pasar."],
    errores: ["Los dos al mismo espacio.", "Desmarcarse demasiado pronto."],
    ejercicios: ["tac-paralela-diagonal"],
  },
  "rotacion-40": {
    tipo: "sistema",
    objetivo: "Mantener la posesión y abrir espacios sin un pívot fijo: todos pasan, se mueven y ocupan el sitio que deja el compañero.",
    claves: ["Quien pasa se mueve y otro ocupa su sitio.", "Siempre hay alguien por detrás como seguridad.", "Cada corte busca la espalda del defensor que ha saltado a presionar."],
    errores: ["Rotar todos a la vez al mismo sitio.", "Pasar y quedarse.", "Cortar sin mirar si queda alguien atrás."],
    ejercicios: ["tac-rotacion-40", "jue-4v4-condicionado"],
    sistema: {
      organizacion: "Cuatro jugadores en línea o en un rombo bajo, sin pívot fijo: cualquiera puede ocupar cualquier puesto en cada momento.",
      responsabilidades: [
        "Todos: pasar y moverse, ocupar el espacio que deja el compañero y defender en cuanto se pierde el balón.",
        "El más retrasado en cada momento hace de cierre: da equilibrio y es el primer defensor.",
        "Los de banda atacan la espalda de su defensor con desmarques de ruptura.",
      ],
      rotaciones: "Constantes: quien pasa corta hacia la portería o hacia la banda y otro ocupa su sitio, como un carrusel que no se detiene.",
      ventajas: [
        "Vacía el centro: sin pívot, los defensores no tienen una referencia fija que marcar.",
        "Cada corte puede crear un espacio a la espalda de la defensa.",
        "Todos están cerca del balón para ayudar si se pierde.",
      ],
      desventajas: [
        "Exige mucha movilidad y que todos entiendan cuándo cortar.",
        "Sin referencia arriba, cuesta terminar contra una defensa cerrada y paciente.",
        "Si se rota mal, quedan huecos atrás y el rival contraataca.",
      ],
      comoAtacar: [
        "Pasa y corta: quien pasa ataca el espacio y otro ocupa su sitio.",
        "Busca la espalda del defensor que salta a presionar.",
        "Mantén siempre a uno por detrás del balón como seguridad.",
      ],
      comoDefenderlo: [
        "Defensa individual con ayudas: sigue al que corta y comunica cada cambio de marca.",
        "Cierra el centro y deja que circulen por fuera, lejos de tu portería.",
        "No persigas al que corta si te quedas sin cobertura: entrega la marca a un compañero.",
      ],
    },
  },
  "cobertura-2v2": {
    tipo: "defensa",
    objetivo: "Defender en pareja: uno al balón y el otro protegiendo su espalda.",
    claves: ["El que cubre va en diagonal por detrás.", "Al pasar el balón, se intercambian los papeles."],
    errores: ["Los dos al balón.", "Cubrir en línea recta."],
    ejercicios: ["tac-cobertura", "def-cambio-marca"],
  },
  "uno-v-uno-porteros": {
    tipo: "transicion",
    objetivo: "Atacar y defender en continuidad con portero en las dos porterías.",
    claves: ["Reaccionar en cuanto cambia la posesión.", "El portero inicia rápido y mirando."],
    errores: ["Quedarse mirando tras el tiro.", "Sacar sin mirar al compañero."],
    ejercicios: ["tac-1v1-porteros", "jue-transicion-oleadas"],
  },
  "uno-contra-portero": {
    tipo: "ataque",
    objetivo: "Decidir entre tirar, picar o regatear cuando el portero sale.",
    claves: ["Mirar la salida del portero.", "Decidir antes de estar encima de él."],
    errores: ["Decidir tarde.", "Tirar siempre al mismo lado."],
    ejercicios: ["fin-1v-portero", "jue-finalizar-perseguido"],
  },
  "portero-desplazamientos": {
    tipo: "portero",
    objetivo: "Moverse entre los postes manteniendo la posición base y reduciendo el ángulo.",
    claves: ["Desplazarse sin cruzar los pies.", "Dar el paso adelante cuando el balón está controlado."],
    errores: ["Cruzar los pies.", "Salir demasiado y dejar la espalda."],
    ejercicios: ["por-desplazamientos"],
  },
  "dos-contra-uno": {
    tipo: "ataque",
    objetivo: "Convertir la ventaja de uno más en un remate claro.",
    claves: ["Fijar al defensor conduciendo hacia él.", "Pasar cuando se compromete, a unos 2 metros."],
    errores: ["Pasar sin atraer.", "Aguantar hasta chocar."],
    ejercicios: ["jue-2v1-fijar"],
  },
  "contraataque-3v2": {
    tipo: "transicion",
    objetivo: "Atacar rápido con tres calles antes de que la defensa se reordene.",
    claves: ["El central decide según qué defensor sale.", "El tercero llega al segundo palo."],
    errores: ["Meterse todos por el centro.", "Frenar para pensar: la defensa vuelve."],
    ejercicios: ["jue-3v2-finalizar", "jue-transicion-oleadas"],
  },
  "tercer-hombre": {
    tipo: "ataque",
    objetivo: "Llegar libre un jugador que no participa en el primer pase.",
    claves: ["El tercero arranca mientras el balón viaja al apoyo.", "El apoyo juega de primera."],
    errores: ["Esperar a que el apoyo controle para moverse.", "Mirar solo al balón y no ver al tercero."],
    ejercicios: ["jue-pivot-apoyo", "tac-pared"],
  },
  "sistema-31": {
    tipo: "sistema",
    objetivo: "Usar al pívot como referencia para hundir a la defensa y llegar desde atrás.",
    claves: ["Circular hasta abrir el pase al pívot.", "El que llega y el ala contraria se mueven a la vez.", "El pase al pívot va tenso y al pie del lado lejano de su defensor."],
    errores: ["Pasar al pívot sin apoyo cercano.", "Nadie queda por detrás tras el pase.", "Forzar el pase al pívot cuando su defensor lo anticipa."],
    ejercicios: ["jue-pivot-apoyo", "jue-4v3-superioridad", "piv-espaldas-descarga"],
    sistema: {
      organizacion: "Un cierre atrás, dos alas abiertas y un pívot fijo arriba, de espaldas a la portería rival.",
      responsabilidades: [
        "Cierre: inicia el juego, da equilibrio y es el último defensor si se pierde el balón.",
        "Alas: dan amplitud, fijan a sus defensores y atacan el espacio cuando el pívot recibe.",
        "Pívot: fija a los defensores, recibe de espaldas, protege y decide entre descargar, girarse o buscar el segundo palo.",
        "Portero: apoyo atrás para reiniciar la jugada.",
      ],
      rotaciones: "Pocas: el pívot suele quedarse arriba. Rotan el cierre y las alas con paralelas y diagonales para abrir la línea de pase al pívot.",
      ventajas: [
        "Hay una referencia clara arriba: el balón llega rápido a la zona de remate.",
        "El pívot hunde a la defensa y crea espacio para que lleguen las alas y el cierre.",
        "Aprovecha a un pívot fuerte de espaldas.",
      ],
      desventajas: [
        "Depende mucho del pívot: si lo anulan, el ataque se vuelve previsible.",
        "Si se pierde el pase al pívot, hay pocos jugadores por detrás del balón para defender.",
        "Los apoyos al pívot llegan tarde si las alas no se mueven a la vez.",
      ],
      comoAtacar: [
        "Circula entre el cierre y las alas hasta desequilibrar al defensor del pívot.",
        "Pasa tenso al pívot y que el ala más cercana llegue enseguida a apoyarle.",
        "Tras la descarga, remata quien llega de cara; si no, busca el segundo palo con el ala contraria.",
        "Deja siempre a alguien por detrás del balón.",
      ],
      comoDefenderlo: [
        "Anticipa al pívot por el lado del balón o pégate a él, siempre con un compañero en cobertura.",
        "Cierra las líneas de pase por dentro y lleva el juego hacia las bandas.",
        "Si el pívot recibe, no te lances: impide el giro y espera la ayuda.",
        "Vigila al ala contraria, que llega al segundo palo.",
      ],
    },
  },
  "sistema-22": {
    tipo: "sistema",
    objetivo: "Cambiar posiciones en un 2-2 sin perder el reparto en la pista.",
    claves: ["Corte en diagonal tras pasar.", "El delantero contrario baja a ocupar el sitio libre.", "Siempre quedan dos atrás y dos arriba."],
    errores: ["Cortar los dos a la vez.", "Quedar tres arriba y uno atrás.", "Que el delantero no baje y el sitio quede vacío."],
    ejercicios: ["tac-rotacion-40", "jue-3v3-porteros"],
    sistema: {
      organizacion: "Dos jugadores atrás y dos adelante, formando un cuadrado en la pista.",
      responsabilidades: [
        "Los dos de atrás: inician el juego, dan equilibrio y vigilan el contraataque.",
        "Los dos de delante: fijan a la defensa, se ofrecen entre líneas y rematan.",
        "Quien pasa en diagonal corta hacia delante y un delantero baja a ocupar su hueco.",
      ],
      rotaciones: "Cortes en diagonal: pase, corte hacia delante y el delantero contrario baja, para que siempre queden dos atrás y dos arriba.",
      ventajas: [
        "Reparto equilibrado: dos para atacar y dos para defender.",
        "Es fácil de entender para empezar a rotar.",
        "Da seguridad ante el contraataque.",
      ],
      desventajas: [
        "Es más previsible que el 4-0.",
        "Los dos de arriba pueden quedar aislados si no llegan apoyos.",
        "Contra una presión alta, los de atrás tienen pocas opciones de pase.",
      ],
      comoAtacar: [
        "Pasa en diagonal y corta: quien pasa ataca el espacio.",
        "El delantero contrario baja para mantener el cuadrado.",
        "Cambia de lado rápido para encontrar al delantero libre.",
      ],
      comoDefenderlo: [
        "Presiona a los dos de atrás para que no salgan cómodos.",
        "Vigila los cortes en diagonal: comunica y entrega las marcas.",
        "Mantente compacto para que los de arriba no reciban entre líneas.",
      ],
    },
  },
  "presion-alta": {
    tipo: "defensa",
    objetivo: "Robar cerca de la portería rival forzando un pase interior arriesgado.",
    claves: ["Esperar fuera del área hasta que el balón está en juego.", "Orientar a la banda y tapar el centro."],
    errores: ["Presionar de uno en uno.", "Dejar sin vigilancia al jugador adelantado."],
    ejercicios: ["def-presion-salida", "jue-presion-tras-perdida"],
  },
  "corner-bloqueo": {
    tipo: "balon-parado",
    objetivo: "Liberar a un tirador en el saque de esquina con un arrastre y una pantalla.",
    claves: ["Cada uno sabe su papel antes de colocar el balón.", "La pantalla es quieta: sin empujar ni agarrar."],
    errores: ["Agotar los 4 segundos.", "Moverse todos al primer palo."],
    ejercicios: ["jue-corner-pantalla"],
  },
  "banda-pantalla": {
    tipo: "balon-parado",
    objetivo: "Crear un remate desde un saque de banda con una pantalla.",
    claves: ["Los rivales, a 5 metros.", "El tirador sale de la pantalla en el momento del saque."],
    errores: ["Pantalla en movimiento que choca: es falta.", "Sacar sin mirar quién ha quedado libre."],
    ejercicios: ["jue-banda-pantalla"],
  },
  "portero-jugador-5v4": {
    tipo: "sistema",
    objetivo: "Aprovechar la superioridad de cinco contra cuatro sin perder el balón.",
    claves: ["Circulación paciente hasta que aparezca el segundo palo.", "Tirar solo con ventaja clara.", "El portero-jugador no arriesga: si no hay pase claro, la devuelve atrás."],
    errores: ["Pérdida en el centro con la portería vacía.", "Tiro lejano con un defensor delante.", "Pases interiores arriesgados cuando hay uno libre por fuera."],
    ejercicios: ["jue-portero-jugador", "jue-4v3-superioridad"],
    sistema: {
      organizacion: "El portero sale a jugar como quinto jugador de campo: cinco atacantes contra cuatro defensores, a menudo con tres atrás y dos arriba.",
      responsabilidades: [
        "Portero-jugador: da una línea de pase segura atrás y no se juega el balón: si no hay pase claro, la devuelve.",
        "Los de banda: amplitud y llegada al segundo palo.",
        "El pívot o los de arriba: fijan a los defensores y esperan el pase que deja a uno libre.",
      ],
      rotaciones: "Muy pocas: cada uno mantiene su sitio y el balón circula rápido de un lado a otro hasta que aparece el jugador libre.",
      ventajas: [
        "Siempre hay un atacante más que defensores.",
        "Obliga a la defensa a bascular sin descanso y la desgasta.",
        "Sirve para remontar en los minutos finales.",
      ],
      desventajas: [
        "La portería queda vacía: una pérdida o un rechace puede acabar en gol desde lejos.",
        "Exige pases precisos y mucha paciencia.",
        "Si el rival roba, hay que replegar muy rápido o volver a meter al portero.",
      ],
      comoAtacar: [
        "Circula rápido hasta que un defensor tenga que elegir entre dos atacantes.",
        "Busca al libre del lado contrario y llega al segundo palo.",
        "Tira solo con ventaja clara y con alguien preparado para el rechace.",
      ],
      comoDefenderlo: [
        "Defiende en rombo o en cuadrado, cerrando el centro y la zona de remate.",
        "Presiona solo los pases lentos o los controles malos, todos a la vez.",
        "Al robar, mira la portería vacía, pero tira solo si la línea está limpia.",
      ],
    },
  },
};

/** Las jugadas agrupadas por categoría, en el orden de la cancha táctica y sin grupos vacíos. */
export function agruparPorTipo<T extends { id: string }>(escenas: readonly T[]): { tipo: TipoJugada; escenas: T[] }[] {
  return ORDEN_TIPOS_JUGADA.map((tipo) => ({ tipo, escenas: escenas.filter((e) => FICHAS_TACTICAS[e.id].tipo === tipo) })).filter(
    (g) => g.escenas.length > 0,
  );
}
