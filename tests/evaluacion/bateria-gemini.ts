/**
 * Batería reproducible para evaluar, SIN llamar a Gemini, lo que el servidor le prepara (lote 118):
 * - qué fichas recibe como documentos (recuperación),
 * - si reconoce el tipo de pregunta (breve o de desarrollo),
 * - si una pregunta de seguimiento conserva el tema.
 *
 * `esperadas`: ids aceptables (fichas de la guía sin el prefijo `guia-`, o ids de otros documentos). La pregunta
 * acierta si llega al menos una. `todas` exige que lleguen todas (comparaciones). `ninguna`: la pregunta no debería
 * traer fichas de la guía (saludo, pregunta vacía de contenido).
 */
export interface CasoBateria {
  pregunta: string;
  categoria: string;
  esperadas?: string[];
  todas?: string[];
  ninguna?: true;
  complejidad?: "breve" | "desarrollo";
}

export interface ConversacionBateria {
  nombre: string;
  turnos: CasoBateria[];
}

export const PREGUNTAS: CasoBateria[] = [
  // Sistemas
  { categoria: "Sistemas", pregunta: "Explícame el 4-0", esperadas: ["sis-40"] },
  { categoria: "Sistemas", pregunta: "¿Qué es el 3-1?", esperadas: ["sis-31"], complejidad: "breve" },
  { categoria: "Sistemas", pregunta: "¿Cuándo uso un 2-2?", esperadas: ["sis-22"] },
  { categoria: "Sistemas", pregunta: "¿Qué sistema me conviene si no tengo pívot?", esperadas: ["sis-elegir", "sis-40"], complejidad: "desarrollo" },
  { categoria: "Sistemas", pregunta: "¿Qué diferencia hay entre el 3-1 y el 4-0?", todas: ["sis-31", "sis-40"], complejidad: "desarrollo" },
  // Ataque
  { categoria: "Ataque", pregunta: "¿Cómo ataco una defensa en zona?", esperadas: ["at-contra-zona"], complejidad: "desarrollo" },
  { categoria: "Ataque", pregunta: "¿Cómo salgo de la presión alta?", esperadas: ["at-contra-presion"], complejidad: "desarrollo" },
  { categoria: "Ataque", pregunta: "¿Qué es el tercer hombre?", esperadas: ["at-tercer-hombre"], complejidad: "breve" },
  { categoria: "Ataque", pregunta: "¿Cómo hago una pared?", esperadas: ["at-combinaciones"] },
  { categoria: "Ataque", pregunta: "¿Cómo aprovecho a mi pívot?", esperadas: ["pos-pivot", "sis-31"] },
  { categoria: "Ataque", pregunta: "¿Cómo creo espacios sin balón?", esperadas: ["at-desmarques", "at-rotaciones", "at-amplitud-profundidad"] },
  { categoria: "Ataque", pregunta: "¿Qué es una paralela y una diagonal?", esperadas: ["at-desmarques"] },
  { categoria: "Ataque", pregunta: "¿Cómo aprovecho que el rival cambia de marca en los bloqueos?", esperadas: ["at-bloqueos", "dm-cambio-marca"] },
  { categoria: "Ataque", pregunta: "¿Cómo genero superioridad en ataque posicional?", esperadas: ["at-fijar-y-cambiar", "lec-superioridad", "at-bloqueos", "at-circulacion"] },
  // Defensa
  { categoria: "Defensa", pregunta: "¿Cómo defiendo un 4-0?", esperadas: ["dm-segun-sistema", "dm-cambio-marca"], complejidad: "desarrollo" },
  { categoria: "Defensa", pregunta: "¿Cómo defiendo al pívot?", esperadas: ["dm-pivot"], complejidad: "desarrollo" },
  { categoria: "Defensa", pregunta: "¿Qué es la basculación?", esperadas: ["dm-basculacion"], complejidad: "breve" },
  { categoria: "Defensa", pregunta: "¿Presiono arriba o espero en bloque bajo?", esperadas: ["dm-alturas"] },
  { categoria: "Defensa", pregunta: "¿Cómo defiendo con uno menos?", esperadas: ["dm-superioridad-inferioridad"] },
  { categoria: "Defensa", pregunta: "¿Qué es una cobertura?", esperadas: ["dm-coberturas-ayudas"], complejidad: "breve" },
  { categoria: "Defensa", pregunta: "¿Defensa individual o en zona?", esperadas: ["dm-alturas", "individual-zonal-mixta"] },
  { categoria: "Defensa", pregunta: "¿Cómo oriento al atacante hacia la banda?", esperadas: ["dm-presion"] },
  // Transiciones
  { categoria: "Transiciones", pregunta: "¿Qué hago justo después de perder el balón?", esperadas: ["tr-tras-perder"] },
  { categoria: "Transiciones", pregunta: "¿Cuándo contraataco y cuándo conservo el balón?", esperadas: ["tr-tras-recuperar", "tr-contraataque"] },
  { categoria: "Transiciones", pregunta: "¿Cómo evito que me hagan contraataques?", esperadas: ["tr-evitar-contras"] },
  { categoria: "Transiciones", pregunta: "¿Cómo ataco un 3 contra 2?", esperadas: ["tr-contraataque", "lec-superioridad"] },
  // Porteros
  { categoria: "Porteros", pregunta: "¿Cuándo sale el portero en un uno contra uno?", esperadas: ["pt-salidas"] },
  { categoria: "Porteros", pregunta: "¿Cómo se coloca el portero?", esperadas: ["pt-colocacion", "pos-portero"] },
  { categoria: "Porteros", pregunta: "¿Cómo juega el portero con los pies?", esperadas: ["pt-juego-pies"] },
  // Balón parado
  { categoria: "Balón parado", pregunta: "¿Qué jugada hago en un córner?", esperadas: ["abp-corner"] },
  { categoria: "Balón parado", pregunta: "¿Qué pasa a partir de la sexta falta?", esperadas: ["abp-sin-barrera"] },
  { categoria: "Balón parado", pregunta: "¿Cómo defiendo un saque de banda?", esperadas: ["abp-defender", "abp-banda"] },
  // Lectura y estrategia
  { categoria: "Lectura y estrategia", pregunta: "¿Cómo sé qué sistema usa el rival?", esperadas: ["lec-leer-rival"] },
  { categoria: "Lectura y estrategia", pregunta: "¿Qué hago si vamos perdiendo al final?", esperadas: ["lec-ritmo-marcador", "pos-portero-jugador", "lec-plan-partido"], complejidad: "desarrollo" },
  { categoria: "Lectura y estrategia", pregunta: "¿Cómo gestiono una ventaja de un gol en el último minuto?", esperadas: ["lec-ritmo-marcador"] },
  { categoria: "Lectura y estrategia", pregunta: "¿Cómo preparo un partido contra un rival que presiona mucho?", esperadas: ["lec-plan-partido", "at-contra-presion"], complejidad: "desarrollo" },
  { categoria: "Lectura y estrategia", pregunta: "¿Cuándo saco el portero-jugador?", esperadas: ["pos-portero-jugador"] },
  { categoria: "Lectura y estrategia", pregunta: "¿Cómo defiendo el portero-jugador?", esperadas: ["dm-superioridad-inferioridad"] },
  { categoria: "Lectura y estrategia", pregunta: "¿Cuándo acelero el juego y cuándo lo pauso?", esperadas: ["lec-leer-rival", "at-circulacion", "tr-tras-recuperar"] },
  // Físico y técnica
  { categoria: "Físico y técnica", pregunta: "¿Cómo entreno la velocidad?", esperadas: ["ft-resistencia-velocidad"] },
  { categoria: "Físico y técnica", pregunta: "¿Cómo mejoro el control orientado?", esperadas: ["ft-tecnica", "lec-mirar-antes"] },
  // Varias condiciones
  {
    categoria: "Varias condiciones",
    pregunta: "Vamos ganando 2-1, quedan 3 minutos y el rival saca el portero-jugador, ¿cómo defendemos?",
    todas: ["dm-superioridad-inferioridad", "lec-ritmo-marcador"],
    complejidad: "desarrollo",
  },
  {
    categoria: "Varias condiciones",
    pregunta: "Mi equipo no tiene pívot y el rival nos presiona al hombre muy arriba, ¿qué sistema uso?",
    esperadas: ["sis-40", "sis-elegir", "at-contra-presion"],
    complejidad: "desarrollo",
  },
  // Sin contenido táctico: no deberían arrastrar fichas
  { categoria: "Sin tema", pregunta: "Hola", ninguna: true },
  { categoria: "Sin tema", pregunta: "¿Qué hago?", ninguna: true },
];

export const CONVERSACIONES: ConversacionBateria[] = [
  {
    nombre: "4-0 de principio a fin",
    turnos: [
      { categoria: "Seguimiento", pregunta: "Explícame el 4-0", esperadas: ["sis-40"] },
      { categoria: "Seguimiento", pregunta: "¿Cómo lo defiendo?", esperadas: ["sis-40", "dm-segun-sistema"], complejidad: "desarrollo" },
      { categoria: "Seguimiento", pregunta: "¿Y si me presionan arriba?", esperadas: ["at-contra-presion", "dm-presion"], complejidad: "desarrollo" },
      { categoria: "Seguimiento", pregunta: "¿Qué hago si el pívot no recibe?", esperadas: ["pos-pivot", "sis-31"], complejidad: "desarrollo" },
      { categoria: "Seguimiento", pregunta: "Dame otro ejercicio", esperadas: ["pos-pivot", "sis-31", "sis-40"], complejidad: "desarrollo" },
      { categoria: "Seguimiento", pregunta: "¿Qué cambiarías si vamos perdiendo?", esperadas: ["lec-ritmo-marcador", "pos-portero-jugador", "lec-plan-partido"], complejidad: "desarrollo" },
    ],
  },
  {
    nombre: "Defender la pared",
    turnos: [
      { categoria: "Seguimiento", pregunta: "¿Qué es una pared?", esperadas: ["at-combinaciones"] },
      { categoria: "Seguimiento", pregunta: "¿Y cómo la defiendo?", esperadas: ["at-combinaciones", "dm-coberturas-ayudas"], complejidad: "desarrollo" },
      { categoria: "Seguimiento", pregunta: "Explícamelo con un ejemplo", esperadas: ["at-combinaciones", "dm-coberturas-ayudas"], complejidad: "desarrollo" },
    ],
  },
  {
    nombre: "Presión y alturas",
    turnos: [
      { categoria: "Seguimiento", pregunta: "¿Cuándo conviene presionar arriba?", esperadas: ["dm-alturas", "dm-presion"] },
      { categoria: "Seguimiento", pregunta: "¿Y si estamos cansados?", esperadas: ["dm-alturas", "dm-presion"], complejidad: "desarrollo" },
      { categoria: "Seguimiento", pregunta: "¿Y si el rival sale bien con el portero?", esperadas: ["dm-alturas", "dm-presion", "pt-juego-pies"], complejidad: "desarrollo" },
    ],
  },
];

/**
 * Batería de CONTROL (lote 118): escrita después de ajustar la búsqueda con `PREGUNTAS` y `CONVERSACIONES`, y no usada
 * para ajustarla. Mide si las mejoras sirven para preguntas nuevas o solo para las de ajuste.
 */
export const CONTROL: CasoBateria[] = [
  { categoria: "Control", pregunta: "¿Para qué sirve el cierre?", esperadas: ["pos-cierre"] },
  { categoria: "Control", pregunta: "¿Qué hace un ala en defensa?", esperadas: ["pos-ala"] },
  { categoria: "Control", pregunta: "¿Cómo se juega en rombo?", esperadas: ["sis-31"] },
  { categoria: "Control", pregunta: "Quiero que mi equipo rote más, ¿cómo lo entreno?", esperadas: ["at-rotaciones", "sis-40"] },
  { categoria: "Control", pregunta: "¿Cómo se hace un desdoblamiento?", esperadas: ["at-combinaciones"] },
  { categoria: "Control", pregunta: "Me roban mucho el balón cuando saco desde atrás", esperadas: ["at-contra-presion", "pt-juego-pies"] },
  { categoria: "Control", pregunta: "¿Cómo tiro mejor a portería?", esperadas: ["at-finalizacion", "ft-tecnica"] },
  { categoria: "Control", pregunta: "¿Cuándo debo interceptar un pase?", esperadas: ["dm-lineas-pase"] },
  { categoria: "Control", pregunta: "El rival nos hace bloqueos en cada saque de banda", esperadas: ["dm-cambio-marca", "abp-defender", "abp-banda"] },
  { categoria: "Control", pregunta: "Nos meten muchos goles a la contra", esperadas: ["tr-evitar-contras", "tr-tras-perder"] },
  { categoria: "Control", pregunta: "¿Qué hago si me quedo solo contra dos atacantes?", esperadas: ["dm-superioridad-inferioridad", "lec-superioridad"] },
  { categoria: "Control", pregunta: "¿Qué hace el portero cuando le tiran desde muy cerca?", esperadas: ["pt-paradas"] },
  { categoria: "Control", pregunta: "¿Cuántos segundos tengo para sacar de banda?", esperadas: ["abp-banda"] },
  { categoria: "Control", pregunta: "¿Cómo hago una falta ensayada con barrera?", esperadas: ["abp-faltas"] },
  { categoria: "Control", pregunta: "¿Cómo trabajo la fuerza para no lesionarme?", esperadas: ["ft-fuerza-prevencion"] },
  { categoria: "Control", pregunta: "¿Cómo sé si me defienden al hombre o en zona?", esperadas: ["lec-leer-rival"] },
  { categoria: "Control", pregunta: "Vamos perdiendo de dos y quedan cinco minutos", esperadas: ["lec-ritmo-marcador", "lec-plan-partido", "pos-portero-jugador"] },
  { categoria: "Control", pregunta: "¿Qué miro antes de recibir el balón?", esperadas: ["lec-mirar-antes"] },
  { categoria: "Control", pregunta: "¿Cómo defiendo a un equipo que juega con pívot?", esperadas: ["dm-pivot", "dm-segun-sistema"] },
  { categoria: "Control", pregunta: "¿Dónde nos colocamos cuando el rival tiene el balón en la banda?", esperadas: ["dm-basculacion", "dm-presion", "dm-coberturas-ayudas"] },
];

/**
 * Batería CIEGA (lote 118): escrita antes de medir las correcciones hechas tras ver los fallos de `CONTROL`. Se
 * publica su resultado sin ajustar nada después.
 */
export const CIEGA: CasoBateria[] = [
  { categoria: "Ciega", pregunta: "¿Qué es una permuta?", esperadas: ["dm-coberturas-ayudas", "at-rotaciones"] },
  { categoria: "Ciega", pregunta: "¿Cómo defiendo un contraataque de dos contra uno?", esperadas: ["dm-superioridad-inferioridad", "lec-superioridad"] },
  { categoria: "Ciega", pregunta: "¿Qué hago cuando el pívot rival se da la vuelta?", esperadas: ["dm-pivot"] },
  { categoria: "Ciega", pregunta: "¿Cómo atacamos si el rival se encierra atrás?", esperadas: ["at-contra-zona", "dm-alturas"] },
  { categoria: "Ciega", pregunta: "Mi portero no sabe jugar con los pies", esperadas: ["pt-juego-pies"] },
  { categoria: "Ciega", pregunta: "¿Cómo preparo los córneres en contra?", esperadas: ["abp-defender", "abp-corner"] },
  { categoria: "Ciega", pregunta: "¿Cuándo debo regatear y cuándo pasar?", esperadas: ["ft-tecnica", "lec-superioridad", "at-finalizacion", "pos-ala"] },
  { categoria: "Ciega", pregunta: "Nos cuesta mucho llegar al área rival", esperadas: ["at-circulacion", "at-contra-zona", "at-desmarques", "at-finalizacion"] },
  { categoria: "Ciega", pregunta: "¿Qué ejercicios hay para la resistencia?", esperadas: ["ft-resistencia-velocidad"] },
  { categoria: "Ciega", pregunta: "¿Cómo coordino al portero con los defensas?", esperadas: ["pos-portero", "pt-colocacion", "pt-juego-pies", "dm-coberturas-ayudas"] },
];

/**
 * Batería CIEGA del lote 119: escrita ANTES de cambiar la búsqueda en ese lote y no usada para ajustarla. Mezcla ataque,
 * defensa, preguntas ambiguas, sistemas, transiciones, portero-jugador, presión, estrategia, finales y seguimientos.
 */
export const CIEGA_119: CasoBateria[] = [
  { categoria: "Ciega 119", pregunta: "¿Cómo ataco una defensa en zona?", esperadas: ["at-contra-zona"] },
  { categoria: "Ciega 119", pregunta: "¿Cómo defiendo a un equipo que juega con pívot?", esperadas: ["dm-pivot", "dm-segun-sistema"] },
  { categoria: "Ciega 119", pregunta: "Me están presionando arriba, ¿qué hago?", esperadas: ["at-contra-presion"] },
  { categoria: "Ciega 119", pregunta: "¿Cómo salgo de una presión?", esperadas: ["at-contra-presion"] },
  { categoria: "Ciega 119", pregunta: "Estamos ganando y quedan dos minutos", esperadas: ["lec-ritmo-marcador", "lec-plan-partido"] },
  { categoria: "Ciega 119", pregunta: "Vamos perdiendo y el rival está cerrado atrás", esperadas: ["at-contra-zona", "pos-portero-jugador", "lec-ritmo-marcador"] },
  { categoria: "Ciega 119", pregunta: "¿Qué hago si el rival utiliza un 4-0?", esperadas: ["dm-segun-sistema"] },
  { categoria: "Ciega 119", pregunta: "¿Cómo neutralizo un 3-1?", esperadas: ["dm-segun-sistema", "dm-pivot"] },
  { categoria: "Ciega 119", pregunta: "¿Qué hago cuando el portero rival juega adelantado?", esperadas: ["at-finalizacion"] },
  { categoria: "Ciega 119", pregunta: "Su cierre sube mucho al ataque, ¿cómo lo aprovecho?", esperadas: ["tr-tras-recuperar", "tr-contraataque", "lec-leer-rival"] },
  { categoria: "Ciega 119", pregunta: "Nuestro pívot está siempre solo arriba y no le llega el balón", esperadas: ["pos-pivot", "sis-31", "at-tercer-hombre"] },
  { categoria: "Ciega 119", pregunta: "El rival nos roba siempre en la banda", esperadas: ["at-contra-presion", "at-circulacion", "dm-presion"] },
  { categoria: "Ciega 119", pregunta: "¿Cómo robamos más balones en su campo?", esperadas: ["dm-presion", "dm-alturas"] },
  { categoria: "Ciega 119", pregunta: "Su ala nos gana siempre el uno contra uno", esperadas: ["dm-coberturas-ayudas"] },
  { categoria: "Ciega 119", pregunta: "¿Qué hago si me quedo de último defensor contra dos?", esperadas: ["dm-superioridad-inferioridad", "lec-superioridad"] },
  { categoria: "Ciega 119", pregunta: "Tenemos un jugador expulsado, ¿cómo nos colocamos?", esperadas: ["dm-superioridad-inferioridad"] },
  { categoria: "Ciega 119", pregunta: "Jugamos con cinco atacando, ¿cómo movemos el balón?", esperadas: ["pos-portero-jugador"] },
  { categoria: "Ciega 119", pregunta: "El rival saca el portero-jugador, ¿cómo lo paramos?", esperadas: ["dm-superioridad-inferioridad"] },
  { categoria: "Ciega 119", pregunta: "¿Cuándo conviene meter a un jugador de campo de portero?", esperadas: ["pos-portero-jugador"] },
  { categoria: "Ciega 119", pregunta: "Acabamos de robar y somos tres contra dos", esperadas: ["tr-contraataque", "tr-tras-recuperar", "lec-superioridad"] },
  { categoria: "Ciega 119", pregunta: "Perdemos el balón y nos pillan descolocados", esperadas: ["tr-tras-perder", "tr-evitar-contras"] },
  { categoria: "Ciega 119", pregunta: "¿Cómo defiendo un saque de esquina?", esperadas: ["abp-defender"] },
  { categoria: "Ciega 119", pregunta: "¿Qué jugada hacemos en un saque de banda cerca de su área?", esperadas: ["abp-banda"] },
  { categoria: "Ciega 119", pregunta: "Llevamos cinco faltas y queda mucho", esperadas: ["abp-sin-barrera", "lec-ritmo-marcador"] },
  { categoria: "Ciega 119", pregunta: "¿Cómo preparo el partido del sábado contra el líder?", esperadas: ["lec-plan-partido", "lec-leer-rival"] },
  { categoria: "Ciega 119", pregunta: "¿Cómo sé si el rival defiende en zona?", esperadas: ["lec-leer-rival"] },
  { categoria: "Ciega 119", pregunta: "Mi equipo se cansa mucho presionando", esperadas: ["dm-alturas", "dm-presion"] },
  { categoria: "Ciega 119", pregunta: "¿Qué sistema uso con jugadores muy rápidos pero sin pívot?", esperadas: ["sis-40", "sis-elegir"] },
  { categoria: "Ciega 119", pregunta: "¿Cómo pasamos de 2-2 a 3-1?", esperadas: ["sis-22", "sis-31"] },
  { categoria: "Ciega 119", pregunta: "El pívot rival nos gana de espaldas", esperadas: ["dm-pivot"] },
  { categoria: "Ciega 119", pregunta: "¿Dónde se coloca el portero cuando el balón está en la banda?", esperadas: ["pt-colocacion"] },
  { categoria: "Ciega 119", pregunta: "¿Qué hago con el balón si el defensor está muy encima?", esperadas: ["pos-pivot", "at-combinaciones", "lec-mirar-antes", "ft-tecnica"] },
];

export const CONVERSACIONES_119: ConversacionBateria[] = [
  {
    nombre: "Rival en 3-1",
    turnos: [
      { categoria: "Ciega 119 seguimiento", pregunta: "El rival juega en 3-1", esperadas: ["dm-segun-sistema", "sis-31"] },
      { categoria: "Ciega 119 seguimiento", pregunta: "¿Y cómo paro a su pívot?", esperadas: ["dm-pivot", "dm-segun-sistema"] },
      { categoria: "Ciega 119 seguimiento", pregunta: "¿Y si nos presionan cuando sacamos?", esperadas: ["at-contra-presion"] },
    ],
  },
  {
    nombre: "Final apretado",
    turnos: [
      { categoria: "Ciega 119 seguimiento", pregunta: "Vamos perdiendo por uno y queda un minuto", esperadas: ["lec-ritmo-marcador", "pos-portero-jugador", "lec-plan-partido"] },
      { categoria: "Ciega 119 seguimiento", pregunta: "¿Y si sacamos portero-jugador?", esperadas: ["pos-portero-jugador"] },
      { categoria: "Ciega 119 seguimiento", pregunta: "¿Y si nos roban?", esperadas: ["pos-portero-jugador", "tr-tras-perder", "tr-evitar-contras"] },
    ],
  },
];
