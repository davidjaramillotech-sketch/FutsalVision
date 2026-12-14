/**
 * Lote 111: lo que le faltaba a cada lección para enseñar de verdad. Por cada error, cómo corregirlo (mismo orden que
 * `errores`), y cuándo aparece en un partido y qué señal buscar. Datos aparte para no tocar cada lección y porque
 * `Leccion.tsx` también lo modifica la rama `codex/recuperacion-verificada` (solo la pregunta). Sale del contenido de
 * la propia lección, de sus ejercicios y de las fichas de la app: práctica de campo [P], sin revisión de un
 * entrenador titulado. Lo vigila `lecciones-practica.test.ts`.
 */
export interface PracticaLeccion {
  /** Una por error, en el mismo orden. */
  correcciones: string[];
  /** Cuándo aparece en un partido y qué señal buscar. */
  enPartido: string;
}

export const PRACTICA_LECCIONES: Readonly<Record<string, PracticaLeccion>> = {
  "perfil-corporal": {
    correcciones: [
      "Mira por encima del hombro mientras el balón viaja, no cuando ya ha llegado.",
      "Abre un pie hacia donde quieres jugar antes de recibir: de lado, no de frente al pasador.",
      "Si no has podido mirar, controla hacia el lado contrario al ruido o al rival más cercano, o juega de primera al apoyo seguro.",
    ],
    enPartido: "Cada vez que un compañero levanta la cabeza para pasarte. La señal: el balón sale de su pie; para entonces ya tienes que estar de lado.",
  },
  "pase-a-la-pierna": {
    correcciones: [
      "Antes de pasar, mira dónde está el defensor del receptor y pasa al pie del otro lado.",
      "Cerca de rivales, pase tenso y raso: el balón que tarda es el que se corta.",
      "Pasa al espacio hacia el que corre el compañero, un paso por delante de él.",
    ],
    enPartido: "En cada pase con un defensor cerca del receptor. La señal: de qué lado le marca; tu pase va al otro.",
  },
  "la-suela": {
    correcciones: [
      "Apoya solo la parte delantera del pie sobre el balón y deja el peso en la pierna de apoyo.",
      "Pisar es un paso intermedio: levanta la cabeza en cuanto lo tengas parado y decide.",
      "Entrena la pisada y el arrastre con las dos piernas hasta que te dé igual cuál uses.",
    ],
    enPartido: "Cuando te presionan de cerca o necesitas frenar en seco. La señal: un rival encima y poco espacio; la suela te da tiempo.",
  },
  "apoyo-sin-balon": {
    correcciones: [
      "Muévete hasta ver el balón y a quien lo tiene sin un defensor en medio: dos pasos a un lado bastan.",
      "Separate a una distancia de pase cómodo: lo bastante lejos para que un solo rival no os tape a los dos.",
      "Después de pasar, muévete enseguida para ofrecer otra línea.",
    ],
    enPartido: "Siempre que tu equipo tiene el balón y tú no. La señal: si el compañero no te ve sin un rival en medio, no eres una opción.",
  },
  "saques-cuatro-segundos": {
    correcciones: [
      "Acordad antes de colocar el balón quién pide, quién bloquea y quién queda atrás.",
      "En un saque rival, colócate a 5 metros o más y defiende desde ahí.",
      "De banda no vale gol directo: saca a un compañero que pueda rematar.",
    ],
    enPartido: "En cada saque de banda, esquina o portería. La señal: el árbitro empieza a contar en cuanto el balón está listo.",
  },
  "entre-balon-y-porteria": {
    correcciones: [
      "Frena antes de llegar y acompaña: espera el error en vez de lanzarte.",
      "Colócate perfilado, con un pie adelantado, para poder girar hacia ambos lados.",
      "Cierra primero el camino por dentro y deja la banda, donde el ángulo de tiro es peor.",
    ],
    enPartido: "Cuando el rival conduce hacia tu portería. La señal: si ves la portería detrás de ti sin estar en su camino, estás mal colocado.",
  },
  "control-orientado": {
    correcciones: [
      "Mira antes de que llegue el pase para saber hacia dónde orientar el control.",
      "Acompaña el balón con el pie o la suela para que quede a un paso, a tu alcance y no al del rival.",
      "Elige el lado según lo que veas: hacia el espacio libre, no por costumbre.",
    ],
    enPartido: "En cada recepción con tiempo. La señal: si tras el control tienes que dar otro toque para colocarte, el primero no estaba orientado.",
  },
  "portero-angulo": {
    correcciones: [
      "Sal un paso o dos de la línea y muévete en arco siguiendo el balón.",
      "Desplázate con pasos laterales cortos, sin cruzar las piernas.",
      "Llega antes del golpeo y quédate quieto y equilibrado cuando el rival va a tirar.",
    ],
    enPartido: "Cada vez que el balón cambia de posición cerca de tu área. La señal: si el balón se mueve y tú no, el ángulo ya no es el bueno.",
  },
  "portero-desplazamientos": {
    correcciones: [
      "Pasos laterales cortos: el pie que va hacia el lado del movimiento sale primero y el otro lo sigue sin cruzarse.",
      "Desplázate ya en posición base, con las rodillas flexionadas y las manos por delante.",
      "Frena con los dos pies en el suelo antes del golpeo; si llegas tarde, mejor quieto que en movimiento.",
    ],
    enPartido: "En cada pase de una banda a otra delante de tu área. La señal: el balón viaja; mientras viaja, tú te desplazas.",
  },
  "la-pared": {
    correcciones: [
      "Acelera en el mismo momento en que sale tu pase.",
      "Quien devuelve lo hace a un toque y al espacio, por delante del que corre.",
      "Corre por el lado contrario al defensor, por su espalda.",
    ],
    enPartido: "Cuando un defensor te espera de frente y tienes un compañero cerca. La señal: el defensor mira el balón; ese es el momento de pasar y arrancar.",
  },
  "paralela-y-diagonal": {
    correcciones: [
      "Repartíos antes: uno pegado a la banda y otro hacia dentro.",
      "Arranca cuando el poseedor levanta la cabeza y puede pasar, no antes.",
      "Alterna el movimiento según lo que deje el defensor: si cierra dentro, paralela; si se abre, diagonal.",
    ],
    enPartido: "En ataque posicional con el balón en el cierre. La señal: los defensores no pueden seguir a los dos movimientos a la vez.",
  },
  "amplitud-y-profundidad": {
    correcciones: [
      "Mantén tu altura y tu banda aunque el balón esté lejos.",
      "Busca una altura distinta a la del compañero más cercano.",
      "Ábrete hasta donde el pase siga siendo seguro, no más.",
    ],
    enPartido: "Durante todo el ataque. La señal: si dos de tu equipo caben en un mismo pase rival, estáis demasiado juntos.",
  },
  "presionar-y-cubrir": {
    correcciones: [
      "Solo uno sale al balón; el otro cubre su espalda.",
      "Cubre en diagonal, por detrás y por dentro, no en línea con tu compañero.",
      "Habladlo: «voy» el que sale, «cubro» el que ayuda.",
    ],
    enPartido: "Cuando dos rivales atacan vuestra zona. La señal: en cuanto uno sale, el otro ya tiene que estar en diagonal detrás.",
  },
  "temporizar": {
    correcciones: [
      "Retrocede de cara al balón y amaga sin entrar.",
      "Recula poco a poco, a la vez que ellos avanzan, para retrasar el ataque.",
      "Colócate entre los dos atacantes, viendo el balón y al segundo.",
    ],
    enPartido: "Cuando quedáis en inferioridad tras una pérdida. La señal: cuentas más rivales que compañeros entre el balón y tu portería.",
  },
  "primer-segundo": {
    correcciones: [
      "Al perder, tu primer gesto es tapar el pase más cercano o volver, no protestar.",
      "Que presione el más cercano y los demás cierren o vuelvan; siempre alguien atrás.",
      "Al recuperar, mira primero adelante: si hay superioridad, juega rápido hacia ella.",
    ],
    enPartido: "Cada vez que cambia la posesión. La señal: el balón pasa de un equipo a otro; el primer segundo decide la jugada.",
  },
  "faltas-acumuladas": {
    correcciones: [
      "Llevad la cuenta en el banquillo y que el capitán avise al llegar a cinco.",
      "Con cinco faltas, defiende con distancia y acompaña: un contraataque lejano no merece un tiro libre sin barrera.",
      "Las protestas no restan faltas: céntrate en la siguiente jugada.",
    ],
    enPartido: "En la segunda mitad de cada tiempo. La señal: el marcador de faltas; a partir de cinco, cada falta cuesta un tiro libre sin barrera.",
  },
  "portero-pies-y-reloj": {
    correcciones: [
      "Mira dónde están los tuyos antes de atrapar o mientras te levantas.",
      "Acordad que no te la devuelvan en tu mitad sin necesidad: el reglamento limita cuándo puedes volver a jugarla (repásalo en Conceptos).",
      "Saca solo al compañero libre; si está marcado, asegura con otro.",
    ],
    enPartido: "Cada vez que tienes el balón en tu mitad. La señal: en cuanto lo controlas empiezan los cuatro segundos.",
  },
  "portero-blocar-desviar": {
    correcciones: [
      "Coloca las manos detrás del balón, firmes y con los dedos separados, y ve hacia él.",
      "Si no puedes atrapar, desvía hacia la banda, nunca al centro.",
      "Cae apoyando muslo, cadera y costado, en ese orden, nunca primero el codo o la rodilla.",
      "Levántate enseguida a la posición base por si llega un segundo balón.",
    ],
    enPartido: "En cada tiro a tu portería. La señal: si el tiro es fuerte y hay un rival cerca del rechace, desvía; si llega flojo o al cuerpo, atrápalo.",
  },
  "uno-contra-uno-defensivo": {
    correcciones: [
      "Frena a unos dos metros con pasos cortos.",
      "Perfílate, con un pie adelantado, para llevarlo hacia el lado que eliges.",
      "Entra solo cuando el balón se le separa del pie.",
    ],
    enPartido: "Cuando un rival te encara con el balón. La señal: el toque largo o la mirada al suelo; ese es tu momento.",
  },
  "interceptar": {
    correcciones: [
      "Empieza fuera de la línea de pase y entra en ella cuando el balón ya viaja.",
      "Salta solo a los pases lentos o previsibles y vuelve a tu sitio si no llegas.",
      "Colócate viendo a la vez el balón y a tu rival.",
    ],
    enPartido: "Cuando el rival repite el mismo pase o pasa flojo. La señal: el pasador mira a su receptor antes de golpear.",
  },
  "cuando-regatear": {
    correcciones: [
      "Si eres el último de campo, asegura el pase: perder ahí es un gol en contra.",
      "Tras el amago, cambia de ritmo y acelera en los dos primeros pasos.",
      "Si un compañero queda libre, pasa: el regate es una opción, no la única.",
    ],
    enPartido: "En campo rival con un compañero cubriendo detrás. La señal: espacio a la espalda del defensor y nadie libre para pasar.",
  },
  "elegir-remate": {
    correcciones: [
      "Levanta la vista antes de golpear para ver dónde está el portero.",
      "Si no hay sitio, coloca el balón o tira de puntera rápido en vez de buscar potencia.",
      "Desde un ángulo cerrado, busca el pase al segundo palo si hay un compañero.",
    ],
    enPartido: "Cada vez que recibes cerca del área. La señal: la posición del portero y el tiempo que te deja el defensor.",
  },
  "repliegue": {
    correcciones: [
      "Vuelve mirando el balón por encima del hombro.",
      "Uno frena al que conduce y el resto cierra el centro.",
      "Vuelve por dentro, por el camino más corto hacia tu portería.",
    ],
    enPartido: "Justo después de perder el balón en campo rival. La señal: el rival puede correr hacia tu portería; primero el centro.",
  },
  "corner-ensayado": {
    correcciones: [
      "Acordad la jugada antes de llegar al balón y usad una señal sencilla.",
      "La pantalla se hace quieta: llega antes y no te muevas en el contacto.",
      "Disimula: mira a otro sitio hasta el momento del pase.",
    ],
    enPartido: "En cada saque de esquina. La señal: el árbitro cuenta cuatro segundos en cuanto el balón está colocado.",
  },
  "superioridad": {
    correcciones: [
      "Conduce hacia un defensor hasta que salga a por ti; entonces pasa.",
      "Pasa justo cuando el defensor se compromete, a uno o dos metros, no cuando ya te tapa.",
      "Abríos para que cada defensor tenga que elegir.",
    ],
    enPartido: "En los contraataques con un jugador de más. La señal: un defensor que duda entre dos atacantes.",
  },
  "sistemas-juego": {
    correcciones: [
      "Ocupa el espacio que deja el compañero que rota.",
      "Rotad uno detrás de otro, para que siempre quede una línea de pase.",
      "Elegid el sistema según quiénes jugáis: el 3-1 necesita un pívot que aguante de espaldas; el 4-0, jugadores que roten y ocupen cualquier puesto.",
    ],
    enPartido: "En cada ataque posicional. La señal: cómo defiende el rival; si marca muy cerca al pívot, el 4-0 vacía su zona.",
  },
  "jugar-con-pivot": {
    correcciones: [
      "Pasa al pie del pívot alejado de su defensor.",
      "El pívot recibe flexionado y perfilado para ver al compañero que llega.",
      "Tras el pase, rompe o apoya para que tenga a quién descargar.",
    ],
    enPartido: "Cuando el pívot está fijado de espaldas cerca del área. La señal: su defensor pegado detrás; el pase va al otro lado.",
  },
  "basculacion": {
    correcciones: [
      "Muévete mientras el balón viaja, no cuando ya ha llegado.",
      "Escalonaos: uno sale y los otros quedan por detrás y por dentro.",
      "El del lado contrario se cierra hacia el centro: su marca está lejos del balón.",
    ],
    enPartido: "En defensa zonal cuando el rival cambia el balón de lado. La señal: el pase lateral; todo el bloque se desplaza a la vez.",
  },
  "presion-alta": {
    correcciones: [
      "Presionad todos o ninguno: el primero salta y los demás tapan sus pases.",
      "Quien presiona orienta hacia la banda y cierra el pase interior.",
      "Dejad siempre a uno atrás, vigilando al jugador más adelantado.",
    ],
    enPartido: "Cuando el rival saca desde su portero. La señal: un pase lento o un receptor de espaldas; ese es el momento de saltar.",
  },
  "salida-de-presion": {
    correcciones: [
      "Que bajen uno o dos a ofrecer; los demás estiran el campo arriba.",
      "Perfílate y mira antes de recibir para saber si puedes girar.",
      "Sin ventaja, juega seguro por fuera o de vuelta al portero.",
    ],
    enPartido: "Cuando el rival os espera arriba en vuestra salida. La señal: cuántos presionan; si son menos que los que salís, hay un compañero libre.",
  },
  "segundo-palo": {
    correcciones: [
      "Llega en carrera justo cuando sale el pase, no antes.",
      "Ve siempre al segundo palo cuando el balón entra por la otra banda.",
      "Al defender, mira a la vez el balón y al rival que llega por detrás.",
    ],
    enPartido: "Cuando el balón entra en el área por la banda contraria a la tuya. La señal: el ala levanta la cabeza cerca de la línea de fondo.",
  },
  "pivot-proteger-girar": {
    correcciones: [
      "Primero protege con el cuerpo y siente al defensor; gira solo cuando sepas hacia dónde carga.",
      "Recibe perfilado, de lado, para ver la portería y al compañero que llega.",
      "Que el cierre o un ala se quede atrás cuando el pívot gira o descarga.",
    ],
    enPartido: "Cuando el pívot recibe de espaldas cerca del área. La señal: hacia qué lado carga el defensor; se gira hacia el otro.",
  },
  "marcaje-al-hombre": {
    correcciones: [
      "Repartíos los espacios: uno vacía y otro entra, nunca los dos al mismo sitio.",
      "Ábrete con decisión hasta la banda para que tu marca te siga.",
      "Pasa al espacio por delante de quien entra, para que no tenga que frenar.",
    ],
    enPartido: "Cuando el rival defiende cada uno a su hombre. La señal: tu marca te sigue a todas partes; úsalo para vaciar el centro.",
  },
  "tercer-hombre": {
    correcciones: [
      "Arranca en el momento en que sale el primer pase, no cuando ya ha llegado.",
      "Corre al espacio libre, por delante del balón.",
      "Quien descarga lo hace a uno o dos toques.",
    ],
    enPartido: "Cuando el pase directo al espacio está tapado. La señal: un compañero cerca del balón que puede dejarla de cara.",
  },
  "defender-pivot": {
    correcciones: [
      "Mantén un brazo de distancia para que no pueda usar tu cuerpo para girar.",
      "Defiende con el cuerpo y las piernas, sin agarrar ni empujar.",
      "Que un compañero presione al pasador para que el pase al pívot no sea cómodo.",
    ],
    enPartido: "Cuando el rival busca a su pívot de espaldas cerca del área. La señal: el pase va a llegar; anticípate o aguanta sin dejarle girar.",
  },
  "defender-inferioridad": {
    correcciones: [
      "Uno frena al balón y el otro se queda entre los demás atacantes.",
      "Defiende cerca de tu área para tener menos espacio que proteger.",
      "No entres al balón sin nadie detrás: retrasa hasta que llegue la ayuda.",
    ],
    enPartido: "Tras una pérdida o con un expulsado. La señal: cuentas más rivales que compañeros; tu objetivo es ganar segundos, no robar.",
  },
  "portero-uno-contra-uno": {
    correcciones: [
      "Sal cuando el balón se separa del pie del atacante, no cuando lo tiene controlado.",
      "Frena antes del tiro y llega quieto, con los brazos abiertos.",
      "Quédate de pie y grande hasta el golpeo; tirarte pronto le deja la decisión al atacante.",
    ],
    enPartido: "Cuando un atacante se queda solo ante ti. La señal: su control; si el balón se le va, sal; si lo lleva pegado, achica unos pasos y espera.",
  },
  "leer-el-juego": {
    correcciones: [
      "Mira antes de recibir para tener ya una decisión cuando llegue el balón.",
      "Mira también hacia atrás y a los lados: el peligro puede venir por detrás.",
      "Si la situación cambia, vuelve a mirar antes de cambiar de idea.",
    ],
    enPartido: "En cada recepción. La señal: tres preguntas antes de recibir: ¿quién viene?, ¿quién está libre?, ¿dónde hay espacio?",
  },
  "portero-jugador": {
    correcciones: [
      "Circulad por fuera, lejos del centro, y asegurad cada pase.",
      "Tirad solo con alguien preparado para replegar; el resto vuelve si se pierde.",
      "Entrenadlo antes: cada uno sabe su sitio y qué hacer si se pierde el balón.",
    ],
    enPartido: "Cuando vais perdiendo al final o necesitáis superioridad. La señal: el marcador y el tiempo; con la portería vacía, cada pérdida es casi un gol.",
  },
  "gestionar-el-final": {
    correcciones: [
      "Llevad la cuenta de faltas en el banquillo y avisad al llegar a cinco.",
      "Guardad el tiempo muerto para ordenar la última jugada o defensa.",
      "Recuerda que el tiempo es efectivo: echar el balón fuera no consume reloj.",
    ],
    enPartido: "En los últimos minutos de cada tiempo. La señal: el marcador, el reloj y las faltas de cada equipo.",
  },
};
