import type { Categoria, Ejercicio } from "./types";

/**
 * Taxonomía de entrenamiento: áreas → temas.
 *
 * - El ÁREA es la sección que ve el jugador (Físico, Habilidad, Tiro al arco, Portero, Táctica).
 * - El TEMA es lo que se trabaja dentro del área (Core, Control con suela, Puntera…).
 * - Un ejercicio tiene uno o varios temas (`Ejercicio.temas`). El primero es el principal y decide
 *   su área principal; los demás son etiquetas que lo hacen aparecer también en otros temas, sin
 *   duplicar el ejercicio ni cambiar su id.
 * - La `Categoria` de siempre (10 valores) se conserva: la usan el plan, las sesiones, las
 *   estadísticas y los datos guardados del jugador. Cada área se corresponde con unas categorías
 *   (`AREA_DE_CATEGORIA`) y una prueba vigila que el tema principal no lo contradiga.
 */

export type Area = "fisico" | "habilidad" | "tiro" | "portero" | "tactica";

export interface InfoArea {
  id: Area;
  nombre: string;
  descripcion: string;
}

export const AREAS: readonly InfoArea[] = [
  { id: "fisico", nombre: "Físico", descripcion: "Calentamiento, fuerza, velocidad, resistencia, movilidad y ejercicios habituales de prevención." },
  { id: "habilidad", nombre: "Habilidad", descripcion: "Técnica individual con balón: control, conducción, regate, pase y juego con las dos piernas." },
  { id: "tiro", nombre: "Tiro al arco", descripcion: "Finalización: superficies de golpeo, precisión, remate en movimiento y definición ante el portero." },
  { id: "portero", nombre: "Portero", descripcion: "Posición, desplazamientos, blocajes, caídas, salidas y juego con los pies." },
  { id: "tactica", nombre: "Táctica", descripcion: "Combinaciones, desmarques, rotaciones, defensa y transiciones con compañeros." },
];

export interface InfoTema {
  area: Area;
  nombre: string;
  descripcion: string;
}

const TEMAS_DEF = {
  // ───── Físico ─────
  "fis-calentamiento": { area: "fisico", nombre: "Calentamiento", descripcion: "Preparar el cuerpo para entrenar o jugar, subiendo la intensidad poco a poco." },
  "fis-core": { area: "fisico", nombre: "Core", descripcion: "Fuerza y control del tronco para mantener la postura en giros, choques y tiros." },
  "fis-velocidad": { area: "fisico", nombre: "Velocidad", descripcion: "Salidas, aceleraciones y velocidad de reacción en los pocos metros que se corren en la pista." },
  "fis-fuerza": { area: "fisico", nombre: "Fuerza", descripcion: "Fuerza de piernas y tronco con ejercicios controlados." },
  "fis-movilidad": { area: "fisico", nombre: "Movilidad", descripcion: "Rango de movimiento activo de tobillos, caderas y columna." },
  "fis-pliometria": { area: "fisico", nombre: "Pliometría", descripcion: "Saltos con aterrizaje controlado para aprovechar la elasticidad del músculo." },
  "fis-potencia": { area: "fisico", nombre: "Potencia", descripcion: "Aplicar fuerza muy rápido: arrancadas, saltos y cambios explosivos." },
  "fis-resistencia": { area: "fisico", nombre: "Resistencia", descripcion: "Repetir esfuerzos intensos y recuperarse entre ellos, como en un partido." },
  "fis-elongacion": { area: "fisico", nombre: "Elongación y flexibilidad", descripcion: "Estiramientos suaves y mantenidos, sobre todo al terminar." },
  "fis-agilidad": { area: "fisico", nombre: "Agilidad", descripcion: "Moverse y reaccionar rápido en espacios reducidos." },
  "fis-cambios-direccion": { area: "fisico", nombre: "Cambios de dirección", descripcion: "Frenar, girar y volver a salir con buena técnica." },
  "fis-equilibrio": { area: "fisico", nombre: "Equilibrio", descripcion: "Mantener el control del cuerpo sobre una pierna o en posiciones inestables." },
  "fis-estabilidad": { area: "fisico", nombre: "Estabilidad", descripcion: "Alinear rodilla, cadera y tronco en apoyos, frenadas y aterrizajes." },
  "fis-coordinacion": { area: "fisico", nombre: "Coordinación física", descripcion: "Ritmo y coordinación de piernas y brazos, sin balón." },
  "fis-prevencion": { area: "fisico", nombre: "Prevención de lesiones", descripcion: "Ejercicios que suelen formar parte de los programas de prevención: fuerza excéntrica, aterrizajes y estabilidad." },
  "fis-recuperacion": { area: "fisico", nombre: "Recuperación física", descripcion: "Bajar la intensidad al terminar y recuperar entre sesiones." },
  // ───── Habilidad ─────
  "hab-coordinacion-balon": { area: "habilidad", nombre: "Coordinación con balón", descripcion: "Coordinar pies, cuerpo y balón: toques, apoyos y ritmo." },
  "hab-regate": { area: "habilidad", nombre: "Regate", descripcion: "Superar a un rival conduciendo el balón." },
  "hab-tecnica": { area: "habilidad", nombre: "Técnica individual", descripcion: "Gestos técnicos básicos con balón, sin oposición." },
  "hab-control-aereo": { area: "habilidad", nombre: "Control del balón aéreo", descripcion: "Amortiguar balones que llegan por el aire con pie, muslo o pecho." },
  "hab-control-suelo": { area: "habilidad", nombre: "Control del balón en el suelo", descripcion: "Recibir y dominar balones rasos." },
  "hab-suela": { area: "habilidad", nombre: "Control con suela", descripcion: "Pisar, parar, arrastrar y girar con la planta del pie, gesto propio del fútbol sala." },
  "hab-control-orientado": { area: "habilidad", nombre: "Control orientado", descripcion: "Recibir llevando el balón hacia donde se va a jugar." },
  "hab-pase": { area: "habilidad", nombre: "Pase", descripcion: "Pases rasos y tensos, con precisión y a la pierna adecuada." },
  "hab-conduccion": { area: "habilidad", nombre: "Conducción", descripcion: "Avanzar con el balón controlado y la cabeza levantada." },
  "hab-proteccion": { area: "habilidad", nombre: "Protección del balón", descripcion: "Interponer el cuerpo entre el rival y el balón para conservarlo." },
  "hab-giros": { area: "habilidad", nombre: "Giros", descripcion: "Cambiar de orientación con el balón para salir de la presión." },
  "hab-fintas": { area: "habilidad", nombre: "Fintas", descripcion: "Engañar al rival con el cuerpo antes de salir hacia el otro lado." },
  "hab-primer-toque": { area: "habilidad", nombre: "Primer toque", descripcion: "Que el primer contacto deje el balón listo para la siguiente acción." },
  "hab-pierna-menos-habil": { area: "habilidad", nombre: "Pierna menos hábil", descripcion: "Usar la pierna no dominante en pase, control y conducción." },
  "hab-paredes": { area: "habilidad", nombre: "Paredes y combinaciones", descripcion: "Pasar y moverse para recibir de nuevo: el uno-dos y sus variantes." },
  "hab-bajo-presion": { area: "habilidad", nombre: "Técnica bajo presión", descripcion: "Ejecutar con un rival encima y poco tiempo." },
  "hab-recepcion-perfilada": { area: "habilidad", nombre: "Recepciones perfiladas", descripcion: "Colocar el cuerpo antes de recibir para ver el juego y salir rápido." },
  "hab-cambio-ritmo": { area: "habilidad", nombre: "Cambios de ritmo con balón", descripcion: "Pasar de conducir despacio a acelerar para ganar la espalda del rival." },
  // Apartados del fundamento Pase (propuesta de fundamentos, aprobada el 2026-11-19).
  "pas-corto": { area: "habilidad", nombre: "Pase corto", descripcion: "Pases rasos de 3 a 8 metros, el pase más frecuente en la pista." },
  "pas-largo": { area: "habilidad", nombre: "Pase largo", descripcion: "Pases rasos y tensos de más de 10 metros para cambiar el juego de lado o buscar al pívot." },
  "pas-interior": { area: "habilidad", nombre: "Pase con el interior", descripcion: "La superficie más segura para pasar raso y preciso." },
  "pas-exterior": { area: "habilidad", nombre: "Pase con el exterior", descripcion: "Pasar sin cambiar el paso ni el perfil, en carrera o para sorprender." },
  "pas-suela": { area: "habilidad", nombre: "Pase con la suela", descripcion: "Rodar el balón con la planta al compañero que llega: un pase corto propio del fútbol sala." },
  "pas-primera": { area: "habilidad", nombre: "Pase de primera", descripcion: "Pasar al primer toque, sin controlar antes." },
  "pas-precision": { area: "habilidad", nombre: "Precisión en el pase", descripcion: "Que el balón llegue a la pierna o al espacio elegidos." },
  // ───── Tiro al arco ─────
  "tiro-puntera": { area: "tiro", nombre: "Puntera", descripcion: "Golpeo con la punta del pie: sale rápido y sin preparación, muy útil en fútbol sala." },
  "tiro-empeine": { area: "tiro", nombre: "Empeine", descripcion: "Golpeo con los cordones para tirar fuerte." },
  "tiro-interior": { area: "tiro", nombre: "Interior", descripcion: "Golpeo con el interior del pie para colocar el balón." },
  "tiro-exterior": { area: "tiro", nombre: "Exterior", descripcion: "Golpeo con el exterior del pie, para sorprender o curvar el balón." },
  "tiro-precision": { area: "tiro", nombre: "Precisión", descripcion: "Apuntar a una zona concreta de la portería." },
  "tiro-potencia": { area: "tiro", nombre: "Potencia de remate", descripcion: "Tirar fuerte sin perder la dirección." },
  "tiro-primera": { area: "tiro", nombre: "Remate de primera", descripcion: "Tirar sin controlar antes, al primer toque." },
  "tiro-movimiento": { area: "tiro", nombre: "Remate en movimiento", descripcion: "Tirar sin pararse, conduciendo o llegando a la carrera." },
  "tiro-tras-regate": { area: "tiro", nombre: "Remate después de regate", descripcion: "Superar a un rival y tirar enseguida." },
  "tiro-tras-control": { area: "tiro", nombre: "Remate después de control", descripcion: "Controlar orientado y tirar con el segundo toque." },
  "tiro-ante-portero": { area: "tiro", nombre: "Definición ante portero", descripcion: "Decidir y ejecutar cuando el portero sale o espera." },
  "tiro-segundo-palo": { area: "tiro", nombre: "Remates al segundo palo", descripcion: "Llegar al palo lejano para empujar un pase cruzado." },
  "tiro-espacio-reducido": { area: "tiro", nombre: "Finalización en espacios reducidos", descripcion: "Tirar con poco espacio y poco tiempo, cerca del área." },
  "tiro-pierna-menos-habil": { area: "tiro", nombre: "Remate con pierna menos hábil", descripcion: "Finalizar con la pierna no dominante." },
  "tiro-volea": { area: "tiro", nombre: "Volea y semivolea", descripcion: "Golpear el balón en el aire o justo al botar. En fútbol sala es poco frecuente: se trabaja con balones suaves." },
  "tiro-seleccion": { area: "tiro", nombre: "Selección del momento de disparo", descripcion: "Elegir entre tirar, pasar o regatear según la posición del portero y los rivales." },
  // ───── Portero ─────
  "por-posicion": { area: "portero", nombre: "Posición y desplazamientos", descripcion: "Posición base y movimientos entre los postes." },
  "por-blocaje": { area: "portero", nombre: "Blocajes y paradas", descripcion: "Atrapar o desviar balones con una técnica segura." },
  "por-caidas": { area: "portero", nombre: "Caídas", descripcion: "Caer de lado sin hacerse daño." },
  "por-juego-pies": { area: "portero", nombre: "Juego con los pies", descripcion: "Pase y control del portero como un jugador más." },
  "por-1v1": { area: "portero", nombre: "Salidas y 1 contra 1", descripcion: "Cuándo y cómo salir para reducir el ángulo de tiro." },
  "por-figuras": { area: "portero", nombre: "Figuras de bloqueo", descripcion: "La cruz y la apertura en X para tapar tiros cercanos haciendo el cuerpo grande." },
  "por-saque": { area: "portero", nombre: "Saques y reinicio", descripcion: "Sacar con la mano, rápido y con precisión, para empezar el ataque." },
  // ───── Táctica ─────
  "tac-combinaciones": { area: "tactica", nombre: "Paredes y desmarques", descripcion: "Combinar con compañeros y moverse para recibir." },
  "tac-rotaciones": { area: "tactica", nombre: "Rotaciones y sistemas", descripcion: "Movimientos colectivos de ataque como la rotación en 4-0." },
  "tac-defensa": { area: "tactica", nombre: "Defensa y coberturas", descripcion: "Presionar al balón y cubrir al compañero." },
  "tac-transiciones": { area: "tactica", nombre: "Transiciones", descripcion: "Pasar de atacar a defender, y al revés, sin perder tiempo." },
  // Situaciones de partido (lote 2 de la ampliación).
  "tac-superioridades": { area: "tactica", nombre: "Superioridad e inferioridad", descripcion: "Aprovechar un jugador de más (2 contra 1, 3 contra 2, 4 contra 3) o resistir con uno de menos." },
  "tac-juego-reducido": { area: "tactica", nombre: "Juego reducido", descripcion: "Partidos con pocos jugadores y espacio pequeño: muchas decisiones por minuto." },
  "tac-salida-presion": { area: "tactica", nombre: "Salida de presión", descripcion: "Sacar el balón del propio campo cuando el rival presiona arriba." },
  // Lote 52: el pívot, en ataque y en defensa, tenía competencias pero ningún tema de ejercicio.
  // Lote 54: la competencia «Amplitud, profundidad y desmarques» solo contaba la llegada al segundo palo.
  "tac-desmarques": { area: "tactica", nombre: "Desmarques y espacios", descripcion: "Desmarque de apoyo o de ruptura, vaciar un espacio para otro y aislar a un compañero en el 1 contra 1." },
  "tac-pivot": { area: "tactica", nombre: "Juego con pívot", descripcion: "Recibir de espaldas, proteger, descargar de cara o girarse, y atacar lo que deja el pívot." },
  "tac-balon-parado": { area: "tactica", nombre: "Balón parado", descripcion: "Saques de esquina y de banda ensayados, respetando los 4 segundos y los 5 metros." },
  // Apartados del fundamento Defensa (propuesta de fundamentos, aprobada el 2026-11-19).
  "def-posicion": { area: "tactica", nombre: "Posición y distancia", descripcion: "Perfil, apoyos y distancia al atacante para no ser superado." },
  "def-temporizar": { area: "tactica", nombre: "Temporizar y orientar", descripcion: "Frenar al atacante sin lanzarse y llevarlo hacia la banda, lejos de la portería." },
  "def-robo": { area: "tactica", nombre: "Robo e interceptación", descripcion: "Anticiparse para cortar la línea de pase o entrar al balón en el momento justo." },
  "def-1v1": { area: "tactica", nombre: "1 contra 1 defensivo", descripcion: "Defender a un atacante que busca la portería sin dejarle el centro." },
  "def-inferioridad": { area: "tactica", nombre: "Defensa en inferioridad", descripcion: "Defender a más rivales de los que hay defensores: proteger la portería y ganar tiempo." },
  // Defensa colectiva (lote 3 de la ampliación).
  "def-basculacion": { area: "tactica", nombre: "Basculación y coberturas", descripcion: "Mover el bloque con el balón, cubrir al compañero y cambiar de marca en los cruces." },
  "def-repliegue": { area: "tactica", nombre: "Repliegue", descripcion: "Volver tras perder el balón por el camino más corto y ocupar el hueco peligroso." },
  "def-pivot": { area: "tactica", nombre: "Defensa del pívot", descripcion: "Marcar al pívot sin dejarle girar, anticipar el pase solo con cobertura y ayudar cuando recibe." },
  "def-presion": { area: "tactica", nombre: "Presión", descripcion: "Saltar a la vez al rival para robar arriba o forzar un pase difícil." },
} as const satisfies Record<string, InfoTema>;

export type Tema = keyof typeof TEMAS_DEF;

export const TEMAS: Record<Tema, InfoTema> = TEMAS_DEF;

/** Todos los temas, en el orden en que se muestran. */
export const LISTA_TEMAS = Object.keys(TEMAS_DEF) as Tema[];

/** Categorías de planificación que corresponden a cada área. */
export const AREA_DE_CATEGORIA: Record<Categoria, Area> = {
  movilidad: "fisico",
  fuerza: "fisico",
  velocidad: "fisico",
  agilidad: "fisico",
  resistencia: "fisico",
  tecnica: "habilidad",
  regate: "habilidad",
  finalizacion: "tiro",
  portero: "portero",
  tactica: "tactica",
};

export function esArea(x: unknown): x is Area {
  return typeof x === "string" && AREAS.some((a) => a.id === x);
}

export function esTema(x: unknown): x is Tema {
  return typeof x === "string" && Object.prototype.hasOwnProperty.call(TEMAS_DEF, x);
}

export function infoArea(area: Area): InfoArea {
  return AREAS.find((a) => a.id === area)!;
}

export function temasDeArea(area: Area): Tema[] {
  return LISTA_TEMAS.filter((t) => TEMAS[t].area === area);
}

/** El área del tema principal: donde vive el ejercicio. */
export function areaPrincipal(e: Pick<Ejercicio, "temas">): Area {
  return TEMAS[e.temas[0]].area;
}

/** Todas las áreas en las que aparece el ejercicio por alguno de sus temas. */
export function areasDe(e: Pick<Ejercicio, "temas">): Area[] {
  return [...new Set(e.temas.map((t) => TEMAS[t].area))];
}

export function ejerciciosDeTema<E extends Pick<Ejercicio, "temas">>(lista: readonly E[], tema: Tema): E[] {
  return lista.filter((e) => e.temas.includes(tema));
}

/** Ejercicios que aparecen en el área, por su tema principal o por una etiqueta. */
export function ejerciciosDeArea<E extends Pick<Ejercicio, "temas">>(lista: readonly E[], area: Area): E[] {
  return lista.filter((e) => areasDe(e).includes(area));
}
