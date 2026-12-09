/**
 * Organizaciones defensivas (lote 78): fichas con la misma profundidad que las de los sistemas de ataque. Se muestran
 * en Conceptos (no hay pantalla nueva), se enlazan desde las jugadas de la cancha y las consultan los dos entrenadores.
 *
 * Qué es cada cosa (no todo es un «sistema»):
 * - `sistema`: la forma de repartir responsabilidades (individual, zonal, mixta).
 * - `variante`: la altura o intensidad con la que se aplica un sistema (presión alta, media, bloque bajo). No es otro
 *   sistema: una defensa individual puede presionar arriba o esperar en bloque bajo.
 * - `situacion`: una defensa para un momento especial (inferioridad, portero-jugador).
 *
 * Práctica de campo [P] con el manual de FIFA (S3) y las sesiones y análisis técnicos citados como contexto. Lo que
 * dice una fuente concreta se cita con su id; el resto es explicación propia.
 */

export type ClaseDefensa = "sistema" | "variante" | "situacion";

export const NOMBRE_CLASE_DEFENSA: Record<ClaseDefensa, string> = {
  sistema: "Sistema defensivo",
  variante: "Variante: altura de la defensa",
  situacion: "Situación especial",
};

export interface FichaDefensiva {
  id: string;
  nombre: string;
  clase: ClaseDefensa;
  resumen: string;
  /** Cómo se organiza el equipo que defiende. */
  organizacion: string;
  /** Qué busca impedir. */
  impedir: string;
  responsabilidades: string[];
  /** Orientación, distancias, coberturas, basculación…: lo que hay que hacer bien. */
  claves: string[];
  /** Qué señales deben reconocer los jugadores. */
  senales: string[];
  errores: { error: string; correccion: string }[];
  /** Perspectiva del rival: cómo se ataca esta defensa. */
  comoAtacarla: string[];
  /** Cómo se adapta la defensa a la respuesta del rival. */
  adaptacion: string[];
  ventajas: string[];
  riesgos: string[];
  jugadas: string[];
  ejercicios: string[];
  competencias: string[];
  fuentes: string[];
}

export const FICHAS_DEFENSIVAS: readonly FichaDefensiva[] = [
  {
    id: "individual",
    nombre: "Defensa individual",
    clase: "sistema",
    resumen: "Cada defensor sigue a un rival concreto, con ayudas y coberturas. Es la organización más habitual en el fútbol sala de alto nivel.",
    organizacion:
      "Cada jugador tiene una pareja a la que defiende. Se puede aplicar en todo el campo o desde una altura acordada (presión alta, media o bloque bajo). El portero ordena desde atrás y avisa de los cortes.",
    impedir: "Que el rival reciba de cara cerca de tu portería y que encuentre al tercer hombre o la diagonal a tu espalda.",
    responsabilidades: [
      "Quien defiende al poseedor: frena, se perfila y lo orienta hacia la banda, sin lanzarse.",
      "Quienes defienden a los rivales cercanos al balón: cierran su línea de pase sin perder de vista la espalda.",
      "Quienes defienden a los rivales lejanos: se cierran hacia dentro para ayudar y vigilan a la vez a su rival y el segundo palo.",
      "Quien defiende al pívot: por delante o a su lado, del lado del balón, con un compañero en cobertura detrás.",
    ],
    claves: [
      "Orientación: de lado, viendo a tu rival y el balón a la vez.",
      "Distancia: más cerca cuanto más cerca está tu rival del balón y de tu portería; más lejos, en ayuda, cuando está lejos.",
      "Seguir a tu rival en sus cortes, siempre por dentro, entre él y tu portería.",
      "Coberturas: el compañero de detrás cubre en diagonal a quien defiende el balón; al moverse el balón, se cambian los papeles.",
      "Permutas: si superan a un compañero, salta el más cercano y el superado toma al rival que queda libre.",
    ],
    senales: [
      "Pase lento, control de espaldas o balón hacia la banda: momento de apretar al poseedor.",
      "Un rival corta por delante de ti: síguele por dentro.",
      "Una pantalla o un cruce: avisa y decidid si cambiáis de marca o pasáis por detrás.",
    ],
    errores: [
      { error: "Mirar solo el balón y perder a tu rival cuando corta.", correccion: "Perfil lateral y miradas cortas a los dos." },
      {
        error: "Pasarte la marca con un compañero en plena presión sin decirlo.",
        correccion: "Cambiar solo con aviso y cuando el compañero puede tomarla; si no, seguir a tu rival. El análisis de FIFA del Mundial 2021 advierte de que pasarse las marcas abría huecos (S65).",
      },
      { error: "Todos pegados a su rival y nadie en ayuda.", correccion: "Quienes están lejos del balón se cierran hacia dentro." },
      { error: "Dejar la diagonal a tu espalda sin cobertura.", correccion: "El compañero de detrás cubre en diagonal, no en línea recta." },
    ],
    comoAtacarla: [
      "Cortes y pantallas para que los defensores choquen o tengan que pasarse las marcas.",
      "Vaciar una zona: arrastrar a tu defensor y que un compañero entre en el espacio, como el desmarque hacia atrás que describe FIFA del 4-0 de la RFU (S69).",
      "Paredes y tercer hombre: el defensor sigue al que pasa y pierde al que llega.",
      "El 1 contra 1 del mejor regateador cuando no hay ayudas cerca.",
    ],
    adaptacion: [
      "Si el rival usa muchas pantallas, acordad cambios de marca automáticos en esa zona.",
      "Si el rival tiene un pívot dominante, que el defensor más cercano ayude siempre sobre él: es pasar a una defensa mixta.",
      "Si hay cansancio o faltas acumuladas, bajad la altura de la defensa en vez de perseguir por todo el campo.",
    ],
    ventajas: ["Cada uno sabe a quién defiende.", "Permite presionar y robar arriba.", "Funciona contra las rotaciones porque se sigue al jugador, no al espacio."],
    riesgos: ["Un duelo perdido sin cobertura es una ocasión rival.", "Exige mucho físico.", "Las pantallas y los cruces crean confusión si no se habla."],
    jugadas: ["cobertura-2v2", "marcaje-vaciar-y-entrar", "presion-alta"],
    ejercicios: ["tac-cobertura", "def-cambio-marca", "def-salto-cambio-par", "piv-def-anticipar-cobertura"],
    competencias: ["def-contencion", "def-coberturas", "def-presion", "def-pivot"],
    fuentes: ["S3", "S38", "S65", "S69"],
  },
  {
    id: "zonal",
    nombre: "Defensa zonal",
    clase: "sistema",
    resumen: "Cada defensor protege un espacio y defiende al rival que entra en él. Se usa sobre todo cerca de la propia área.",
    organizacion:
      "Zonas acordadas, por ejemplo dos delante y dos detrás, o un rombo. El bloque se mueve junto hacia el lado del balón y protege primero el centro.",
    impedir: "Que el balón entre por el centro y que el rival remate desde dentro del área.",
    responsabilidades: [
      "Quien defiende la zona del balón: sale al poseedor y temporiza.",
      "Los de las zonas de al lado: se cierran hacia el balón y cubren al que ha salido.",
      "El del lado contrario: se mete hacia dentro y vigila el segundo palo.",
      "El portero: ordena el bloque y avisa de quien entra por la espalda.",
    ],
    claves: [
      "Basculación: todo el bloque a la vez hacia el lado del balón, sin huecos entre zonas.",
      "Proteger el centro: antes el pase interior que el exterior.",
      "Saltos a presionar: sale solo el de la zona del balón, a una señal; los demás cubren.",
      "Temporizar: frenar al poseedor hasta que el bloque se recoloca.",
      "Segundo palo: el defensor del lado contrario no se olvida de él.",
    ],
    senales: [
      "Pase a la banda: salta el de esa zona y el bloque bascula.",
      "Balón atrás o pase horizontal lento: momento de subir el bloque.",
      "Un rival entra en tu zona: es tuyo hasta que sale; avisa al compañero de la zona siguiente.",
    ],
    errores: [
      { error: "Bascular tarde y dejar un hueco entre dos zonas.", correccion: "Moverse mientras viaja el pase, no cuando ya ha llegado." },
      { error: "Perseguir a un rival fuera de tu zona y desordenar el bloque.", correccion: "Entregarlo con un aviso al compañero de la zona siguiente." },
      { error: "Saltar dos al mismo poseedor.", correccion: "Sale el de la zona; los demás cubren." },
      { error: "Olvidar el segundo palo en el lado contrario.", correccion: "El defensor más alejado del balón se coloca entre el balón y el segundo palo." },
    ],
    comoAtacarla: [
      "Mover el balón rápido de lado a lado: la zona tarda en bascular.",
      "Atacar el hueco entre dos defensores, donde dudan quién sale.",
      "Juntar a dos atacantes en una zona para tener superioridad allí.",
      "Tirar con alguien preparado para el rechace y llegar al segundo palo.",
    ],
    adaptacion: [
      "Si el rival circula muy rápido, bloque más bajo y más junto.",
      "Si el rival tira bien de lejos, saltos más agresivos al poseedor.",
      "Si un pívot gana todos los balones, un defensor pasa a seguirle a él: es pasar a una defensa mixta.",
    ],
    ventajas: ["Ahorra carreras y aguanta mejor el cansancio.", "Protege el centro y la zona de remate.", "Es útil en inferioridad y contra el portero-jugador."],
    riesgos: ["Cede la iniciativa y el balón.", "Si se bascula tarde, aparecen huecos entre zonas.", "Sufre contra los buenos tiradores de media distancia."],
    jugadas: ["basculacion-bloque", "inferioridad-temporizar"],
    ejercicios: ["def-basculacion", "def-bloque-medio-franjas", "def-cobertura-bloque", "def-segundo-palo"],
    competencias: ["def-basculacion", "def-coberturas", "def-inferioridad"],
    fuentes: ["S3", "S50", "S51"],
  },
  {
    id: "mixta",
    nombre: "Defensa mixta",
    clase: "sistema",
    resumen: "Combina referencias: algunos defensores siguen a un rival concreto y otros protegen espacios.",
    organizacion:
      "Lo más habitual: individual cerca del balón y zona lejos de él, o un defensor pegado a un jugador determinante (por ejemplo, un pívot) mientras los demás defienden en zona.",
    impedir: "Que el jugador más peligroso del rival reciba cómodo, sin dejar huecos en el resto del campo.",
    responsabilidades: [
      "Quien defiende al jugador determinante: le sigue a todas partes y le niega el balón.",
      "Los demás: defienden su zona y ayudan cuando el jugador determinante recibe.",
      "Todos: avisan en cada cambio de responsabilidad.",
    ],
    claves: [
      "Acordar antes del partido, o en un tiempo muerto, quién sigue a quién y qué zonas se protegen.",
      "Cambio de responsabilidad: cuando un rival pasa de la zona de un compañero a la tuya, avisas y lo tomas.",
      "Si el jugador determinante cambia de posición, su defensor le sigue y el compañero más cercano ocupa la zona que queda vacía.",
    ],
    senales: [
      "El jugador determinante se mueve hacia el balón: su defensor se adelanta para negarle el pase.",
      "Un rival cruza de una zona a otra: aviso y cambio de responsabilidad.",
      "El rival mete portero-jugador: conviene pasar a zona completa.",
    ],
    errores: [
      { error: "Que nadie sepa quién sigue al jugador determinante tras un cambio.", correccion: "Una sola persona asignada y un aviso claro en cada cambio." },
      { error: "Que el defensor del jugador determinante lo deje para ayudar.", correccion: "Su única tarea es él; las ayudas son de los demás." },
      { error: "Dejar un hueco cuando el jugador determinante arrastra a su defensor.", correccion: "El compañero más cercano ocupa esa zona." },
    ],
    comoAtacarla: [
      "Usar al jugador determinante como señuelo: que arrastre a su defensor y deje espacio.",
      "Atacar las zonas donde se cambia de responsabilidad, con cortes que se crucen.",
      "Cambiar de posición al jugador determinante para crear dudas.",
    ],
    adaptacion: [
      "Si el jugador determinante se va a la banda, su defensor le sigue y otro ocupa el centro.",
      "Si el rival mete portero-jugador, pasar a zona completa.",
      "Si el jugador determinante sale de la pista, volver a la organización habitual.",
    ],
    ventajas: ["Permite anular al jugador más peligroso del rival.", "Mantiene la protección del centro con el resto."],
    riesgos: [
      "Los cambios de responsabilidad crean dudas si no se habla.",
      "En la presión alta puede salir peor: según el análisis de FIFA del Mundial 2021, los equipos que usaron marcaje mixto en el bloque alto tuvieron menos éxito (S65).",
    ],
    jugadas: ["pivot-girar-y-tirar", "basculacion-bloque"],
    ejercicios: ["piv-def-anticipar-cobertura", "def-pivot", "piv-def-marcar-espaldas"],
    competencias: ["def-pivot", "def-basculacion"],
    fuentes: ["S3", "S65"],
  },
  {
    id: "presion-alta",
    nombre: "Presión alta",
    clase: "variante",
    resumen: "Defender cerca de la portería rival para robar donde el gol queda cerca. Es una altura, no un sistema: se aplica con defensa individual o con zonas.",
    organizacion:
      "Primero un bloque alto que espera y después, a una señal, todos presionan a la vez. Según el análisis de FIFA del Mundial 2021, la señal suele ser el segundo pase entre jugadores de campo, no el saque del portero (S65).",
    impedir: "Que el rival salga jugando cómodo desde atrás.",
    responsabilidades: [
      "El más cercano al poseedor: sale y orienta hacia la banda.",
      "Los siguientes: cierran las líneas de pase cercanas.",
      "El último: vigila el pase largo al pívot.",
    ],
    claves: ["Saltar todos a la vez o ninguno.", "Llegar al contacto con el poseedor, no quedarse a medias.", "Orientar hacia la banda, donde la banda hace de defensor."],
    senales: ["Pase lento o pase atrás.", "Control de espaldas.", "Balón hacia la banda."],
    errores: [
      { error: "Saltar uno solo y los demás esperar.", correccion: "Una señal acordada y todos juntos." },
      { error: "Pasar del bloque a la presión demasiado tarde: cuando llegas, el rival ya está de cara.", correccion: "Saltar mientras viaja el pase de la señal." },
    ],
    comoAtacarla: ["Pase directo al pívot, que protege y descarga.", "Atraer a la presión con cuatro a la misma altura y buscar al libre.", "El portero como apoyo extra."],
    adaptacion: ["Si el rival saca el balón con pases largos, presionar al pasador para que no levante la cabeza.", "Si hay cansancio, bajar a presión media."],
    ventajas: ["Robos cerca de la portería rival.", "Obliga al rival a decidir con prisa."],
    riesgos: ["Mucho espacio a la espalda si se supera.", "Gran desgaste físico."],
    jugadas: ["presion-alta", "presion-superada-repliegue"],
    ejercicios: ["def-presion-senal-pase-lento", "def-presion-salida"],
    competencias: ["def-presion"],
    fuentes: ["S3", "S39", "S65"],
  },
  {
    id: "presion-media",
    nombre: "Presión media",
    clase: "variante",
    resumen: "Esperar en el medio campo, cerrar los pases por dentro y saltar a presionar a una señal. Una sesión de FIFA la llama el sistema defensivo más utilizado en el fútbol sala.",
    organizacion: "El bloque espera más o menos a la altura de la línea de medio campo, junto y cerrando el centro, y salta cuando el balón va a la banda o llega un pase malo.",
    impedir: "Que el rival progrese por dentro y llegue cómodo a la zona de remate.",
    responsabilidades: ["El más cercano al balón: temporiza y orienta.", "Los demás: cierran los pases por dentro y saltan juntos a la señal."],
    claves: ["Bloque junto: poca distancia entre los cuatro.", "Saltar al receptor que recibe en la banda.", "Volver a la altura de espera si la presión no roba."],
    senales: ["Pase a la banda.", "Control malo o de espaldas.", "Pase lento."],
    errores: [
      { error: "Saltar sin señal y romper el bloque.", correccion: "Esperar a la señal acordada." },
      { error: "Bloque demasiado largo, con espacio entre líneas.", correccion: "Moverse todos a la vez hacia delante y hacia atrás." },
    ],
    comoAtacarla: ["Circular sin prisa hasta que el bloque se descoloque.", "Buscar al pívot entre líneas.", "Atraer la presión a una banda y cambiar el juego."],
    adaptacion: ["Si el rival no se arriesga, subir a presión alta en momentos concretos.", "Si os superan por dentro, bajar a bloque bajo."],
    ventajas: ["Equilibrio entre robar y protegerse.", "Menos desgaste que la presión alta."],
    riesgos: ["Concede la salida de balón al rival.", "Exige saltar bien coordinados."],
    jugadas: ["basculacion-bloque"],
    ejercicios: ["def-bloque-medio-franjas", "def-presion-senal-pase-lento"],
    competencias: ["def-presion", "def-basculacion"],
    fuentes: ["S3", "S51"],
  },
  {
    id: "bloque-bajo",
    nombre: "Bloque bajo",
    clase: "variante",
    resumen: "Defender cerca de la propia área, protegiendo el centro y la zona de remate, y salir a la contra al robar.",
    organizacion: "Los cuatro cerca del área, juntos, cerrando el centro; se presiona sobre todo al pase a la banda y se protege el segundo palo.",
    impedir: "Que el rival remate cerca de la portería o encuentre el pase al segundo palo.",
    responsabilidades: ["Los de delante: frenan al poseedor sin dejarse superar.", "Los de detrás: protegen el centro y el segundo palo.", "El portero: ordena y vigila el pase a la espalda."],
    claves: ["Cerrar primero el centro.", "Saltar al pase a la banda, que es la señal.", "Al robar, salir rápido a la contra."],
    senales: ["Pase a la banda: presionar al receptor.", "Tiro lejano: alguien preparado para el rechace."],
    errores: [
      { error: "Bloque tan bajo que el rival tira cómodo desde la frontal.", correccion: "Salir al tirador sin dejar de cerrar el centro." },
      { error: "No salir a la contra tras robar.", correccion: "El primero en recuperar mira adelante y dos acompañan." },
    ],
    comoAtacarla: ["Tiros con rechace preparado y llegada al segundo palo.", "Un pívot que fije a los defensores y descargue.", "Paciencia: mover el balón hasta que aparezca un hueco."],
    adaptacion: ["Si el rival tira bien de lejos, adelantar un poco el bloque.", "Si vais ganando al final, bloque bajo y contra."],
    ventajas: ["Protege la zona de remate.", "Resiste mejor el cansancio y el portero-jugador.", "Deja espacio para contraatacar."],
    riesgos: ["Concede la posesión y tiros.", "Una pérdida al salir puede acabar en gol cerca de la portería."],
    jugadas: ["basculacion-bloque", "inferioridad-temporizar"],
    ejercicios: ["def-presion-bloque-bajo-pase-banda", "def-segundo-palo"],
    competencias: ["def-basculacion", "def-repliegue"],
    fuentes: ["S3", "S50"],
  },
  {
    id: "portero-jugador",
    nombre: "Defensa del portero-jugador",
    clase: "situacion",
    resumen: "Defender cuatro contra cinco cuando el rival juega con portero-jugador: proteger la zona de remate y presionar solo con una señal clara.",
    organizacion:
      "Normalmente en rombo o en cuadrado, cerrando el centro y la zona de remate. Palma defendió el portero-jugador de Benfica con un 1-3 que cortaba el pase cruzado (S61), y Argentina presionó al de Kazajistán con una señal clara (S58).",
    impedir: "El pase al jugador libre del lado contrario y el remate al segundo palo.",
    responsabilidades: ["El de delante: corta el pase cruzado.", "Los tres de atrás: protegen la zona de remate y el segundo palo.", "Al robar: mirar la portería vacía, pero tirar solo con la línea limpia."],
    claves: ["Presionar solo con una señal y todos a la vez.", "Defender primero el pase que más daño hace: el cruzado.", "Paciencia: el 5 contra 4 busca que alguien salte mal."],
    senales: ["Pase lento o horizontal: momento de presionar.", "Balón en la banda: bascular sin dejar el segundo palo."],
    errores: [
      { error: "Saltar solo al portero-jugador.", correccion: "Ver la situación «¿Saltar al portero-jugador?» en Decide tú." },
      { error: "Ir dos al balón y dejar a dos rivales libres.", correccion: "Uno sale y los demás cierran." },
    ],
    comoAtacarla: ["Circular rápido hasta que un defensor tenga que elegir entre dos atacantes.", "Atraer al defensor de delante a un lado y cambiar el juego con dos pases cortos."],
    adaptacion: ["Si el rival encuentra solución, cambiar la altura o la forma del bloque.", "Si vais ganando al final, proteger la zona de remate y no arriesgar faltas."],
    ventajas: ["Puede robar con la portería rival vacía.", "Una buena organización desgasta al ataque."],
    riesgos: ["Un salto mal coordinado deja un remate libre.", "Cansancio por bascular mucho tiempo."],
    jugadas: ["portero-jugador-5v4"],
    ejercicios: ["jue-portero-jugador"],
    competencias: ["def-inferioridad"],
    fuentes: ["S3", "S58", "S61"],
  },
  {
    id: "inferioridad",
    nombre: "Defender en inferioridad",
    clase: "situacion",
    resumen: "Cuando sois menos (por una expulsión o en una contra), proteger la portería y ganar tiempo hasta que llegan los compañeros.",
    organizacion: "Los que estáis se colocáis entre el balón y la portería, protegiendo el centro, y retrasáis la jugada en lugar de lanzaros.",
    impedir: "El pase que deja a un atacante solo ante el portero.",
    responsabilidades: ["El más cercano al balón: temporiza, tapa el pase si puede.", "Los demás: protegen el centro y el segundo palo.", "El portero: se encarga del tiro."],
    claves: ["Temporizar: retrasar es ganar.", "Tapar el pase y dejar el tiro al portero.", "No hacer faltas innecesarias."],
    senales: ["El balón se separa del pie del atacante: momento de robar.", "Llega un compañero: se recupera la igualdad."],
    errores: [
      { error: "Lanzarse a por el balón y dejar el pase libre.", correccion: "Retroceder perfilado y tapar el pase." },
      { error: "Quedarse en medio sin decidir.", correccion: "Decidir pronto qué se tapa: el pase o el tiro." },
    ],
    comoAtacarla: ["Fijar al defensor y pasar en el momento justo.", "Atacar rápido, antes de que lleguen los compañeros."],
    adaptacion: ["Si el atacante lleva el balón separado del pie, salir a robar.", "Si quedan segundos y vais ganando, proteger el área."],
    ventajas: ["Bien hecha, gana el tiempo que necesitan los compañeros.", "Obliga al rival a decidir rápido, y las prisas provocan errores."],
    riesgos: ["Un error deja una ocasión clara.", "Las faltas pueden castigar más."],
    jugadas: ["inferioridad-temporizar", "repliegue-3v2"],
    ejercicios: ["def-inferioridad-1v2", "def-inferioridad-con-portero", "def-inferioridad-2v3-repliegue"],
    competencias: ["def-inferioridad", "def-repliegue"],
    fuentes: ["S3", "S49"],
  },
];

export const defensaPorId = (id: string) => FICHAS_DEFENSIVAS.find((f) => f.id === id);
/** Fichas defensivas que se ven en una jugada de la cancha. */
export const defensasDeJugada = (jugadaId: string) => FICHAS_DEFENSIVAS.filter((f) => f.jugadas.includes(jugadaId));
/** Ancla de la ficha en Conceptos. */
export const enlaceDefensa = (id: string) => `/conceptos#defensa-${id}`;
