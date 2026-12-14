import type { IdFundamento } from "./fundamentos";
import type { NivelEvidencia } from "./types";

/**
 * Microlecciones de la Academia (2 a 5 minutos). Cada una tiene objetivo, explicación sencilla,
 * ejemplo de partido, errores comunes, ejercicios para practicarla, una pregunta de comprobación con
 * respuesta razonada y relación con otras lecciones. La animación o el diagrama, cuando ayuda, es una
 * jugada (`escenas.ts`) o una demostración de ejercicio (`catalogo-demos.ts`) que ya existe.
 *
 * Fuentes: las reglas citan S24 (Reglas de Juego de Futsal 2026-27); los principios tácticos, S3 y S4
 * (manuales de FIFA) como contexto. Lo demás es práctica de campo [P], sin revisión de un entrenador
 * titulado. Nada de esto está copiado de las fuentes: son explicaciones propias.
 */

export type NivelLeccion = "principiante" | "intermedio" | "avanzado" | "experto";

export type TemaLeccion = "tecnica" | "pase" | "movimiento" | "ataque" | "defensa" | "transicion" | "portero" | "reglas";

export const NIVELES_LECCION: readonly { id: NivelLeccion; nombre: string; descripcion: string }[] = [
  { id: "principiante", nombre: "Principiante", descripcion: "Las bases: dónde ponerte, cómo recibir y las reglas que más se usan." },
  { id: "intermedio", nombre: "Intermedio", descripcion: "Jugar en pareja y en equipo: combinar, cubrir y reaccionar." },
  { id: "avanzado", nombre: "Avanzado", descripcion: "Sistemas, presión, superioridades y juego con pívot." },
  { id: "experto", nombre: "Experto", descripcion: "Leer el partido y asumir riesgos con criterio." },
];

export const NOMBRE_TEMA_LECCION: Record<TemaLeccion, string> = {
  tecnica: "Técnica y control",
  pase: "Pase y recepción",
  movimiento: "Sin balón y espacios",
  ataque: "Ataque",
  defensa: "Defensa",
  transicion: "Transiciones",
  portero: "Portero",
  reglas: "Reglamento",
};

export interface OpcionRespuesta {
  texto: string;
  correcta: boolean;
  /** Por qué sí o por qué no: se muestra al comprobar. */
  explicacion: string;
}

export interface Leccion {
  id: string;
  titulo: string;
  nivel: NivelLeccion;
  tema: TemaLeccion;
  /** Tiempo de lectura y práctica mental, no de ejercicio. */
  minutos: 2 | 3 | 4 | 5;
  objetivo: string;
  /** La idea, en párrafos cortos y sin jerga innecesaria. */
  explicacion: string[];
  ejemplo: string;
  /** Jugada sobre la cancha (`escenaId`) o demostración de ejercicio (`demoId`). Como mucho una. */
  escenaId?: string;
  demoId?: string;
  errores: string[];
  /** Ejercicios de la biblioteca para practicarlo. */
  ejercicios: string[];
  pregunta: { enunciado: string; opciones: OpcionRespuesta[] };
  /** Lecciones relacionadas. */
  relacionadas: string[];
  fuentes: string[];
  nivelEvidencia: NivelEvidencia;
}

export const LECCIONES: readonly Leccion[] = [
  // ═════════════════ PRINCIPIANTE ═════════════════
  {
    id: "perfil-corporal",
    titulo: "Perfílate antes de recibir",
    nivel: "principiante",
    tema: "tecnica",
    minutos: 3,
    objetivo: "Colocar el cuerpo para ver el balón y el campo a la vez antes de que llegue el pase.",
    explicacion: [
      "Si recibes de espaldas al juego, solo ves a quien te pasa. Si te colocas de lado, ves el balón y también a tus compañeros y rivales.",
      "El momento es antes: mientras el balón viaja, abre un pie hacia donde quieres jugar y mira por encima del hombro.",
    ],
    ejemplo: "Eres ala en la banda y te llega el pase del cierre. De lado y con la pierna de fuera adelantada, controlas hacia delante en vez de devolver atrás.",
    demoId: "control-orientado",
    errores: [
      "Mirar solo el balón y descubrir al rival cuando ya lo tienes encima.",
      "Esperar quieto con los dos pies en paralelo.",
      "Controlar hacia el lado del defensor porque no lo habías visto.",
    ],
    ejercicios: ["tec-control-orientado", "pas-largo-cambio-orientacion"],
    pregunta: {
      enunciado: "El balón viaja hacia ti en la banda. ¿Qué haces primero?",
      opciones: [
        { texto: "Miro por encima del hombro y me coloco de lado.", correcta: true, explicacion: "Así decides antes de tocar el balón y ganas tiempo." },
        { texto: "Corro hacia el balón sin mirar nada más.", correcta: false, explicacion: "Llegas antes, pero sin saber si hay un rival detrás." },
        { texto: "Espero a controlarlo y después miro.", correcta: false, explicacion: "Cuando miras, el defensor ya ha llegado." },
      ],
    },
    relacionadas: ["pase-a-la-pierna", "apoyo-sin-balon"],
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "pase-a-la-pierna",
    titulo: "Pasa a la pierna que toca",
    nivel: "principiante",
    tema: "pase",
    minutos: 3,
    objetivo: "Elegir a qué pie o a qué espacio va el pase según dónde esté el rival.",
    explicacion: [
      "Un buen pase no llega solo al compañero: le dice qué hacer. Al pie alejado del rival, le deja protegerlo; delante, le invita a correr.",
      "En fútbol sala el pase suele ir raso y firme: el balón bota poco y un pase flojo se intercepta.",
    ],
    ejemplo: "El pívot tiene un defensor por su lado derecho: tu pase va a su pie izquierdo.",
    demoId: "pase-largo-cambio",
    errores: [
      "Pasar al pie más cercano al defensor.",
      "Pasar flojo en una zona con rivales.",
      "Pasar al sitio donde estaba el compañero y no a donde va.",
    ],
    ejercicios: ["tec-pared-pases", "pas-suela-companero", "tec-rondo"],
    pregunta: {
      enunciado: "Tu compañero corre hacia el espacio libre. ¿Dónde le pasas?",
      opciones: [
        { texto: "Por delante, en su carrera.", correcta: true, explicacion: "Recibe sin frenar y mantiene la ventaja." },
        { texto: "A sus pies, donde está ahora.", correcta: false, explicacion: "Cuando llegue el balón ya habrá pasado: tendrá que frenar o volver." },
        { texto: "Alto, para que lo baje con el pecho.", correcta: false, explicacion: "Es más lento y más difícil de controlar." },
      ],
    },
    relacionadas: ["perfil-corporal", "la-pared"],
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "la-suela",
    titulo: "La suela: tu herramienta en la pista",
    nivel: "principiante",
    tema: "tecnica",
    minutos: 2,
    objetivo: "Saber cuándo parar, proteger o mover el balón con la planta del pie.",
    explicacion: [
      "Pisar el balón lo detiene en seco y lo deja siempre al alcance. Con la suela puedes esconderlo del rival o cambiar de dirección en poco espacio.",
      "El peso se queda en la pierna de apoyo: la suela acaricia el balón, no lo aplasta.",
    ],
    ejemplo: "Un rival viene por tu derecha: pisas el balón y lo arrastras hacia la izquierda, poniendo tu cuerpo en medio.",
    demoId: "proteccion-suela",
    errores: [
      "Cargar el peso encima del balón.",
      "Pisarlo y quedarte mirándolo.",
      "Usar siempre el mismo pie.",
    ],
    ejercicios: ["reg-suela", "hab-proteccion-suela", "pas-suela-companero", "pas-pared-balon-pisado"],
    pregunta: {
      enunciado: "Al pisar el balón, ¿dónde está tu peso?",
      opciones: [
        { texto: "En la pierna de apoyo.", correcta: true, explicacion: "Así puedes mover el balón y no te resbalas." },
        { texto: "Encima del balón.", correcta: false, explicacion: "Te desequilibras y puedes torcerte el tobillo." },
        { texto: "Repartido a medias.", correcta: false, explicacion: "Pierdes libertad para mover el pie que pisa." },
      ],
    },
    relacionadas: ["perfil-corporal", "jugar-con-pivot"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "apoyo-sin-balon",
    titulo: "Sin balón también juegas: ofrece una línea de pase",
    nivel: "principiante",
    tema: "movimiento",
    minutos: 3,
    objetivo: "Moverte para que quien tiene el balón pueda pasarte sin que un rival lo corte.",
    explicacion: [
      "Una línea de pase es el camino libre entre el balón y tú. Si un rival está en medio, no existes para el pase.",
      "Muévete a un lado hasta que veas el balón sin nadie delante, y hazlo cuando tu compañero pueda mirarte.",
    ],
    ejemplo: "En un rondo, si el defensor te tapa, das dos pasos a un lado: ahora el pase entra.",
    demoId: "rondo-3v1",
    errores: [
      "Quedarte escondido detrás de un defensor.",
      "Pedir el balón pegado a quien lo tiene: un solo rival os tapa a los dos.",
      "Pasar y quedarte quieto mirando.",
    ],
    ejercicios: ["tec-rondo", "jue-amaga-y-pide", "jue-2v1-fijar", "tac-pared"],
    pregunta: {
      enunciado: "Un defensor está justo entre tú y quien tiene el balón. ¿Qué haces?",
      opciones: [
        { texto: "Me muevo a un lado hasta ver el balón libre.", correcta: true, explicacion: "Abres una línea de pase." },
        { texto: "Pido el balón más fuerte.", correcta: false, explicacion: "El pase seguirá chocando con el defensor." },
        { texto: "Me acerco al defensor.", correcta: false, explicacion: "Le facilitas tapar el pase." },
      ],
    },
    relacionadas: ["amplitud-y-profundidad", "la-pared"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "saques-cuatro-segundos",
    titulo: "Saques: cuatro segundos y cinco metros",
    nivel: "principiante",
    tema: "reglas",
    minutos: 3,
    objetivo: "Saber cómo se reanuda el juego en la banda, la esquina y la portería.",
    explicacion: [
      "El saque de banda se hace con el pie, con el balón quieto sobre la línea. Los rivales, a 5 metros como mínimo, y no vale gol directo. También se saca de banda si el balón toca el techo, desde el punto de la banda más cercano.",
      "En saques de banda, de esquina y de meta hay 4 segundos desde que el equipo está preparado o el árbitro lo indica.",
      "El saque de meta lo lanza el portero con la mano desde cualquier punto de su área; los rivales esperan fuera hasta que el balón está en juego.",
    ],
    ejemplo: "Saque de banda: antes de poner el balón, ya sabéis quién pide, quién bloquea y quién queda atrás. Cuatro segundos pasan rápido.",
    errores: [
      "Colocar el balón sin tener a nadie preparado y agotar los 4 segundos.",
      "Acercarse a menos de 5 metros en un saque rival.",
      "Tirar directo a portería en un saque de banda.",
    ],
    ejercicios: ["bp-banda-atras-tiro", "jue-3v3-porteros", "jue-salida-presion"],
    pregunta: {
      enunciado: "Sacas de banda y tiras directamente a portería. El balón entra sin que nadie lo toque. ¿Qué pasa?",
      opciones: [
        { texto: "No es gol: de un saque de banda no se puede marcar directamente.", correcta: true, explicacion: "Tiene que tocarlo antes otro jugador." },
        { texto: "Es gol.", correcta: false, explicacion: "El reglamento no permite gol directo de saque de banda." },
        { texto: "Se repite el saque.", correcta: false, explicacion: "No se repite: no es gol y se reanuda según la regla." },
      ],
    },
    relacionadas: ["faltas-acumuladas", "portero-pies-y-reloj"],
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
  {
    id: "entre-balon-y-porteria",
    titulo: "Defender: entre el balón y tu portería",
    nivel: "principiante",
    tema: "defensa",
    minutos: 3,
    objetivo: "Colocarte para que el atacante no tenga el camino directo a gol.",
    explicacion: [
      "Imagina una línea desde el balón hasta el centro de tu portería: tu sitio está sobre ella, a uno o dos pasos del atacante.",
      "Con las rodillas flexionadas y el cuerpo de lado puedes seguirle sin cruzar los pies y empujarle hacia la banda.",
    ],
    ejemplo: "El rival conduce por la derecha: te colocas un poco por dentro y le dejas la banda, donde el ángulo de tiro es peor.",
    demoId: "uno-v-uno-defensivo",
    errores: [
      "Lanzarte a por el balón y quedar superado.",
      "Defender de frente, con los pies en paralelo.",
      "Dejar libre el centro.",
    ],
    ejercicios: ["def-perfil-desplazamientos", "def-1v1-porteria", "def-temporizar-banda"],
    pregunta: {
      enunciado: "¿Hacia dónde conviene llevar al atacante?",
      opciones: [
        { texto: "Hacia la banda.", correcta: true, explicacion: "Allí tiene menos ángulo y menos opciones." },
        { texto: "Hacia el centro.", correcta: false, explicacion: "Es donde más peligro tiene su tiro." },
        { texto: "Da igual mientras no te regatee.", correcta: false, explicacion: "La posición también decide cuánto peligro crea." },
      ],
    },
    relacionadas: ["presionar-y-cubrir", "temporizar"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "control-orientado",
    titulo: "Control orientado: el primer toque ya decide",
    nivel: "principiante",
    tema: "tecnica",
    minutos: 3,
    objetivo: "Usar el primer toque para llevar el balón hacia donde vas a jugar, no para dejarlo parado debajo del cuerpo.",
    explicacion: [
      "Antes de que llegue el balón, mira dónde hay sitio. Así el primer toque ya sale hacia allí.",
      "Toca con la suela o con el interior lo justo para dejar el balón a un paso, en la dirección de tu siguiente acción.",
    ],
    ejemplo: "Recibes en la banda y ves el centro libre: orientas el primer toque hacia dentro y en el segundo ya estás pasando o tirando.",
    demoId: "tec-mirar-antes",
    errores: [
      "Parar el balón sin haber mirado antes.",
      "Un toque demasiado largo, que lo deja al alcance del rival.",
      "Orientarlo siempre hacia el mismo lado.",
    ],
    ejercicios: ["tec-mirar-antes", "tec-control-orientado", "hab-control-aereo-dos-puertas", "tiro-control-suela"],
    pregunta: {
      enunciado: "¿Cuándo conviene decidir hacia dónde orientar el control?",
      opciones: [
        { texto: "Antes de que llegue el balón, tras mirar.", correcta: true, explicacion: "El primer toque ya puede ir hacia el sitio libre." },
        { texto: "Cuando el balón ya está quieto a tus pies.", correcta: false, explicacion: "Has dado tiempo al rival para colocarse." },
        { texto: "Siempre hacia delante, pase lo que pase.", correcta: false, explicacion: "Delante puede estar el rival; depende de lo que hayas visto." },
      ],
    },
    relacionadas: ["perfil-corporal", "la-suela"],
    fuentes: ["S25"],
    nivelEvidencia: "P",
  },
  {
    id: "portero-angulo",
    titulo: "Portero: muévete en arco y espera el golpeo",
    nivel: "principiante",
    tema: "portero",
    minutos: 3,
    objetivo: "Colocarte entre el balón y la portería y llegar quieto y equilibrado al momento del tiro.",
    explicacion: [
      "Tu sitio está en la línea entre el balón y el centro de la portería, un poco por delante de la línea de gol: así queda menos portería libre.",
      "Cuando el balón se mueve, te desplazas en arco sin cruzar los pies. Cuando van a tirar, te paras en posición base.",
    ],
    ejemplo: "El balón pasa del centro a la banda: te deslizas en arco hacia ese lado y te paras antes de que el atacante golpee.",
    demoId: "por-arco",
    errores: [
      "Quedarte pegado a la línea de gol.",
      "Cruzar los pies al desplazarte.",
      "Seguir en movimiento cuando sale el tiro.",
    ],
    ejercicios: ["por-arco-posicion", "por-salir-volver", "por-pasito-antes-del-tiro", "por-desvio-banda", "por-linea-meta-dos-opciones"],
    pregunta: {
      enunciado: "¿Qué conviene hacer justo cuando el atacante va a golpear?",
      opciones: [
        { texto: "Estar parado en posición base.", correcta: true, explicacion: "Desde parado puedes reaccionar hacia cualquier lado." },
        { texto: "Seguir desplazándote para ganar sitio.", correcta: false, explicacion: "En movimiento es difícil cambiar de dirección." },
        { texto: "Tirarte antes al lado que supones.", correcta: false, explicacion: "El atacante solo tiene que elegir el otro." },
      ],
    },
    relacionadas: ["portero-pies-y-reloj", "entre-balon-y-porteria"],
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },
  {
    id: "portero-desplazamientos",
    titulo: "Portero: desplázate sin cruzar las piernas",
    nivel: "principiante",
    tema: "portero",
    minutos: 3,
    objetivo: "Llegar a tiempo y en equilibrio a cada posición, con pasos laterales cortos y sin cruzar las piernas.",
    explicacion: [
      "En fútbol sala el balón cambia de lado en un segundo. Si cruzas las piernas o das zancadas, cuando llega el tiro estás a medio paso y no puedes reaccionar.",
      "Muévete con pasos laterales cortos y rápidos, con las rodillas flexionadas, el peso en la parte delantera de los pies y las manos a la altura de la cintura.",
      "Cuando el rival vaya a golpear, para y apóyate en los dos pies, en posición base: desde ahí puedes ir hacia cualquier lado.",
    ],
    ejemplo: "El rival pasa el balón de una banda a la otra: das tres pasos laterales cortos por el arco, frenas con los dos pies en el suelo justo cuando el ala controla y estás preparado para su tiro.",
    escenaId: "portero-desplazamientos",
    errores: [
      "Cruzar las piernas: si el tiro llega en ese momento, no puedes caer hacia ese lado.",
      "Desplazarte erguido y tener que agacharte antes de poder reaccionar.",
      "Seguir moviéndote cuando el rival ya golpea en vez de estar parado y apoyado.",
    ],
    ejercicios: ["por-desplazamientos", "por-arco-posicion", "por-salir-volver", "por-segundo-palo-pase"],
    pregunta: {
      enunciado: "¿Qué haces en el momento en que el rival va a tirar?",
      opciones: [
        { texto: "Seguir desplazándome para llegar antes al palo.", correcta: false, explicacion: "En movimiento solo puedes reaccionar hacia donde ya ibas." },
        { texto: "Parar y apoyarme en los dos pies, en posición base.", correcta: true, explicacion: "Desde ahí puedes reaccionar hacia los dos lados." },
        { texto: "Saltar hacia el centro de la portería.", correcta: false, explicacion: "En el aire no puedes cambiar de dirección cuando sale el tiro." },
      ],
    },
    relacionadas: ["portero-angulo", "portero-uno-contra-uno"],
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },

  // ═════════════════ INTERMEDIO ═════════════════
  {
    id: "la-pared",
    titulo: "La pared: pasa y acelera",
    nivel: "intermedio",
    tema: "ataque",
    minutos: 3,
    objetivo: "Superar a un defensor combinando con un compañero que te devuelve al primer toque.",
    explicacion: [
      "Pasas y, nada más soltar el balón, corres al espacio por el otro lado del defensor.",
      "Quien recibe devuelve a un toque y al espacio, no a tus pies.",
    ],
    ejemplo: "Ala con un defensor delante y pívot cerca: pase al pívot, acelera por la espalda del defensor y recibe de cara.",
    escenaId: "pared",
    errores: [
      "Pasar y mirar cómo llega el balón antes de correr.",
      "Devolver a los pies en vez de al espacio.",
      "Correr por el mismo lado por el que está el defensor.",
    ],
    ejercicios: ["tac-pared", "fin-pared-tiro", "hab-paredes-movimiento"],
    pregunta: {
      enunciado: "¿Cuándo debe salir quien da el primer pase?",
      opciones: [
        { texto: "En cuanto suelta el balón.", correcta: true, explicacion: "El defensor mira el balón un instante: ahí ganas la ventaja." },
        { texto: "Cuando el compañero controla.", correcta: false, explicacion: "El defensor ya habrá girado contigo." },
        { texto: "Cuando recibe la devolución.", correcta: false, explicacion: "No habrá devolución al espacio si no te has movido." },
      ],
    },
    relacionadas: ["paralela-y-diagonal", "jugar-con-pivot"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "paralela-y-diagonal",
    titulo: "Paralela y diagonal: dos desmarques, dos mensajes",
    nivel: "intermedio",
    tema: "movimiento",
    minutos: 3,
    objetivo: "Elegir entre correr pegado a la banda o cortar hacia dentro según deje el defensor.",
    explicacion: [
      "La paralela corre junto a la banda y estira a la defensa. La diagonal corta hacia el centro, el espacio más peligroso.",
      "Mira a tu defensor: si te da la banda, paralela; si te da el centro, diagonal.",
    ],
    ejemplo: "El cierre tiene el balón: un ala va en paralela y el otro en diagonal. La defensa debe elegir a quién seguir.",
    escenaId: "paralela-diagonal",
    errores: [
      "Los dos al mismo espacio.",
      "Desmarcarse antes de que el poseedor pueda pasar.",
      "Correr siempre el mismo movimiento.",
    ],
    ejercicios: ["tac-paralela-diagonal", "jue-3v2-finalizar"],
    pregunta: {
      enunciado: "Tu defensor se coloca por dentro y te deja la banda. ¿Qué haces?",
      opciones: [
        { texto: "Una paralela por la banda.", correcta: true, explicacion: "Atacas el espacio que te ha dejado." },
        { texto: "Una diagonal hacia su espalda por dentro.", correcta: false, explicacion: "Ahí está él: es más fácil que corte el pase." },
        { texto: "Me quedo quieto esperando.", correcta: false, explicacion: "Sin movimiento no hay ventaja." },
      ],
    },
    relacionadas: ["apoyo-sin-balon", "sistemas-juego"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "amplitud-y-profundidad",
    titulo: "Ocupar la pista: amplitud y profundidad",
    nivel: "intermedio",
    tema: "movimiento",
    minutos: 4,
    objetivo: "Repartiros para que la defensa tenga que cubrir más espacio.",
    explicacion: [
      "Amplitud es ocupar las dos bandas; profundidad, tener a alguien adelantado que amenace la portería.",
      "Si los cuatro os juntáis alrededor del balón, cuatro defensores bastan para taparos. Separados, aparecen huecos.",
    ],
    ejemplo: "Un cierre atrás, dos alas abiertas y un pívot arriba: entre cada par de defensores hay un pasillo posible.",
    demoId: "jue-4v3",
    errores: [
      "Ir todos hacia el balón.",
      "Pisar la misma altura que un compañero.",
      "Abrirse tanto que el pase ya no llega con garantías.",
    ],
    ejercicios: ["jue-3v3-porteros", "jue-4v3-superioridad", "tac-rotacion-40"],
    pregunta: {
      enunciado: "¿Qué consigue tener a alguien abierto en el lado contrario del balón?",
      opciones: [
        { texto: "Obliga a un defensor a vigilarlo y abre espacio por dentro.", correcta: true, explicacion: "Además, es el destino del cambio de juego y del segundo palo." },
        { texto: "Nada, está lejos del balón.", correcta: false, explicacion: "Estar lejos también influye: estira a la defensa." },
        { texto: "Que descanse.", correcta: false, explicacion: "Sigue jugando: su posición condiciona a la defensa." },
      ],
    },
    relacionadas: ["paralela-y-diagonal", "segundo-palo"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "presionar-y-cubrir",
    titulo: "Presionar y cubrir: nunca solo",
    nivel: "intermedio",
    tema: "defensa",
    minutos: 3,
    objetivo: "Coordinar al defensor del balón con el compañero que protege su espalda.",
    explicacion: [
      "El más cercano presiona. El siguiente se coloca en diagonal por detrás: si superan al primero, llega él.",
      "Cuando el balón cambia de atacante, los papeles se intercambian.",
    ],
    ejemplo: "2 contra 2 en la banda: tu compañero sale al balón y tú te quedas dos pasos por detrás y por dentro, viendo a tu atacante.",
    escenaId: "cobertura-2v2",
    errores: [
      "Los dos al balón.",
      "Cubrir en línea recta detrás del compañero.",
      "No avisar: «voy» y «cubro» evitan dudas.",
    ],
    ejercicios: ["tac-cobertura", "def-2v2-porterias-diagonales", "def-cambio-marca", "def-basculacion", "def-bloque-medio-franjas"],
    pregunta: {
      enunciado: "Presiona tu compañero. ¿Dónde te colocas?",
      opciones: [
        { texto: "En diagonal por detrás, viendo balón y atacante.", correcta: true, explicacion: "Puedes cubrir si le superan sin perder a tu marca." },
        { texto: "A su lado, a la misma altura.", correcta: false, explicacion: "Un pase o un regate os supera a los dos." },
        { texto: "Pegado a mi atacante, sin mirar el balón.", correcta: false, explicacion: "Si le superan, nadie llega a tiempo." },
      ],
    },
    relacionadas: ["entre-balon-y-porteria", "basculacion"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "temporizar",
    titulo: "Temporizar: ganar tiempo cuando sois menos",
    nivel: "intermedio",
    tema: "defensa",
    minutos: 3,
    objetivo: "Frenar un ataque en inferioridad sin lanzarte, hasta que llegue ayuda.",
    explicacion: [
      "En 1 contra 2, ir a por el balón regala el pase al libre. Retrocede despacio por el centro, entre el balón y tu portería.",
      "Amaga para que duden: cada segundo que ganas acerca a un compañero.",
    ],
    ejemplo: "Dos rivales salen al contraataque. Te colocas en medio, retrocedes y les obligas a pasarse lejos de la portería.",
    demoId: "inferioridad-1v2",
    errores: [
      "Salir a por quien conduce.",
      "Retroceder de golpe hasta la línea de gol.",
      "Mirar solo el balón y perder al segundo atacante.",
    ],
    ejercicios: ["def-inferioridad-1v2", "def-repliegue", "jue-transicion-oleadas"],
    pregunta: {
      enunciado: "Estás solo ante dos atacantes y a 10 metros de tu portería. ¿Qué priorizas?",
      opciones: [
        { texto: "Proteger el centro y retroceder poco a poco.", correcta: true, explicacion: "Ganas tiempo y les dejas opciones peores." },
        { texto: "Robar cuanto antes.", correcta: false, explicacion: "Si fallas, quedan dos contra el portero." },
        { texto: "Marcar al que no tiene el balón.", correcta: false, explicacion: "El poseedor avanzaría libre hasta la portería." },
      ],
    },
    relacionadas: ["primer-segundo", "entre-balon-y-porteria"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "primer-segundo",
    titulo: "Transiciones: el primer segundo decide",
    nivel: "intermedio",
    tema: "transicion",
    minutos: 3,
    objetivo: "Cambiar de atacar a defender (y al revés) sin quedarte mirando.",
    explicacion: [
      "Al perder el balón, el más cercano presiona de inmediato para frenar la salida; los demás vuelven por el centro.",
      "Al recuperarlo, mira primero hacia delante: si hay ventaja, atácala antes de que se ordenen.",
    ],
    ejemplo: "Tu tiro se para: en vez de lamentarte, tapas el saque rápido del portero.",
    demoId: "jue-presion",
    errores: [
      "Quedarte mirando tu tiro o protestar.",
      "Presionar todos sin que nadie quede atrás.",
      "Recuperar y jugar atrás teniendo superioridad delante.",
    ],
    ejercicios: ["jue-presion-tras-perdida", "jue-transicion-oleadas", "def-repliegue"],
    pregunta: {
      enunciado: "Acabas de perder el balón cerca del área rival. ¿Qué haces?",
      opciones: [
        { texto: "Presiono al que lo tiene mientras un compañero queda atrás.", correcta: true, explicacion: "Puedes recuperarlo arriba sin dejar la espalda libre." },
        { texto: "Espero a ver qué hace.", correcta: false, explicacion: "Le das tiempo para encontrar el pase de contraataque." },
        { texto: "Vuelvo andando a mi sitio.", correcta: false, explicacion: "Tu equipo defiende con uno menos." },
      ],
    },
    relacionadas: ["temporizar", "presion-alta"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "faltas-acumuladas",
    titulo: "Faltas acumuladas: defender con la cabeza",
    nivel: "intermedio",
    tema: "reglas",
    minutos: 3,
    objetivo: "Entender qué cambia a partir de la sexta falta de tu equipo en un tiempo.",
    explicacion: [
      "Las faltas castigadas con tiro libre directo se acumulan por equipo y por tiempo.",
      "Desde la sexta, el tiro libre directo se lanza sin barrera, en general desde la marca de 10 metros.",
      "Si la falta fue fuera del área pero más cerca de la línea de fondo que esa marca, el equipo que ataca elige entre los 10 metros y el lugar de la falta.",
    ],
    ejemplo: "Lleváis cinco faltas y quedan tres minutos: se defiende con distancia y sin meter la pierna por detrás.",
    errores: [
      "No saber cuántas faltas lleva el equipo.",
      "Cortar un contraataque lejano con una falta cuando ya lleváis cinco.",
      "Protestar desde el banquillo.",
    ],
    ejercicios: ["def-temporizar-banda", "def-1v1-porteria"],
    pregunta: {
      enunciado: "Vuestra sexta falta del tiempo ocurre cerca del centro de la pista. ¿Cómo se saca?",
      opciones: [
        { texto: "Tiro libre directo sin barrera desde los 10 metros.", correcta: true, explicacion: "Es la ocasión que la regla da al rival por acumular faltas." },
        { texto: "Tiro libre directo con barrera, donde fue la falta.", correcta: false, explicacion: "Desde la sexta ya no hay barrera." },
        { texto: "Penalti desde 6 metros.", correcta: false, explicacion: "El penalti es para faltas dentro del área." },
      ],
    },
    relacionadas: ["saques-cuatro-segundos", "temporizar"],
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
  {
    id: "portero-pies-y-reloj",
    titulo: "Portero: manos, pies y reloj",
    nivel: "intermedio",
    tema: "portero",
    minutos: 4,
    objetivo: "Decidir rápido respetando las limitaciones del portero.",
    explicacion: [
      "En su propia mitad, el portero no puede tener el balón más de 4 segundos, con las manos o con los pies.",
      "Después de jugarlo, no puede volver a tocarlo en su mitad si un compañero se lo devuelve a propósito sin que lo haya tocado un rival.",
      "Por eso conviene mirar antes de recibir: al salir de la portería ya sabes a quién jugar.",
    ],
    ejemplo: "Bloqueas un tiro: mientras te levantas, miras al ala que ya corre y sacas con la mano.",
    demoId: "portero-pies-pared",
    errores: [
      "Empezar a mirar cuando ya corren los 4 segundos.",
      "Recibir una cesión que no puedes tocar.",
      "Sacar a un compañero con el rival encima.",
    ],
    ejercicios: ["por-pies-pared", "por-pisar-cambiar-pie", "jue-salida-presion", "por-saque-segun-distancia"],
    pregunta: {
      enunciado: "Sacas a un compañero, él te la devuelve sin que ningún rival la toque y estás en tu mitad. ¿Puedes tocarla?",
      opciones: [
        { texto: "No.", correcta: true, explicacion: "La regla no permite esa cesión en tu propia mitad." },
        { texto: "Sí, con los pies.", correcta: false, explicacion: "Tampoco con los pies: la limitación es tocarla, de cualquier forma." },
        { texto: "Sí, si estoy dentro del área.", correcta: false, explicacion: "El área no cambia la regla: cuenta toda tu mitad." },
      ],
    },
    relacionadas: ["saques-cuatro-segundos", "salida-de-presion"],
    fuentes: ["S24", "S4"],
    nivelEvidencia: "E",
  },
  {
    id: "portero-blocar-desviar",
    titulo: "Portero: atrapar, desviar y caer sin hacerte daño",
    nivel: "intermedio",
    tema: "portero",
    minutos: 4,
    objetivo: "Elegir entre atrapar el balón o desviarlo lejos de la portería, y caer de lado protegiendo el cuerpo.",
    explicacion: [
      "Si el tiro llega a tu cuerpo y puedes controlarlo, atrápalo: las manos detrás del balón, con los pulgares y los índices casi juntos, y llévalo al pecho.",
      "Si llega fuerte, lejos de ti o hay rivales cerca esperando el rechace, desvíalo hacia la banda, nunca hacia el centro del área.",
      "Para caer, baja primero y cae de lado, sobre el costado y la cadera, no sobre el codo ni la rodilla. Luego levántate rápido: el siguiente balón puede llegar enseguida.",
    ],
    ejemplo: "Un tiro raso y fuerte va a tu derecha con el pívot rival esperando el rechace: en vez de intentar atraparlo, lo desvías con la mano hacia la banda y el pívot se queda sin balón.",
    demoId: "blocaje",
    errores: [
      "Poner las manos a los lados del balón en vez de detrás: se escapa entre ellas.",
      "Rechazar hacia el centro del área, donde esperan los rivales.",
      "Caer apoyando primero el codo o la rodilla.",
      "Quedarse en el suelo mirando el balón en lugar de levantarse.",
    ],
    ejercicios: ["por-blocaje", "por-caidas", "por-desvio-banda", "por-blocar-sacar", "por-segundo-balon"],
    pregunta: {
      enunciado: "Te llega un tiro fuerte y hay un rival cerca esperando el rechace. ¿Qué haces?",
      opciones: [
        { texto: "Despejarlo con fuerza hacia el centro.", correcta: false, explicacion: "El centro del área es justo donde espera el rival." },
        { texto: "Intentar atraparlo siempre, aunque se escape.", correcta: false, explicacion: "Atrapar es mejor solo si estás seguro: un balón que se escapa es un regalo para el rival." },
        { texto: "Desviarlo hacia la banda.", correcta: true, explicacion: "Así el rechace no le llega al rival que espera." },
      ],
    },
    relacionadas: ["portero-angulo", "portero-desplazamientos"],
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },
  {
    id: "uno-contra-uno-defensivo",
    titulo: "1 contra 1: frena, perfílate y elige tú el lado",
    nivel: "intermedio",
    tema: "defensa",
    minutos: 3,
    objetivo: "Defender a quien te encara sin lanzarte, llevándolo hacia donde hace menos daño.",
    explicacion: [
      "Sal rápido a acercarte, pero frena a un paso largo (1 a 1,5 metros): llegar lanzado es la forma más fácil de que te superen.",
      "Con el cuerpo de lado y algo hacia el centro, le dejas libre solo la banda. Retrocede a su ritmo y entra cuando se le separe el balón.",
    ],
    ejemplo: "El ala rival te encara en la banda: frenas, cierras el centro, lo acompañas hacia la esquina y robas cuando el toque se le va.",
    demoId: "temporizar-banda",
    errores: [
      "Llegar corriendo sin frenar.",
      "Colocarte de frente, con los pies en paralelo.",
      "Meter el pie cuando el atacante controla bien el balón.",
    ],
    ejercicios: ["def-1v1-porteria", "def-temporizar-banda", "def-1v1-apoyo-diagonal", "reg-1v1"],
    pregunta: {
      enunciado: "El atacante tiene el balón controlado y te encara. ¿Qué haces?",
      opciones: [
        { texto: "Aguantar de lado y esperar a que se le separe el balón.", correcta: true, explicacion: "Ganas tiempo para la ayuda y robas con menos riesgo." },
        { texto: "Entrar cuanto antes para no darle tiempo.", correcta: false, explicacion: "Con el balón controlado, un amago te deja superado." },
        { texto: "Retroceder hasta tu área sin acercarte.", correcta: false, explicacion: "Le regalas distancia para levantar la cabeza y tirar." },
      ],
    },
    relacionadas: ["entre-balon-y-porteria", "temporizar"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "interceptar",
    titulo: "Interceptar: llega antes que el pase",
    nivel: "intermedio",
    tema: "defensa",
    minutos: 3,
    objetivo: "Robar cortando la línea de pase en lugar de disputar el balón cuerpo a cuerpo.",
    explicacion: [
      "Colócate un poco fuera de la línea del pase, de modo que veas a la vez el balón y a quien lo va a recibir.",
      "Si te ven en medio, no pasarán por ahí. Espera el pase lento o anunciado y entonces da el paso adelante.",
    ],
    ejemplo: "El cierre rival repite un pase flojo al ala: dejas que lo vuelva a intentar, te cruzas y sales jugando hacia delante.",
    demoId: "interceptar-lineas",
    errores: [
      "Quedarte en la línea del pase desde el principio.",
      "Saltar a por todos los pases y dejar tu espalda libre.",
      "Mirar solo el balón y perder al receptor.",
    ],
    ejercicios: ["def-interceptar-lineas", "jue-presion-tras-perdida", "def-basculacion"],
    pregunta: {
      enunciado: "¿Desde dónde se intercepta mejor?",
      opciones: [
        { texto: "Algo fuera de la línea, viendo balón y receptor.", correcta: true, explicacion: "El pase te parece posible al rival y tú llegas a tiempo." },
        { texto: "Justo en medio de la línea de pase.", correcta: false, explicacion: "El pasador te ve y elige otra opción." },
        { texto: "Pegado a la espalda del receptor sin ver el balón.", correcta: false, explicacion: "No sabes cuándo sale el pase." },
      ],
    },
    relacionadas: ["presionar-y-cubrir", "uno-contra-uno-defensivo"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "cuando-regatear",
    titulo: "Regatear: cuándo y cómo",
    nivel: "intermedio",
    tema: "tecnica",
    minutos: 4,
    objetivo: "Elegir el momento y el sitio para superar a un rival, y salir acelerando.",
    explicacion: [
      "El regate compensa cuando ganarlo deja ventaja (una línea de tiro o un compañero libre) y perderlo no deja solo a tu portero.",
      "El engaño es el cambio: de ritmo o de dirección. Frenas o amagas para que el defensor se pare, y arrancas antes que él.",
    ],
    ejemplo: "Estás de ala en campo rival con el cierre cubriendo detrás: pisas el balón, el defensor se detiene y sales por fuera acelerando.",
    demoId: "reg-frena-arranca-suela",
    errores: [
      "Regatear siendo el último jugador de campo.",
      "Hacer el amago y no acelerar después.",
      "Seguir regateando cuando ya hay un compañero libre.",
    ],
    ejercicios: ["reg-frena-arranca-suela", "reg-pie-a-pie", "hab-control-con-finta", "reg-2v2-calle"],
    pregunta: {
      enunciado: "Eres el último jugador de campo y te presionan. ¿Qué es más prudente?",
      opciones: [
        { texto: "Asegurar el balón: pasar o protegerlo hasta tener apoyo.", correcta: true, explicacion: "Perderlo ahí deja al rival solo ante tu portero." },
        { texto: "Regatear: si sale bien, hay ventaja.", correcta: false, explicacion: "El premio es pequeño y el error, casi un gol." },
        { texto: "Conducir hacia tu portería sin mirar.", correcta: false, explicacion: "No resuelves la presión y pierdes de vista al compañero." },
      ],
    },
    relacionadas: ["la-suela", "perfil-corporal"],
    fuentes: ["S26", "S35"],
    nivelEvidencia: "P",
  },
  {
    id: "elegir-remate",
    titulo: "Elige el remate según lo que veas",
    nivel: "intermedio",
    tema: "ataque",
    minutos: 4,
    objetivo: "Decidir entre colocar, golpear rápido o pasar según el tiempo, el espacio y el portero.",
    explicacion: [
      "Con un instante y el portero colocado, el interior da precisión: raso y junto al poste contrario suele ser difícil de alcanzar.",
      "Con el defensor encima no hay tiempo para armar la pierna: un golpeo corto y rápido sirve más que uno fuerte que no llega a salir.",
    ],
    ejemplo: "Recibes cerca del área con el defensor llegando: controlas orientado y tiras raso antes de que meta el pie.",
    demoId: "tiro-interior",
    errores: [
      "Mirar el balón y no ver dónde está el portero.",
      "Buscar siempre potencia, aunque no haya sitio.",
      "Tirar desde un ángulo muy cerrado con un compañero solo en el segundo palo.",
    ],
    ejercicios: ["tiro-interior-colocado", "tiro-puntera-dianas", "tiro-juego-zonas", "tiro-empeine-tras-enganche", "tiro-pierna-menos-habil-doble-valor"],
    pregunta: {
      enunciado: "Tienes el defensor encima y poco espacio. ¿Qué remate encaja mejor?",
      opciones: [
        { texto: "Uno corto y rápido, sin armar mucho la pierna.", correcta: true, explicacion: "Sale antes de que llegue el pie del defensor." },
        { texto: "Un golpeo con mucha carrera previa.", correcta: false, explicacion: "No hay sitio ni tiempo: te lo bloquean." },
        { texto: "Parar el balón y esperar a que se aparte.", correcta: false, explicacion: "Cada instante cierra más el hueco." },
      ],
    },
    relacionadas: ["control-orientado", "superioridad"],
    fuentes: ["S28"],
    nivelEvidencia: "P",
  },
  {
    id: "repliegue",
    titulo: "Repliegue: primero el centro",
    nivel: "intermedio",
    tema: "transicion",
    minutos: 3,
    objetivo: "Volver tras perder el balón por el camino que protege la portería, sin ir todos a por quien conduce.",
    explicacion: [
      "Los más adelantados al balón retroceden por el centro y escalonados: ganan tiempo sin lanzarse.",
      "Quien se quedó atrás en la jugada vuelve por el camino más corto a su portería y ocupa el hueco que falta, normalmente el segundo palo.",
    ],
    ejemplo: "Perdéis el balón atacando: dos aguantan por dentro mientras el tercero esprinta y llega a cubrir el palo lejano.",
    demoId: "def-repliegue",
    errores: [
      "Correr de espaldas al balón sin mirarlo.",
      "Ir dos a por el que conduce.",
      "Volver pegado a la banda, por el camino largo.",
    ],
    ejercicios: ["def-repliegue", "jue-transicion-oleadas", "jue-2v1-repliegue-dos-porterias", "def-3v2-tercero-toca-poste"],
    pregunta: {
      enunciado: "Vuelves el último tras la pérdida. ¿Hacia dónde corres primero?",
      opciones: [
        { texto: "Por el camino más corto hacia tu portería.", correcta: true, explicacion: "Recuperas la igualdad donde se marca el gol." },
        { texto: "Directo al balón, aunque ya haya un compañero.", correcta: false, explicacion: "Dejáis libre al resto de atacantes." },
        { texto: "A la banda donde estabas antes.", correcta: false, explicacion: "Es el camino largo y llegas tarde." },
      ],
    },
    relacionadas: ["primer-segundo", "temporizar"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "corner-ensayado",
    titulo: "Córner: acordar, arrastrar y llegar",
    nivel: "intermedio",
    tema: "ataque",
    minutos: 4,
    objetivo: "Sacar de esquina con un plan sencillo que se ejecute dentro de los cuatro segundos.",
    explicacion: [
      "Los rivales están a 5 metros del balón y tienes 4 segundos: la señal y el papel de cada uno se acuerdan antes de colocarlo.",
      "Uno corre para arrastrar a un defensor, otro ocupa el sitio con una pantalla quieta y sin empujar, y el tirador llega al hueco que se abre.",
    ],
    ejemplo: "A la señal, un compañero ataca el primer palo y se lleva a su marcador; el pase atrás encuentra al tirador, que remata de primera.",
    escenaId: "corner-bloqueo",
    errores: [
      "Pensar la jugada con el balón ya colocado.",
      "Mover la pantalla y chocar con el defensor.",
      "Mirar fijamente al destinatario desde el principio.",
    ],
    ejercicios: ["jue-corner-pantalla", "tiro-segundo-palo", "pas-primera-pared"],
    pregunta: {
      enunciado: "¿Cuándo se acuerda quién hace qué?",
      opciones: [
        { texto: "Antes de colocar el balón.", correcta: true, explicacion: "Los 4 segundos son para ejecutar, no para organizarse." },
        { texto: "Mientras corren los 4 segundos.", correcta: false, explicacion: "Se acaba el tiempo y el rival se queda con el balón." },
        { texto: "No hace falta: cada uno improvisa.", correcta: false, explicacion: "Dos compañeros pueden ir al mismo sitio." },
      ],
    },
    relacionadas: ["saques-cuatro-segundos", "segundo-palo"],
    fuentes: ["S24", "S3"],
    nivelEvidencia: "P",
  },

  // ═════════════════ AVANZADO ═════════════════
  {
    id: "superioridad",
    titulo: "Superioridad: fija y suelta",
    nivel: "avanzado",
    tema: "ataque",
    minutos: 3,
    objetivo: "Convertir un jugador de más en una ocasión clara.",
    explicacion: [
      "Con ventaja numérica, quien conduce avanza hacia un defensor hasta obligarle a salir: eso es fijarlo.",
      "En ese instante, el balón va al compañero que ha quedado libre.",
    ],
    ejemplo: "3 contra 2: conduces por el centro, sale un defensor y pasas a la banda libre; el tercero llega al segundo palo.",
    demoId: "jue-3v2",
    errores: [
      "Pasar sin haber atraído a nadie.",
      "Conducir hasta chocar con el defensor.",
      "Los compañeros se acercan al balón y los defensores bastan para todos.",
    ],
    ejercicios: ["jue-2v1-fijar", "jue-3v2-finalizar", "jue-4v3-superioridad"],
    pregunta: {
      enunciado: "2 contra 1: ¿cuál es la señal para pasar?",
      opciones: [
        { texto: "Cuando el defensor se compromete contigo.", correcta: true, explicacion: "Ya no puede llegar a tu compañero." },
        { texto: "Nada más salir.", correcta: false, explicacion: "El defensor tiene tiempo de cambiar de marca." },
        { texto: "Cuando estás encima del defensor.", correcta: false, explicacion: "Es fácil que intercepte el pase." },
      ],
    },
    relacionadas: ["amplitud-y-profundidad", "segundo-palo"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "sistemas-juego",
    titulo: "Sistemas 3-1, 4-0 y 2-2",
    nivel: "avanzado",
    tema: "ataque",
    minutos: 5,
    objetivo: "Reconocer cómo se reparten los cuatro jugadores de campo y qué pide cada reparto.",
    explicacion: [
      "En el 3-1 hay un pívot adelantado como referencia y tres que circulan detrás.",
      "En el 4-0 no hay referencia fija: se basa en rotaciones y en atacar la espalda de la defensa.",
      "En el 2-2 hay dos atrás y dos delante. Los equipos cambian de uno a otro durante el partido; no hay pruebas de que uno sea mejor que otro.",
    ],
    ejemplo: "Si vuestro pívot está marcado muy de cerca, pasáis a 4-0 para sacar a su defensor del área.",
    escenaId: "rotacion-40",
    errores: [
      "Quedarse en la posición de salida sin rotar.",
      "Rotar todos a la vez hacia el mismo sitio.",
      "Elegir un sistema que no encaja con quienes juegan.",
    ],
    ejercicios: ["tac-rotacion-40", "jue-4v4-condicionado"],
    pregunta: {
      enunciado: "¿Qué define al 4-0?",
      opciones: [
        { texto: "No hay un pívot fijo: se juega con rotaciones.", correcta: true, explicacion: "La profundidad la da el que rompe en cada momento." },
        { texto: "Cuatro defensas que nunca suben.", correcta: false, explicacion: "No describe posiciones defensivas, sino cómo se ataca." },
        { texto: "Cuatro pívots delante.", correcta: false, explicacion: "Precisamente no hay referencia adelantada fija." },
      ],
    },
    relacionadas: ["jugar-con-pivot", "paralela-y-diagonal"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "jugar-con-pivot",
    titulo: "Jugar con el pívot",
    nivel: "avanzado",
    tema: "ataque",
    minutos: 4,
    objetivo: "Usar al pívot para girar, descargar o arrastrar defensores.",
    explicacion: [
      "El pívot recibe de espaldas y protege con el cuerpo. Tiene dos salidas: girar y tirar, o dejar el balón de cara a quien llega.",
      "Quien pasa debe seguir la jugada: si se queda, el pívot no tiene a quién descargar.",
    ],
    ejemplo: "Pase al pie alejado del defensor, tú rompes por dentro y el pívot te la deja de primera.",
    demoId: "jue-pivot",
    errores: [
      "Pasar al lado del defensor.",
      "El pívot recibe erguido y sin mirar.",
      "Nadie se acerca a apoyar tras el pase.",
    ],
    ejercicios: ["jue-pivot-apoyo", "def-pivot", "fin-pared-tiro"],
    pregunta: {
      enunciado: "El defensor del pívot se pega a su lado derecho. ¿Qué hace el pívot al recibir?",
      opciones: [
        { texto: "Gira o descarga por el lado izquierdo.", correcta: true, explicacion: "Usa el cuerpo para dejar al defensor en el otro lado." },
        { texto: "Gira por la derecha.", correcta: false, explicacion: "Gira directamente contra el defensor." },
        { texto: "Espera a que el defensor se aparte.", correcta: false, explicacion: "Llegarán ayudas y perderá la ventaja." },
      ],
    },
    relacionadas: ["la-pared", "sistemas-juego"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "basculacion",
    titulo: "Basculación: moverse con el balón",
    nivel: "avanzado",
    tema: "defensa",
    minutos: 4,
    objetivo: "Desplazar a todo el bloque defensivo mientras el balón viaja.",
    explicacion: [
      "Cuando el balón va a una banda, el equipo se inclina hacia ese lado: uno presiona, los cercanos cubren y el lejano cierra el centro y el segundo palo.",
      "El desplazamiento empieza con el pase, no cuando el receptor ya controla.",
    ],
    ejemplo: "En rombo, balón al ala derecha rival: sale tu ala izquierda, el contrario se mete al centro y el cierre vigila al pívot.",
    demoId: "def-basculacion",
    errores: [
      "Moverse tarde.",
      "Quedar los tres en la misma línea.",
      "El del lado contrario se queda abierto con su marca y el centro queda libre.",
    ],
    ejercicios: ["def-basculacion", "def-rombo"],
    pregunta: {
      enunciado: "El balón está en la banda contraria a la tuya. ¿Dónde debes estar?",
      opciones: [
        { texto: "Metido hacia el centro, viendo a tu marca y al balón.", correcta: true, explicacion: "Proteges lo más peligroso y llegas si cambian el juego." },
        { texto: "Pegado a mi atacante en la banda.", correcta: false, explicacion: "Dejas el centro libre." },
        { texto: "Junto al balón para ayudar.", correcta: false, explicacion: "Tu atacante queda solo en el segundo palo." },
      ],
    },
    relacionadas: ["presionar-y-cubrir", "segundo-palo"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "presion-alta",
    titulo: "Presión alta: todos o ninguno",
    nivel: "avanzado",
    tema: "defensa",
    minutos: 4,
    objetivo: "Presionar la salida rival de forma coordinada.",
    explicacion: [
      "Se presiona para forzar un pase difícil: quien salta orienta hacia la banda y los demás tapan las líneas cercanas.",
      "Hace falta una señal común (el saque a una banda, un mal control) y alguien atrás vigilando al más adelantado.",
      "En el saque de meta, los rivales esperan fuera del área hasta que el balón está en juego.",
    ],
    ejemplo: "El portero saca a la banda: tu ala salta, el primero corta el pase interior y robáis cerca del área.",
    demoId: "def-presion-alta",
    errores: [
      "Presionar uno solo.",
      "Dejar libre el pase por el centro.",
      "Subir los cuatro sin nadie atrás.",
    ],
    ejercicios: ["def-presion-salida", "def-salto-cambio-par", "jue-presion-tras-perdida", "def-presion-cruce-conduciendo", "def-presion-bloque-bajo-pase-banda"],
    pregunta: {
      enunciado: "Tu compañero salta a presionar y tú no estás preparado. ¿Qué es mejor para el equipo?",
      opciones: [
        { texto: "Avisar y replegar juntos si no llegáis todos.", correcta: true, explicacion: "Una presión a medias deja huecos." },
        { texto: "Saltar tarde igualmente.", correcta: false, explicacion: "Llegas cuando el balón ya ha salido y abres espacio." },
        { texto: "Quedarte quieto donde estás.", correcta: false, explicacion: "Ni presionas ni proteges." },
      ],
    },
    relacionadas: ["salida-de-presion", "primer-segundo"],
    fuentes: ["S3", "S24"],
    nivelEvidencia: "P",
  },
  {
    id: "salida-de-presion",
    titulo: "Salir de la presión",
    nivel: "avanzado",
    tema: "ataque",
    minutos: 4,
    objetivo: "Sacar el balón de tu campo cuando el rival presiona arriba.",
    explicacion: [
      "Abrid la pista: cuanto más separados, más lejos tiene que correr quien presiona.",
      "Quien recibe se perfila y tiene dos opciones: un apoyo cercano y un compañero por delante.",
    ],
    ejemplo: "Saque a la banda, pase por dentro y devolución al espacio por la misma banda: superáis la primera línea.",
    demoId: "jue-salida",
    errores: [
      "Bajar todos a pedirla y atraer la presión.",
      "Recibir de espaldas sin mirar.",
      "Arriesgar un pase por dentro sin ventaja.",
    ],
    ejercicios: ["jue-salida-presion", "pas-largo-cambio-orientacion", "jue-pivot-salida-por-zonas"],
    pregunta: {
      enunciado: "Os presionan dos rivales en la salida. ¿Qué ayuda más?",
      opciones: [
        { texto: "Separarse, dar un apoyo cercano y otro adelantado.", correcta: true, explicacion: "El poseedor siempre tiene una salida." },
        { texto: "Juntaros cerca del portero.", correcta: false, explicacion: "Dos rivales os tapan a todos." },
        { texto: "Conducir hacia los dos rivales.", correcta: false, explicacion: "Perderás el balón cerca de tu portería." },
      ],
    },
    relacionadas: ["presion-alta", "portero-pies-y-reloj"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "segundo-palo",
    titulo: "El segundo palo: llegar y defenderlo",
    nivel: "avanzado",
    tema: "ataque",
    minutos: 3,
    objetivo: "Atacar el palo lejano cuando el balón entra por la banda contraria, y saber taparlo.",
    explicacion: [
      "Cuando un compañero llega al fondo por una banda, el del lado contrario va al palo lejano: allí suele aparecer el pase cruzado.",
      "Al defender, quédate entre tu atacante y el balón, con el cuerpo abierto para ver a los dos.",
    ],
    ejemplo: "Ala por la izquierda hasta cerca del área; tu llegada por la derecha convierte el pase en un remate a puerta casi vacía.",
    demoId: "def-segundo-palo",
    errores: [
      "Llegar demasiado pronto y quedar quieto junto al defensor.",
      "No ir porque «no me la van a pasar».",
      "Al defender, mirar solo el balón.",
    ],
    ejercicios: ["tiro-segundo-palo", "def-segundo-palo", "jue-4v3-superioridad"],
    pregunta: {
      enunciado: "Defiendes en el lado contrario del balón. ¿Cómo te colocas?",
      opciones: [
        { texto: "Abierto, viendo balón y atacante, un paso hacia la portería.", correcta: true, explicacion: "Llegas antes al pase cruzado." },
        { texto: "De espaldas al balón, pegado al atacante.", correcta: false, explicacion: "No verás salir el pase." },
        { texto: "En el primer palo con el portero.", correcta: false, explicacion: "Tu atacante queda solo." },
      ],
    },
    relacionadas: ["basculacion", "superioridad"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "pivot-proteger-girar",
    titulo: "Pívot: proteger, girar o descargar",
    nivel: "avanzado",
    tema: "ataque",
    minutos: 4,
    objetivo: "Recibir de espaldas con un defensor pegado, proteger el balón y elegir entre girar y tirar o descargar a quien llega.",
    explicacion: [
      "El pívot recibe casi siempre de espaldas a la portería y con un defensor encima. Lo primero es proteger: el cuerpo entre el defensor y el balón, y un brazo que mide la distancia sin empujar.",
      "Con el cuerpo de lado puedes girar hacia el lado libre y tirar; con el cuerpo abierto puedes descargar a un compañero que llega. Elige según dónde esté tu defensor y quién se acerca.",
      "Mientras tanto, el jugador más retrasado se coloca atrás por si se pierde el balón: el pívot gira con la espalda cubierta.",
    ],
    ejemplo: "Recibes con el defensor a tu espalda y tu cierre sube por detrás: proteges, esperas a que llegue y le descargas de cara, o giras hacia fuera si el defensor se queda del lado equivocado.",
    escenaId: "pivot-girar-y-tirar",
    errores: [
      "Girar de golpe antes de proteger y regalar el balón al defensor.",
      "Recibir con el cuerpo de frente al pase, sin ver la portería ni al compañero que llega.",
      "Que nadie cubra atrás cuando el pívot gira.",
    ],
    ejercicios: ["jue-pivot-apoyo", "hab-giros-espalda", "hab-proteccion-cono", "hab-proteccion-espaldas-puertas"],
    pregunta: {
      enunciado: "Recibes de espaldas con el defensor pegado y tu cierre llega desde atrás. ¿Qué haces primero?",
      opciones: [
        { texto: "Proteger el balón con el cuerpo y decidir entre girar o descargar.", correcta: true, explicacion: "Proteger te da tiempo para elegir y deja que tu compañero llegue." },
        { texto: "Girar de golpe hacia donde esté el defensor.", correcta: false, explicacion: "Sin proteger, el defensor pegado te quita el balón." },
        { texto: "Tirar de espaldas sin mirar la portería.", correcta: false, explicacion: "Sin ángulo ni fuerza, el defensor bloquea el tiro." },
      ],
    },
    relacionadas: ["jugar-con-pivot", "perfil-corporal"],
    fuentes: ["S31"],
    nivelEvidencia: "P",
  },
  {
    id: "marcaje-al-hombre",
    titulo: "Marcaje al hombre: vaciar y entrar",
    nivel: "avanzado",
    tema: "movimiento",
    minutos: 4,
    objetivo: "Usar que cada defensor sigue a su atacante: uno se abre para llevarse a su marca y otro entra en el hueco que deja.",
    explicacion: [
      "Con marcaje al hombre, cada defensor sigue a un atacante. Si el atacante se mueve, su marca lo sigue, y eso se puede aprovechar.",
      "Quien se abre arrastra a su defensor y vacía una zona; otro atacante entra en ese hueco justo cuando se abre, y el pase va al hueco, no a los pies.",
      "Evita entrar en un espacio que ya ocupa un compañero, y ofrece paralelas, diagonales y triángulos alrededor del balón.",
    ],
    ejemplo: "Tu marca te sigue a la banda: te abres con decisión, el centro queda vacío y tu compañero corta en diagonal para rematar de primera.",
    escenaId: "marcaje-vaciar-y-entrar",
    errores: [
      "Dos atacantes entran en el mismo espacio y se estorban.",
      "Abrirse sin convicción: la marca no te sigue y no se crea el hueco.",
      "Pasar a los pies de quien entra, que frena y deja llegar a su marca.",
    ],
    ejercicios: ["tac-paralela-diagonal", "tac-pared", "jue-2v1-fijar"],
    pregunta: {
      enunciado: "Tu marca te sigue a todas partes. ¿Cómo lo aprovechas?",
      opciones: [
        { texto: "Te abres para llevártelo y un compañero entra en el hueco.", correcta: true, explicacion: "Tu marca sale contigo y deja libre justo el espacio que otro puede atacar." },
        { texto: "Te quedas quieto para que se canse.", correcta: false, explicacion: "Quieto no mueves a nadie: la defensa sigue ordenada." },
        { texto: "Pides siempre el balón a los pies, pegado a tu marca.", correcta: false, explicacion: "Con la marca encima, recibes sin ventaja y pierdes tiempo." },
      ],
    },
    relacionadas: ["paralela-y-diagonal", "amplitud-y-profundidad"],
    fuentes: ["S32"],
    nivelEvidencia: "P",
  },
  {
    id: "tercer-hombre",
    titulo: "El tercer hombre",
    nivel: "avanzado",
    tema: "movimiento",
    minutos: 4,
    objetivo: "Superar a la defensa con un jugador que arranca mientras el balón va a otro.",
    explicacion: [
      "El primero pasa al segundo, que está de espaldas o de apoyo. Mientras ese pase viaja, un tercero ya corre al espacio.",
      "Los defensores miran el balón: el tercero gana el sitio antes de que se den la vuelta, y el segundo se la pone de primera.",
    ],
    ejemplo: "El cierre juega con el pívot y el ala arranca a la vez: la descarga le llega de cara a portería.",
    escenaId: "tercer-hombre",
    errores: [
      "Arrancar cuando el apoyo ya ha controlado y mirado.",
      "Correr hacia el balón en lugar de al espacio.",
      "Que quien descarga dé varios toques y dé tiempo a la defensa.",
    ],
    ejercicios: ["jue-pivot-apoyo", "jue-3v3-porteros", "tac-pared"],
    pregunta: {
      enunciado: "¿Cuándo arranca el tercer hombre?",
      opciones: [
        { texto: "Mientras el primer pase todavía viaja.", correcta: true, explicacion: "La defensa está mirando el balón." },
        { texto: "Cuando el segundo ya ha controlado y se ha girado.", correcta: false, explicacion: "La defensa ha tenido tiempo de seguirlo." },
        { texto: "Antes de que el primero tenga el balón.", correcta: false, explicacion: "No hay pase que darle y se queda marcado arriba." },
      ],
    },
    relacionadas: ["la-pared", "jugar-con-pivot"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "defender-pivot",
    titulo: "Defender al pívot sin hacer falta",
    nivel: "avanzado",
    tema: "defensa",
    minutos: 4,
    objetivo: "Marcar al jugador de referencia entre los dos: uno aguanta detrás y otro ayuda por delante.",
    explicacion: [
      "Quien marca al pívot se coloca entre él y la portería, medio paso hacia el lado del balón, sin agarrarlo.",
      "Quien presiona al pasador intenta que el pase no salga cómodo. Si llega, el marcador aguanta y el compañero baja a ayudar por delante.",
    ],
    ejemplo: "El pívot recibe de espaldas: no metes la pierna, le impides girar y tu ala le roba cuando baja el balón.",
    demoId: "def-pivot",
    errores: [
      "Pegarte tanto que el pívot gira usando tu cuerpo.",
      "Agarrarlo o empujarlo: suma falta acumulada.",
      "Que nadie presione al pasador.",
    ],
    ejercicios: ["def-pivot", "jue-pivot-apoyo", "def-cambio-marca"],
    pregunta: {
      enunciado: "El pívot ha recibido de espaldas. ¿Qué hace su marcador?",
      opciones: [
        { texto: "Aguantar detrás sin meter la pierna mientras llega la ayuda.", correcta: true, explicacion: "Evita el giro y la falta." },
        { texto: "Lanzarse por un lado a robar.", correcta: false, explicacion: "Si falla, el pívot gira solo hacia el portero." },
        { texto: "Soltarlo para marcar a otro.", correcta: false, explicacion: "Queda libre de cara a portería." },
      ],
    },
    relacionadas: ["jugar-con-pivot", "faltas-acumuladas"],
    fuentes: ["S3"],
    nivelEvidencia: "P",
  },
  {
    id: "defender-inferioridad",
    titulo: "Defender con uno menos: proteger y retrasar",
    nivel: "avanzado",
    tema: "defensa",
    minutos: 4,
    objetivo: "Con inferioridad numérica, quitar el tiro fácil y ganar los segundos que necesita el que vuelve.",
    explicacion: [
      "No se puede marcar a todos: se protege el centro y la portería, y se deja libre antes la banda que el medio.",
      "Un solo defensor sale al balón cuando se acerca; el otro cubre el pase al segundo palo. El portero cuida el primero.",
    ],
    ejemplo: "3 contra 2: el primero de vosotros frena al que conduce sin entrarle y el segundo se queda entre los otros dos atacantes.",
    demoId: "jue-transicion",
    errores: [
      "Salir los dos al balón.",
      "Salir muy lejos de la portería.",
      "Entrar al balón sin ayuda detrás.",
    ],
    ejercicios: ["def-inferioridad-1v2", "jue-transicion-oleadas", "jue-3v2-finalizar"],
    pregunta: {
      enunciado: "En un 3 contra 2, ¿cuál es la primera prioridad?",
      opciones: [
        { texto: "Proteger el centro y ganar tiempo.", correcta: true, explicacion: "Cada segundo acerca a quien vuelve." },
        { texto: "Robar cuanto antes aunque haya que lanzarse.", correcta: false, explicacion: "Si fallas, quedan 3 contra 1." },
        { texto: "Marcar cada uno a un hombre pegado.", correcta: false, explicacion: "Sobra un atacante, que queda libre." },
      ],
    },
    relacionadas: ["repliegue", "superioridad"],
    fuentes: ["S3", "S34"],
    nivelEvidencia: "P",
  },
  {
    id: "portero-uno-contra-uno",
    titulo: "Portero: cuándo salir en el 1 contra 1",
    nivel: "avanzado",
    tema: "portero",
    minutos: 4,
    objetivo: "Reducir el ángulo en el momento adecuado y llegar frenado y grande.",
    explicacion: [
      "Sal cuando el balón se separe del pie del atacante: en ese instante no puede tirar ni cambiar de dirección.",
      "Frena antes del golpeo y hazte grande, con pasos cortos y sin tirarte pronto. Si llega la ayuda de un compañero, coordina quién va.",
    ],
    ejemplo: "El atacante se deja el balón largo: avanzas, frenas a tiempo con los brazos abiertos y le tapas casi toda la portería.",
    escenaId: "uno-contra-portero",
    errores: [
      "Salir cuando tiene el balón controlado.",
      "Seguir corriendo en el momento del tiro.",
      "Tirarte al suelo demasiado pronto.",
    ],
    ejercicios: ["por-salida-1v1", "por-cruz", "por-apertura-x", "por-borde-area-tres-segundos", "por-leer-primer-toque-media-distancia"],
    pregunta: {
      enunciado: "¿Cuál es la mejor señal para salir?",
      opciones: [
        { texto: "El balón se separa del pie del atacante.", correcta: true, explicacion: "Tienes ese instante para ganar terreno." },
        { texto: "El atacante levanta la pierna para tirar.", correcta: false, explicacion: "Es tarde: en movimiento el balón te pasa." },
        { texto: "En cuanto cruza el centro del campo.", correcta: false, explicacion: "Queda mucho espacio para superarte o picarla." },
      ],
    },
    relacionadas: ["portero-angulo", "entre-balon-y-porteria"],
    fuentes: ["S4"],
    nivelEvidencia: "P",
  },

  // ═════════════════ EXPERTO ═════════════════
  {
    id: "leer-el-juego",
    titulo: "Leer el juego antes de que llegue el balón",
    nivel: "experto",
    tema: "movimiento",
    minutos: 4,
    objetivo: "Decidir antes de recibir mirando tres cosas: rival cercano, compañero libre y espacio.",
    explicacion: [
      "Antes de que te pasen, echa dos miradas: ¿tengo un rival encima? ¿quién está libre? ¿dónde hay espacio?",
      "Con esa información, el primer toque ya es parte de la decisión.",
    ],
    ejemplo: "Ves que tu defensor llega por dentro: controlas hacia la banda y juegas la pared con el pívot.",
    demoId: "jue-2v2",
    errores: [
      "Decidir siempre después del control.",
      "Mirar solo hacia delante y perder al rival que viene por detrás.",
      "Cambiar de idea sin volver a mirar.",
    ],
    ejercicios: ["jue-2v2-porteros", "tec-rondo", "def-interceptar-lineas"],
    pregunta: {
      enunciado: "¿Cuándo conviene mirar a tu alrededor?",
      opciones: [
        { texto: "Mientras el balón viaja hacia ti, y antes.", correcta: true, explicacion: "Es el único momento en que mirar no te cuesta tiempo." },
        { texto: "Cuando ya tienes el balón controlado.", correcta: false, explicacion: "Para entonces el rival está más cerca." },
        { texto: "Solo si te lo gritan.", correcta: false, explicacion: "La ayuda de un compañero suma, pero no sustituye a mirar." },
      ],
    },
    relacionadas: ["perfil-corporal", "superioridad"],
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "portero-jugador",
    titulo: "Portero-jugador: ventaja con riesgo",
    nivel: "experto",
    tema: "ataque",
    minutos: 4,
    objetivo: "Entender qué se gana y qué se arriesga al atacar con cinco.",
    explicacion: [
      "Si el portero sube a atacar, hay un 5 contra 4 en campo rival: más pases libres y más tiempo.",
      "El precio es la portería vacía: una pérdida puede acabar en gol desde lejos.",
      "En su propia mitad, el portero sigue teniendo los 4 segundos y la limitación de las cesiones; en campo rival no.",
    ],
    ejemplo: "Perdéis por uno a falta de dos minutos: circuláis con paciencia en campo rival y tiráis solo con ventaja clara.",
    errores: [
      "Perder el balón en el centro con la portería vacía.",
      "Tirar sin que nadie quede preparado para replegar.",
      "Usarlo sin haberlo entrenado.",
    ],
    // Lote 107: la lección no llevaba a su propia jugada ni a su ejercicio, que ya existían.
    escenaId: "portero-jugador-5v4",
    ejercicios: ["jue-portero-jugador", "jue-4v3-superioridad", "por-pies-pared"],
    pregunta: {
      enunciado: "¿Cuál es el mayor riesgo del portero-jugador?",
      opciones: [
        { texto: "Perder el balón con la portería vacía.", correcta: true, explicacion: "Por eso se considera un recurso de alto riesgo." },
        { texto: "Que haya demasiados pases libres.", correcta: false, explicacion: "Eso es la ventaja que se busca." },
        { texto: "Que no se pueda tirar desde campo rival.", correcta: false, explicacion: "Sí se puede tirar." },
      ],
    },
    relacionadas: ["superioridad", "portero-pies-y-reloj"],
    fuentes: ["S3", "S24"],
    nivelEvidencia: "P",
  },
  {
    id: "gestionar-el-final",
    titulo: "Gestionar el final: reloj, faltas y tiempo muerto",
    nivel: "experto",
    tema: "reglas",
    minutos: 5,
    objetivo: "Decidir en los últimos minutos con las reglas del reloj y de las faltas a la vista.",
    explicacion: [
      "Cada tiempo dura 20 minutos de juego efectivo: el reloj se para cuando el balón no está en juego.",
      "Cada equipo puede pedir un tiempo muerto de un minuto en cada tiempo.",
      "Un expulsado no vuelve a jugar: su equipo sigue con uno menos hasta que pasan 2 minutos de juego o, en ciertos casos, hasta que el rival marca; entonces puede entrar un sustituto.",
    ],
    ejemplo: "Ganáis por uno y quedan 90 segundos: posesión con apoyos, sin faltas innecesarias y con el tiempo muerto guardado para ordenar la última defensa.",
    errores: [
      "No saber si quedan faltas «libres».",
      "Gastar el tiempo muerto sin un plan.",
      "Creer que se pierde tiempo dejando el balón fuera: el reloj está parado.",
    ],
    ejercicios: ["jue-4v4-condicionado", "def-rombo"],
    pregunta: {
      enunciado: "Mandas el balón lejos fuera de la pista para «matar» el reloj. ¿Qué consigues?",
      opciones: [
        { texto: "Casi nada: el reloj se para cuando el balón no está en juego.", correcta: true, explicacion: "El tiempo es efectivo; solo ganas un respiro." },
        { texto: "Que corran varios segundos.", correcta: false, explicacion: "En futsal el cronómetro se detiene." },
        { texto: "Un saque de banda a favor.", correcta: false, explicacion: "Si tú lo sacas fuera, el saque es del rival." },
      ],
    },
    relacionadas: ["faltas-acumuladas", "portero-jugador"],
    fuentes: ["S24"],
    nivelEvidencia: "E",
  },
];

/**
 * Qué conviene haber visto antes de cada lección que no es de principiante. Es una recomendación: nada se
 * bloquea. Siempre apunta a lecciones de nivel igual o inferior que van antes en el recorrido, así que no
 * puede haber ciclos (lo comprueban las pruebas).
 */
export const PRERREQUISITOS: Readonly<Record<string, readonly string[]>> = {
  "la-pared": ["apoyo-sin-balon"],
  "paralela-y-diagonal": ["apoyo-sin-balon"],
  "amplitud-y-profundidad": ["apoyo-sin-balon"],
  "presionar-y-cubrir": ["entre-balon-y-porteria"],
  temporizar: ["entre-balon-y-porteria"],
  "primer-segundo": ["entre-balon-y-porteria"],
  "faltas-acumuladas": ["saques-cuatro-segundos"],
  "portero-pies-y-reloj": ["portero-angulo"],
  "portero-blocar-desviar": ["portero-angulo", "portero-desplazamientos"],
  "uno-contra-uno-defensivo": ["entre-balon-y-porteria"],
  interceptar: ["entre-balon-y-porteria", "presionar-y-cubrir"],
  "cuando-regatear": ["la-suela"],
  "elegir-remate": ["control-orientado"],
  repliegue: ["entre-balon-y-porteria", "primer-segundo"],
  "corner-ensayado": ["saques-cuatro-segundos", "apoyo-sin-balon"],
  superioridad: ["la-pared", "amplitud-y-profundidad"],
  "sistemas-juego": ["amplitud-y-profundidad"],
  "jugar-con-pivot": ["la-pared"],
  basculacion: ["presionar-y-cubrir"],
  "presion-alta": ["presionar-y-cubrir"],
  "salida-de-presion": ["apoyo-sin-balon", "paralela-y-diagonal"],
  "segundo-palo": ["paralela-y-diagonal"],
  "pivot-proteger-girar": ["jugar-con-pivot"],
  "marcaje-al-hombre": ["la-pared", "paralela-y-diagonal"],
  "tercer-hombre": ["la-pared"],
  "defender-pivot": ["presionar-y-cubrir", "jugar-con-pivot"],
  "defender-inferioridad": ["temporizar", "repliegue"],
  "portero-uno-contra-uno": ["portero-angulo"],
  "leer-el-juego": ["basculacion", "superioridad"],
  "portero-jugador": ["superioridad", "salida-de-presion"],
  "gestionar-el-final": ["faltas-acumuladas"],
};

const POR_ID = new Map(LECCIONES.map((l) => [l.id, l]));

export function leccionPorId(id: string): Leccion | undefined {
  return POR_ID.get(id);
}

export function prerrequisitosDe(id: string): Leccion[] {
  return (PRERREQUISITOS[id] ?? []).flatMap((p) => POR_ID.get(p) ?? []);
}

/**
 * Opciones de la pregunta en el orden en que se muestran: rotadas según el id, para que la correcta no
 * caiga siempre en el mismo sitio. Es determinista (igual en el servidor y en el navegador).
 */
export function opcionesEnOrden(l: Pick<Leccion, "id" | "pregunta">): OpcionRespuesta[] {
  let semilla = 0;
  for (const letra of l.id) semilla = (semilla * 31 + letra.charCodeAt(0)) >>> 0;
  const o = l.pregunta.opciones;
  const giro = semilla % o.length;
  return [...o.slice(giro), ...o.slice(0, giro)];
}

/** Lecciones concretas que además acompañan a un fundamento, aunque su tema sea otro. */
const EXTRA_DE_FUNDAMENTO: Readonly<Partial<Record<IdFundamento, readonly string[]>>> = {
  tiro: ["elegir-remate", "segundo-palo"],
  portero: ["portero-jugador"],
};

/** Temas de lección que acompañan a cada fundamento de la Academia. */
export const TEMAS_DE_FUNDAMENTO: Readonly<Record<IdFundamento, readonly TemaLeccion[]>> = {
  control: ["tecnica"],
  pase: ["pase"],
  regate: ["tecnica"],
  tiro: [],
  defensa: ["defensa"],
  tactica: ["movimiento", "ataque"],
  juego: ["transicion", "reglas"],
  portero: ["portero"],
  fisico: [],
};

export function leccionesDeFundamento(id: IdFundamento): Leccion[] {
  return LECCIONES.filter((l) => TEMAS_DE_FUNDAMENTO[id].includes(l.tema) || (EXTRA_DE_FUNDAMENTO[id] ?? []).includes(l.id));
}

/** Lecciones que usan el ejercicio para practicarse. */
export function leccionesDeEjercicio(ejercicioId: string): Leccion[] {
  return LECCIONES.filter((l) => l.ejercicios.includes(ejercicioId));
}

/** La siguiente lección en el orden de la Academia; `undefined` en la última. */
export function siguienteLeccion(id: string): Leccion | undefined {
  const i = LECCIONES.findIndex((l) => l.id === id);
  return i >= 0 ? LECCIONES[i + 1] : undefined;
}
