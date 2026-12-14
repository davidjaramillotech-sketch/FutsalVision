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
  // Lote 73: variantes, cambios de sistema, adaptación (perspectiva C) y uso.
  /** Una variante cambia el funcionamiento; una disposición es solo el dibujo de un momento, no otro sistema. */
  variantes?: { nombre: string; tipo: "variante" | "disposicion"; texto: string }[];
  /** Cómo pasar a otra organización durante la jugada. Ningún cambio es automático: depende del rival. */
  transiciones?: TransicionSistema[];
  /** Qué ajustar si el rival cambia (marcaje, altura, pase al pívot, marcador, fatiga). */
  adaptacion?: string[];
  cuandoUsar?: string;
  cuandoEvitar?: string;
  /** Cómo practicar partes del sistema con pocos jugadores, y qué no se puede entrenar así. */
  gruposPequenos?: string;
}

export interface TransicionSistema {
  hacia: string;
  /** Qué activa el cambio. */
  senal: string;
  /** Quién inicia el movimiento. */
  quien: string;
  companeros: string;
  equilibrio: string;
  /** Qué espacios aparecen y qué oportunidades crean. */
  espacios: string;
  riesgos: string;
  /** Cómo puede responder el rival. */
  rival: string;
  /** Jugada animada de la cancha que muestra este cambio (lote 79). */
  jugada?: string;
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
      variantes: [
        { nombre: "4-0 en línea", tipo: "disposicion", texto: "Cuatro jugadores casi en línea al empezar la jugada, habitual en la salida contra la presión. Es un momento del 4-0, no otro sistema." },
        { nombre: "4-0 con falso pívot", tipo: "variante", texto: "Un jugador entra unos segundos en la zona del pívot y vuelve a salir: aprovecha que la defensa no tiene una referencia fija y abre el espacio para quien llega." },
        { nombre: "Rotación en carrusel", tipo: "variante", texto: "Paralelas y diagonales encadenadas: quien pasa corta y los demás ocupan su sitio, sin parar, para que los defensores tengan que elegir constantemente." },
      ],
      transiciones: [
        { jugada: "corte-se-queda-de-pivot", hacia: "3-1", senal: "Un jugador recibe de espaldas cerca del área y su defensor no puede girarse con él, o el rival cierra el centro y hace falta una referencia arriba.", quien: "El jugador que corta hacia dentro y se queda como pívot.", companeros: "Los otros tres se reorganizan como cierre y dos alas.", equilibrio: "El más retrasado no sube.", espacios: "Los defensores centrales quedan fijados y aparece la segunda jugada para quien llega.", riesgos: "Si el que se queda arriba no sabe jugar de espaldas, se pierde el balón cerca del área rival con el equipo abierto.", rival: "Puede pasar a anticipar al nuevo pívot o a defender más atrás." },
      ],
      adaptacion: [
        "Si defienden al hombre, usad cortes y bloqueos para que los defensores choquen o tengan que pasarse las marcas.",
        "Si defienden en zona, mover rápido el balón desplaza la zona: atacad el hueco entre dos defensores.",
        "Si presionan arriba, el 4-0 da apoyos cortos para salir, como destacó UEFA del 4-0 de Portugal en la EURO 2022.",
        "Si vuestros movimientos se vuelven previsibles, variadlos o meted unos minutos a un pívot.",
      ],
      cuandoUsar: "Con jugadores móviles y polivalentes, para salir de la presión o para controlar el partido con la posesión cuando vais por delante.",
      cuandoEvitar: "Contra un bloque bajo muy cerrado si nadie rompe ni fija arriba, o con jugadores cansados: exige mucho movimiento.",
      gruposPequenos: "Con tres compañeros, rondos y 4 contra 0 con la regla de pasar y cortar. Un 4-0 completo necesita cuatro jugadores de campo: con menos se trabajan el pase y el desmarque, pero no la rotación entera.",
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
  "corte-se-queda-de-pivot": {
    tipo: "ataque",
    objetivo: "Cambiar de 4-0 a 3-1 durante la jugada: quien corta hacia el área se queda arriba como pívot y un compañero ocupa su sitio atrás.",
    claves: [
      "La señal es que el defensor del que corta no puede girarse con él, o que el rival cierra el centro y hace falta una referencia arriba.",
      "Quien se queda de pívot recibe de espaldas: protege y descarga, no se gira de golpe.",
      "Otro jugador ocupa el sitio que deja el que corta: el equipo no se queda sin nadie atrás.",
    ],
    errores: [
      "Que el que corta se quede arriba sin saber jugar de espaldas: se pierde el balón cerca del área rival.",
      "Que nadie ocupe el sitio que deja y el equipo quede abierto ante el contraataque.",
      "Pasar al nuevo pívot antes de que se haya fijado de espaldas.",
    ],
    ejercicios: ["tac-rotacion-40", "jue-pivot-apoyo"],
  },
  "perdida-portero-jugador": {
    tipo: "transicion",
    objetivo: "Reorganizarse al perder el balón con portero-jugador: proteger la portería vacía y retrasar el tiro del rival.",
    claves: [
      "Quien vuelve a la portería es el más cercano a ella o el propio portero-jugador, por el camino más corto.",
      "El compañero más cercano al que roba le persigue para que tire con prisa, no para entrar a lo loco.",
      "Antes de perder, el pase horizontal cerca de un defensor es el más arriesgado: si hay dudas, el balón vuelve atrás.",
    ],
    errores: [
      "Que todos miren el balón y nadie corra a la portería.",
      "Entrar en falta al que roba en vez de retrasarle.",
      "Pasar en horizontal con un defensor a la altura de la línea de pase.",
    ],
    ejercicios: ["jue-portero-jugador", "jue-presion-tras-perdida"],
  },
  "presion-superada-repliegue": {
    tipo: "transicion",
    objetivo: "Pasar de la presión alta al repliegue cuando el rival la supera: volver todos por dentro y proteger primero el centro.",
    claves: [
      "La señal es que el balón pasa por encima de la presión, por ejemplo un pase largo al pívot.",
      "Se vuelve por dentro, por el camino más corto a la portería, no persiguiendo el balón por fuera.",
      "Quien defiende al pívot no se lanza: lo frena hasta que llegan los compañeros.",
    ],
    errores: [
      "Que unos sigan presionando y otros replieguen: el equipo se parte.",
      "Volver por la banda y dejar libre el centro.",
      "Que el cierre entre a robar al pívot de espaldas y se deje girar.",
    ],
    ejercicios: ["def-repliegue", "def-repliegue-senal"],
  },
  "de-2-2-a-3-1": {
    tipo: "ataque",
    objetivo: "Pasar del 2-2 al 3-1 durante la jugada: un delantero se fija de pívot, el otro cae a la banda y un defensor pasa a cierre.",
    claves: [
      "La señal: uno de los de delante puede fijarse de espaldas porque su defensor no le anticipa.",
      "El delantero que no se fija baja a la banda para dar amplitud y una línea de pase.",
      "Siempre queda uno atrás: el defensor que pasa a cierre no sube.",
    ],
    errores: [
      "Que los dos delanteros bajen a la vez y nadie fije arriba.",
      "Que los dos de atrás suban y el equipo quede sin cierre.",
      "Pasar al pívot antes de que se haya fijado.",
    ],
    ejercicios: ["tac-rotacion-40", "jue-pivot-apoyo"],
  },
  "contraataque-a-posicional": {
    tipo: "transicion",
    objetivo: "Saber cuándo no contraatacar: si al robar no hay superioridad, asegurar el balón y organizar el ataque posicional.",
    claves: [
      "La señal es contar: si delante hay tantos defensores como atacantes, o más, no hay contraataque.",
      "Frenar y levantar la cabeza; el pase atrás al que llega es seguro.",
      "Mientras el balón vuelve atrás, el equipo ocupa su sitio en el sistema (aquí, un 3-1).",
    ],
    errores: [
      "Seguir conduciendo contra dos defensores y perder el balón.",
      "Tirar de lejos con prisa sin nadie para el rechace.",
      "Que nadie se ofrezca atrás y el que roba se quede sin pase.",
    ],
    ejercicios: ["jue-transicion-oleadas", "jue-3v2-finalizar"],
  },
  "robo-y-contraataque": {
    tipo: "transicion",
    objetivo: "Pasar de defender a contraatacar en cuanto se roba con el rival desordenado: conducir por el centro, abrir las bandas y dejar a alguien atrás.",
    claves: [
      "La señal es robar con el rival descolocado: si está ordenado, mejor asegurar el balón.",
      "Quien roba conduce por el centro para fijar a los defensores; dos compañeros abren las bandas.",
      "El cierre se queda detrás: si se pierde el balón, evita el contraataque rival.",
    ],
    errores: [
      "Conducir hacia la banda y dejar que el rival se recoloque.",
      "Que suban los cuatro y nadie quede atrás.",
      "Pasar demasiado pronto, antes de fijar al defensor.",
    ],
    ejercicios: ["jue-3v2-finalizar", "jue-transicion-oleadas"],
  },
  "pivot-baja-y-ruptura": {
    tipo: "ataque",
    objetivo: "Cambiar de 3-1 a 4-0 durante la jugada: el pívot baja, arrastra a su defensor y un compañero ataca el espacio que deja.",
    claves: [
      "La señal es que el defensor del pívot le sigue al bajar: si no le sigue, el pívot recibe de cara.",
      "El ala contraria arranca cuando el pívot empieza a bajar, no cuando ya ha recibido.",
      "El cierre se queda atrás: alguien tiene que mantener el equilibrio si se pierde el balón.",
    ],
    errores: [
      "Que el ala ataque el espacio demasiado pronto y llegue antes de que se vacíe.",
      "Que nadie ocupe la zona que deja el pívot: el cambio no crea ninguna ventaja.",
      "Que el cierre también suba y el equipo quede sin nadie atrás.",
    ],
    ejercicios: ["tac-rotacion-40", "rot-31-pivot-llegada"],
  },
  "sistema-31": {
    tipo: "sistema",
    objetivo: "Usar al pívot como referencia para hundir a la defensa y llegar desde atrás.",
    claves: ["Circular hasta abrir el pase al pívot.", "El que llega y el ala contraria se mueven a la vez.", "El pase al pívot va tenso y al pie del lado lejano de su defensor."],
    errores: ["Pasar al pívot sin apoyo cercano.", "Nadie queda por detrás tras el pase.", "Forzar el pase al pívot cuando su defensor lo anticipa."],
    ejercicios: ["jue-pivot-apoyo", "jue-4v3-superioridad", "piv-espaldas-descarga"],
    sistema: {
      variantes: [
        { nombre: "Rombo o 1-2-1", tipo: "disposicion", texto: "Es el mismo 3-1 visto como un rombo: el cierre atrás, dos alas a los lados y el pívot arriba. No es otro sistema: es su dibujo inicial." },
        { nombre: "3-1 con pívot móvil", tipo: "variante", texto: "El pívot no se queda fijo: baja a recibir, cae a una banda o arrastra a su defensor para dejar el centro libre a quien llega desde atrás." },
        { nombre: "3-1 con cambio de pívot", tipo: "variante", texto: "Tras una rotación, otro jugador ocupa unos segundos el puesto de pívot. Sirve si el pívot habitual está anulado o cansado." },
      ],
      transiciones: [
        { jugada: "pivot-baja-y-ruptura", hacia: "4-0", senal: "El defensor del pívot lo anticipa y le niega el pase, o el pívot baja a recibir y nadie ocupa su sitio.", quien: "El pívot, al bajar a apoyar.", companeros: "Las alas se abren y una ataca el espacio que deja el pívot; el cierre se queda atrás.", equilibrio: "Siempre queda uno por detrás del balón.", espacios: "Se vacía la zona del pívot y aparece espacio para una ruptura desde atrás.", riesgos: "Sin referencia arriba se pierde profundidad si nadie rompe.", rival: "Si el defensor del pívot lo sigue al bajar, deja libre su zona; si no lo sigue, el pívot recibe de cara." },
      ],
      adaptacion: [
        "Si niegan el pase al pívot, que baje o cambie de lado, y buscad la ruptura al espacio que deja.",
        "Si presionan más arriba, un pase directo al pívot salta la presión: que proteja y descargue de cara.",
        "Si defienden atrás, circulad con paciencia y tirad con alguien preparado para el rechace; el pívot fija a los defensores.",
        "Si el pívot se cansa, pasad unos minutos al 4-0 en lugar de forzar pases a un pívot sin piernas.",
      ],
      cuandoUsar: "Con un pívot que protege bien el balón, contra defensas que dejan espacio entre líneas o cuando hace falta una referencia para salir de la presión con un pase directo.",
      cuandoEvitar: "Si el pívot está anulado o cansado, o si el rival lo anticipa con cobertura y cada pase al pívot acaba en pérdida.",
      gruposPequenos: "Con tres compañeros, 3 contra 1 o 2 contra 1 con un pívot fijo; con uno, el pase al pívot de espaldas con un defensor pasivo. Un 3-1 completo necesita cuatro jugadores de campo: solo no se puede entrenar el sistema, únicamente gestos como la protección del balón.",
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
      variantes: [
        { nombre: "Cuadrado", tipo: "disposicion", texto: "El dibujo inicial: dos atrás y dos delante. Es el punto de partida del 2-2, no un sistema distinto." },
        { nombre: "2-2 asimétrico", tipo: "variante", texto: "Los dos de delante no están a la misma altura: uno fija arriba como pívot y el otro cae a la banda. Por ese lado se parece a un 3-1." },
      ],
      transiciones: [
        { jugada: "de-2-2-a-3-1", hacia: "3-1", senal: "Uno de los de delante se queda fijo de espaldas y el otro baja a apoyar.", quien: "El delantero que baja.", companeros: "Los de atrás se abren: uno hace de cierre y el otro de ala.", equilibrio: "Siempre uno atrás.", espacios: "Queda libre la banda que deja el delantero al bajar.", riesgos: "Si bajan los dos delanteros, nadie fija arriba.", rival: "Puede saltar al que baja y dejar libre su espalda." },
      ],
      adaptacion: [
        "Si presionan a los de atrás, un delantero baja a dar un tercer apoyo.",
        "Si cierran el centro, cambiad de lado rápido entre las dos parejas.",
        "Si defienden al hombre, cortad en diagonal para cruzar las marcas.",
      ],
      cuandoUsar: "Para empezar a rotar con jugadores que aprenden, o cuando interesa equilibrio ante el contraataque.",
      cuandoEvitar: "Contra una presión alta fuerte si los de atrás no tienen salida, o si los de delante quedan aislados.",
      gruposPequenos: "Con tres compañeros, 2 contra 2 con la regla de cortar en diagonal tras pasar. El 2-2 completo necesita cuatro jugadores de campo; con uno solo se practican el pase y el corte.",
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
  "falta-amago-suela": {
    tipo: "balon-parado",
    objetivo: "Crear un tiro sin barrera delante en una falta frontal: amagar, tocar al lado y rematar por el hueco.",
    claves: [
      "La barrera, a 5 metros, tapa un lado y el portero el otro: mover el balón cambia lo que tapa cada uno.",
      "Cuatro segundos para sacar: la jugada se ensaya antes y cada uno sabe su papel.",
      "El tirador llega en carrera, sin adelantarse al toque.",
    ],
    errores: ["Amagar tanto que se agotan los cuatro segundos.", "Tocar el balón demasiado lejos: la barrera llega a taparlo.", "Nadie queda atrás: una pérdida es contraataque."],
    ejercicios: ["bp-falta-amago-suela"],
  },
  "defender-banda-pantalla": {
    tipo: "balon-parado",
    objetivo: "Defender un saque de banda con pantalla sin dejar a nadie libre: avisar y cambiar de marca en el cruce.",
    claves: [
      "A 5 metros del saque y cada uno con su marca antes de que saquen.",
      "Quien ve venir la pantalla avisa en voz alta («¡cambio!»).",
      "Quien choca con la pantalla se queda con el que la hace; su compañero sale a por el tirador.",
    ],
    errores: ["Cambiar sin avisar: los dos van al mismo.", "Perseguir al tirador por detrás de la pantalla: siempre llegas tarde.", "Ponerse a menos de 5 metros del saque: el reglamento no lo permite."],
    ejercicios: ["def-cambio-marca", "jue-banda-pantalla"],
  },
  "portero-jugador-5v4": {
    tipo: "sistema",
    objetivo: "Aprovechar la superioridad de cinco contra cuatro sin perder el balón.",
    claves: ["Circulación paciente hasta que aparezca el segundo palo.", "Tirar solo con ventaja clara.", "El portero-jugador no arriesga: si no hay pase claro, la devuelve atrás."],
    errores: ["Pérdida en el centro con la portería vacía.", "Tiro lejano con un defensor delante.", "Pases interiores arriesgados cuando hay uno libre por fuera."],
    ejercicios: ["jue-portero-jugador", "jue-4v3-superioridad"],
    sistema: {
      variantes: [
        { nombre: "3-2", tipo: "disposicion", texto: "Tres atrás, con el portero-jugador en el centro, y dos arriba junto al área: da seguridad para circular." },
        { nombre: "2-1-2", tipo: "disposicion", texto: "Dos atrás, uno en el centro y dos arriba: más presencia cerca del área y menos seguridad si se pierde el balón." },
        { nombre: "Portero o jugador con camiseta de portero", tipo: "variante", texto: "El portero-jugador puede ser el propio portero o un jugador de campo con camiseta de portero: cambia la calidad con el balón y quién vuelve a la portería al perderlo." },
      ],
      transiciones: [
        { jugada: "perdida-portero-jugador", hacia: "Defensa tras perder el balón", senal: "Una pérdida o un robo del rival.", quien: "El jugador más cercano a vuestra portería corre hacia ella; si el portero-jugador es el portero, vuelve él.", companeros: "Los demás presionan al poseedor un instante para retrasar el tiro a portería vacía.", equilibrio: "Antes de perder, siempre alguien escalonado por detrás del balón.", espacios: "La portería vacía.", riesgos: "Un tiro lejano a portería vacía.", rival: "Tira en cuanto roba si tiene la línea limpia." },
        { hacia: "Ataque con portero", senal: "Gol, empate conseguido, cansancio o cambio de plan.", quien: "El portero-jugador, al salir; entra el portero.", companeros: "Recuperan su sistema habitual (3-1 o 4-0).", equilibrio: "El cambio se hace con el balón asegurado o parado, nunca en mitad de una pérdida.", espacios: "Se pierde la superioridad, pero se recupera la portería.", riesgos: "Cambiar con el balón en juego cerca de la propia área.", rival: "Puede volver a presionar arriba en cuanto vuelve el portero." },
      ],
      adaptacion: [
        "Si el rival presiona al portero-jugador y solo salta uno, siempre hay alguien libre: pases rápidos al lado contrario.",
        "Si defiende en un rombo cerrado, tirad con alguien preparado para el rechace y atacad el segundo palo.",
        "Si vais ganando o empatados, el portero-jugador también sirve para guardar el balón, pero cada pérdida es peligrosa.",
        "Si hay cansancio, circulad más despacio, sin pases horizontales arriesgados cerca de la banda.",
      ],
      cuandoUsar: "Al final, cuando hay que remontar; en inferioridad, para igualar; o para superar una presión alta con un jugador más.",
      cuandoEvitar: "Si el equipo pierde balones en el centro o el rival tira bien de lejos: cada pérdida puede acabar en gol a portería vacía.",
      gruposPequenos: "Con cinco, un 3 contra 2 con un comodín atrás que hace de portero-jugador. El 5 contra 4 real necesita cinco atacantes y cuatro defensores: con menos solo se practican la circulación y el tiro con rechace.",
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
