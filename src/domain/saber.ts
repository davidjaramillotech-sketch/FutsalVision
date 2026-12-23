import { GUIA_TACTICA, type EntradaGuia } from "./guia-tactica";
import { SABER_FISICO, SABER_ENTRENAMIENTO } from "./saber-fisico";
import { SABER_HISTORIA, SABER_ENTRENADORES, SABER_PSICOLOGIA } from "./saber-mente-historia";
import { SABER_ANALISIS, SABER_PORTEROS, SABER_REGLAMENTO } from "./saber-reglas-analisis";
import { SABER_TECNICA } from "./saber-tecnica";
import { FICHAS_AMPLIACION } from "./saber-ampliacion";
import type { AreaSaber, FichaSaber, NivelSaber } from "./saber-tipos";

/**
 * Conocimiento de la IA propia (expansión 2026-12-17): las 50 fichas de la guía táctica (que antes solo usaba Gemini)
 * más las fichas nuevas de técnica, física, entrenamiento, porteros, reglamento, análisis, mentalidad, entrenadores e
 * historia. Búsqueda determinista y transparente: sinónimos, frases clave, intención, posición y sistema. Sin modelos.
 * TypeScript puro.
 */

// ───────── Texto ─────────

export const normalizarSaber = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[¿?¡!.,;:«»"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Cómo lo dice la gente → cómo lo dice el conocimiento (2026-12-21). Abreviaturas de chat, erratas frecuentes y
 * expresiones coloquiales del fútbol sala. Se aplica antes que los sinónimos técnicos, a la pregunta y a las claves.
 * Cada entrada salió de una pregunta real del conjunto de control (`tests/unit/preguntas-libres.test.ts`).
 */
const COLOQUIAL: [RegExp, string][] = [
  // Chat y erratas
  [/\b(q|k|ke)\b/g, "que"],
  [/\b(xq|pq|porq|xk)\b/g, "porque"],
  [/\b(tb|tmb)\b/g, "tambien"],
  [/\b(acer|aser|haser)\b/g, "hacer"],
  [/\b(ace|ase|hase)\b/g, "hace"],
  [/\b(porteria|porteri|portería|arco)\b/g, "porteria"],
  // Balón y piezas
  [/\b(pelota|esferico|bola|cuero)\b/g, "balon"],
  [/\b(dibujo|esquema|formacion tactica)\b/g, "sistema"],
  [/\b(linea de cuatro|4 en linea|los cuatro arriba|cuatro abiertos)\b/g, "4-0"],
  [/\b(bajo palos|bajo los palos|entre palos|entre los palos|debajo de la porteria)\b/g, "portero"],
  [/\b(delantero de espaldas|delantero centro|la referencia arriba|jugador de referencia|el punta)\b/g, "pivot"],
  [/\b(ultimo hombre|ultimo jugador de campo|el de atras)\b/g, "cierre"],
  [/\b(el portero rival sale a jugar|portero rival sale a jugar|el rival saca al portero|el rival juega con portero-jugador)\b/g, "defender contra portero-jugador"],
  [/\b(quinto jugador de campo|quinto jugador|jugador de mas con el portero|5 jugadores de campo)\b/g, "portero-jugador"],
  [/\b(portero de jugador|portero como jugador|saca al portero|sacar al portero|sacan al portero|quitar al portero)\b(?!-)/g, "portero-jugador"],
  [/\b(dos contra uno|2 ?(x|vs) ?1)\b/g, "2 contra 1"],
  [/\b(tres contra dos|3 ?(x|vs) ?2)\b/g, "3 contra 2"],
  [/\b(uno contra uno|1 ?(x|vs) ?1|mano a mano)\b/g, "1 contra 1"],
  // Ataque
  [/\b(se encierra|se encierran|se cierra atras|se cierran atras|se mete atras|se meten atras|defienden atras|defiende atras|aparcan el autobus|el autobus|encerrados atras)\b/g, "defensa replegada"],
  [/\b(aprietan|aprieta|apretar|apretando)\b/g, "presionan"],
  [/\b(el rival nos hace presion|nos hacen presion|nos hace presion|nos presiona)\b/g, "nos presionan"],
  [/\b(nos presionan|presionan|presion) (arriba|alto|en nuestro campo|en campo propio)\b/g, "nos presionan salir de la presion"],
  [/\b(quedarme solo|quedarse solo|me quede solo|soltarme de la marca|librarme de mi marca|quitarme la marca|perder la marca)\b/g, "desmarcarme"],
  [/\bque me la (pasen|den|pase)\b/g, "recibir"],
  [/\b(rematamos|rematan|rematar|remato|rematamos mal)\b/g, "rematar"],
  // Defensa
  [/\b(cubre la espalda|cubrir la espalda|cubrirle la espalda|le cubre|me cubre|cubrir al companero|cubrir a mi companero|doblar la marca|hacer la ayuda)\b/g, "cobertura"],
  [/\b(movernos juntos|moverse juntos|nos movemos todos juntos|nos movemos juntos|movernos todos juntos|hacia el lado del balon|al lado del balon|lado del balon)\b/g, "bascular"],
  [/\b(cortando pases|cortar pases|cortar el pase|cortar los pases|cortar lineas|robar pases|robo pases)\b/g, "interceptar"],
  [/\b(robo|robar|recupero|recuperar|robamos) (mas |muchos )?balones\b/g, "robar el balon"],
  [/\b(nos meten|nos hacen|nos clavan|nos llegan)\b/g, "nos marcan"],
  [/\ba la contra\b/g, "al contraataque"],
  [/\b(despues de perder|justo al perder|cuando perdemos|cuando pierdo|nada mas perder)\b/g, "tras perder"],
  [/\b(despues de robar|cuando robamos|cuando recuperamos|nada mas robar)\b/g, "tras recuperar"],
  // Técnica
  [/\b(planta del pie|la planta)\b/g, "suela"],
  [/\b(bajar el balon|bajo el balon|bajar la balon|viene por arriba|balon por arriba|balones por arriba|balon bombeado)\b/g, "control aereo"],
  [/\b(no tenemos portero|no hay portero|falta el portero|sin porteros|no tengo portero)\b/g, "sin portero"],
  [/\b(paso|pasar|pasarle|pasamos)( mejor| bien| rapido)? (el|la) balon\b/g, "pase"],
  [/\b(pasarla|pasarsela|dar pases|dar un pase|dar buenos pases)\b/g, "pase"],
  [/\b(sacar|sacamos|saco|sacan|sacas|sacais|sacando) de (banda|lateral)\b/g, "saque de banda"],
  [/\b(sacar|sacamos|saco|sacan|sacas|sacais|sacando) de esquina\b/g, "saque de esquina"],
  [/\b(engano|enganar|enganarle|enganio|amagar|amague|amago)\b/g, "finta"],
  [/\b(aguanto el balon|aguantar el balon|aguantarla|tapar el balon|aguanto)\b/g, "proteger el balon"],
  [/\bque me la quiten\b/g, "que no me la quiten"],
  [/\b(solo|nada mas|unicamente) (se )?(jugar|juego|toco|chuto|pego|golpeo) con la (derecha|izquierda)\b/g, "pierna menos habil"],
  [/\b(pie malo|pie debil|pierna debil|la otra pierna|el otro pie|pie no dominante|pie menos habil|mala pierna)\b/g, "pierna menos habil"],
  [/\b(llevo el balon|llevar el balon|llevar la balon|balon pegado|pegado al pie|llevarla pegada)\b/g, "conduccion"],
  // Físico
  [/\b(arrancar|arranco|arranque|primeros metros|primeros pasos|salir disparado|salida explosiva)\b/g, "aceleracion"],
  [/\b(me ahogo|me quedo sin aire|sin gasolina|me falta fondo|me falta aire)\b/g, "me canso"],
  [/\b(dia despues|dia siguiente|post partido|postpartido)\b/g, "despues del partido"],
  // Entrenamiento y planificación
  [/\b(organizo|organizar|monto|montar|estructuro|estructurar|preparo|planifico) (un|el|mi) (entrenamiento|entreno)\b(?! por| especifico| de porteros| del portero)/g, "sesion de entrenamiento"],
  [/\bque (como|ceno|desayuno|almuerzo|meriendo)\b(?= (antes|despues|el dia|la noche|para|cuando))/g, "que comer"],
  [/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/g, "semana"],
  [/\b(reparto la carga|repartir la carga|distribuir la carga|reparto el trabajo)\b/g, "planificacion semanal"],
  [/\b(chavales|crios|chicos de|benjamines|alevines|infantiles|categorias de base|cantera)\b/g, "ninos"],
  // Reglamento
  [/\b(cuanto tiempo (tengo|hay|tienes|tiene) para sacar|tiempo para sacar|segundos para sacar)\b/g, "cuatro segundos"],
  [/\b(me sacan la roja|sacar la roja|me expulsan|le expulsan)\b/g, "tarjeta roja expulsion"],
  [/\b(coger con la mano|cogerla con la mano|tocar con la mano|blocar con las manos) (un|el) pase\b/g, "cesion al portero"],
  // Análisis
  [/\b(veo un partido|ver un partido|veo partidos|ver partidos|mirar un partido|miro un partido)\b/g, "analizar un partido"],
  [/\b(evaluo|evaluamos|valoro|valorar|analizo|analizamos)\b/g, "evaluar"],
  // Mentalidad
  [/\b(me despisto|despisto|me desconecto|desconecto)\b/g, "me distraigo"],
];

/** Sinónimos del fútbol sala → forma canónica (se aplican a la pregunta y a las claves). */
const SINONIMOS: [RegExp, string][] = [
  ...COLOQUIAL,
  [/\b(arquero|guardameta|golero|guarda ?redes|meta)\b/g, "portero"],
  [/\bpivote?s?\b/g, "pivot"],
  [/\b(libero|ultimo defensor|defensa central)\b/g, "cierre"],
  [/\b(extremo|extremos|banda derecha|banda izquierda|alas)\b/g, "ala"],
  [/\b(power ?play|5 ?(contra|vs|x) ?4|cinco contra cuatro|portero ?jugador|portero de movimiento|arquero jugador)\b/g, "portero-jugador"],
  [/\b(doble penalti|doble penal|tiro de 10 metros|tiro de diez metros|segundo penalti)\b/g, "10 metros"],
  [/\b(3 ?- ?1|3 ?1|tres uno|1 ?- ?2 ?- ?1|1 ?2 ?1|rombo ofensivo)\b/g, "3-1"],
  [/\b(4 ?- ?0|4 ?0|cuatro cero|cuatro en linea)\b/g, "4-0"],
  [/\b(2 ?- ?2|2 ?2|dos dos|cuadrado)\b/g, "2-2"],
  [/\b(contragolpe|contra ?ataque|contraataques)\b/g, "contraataque"],
  [/\b(futbol sala|futsal|futbol de salon)\b/g, "futsal"],
  [/\b(chut\w*|disparar|disparo|tirar a puerta|tirar a porteria)\b/g, "tiro"],
  [/\b(driblar|dribling|regatear)\b/g, "regate"],
  [/\b(punterazo)\b/g, "puntera"],
  [/\b(corners?|corneres|tiros? de esquina)\b/g, "saque de esquina"],
  [/\b(lateral|saque lateral)\b/g, "saque de banda"],
  [/\b(defensa individual|marcaje individual|al hombre|hombre a hombre)\b/g, "individual"],
  [/\b(defensa zonal|defensa en zona|zona)\b/g, "zonal"],
];

export function canonizar(s: string): string {
  let t = ` ${normalizarSaber(s)} `;
  for (const [re, c] of SINONIMOS) t = t.replace(re, c);
  return t.replace(/\s+/g, " ").trim();
}

const VACIAS = new Set(
  "a al ante con contra de del desde el en entre es esta este esto hay la las le lo los me mi mis muy o para pero por que se si sin sobre su sus te tu un una uno y yo como cual cuales cuando donde quien puedo puede debo debe hacer hago tengo tiene mas mejor bien algo eso esa ese ser estar son voy vamos nos nuestro nuestra equipo jugar juego futsal".split(" "),
);
/**
 * Raíz ligera: quita plurales, algunas terminaciones y (2026-12-21) las terminaciones verbales más comunes, para que
 * «rotaciones» y «rotación», o «miro» y «mirar», coincidan. Nunca deja menos de tres letras.
 */
const raiz = (p: string) => {
  const r = p.replace(/(aciones|acion|amientos|amiento|mente|es|s)$/u, "");
  // Los participios se quedan: en fútbol sala suelen ser sustantivos («partido», «salida», «jugada», «parada»).
  if (/(ado|ada|ido|ida)$/u.test(r)) return r.slice(0, 7);
  const v = r.replace(/(ando|iendo|amos|emos|imos|aron|ieron|aban|aba|ar|er|ir|an|en|a|e|o)$/u, "");
  return (v.length >= 3 ? v : r.length >= 3 ? r : p).slice(0, 6);
};
/** Forma de comparar frases: palabra a palabra por su raíz fonética (sin quitar palabras vacías). */
const fraseRaiz = (canon: string) =>
  canon
    .split(" ")
    .filter(Boolean)
    .map((w) => (w.includes("-") ? w : fonetica(raiz(w))))
    .join(" ");
/**
 * Clave fonética del español (2026-12-21): las erratas más comunes suenan igual («hase», «cierr», «balón» sin
 * tilde, «v» por «b», «ll» por «y»). Se aplica igual a la pregunta y al conocimiento.
 */
export const fonetica = (p: string) =>
  p
    .replace(/ch/g, "X")
    .replace(/h/g, "")
    .replace(/X/g, "ch")
    .replace(/qu/g, "k")
    .replace(/c([ei])/g, "s$1")
    .replace(/z/g, "s")
    .replace(/c/g, "k")
    .replace(/v/g, "b")
    .replace(/ll/g, "y")
    .replace(/(.)\1+/g, "$1");
const VACIAS_F = new Set([...VACIAS].map((p) => fonetica(raiz(p))));
export const tokensSaber = (s: string) =>
  canonizar(s)
    .split(" ")
    .filter((p) => p.length > 2 && !VACIAS.has(p))
    // «portero-jugador», «4-0»: palabras compuestas enteras (recortadas, «portero-jugador» sería «portero»).
    .map((p) => (p.includes("-") ? p : fonetica(raiz(p))))
    .filter((p) => p.length > 1 && !VACIAS_F.has(p));

// ───────── Fichas ─────────

/** Área de cada bloque de la guía táctica. */
const AREA_DE_BLOQUE: Record<EntradaGuia["bloque"], AreaSaber> = {
  posiciones: "posiciones",
  sistemas: "tactica",
  ataque: "tactica",
  defensa: "tactica",
  transiciones: "tactica",
  lectura: "tactica",
  "balon-parado": "balon-parado",
  porteros: "porteros",
  "fisico-tecnica": "fisico",
};
const SUB_DE_BLOQUE: Record<EntradaGuia["bloque"], string> = {
  posiciones: "Posiciones",
  sistemas: "Sistemas de juego",
  ataque: "Ataque organizado",
  defensa: "Defensa",
  transiciones: "Transiciones",
  lectura: "Lectura del juego y partido",
  "balon-parado": "Balón parado",
  porteros: "Portero",
  "fisico-tecnica": "Físico y técnica",
};
const NIVEL_DE_GUIA: Record<EntradaGuia["nivel"], NivelSaber> = { principiante: "principiante", intermedio: "intermedio", avanzado: "avanzado", elite: "avanzado" };

/** Cómo pregunta la gente por cada ficha de la guía (además de su título). */
const CLAVES_GUIA: Record<string, string[]> = {
  "pos-portero": ["portero", "funciones del portero", "que hace un portero", "buen portero"],
  "pos-cierre": ["cierre", "funciones del cierre", "que hace un cierre", "buen cierre", "jugar de cierre"],
  "pos-ala": ["ala", "funciones del ala", "que hace un ala", "jugar de ala", "ala derecha", "ala izquierda"],
  "pos-pivot": ["pivot", "funciones del pivot", "que hace un pivot", "buen pivot", "jugar de pivot"],
  "pos-portero-jugador": ["portero-jugador", "atacar con portero-jugador", "cuando sacar portero-jugador"],
  "at-circulacion": ["circulacion de balon", "ataque posicional", "mover el balon", "posesion", "ataque organizado"],
  "at-amplitud-profundidad": ["amplitud", "profundidad", "abrir el campo", "ocupar espacios", "ocupacion de espacios"],
  "at-fijar-y-cambiar": ["fijar", "cambiar la orientacion", "cambio de orientacion", "atraer y cambiar", "fijar al defensor"],
  "at-desmarques": ["desmarque", "desmarques", "desmarcarse", "desmarcarme", "recibir libre", "ruptura", "apoyo", "paralela", "diagonal", "movimientos sin balon"],
  "at-combinaciones": ["pared", "paredes", "desdoblamiento", "combinaciones", "1-2", "dar y ir"],
  "at-tercer-hombre": ["tercer hombre", "tercer jugador"],
  "at-bloqueos": ["bloqueo", "bloqueos", "pantalla", "pantallas", "bloqueo y continuacion", "bloqueo ofensivo"],
  "at-rotaciones": ["rotaciones", "rotacion", "permutas", "cortes", "cruces", "rotar"],
  "at-contra-zona": ["zonal", "atacar una zonal", "defensa replegada", "defensa cerrada", "atacar una defensa cerrada", "defiende muy atras", "bloque bajo rival", "atacar la zonal", "contra zonal", "contra una defensa en zona", "equipo que defiende atras"],
  "at-contra-presion": ["salimos de la presion", "salir de la presion alta", "no consigue salir de la presion", "no salimos de la presion", "salida de presion", "salir de la presion", "romper la presion", "presion alta del rival", "nos presionan", "salir jugando", "salida de balon"],
  "at-finalizacion": ["finalizacion", "elegir el remate", "rematar", "segundo palo"],
  "dm-coberturas-ayudas": ["cobertura", "coberturas", "ayudas", "ayuda defensiva", "permutas defensivas"],
  "dm-basculacion": ["basculacion", "bascular"],
  "dm-lineas-pase": ["lineas de pase", "interceptar", "cerrar lineas", "anticipar", "robar el balon"],
  "dm-presion": ["sin hacer faltas", "defender sin falta", "defiendo sin hacer faltas", "presionar", "presion", "orientar al rival", "senal de presion", "cuando presionar"],
  "dm-alturas": ["presionar alto", "defender en bloque bajo", "presion alta", "presion media", "bloque bajo", "bloque medio", "toda la pista", "media pista", "altura de la defensa", "defensa adelantada"],
  "dm-cambio-marca": ["cambio de marca", "defender bloqueos", "defender pantallas", "cambiar la marca", "cruces defensivos"],
  "dm-segun-sistema": ["defender el 4-0", "defender un 4-0", "defender el 3-1", "defender un 3-1", "defender el 2-2", "defender un 2-2", "defender las rotaciones", "defender rotaciones", "como defiendo un sistema", "defender segun el sistema"],
  "dm-pivot": ["defender al pivot", "marcar al pivot", "defensa del pivot", "anticipar al pivot"],
  "dm-superioridad-inferioridad": ["uno menos", "con uno menos", "defender con uno menos", "inferioridad", "defender contra portero-jugador", "defender el portero-jugador", "jugar con uno menos"],
  "tr-tras-perder": ["perdida", "tras perder", "transicion defensiva", "reaccion tras perdida", "repliegue", "replegar", "al perder el balon"],
  "tr-tras-recuperar": ["tras recuperar", "transicion ofensiva", "al recuperar", "robo"],
  "tr-contraataque": ["contraataque", "superioridad", "2 contra 1", "3 contra 2", "atacar en superioridad"],
  "tr-evitar-contras": ["nos marcan al contraataque", "nos marcan a la contra", "parta en dos", "se parte en dos", "equipo partido", "partido en dos", "goles al contraataque", "evitar contraataques", "nos pillan a la contra", "equilibrio defensivo", "atacar sin regalar", "no perder la posicion", "mantener el equilibrio", "vigilancias", "quien se queda atras"],
  "sis-31": ["3-1", "sistema 3-1", "jugar con pivot"],
  "sis-40": ["4-0", "sistema 4-0", "jugar sin pivot"],
  "sis-22": ["2-2", "sistema 2-2"],
  "sis-elegir": ["que sistema", "elegir sistema", "mejor sistema", "sistema me recomiendas", "sistemas mixtos", "cambiar de sistema", "cambios de sistema"],
  "abp-banda": ["saque de banda", "jugadas de banda"],
  "abp-corner": ["saque de esquina", "jugadas de corner", "estrategia de esquina"],
  "abp-faltas": ["falta", "faltas", "jugada ensayada de falta", "tiro libre con barrera", "estrategia"],
  "abp-sin-barrera": ["10 metros", "sin barrera", "sexta falta", "lanzar desde 10 metros"],
  "abp-defender": ["defender el balon parado", "defender saques", "defender un corner", "defender corners", "segunda jugada"],
  "pt-colocacion": ["se coloca el portero", "colocarse el portero", "colocacion del portero", "posicionamiento", "reducir el angulo", "angulo", "adelantarse", "quedarse en la linea", "bajo la linea", "desplazamientos del portero", "posicion base"],
  "pt-paradas": ["blocar", "blocaje", "desviar", "figuras", "la cruz", "apertura en x", "caidas", "paradas"],
  "pt-salidas": ["salir el portero", "portero en un uno contra uno", "debe salir el portero", "salidas", "salir", "uno contra uno del portero", "1 contra 1 portero", "achicar", "salir del portero", "salgo o espero", "salgo o me quedo", "viene solo", "solo contra mi", "me encara"],
  "pt-juego-pies": ["juego con los pies", "jugar con los pies", "portero con los pies", "saque del portero", "distribucion", "pies del portero", "saque con la mano", "sacar con la mano", "saco con la mano", "saco rapido", "saque rapido", "reponer rapido"],
  "lec-superioridad": ["contar", "superioridad numerica", "igualdad numerica", "inferioridad numerica"],
  "lec-mirar-antes": ["mirar antes", "escanear", "percepcion", "perfil antes de recibir"],
  "lec-leer-rival": ["lo que hace el rival", "leo al rival", "leer al rival", "estudiar al rival", "acelerar o pausar"],
  "lec-plan-partido": ["plan de partido", "gestionar el final", "ultimos minutos", "final del partido", "gestion del resultado"],
  "lec-ritmo-marcador": ["vamos ganando", "vamos perdiendo", "quedan dos minutos", "quedan pocos minutos", "marcador", "reloj", "ganando", "perdiendo", "gestionar ventajas", "faltas acumuladas en el final"],
  "ft-resistencia-velocidad": ["resistencia intermitente", "velocidad y cambios de direccion"],
  "ft-fuerza-prevencion": ["fuerza y prevencion"],
  "ft-tecnica": ["tecnica basica", "tecnica individual", "fundamentos tecnicos"],
};

/** Preguntas naturales para algunas fichas de la guía (además de las generadas por intención). */
const PREGUNTAS_GUIA: Record<string, string[]> = {
  "sis-40": ["¿Cómo se ejecuta correctamente el sistema 4-0?", "¿Qué movimientos debe realizar cada jugador en el 4-0?", "¿Cómo se generan espacios en el 4-0?"],
  "sis-31": ["¿Qué papel tiene el pívot en el 3-1?", "¿Cuándo me conviene jugar 3-1?"],
  "sis-22": ["¿Cuándo usar el sistema 2-2?", "¿Qué ventajas tiene el 2-2?"],
  "sis-elegir": ["¿Qué sistema me recomiendas para mi equipo?", "¿Qué sistema elijo si mis jugadores son técnicos pero lentos?"],
  "dm-segun-sistema": ["¿Cómo defiendo a un equipo que juega 4-0?", "¿Cómo defiendo el sistema 3-1?", "Tengo problemas para defender las rotaciones del rival. ¿Qué ajustes puedo realizar?"],
  "at-contra-zona": ["¿Cómo atacamos a un equipo que defiende muy atrás?", "¿Cómo ataco una defensa en zona?"],
  "at-contra-presion": ["¿Cómo salimos de la presión alta?", "¿Qué hago si mi equipo no consigue salir de la presión?"],
  "pos-cierre": ["¿Qué hace un buen cierre?", "¿Cuáles son los errores más habituales de un cierre en defensa?"],
  "pos-pivot": ["¿Qué hace un buen pívot?", "¿Cómo sé si encajo como pívot?"],
  "pos-ala": ["¿Qué hace un ala en ataque y en defensa?", "¿Qué diferencia hay entre jugar de ala derecha o izquierda?"],
  "pos-portero": ["¿Qué hace un buen portero de fútbol sala?"],
  "pos-portero-jugador": ["¿Cómo se ataca con portero-jugador?", "¿Cuándo conviene sacar al portero-jugador?"],
  "dm-superioridad-inferioridad": ["¿Cómo se defiende con uno menos?", "¿Cómo defiendo al portero-jugador rival?"],
  "pt-salidas": ["¿Cómo debe salir el portero en un uno contra uno?", "¿Cuándo debe salir el portero?"],
  "pt-colocacion": ["¿Cómo reduce el ángulo el portero?", "¿Dónde se coloca el portero en un tiro desde la banda?", "¿Cómo se mueve el portero según dónde está el balón?"],
  "pt-paradas": ["¿Cuándo uso la cruz y cuándo la apertura en X?"],
  "pt-juego-pies": ["¿Cómo juega el portero con los pies?"],
  "abp-corner": ["¿Cómo se ataca un saque de esquina?"],
  "abp-defender": ["¿Cómo se defiende un saque de esquina?", "¿Cómo defendemos los saques de banda del rival?"],
  "abp-banda": ["¿Qué jugadas de saque de banda funcionan?"],
  "abp-sin-barrera": ["¿Cómo se lanza el tiro desde 10 metros?"],
  "tr-tras-perder": ["¿Qué hacemos al perder el balón: presionar o replegar?"],
  "tr-contraataque": ["¿Cómo atacamos en superioridad?"],
  "at-combinaciones": ["¿Cómo se hace una pared?"],
  "at-tercer-hombre": ["¿Qué es el tercer hombre?"],
  "at-desmarques": ["¿Cómo me desmarco para recibir libre?"],
  "at-fijar-y-cambiar": ["¿Qué es fijar y cambiar la orientación?"],
  "dm-presion": ["¿Cómo defiendo sin hacer faltas?", "¿Cómo presiono sin que me superen con un pase?"],
  "lec-plan-partido": ["¿Cómo gestiono los últimos minutos del partido?"],
  "lec-ritmo-marcador": ["¿Qué hago si vamos ganando por un gol y quedan dos minutos?"],
  "lec-leer-rival": ["¿Cómo leo lo que hace el rival durante el partido?"],
  "dm-alturas": ["¿Cuándo presionar alto y cuándo defender en bloque bajo?"],
  "tr-tras-recuperar": ["¿Qué hacemos nada más recuperar el balón?"],
  "tr-evitar-contras": ["¿Cómo evitamos que nos marquen a la contra?"],
  "dm-basculacion": ["¿Qué es bascular en defensa?"],
  "dm-lineas-pase": ["¿Cómo intercepto más pases en defensa?"],
  "dm-coberturas-ayudas": ["¿Qué es hacer la cobertura a un compañero?"],
  "dm-cambio-marca": ["¿Cómo defendemos un bloqueo del rival?"],
  "dm-pivot": ["¿Cómo se defiende a un pívot que juega de espaldas?"],
  "at-circulacion": ["¿Cómo movemos el balón más rápido en ataque?"],
  "at-amplitud-profundidad": ["¿Para qué sirve abrir el campo en ataque?"],
  "at-bloqueos": ["¿Qué es un bloqueo en fútbol sala?"],
  "at-rotaciones": ["¿Cómo se hacen las rotaciones?"],
  "at-finalizacion": ["¿Cómo elijo el mejor remate?"],
  "lec-superioridad": ["¿Cómo sé si estamos en superioridad numérica?"],
  "lec-mirar-antes": ["¿Por qué hay que mirar antes de recibir?"],
  "ft-resistencia-velocidad": ["¿Cómo combino resistencia y velocidad en la misma semana?"],
  "abp-faltas": ["¿Qué jugadas de falta con barrera funcionan?"],
};

function desdeGuia(e: EntradaGuia): FichaSaber {
  const area: AreaSaber = e.id === "ft-tecnica" ? "tecnica" : AREA_DE_BLOQUE[e.bloque];
  const extras = [
    ...(e.porSistema ?? []).map((s) => `En el ${s.sistema}: ${s.texto}`),
    ...(e.perfil ? [`Perfil que encaja: ${e.perfil}`] : []),
  ];
  return {
    id: `guia:${e.id}`,
    area,
    sub: SUB_DE_BLOQUE[e.bloque],
    titulo: e.titulo,
    claves: [normalizarSaber(e.titulo), ...(CLAVES_GUIA[e.id] ?? [])],
    nivel: NIVEL_DE_GUIA[e.nivel],
    directa: e.definicion,
    explicacion: e.objetivo,
    pasos: [...e.comoFunciona, ...extras],
    cuando: e.cuando,
    ejemplo: e.ejemplo,
    errores: e.errores,
    mejorar: e.siFalla ? [e.siFalla] : undefined,
    evitar: e.evitar,
    ejercicios: e.ejercicios,
    lecciones: e.lecciones,
    conceptos: (e.conceptos ?? []).filter((c) => !c.startsWith("defensa-")),
    guias: [e.id, ...(e.relacionadas ?? [])],
    preguntas: PREGUNTAS_GUIA[e.id],
    fuentes: e.fuentes,
  };
}

export const FICHAS_NUEVAS: readonly FichaSaber[] = [
  ...SABER_TECNICA,
  ...SABER_FISICO,
  ...SABER_ENTRENAMIENTO,
  ...SABER_PORTEROS,
  ...SABER_REGLAMENTO,
  ...SABER_ANALISIS,
  ...SABER_PSICOLOGIA,
  ...SABER_ENTRENADORES,
  ...SABER_HISTORIA,
  ...FICHAS_AMPLIACION,
];

export const FICHAS_SABER: readonly FichaSaber[] = [...GUIA_TACTICA.map(desdeGuia), ...FICHAS_NUEVAS];
const POR_ID = new Map(FICHAS_SABER.map((f) => [f.id, f]));
export const fichaSaber = (id: string) => POR_ID.get(id);

// ───────── Intención ─────────

export type Intencion = "que" | "como" | "errores" | "cuando" | "entrenar" | "ejemplo" | "riesgos" | "comparar" | "general";

export function intencionDe(q: string): Intencion {
  const t = canonizar(q);
  if (/\b(diferencia|diferencias|vs|versus|comparar|compara|mejor que|o el|o la)\b/.test(t) && /\b(entre|y|o|vs|versus)\b/.test(t)) return "comparar";
  if (/\b(error|errores|fallo|fallos|equivoc|evitar|mal hecho|que hago mal|que hacemos mal)\w*/.test(t)) return "errores";
  if (/\b(ejemplo|ejemplos|caso practico|situacion real)\b/.test(t)) return "ejemplo";
  if (/\b(riesgo|riesgos|peligro|inconveniente|desventaja|desventajas|cuando no)\b/.test(t)) return "riesgos";
  if (/\b(ejercicio|ejercicios|entreno|entrenar|entrenarlo|entrenamiento|practicar|practico|tarea|tareas)\b/.test(t)) return "entrenar";
  if (/\b(cuando|conviene|en que momento|que situacion|para que sirve|ventaja|ventajas)\b/.test(t)) return "cuando";
  if (/\b(como|ejecut|se hace|funciona|movimiento|movimientos|pasos|mejorar|mejoro|consigo|puedo)\w*/.test(t)) return "como";
  if (/\b(que es|que son|que significa|define|definicion|explica|explicame|en que consiste|quien|historia|origen)\b/.test(t)) return "que";
  return "general";
}

// ───────── Búsqueda ─────────

export interface Coincidencia {
  ficha: FichaSaber;
  puntos: number;
  /** Alguna clave de la ficha aparece como frase completa en la pregunta. */
  frase: boolean;
  /** Le saca mucha ventaja a la siguiente (al menos 1,6 veces sus puntos): una respuesta clara aunque no sea alta. */
  clara?: boolean;
}

interface ClaveFrase {
  /** La clave comparada por raíces. */
  raiz: string;
  palabras: number;
  /** De 0 a 1: cuánto distingue (la palabra más rara de la clave frente a la más rara del conocimiento). */
  especifica: number;
  generica: boolean;
  /** Es el título de la ficha: nombrarlo entero siempre es una pista segura. */
  titulo: boolean;
}
const claveCanon = new Map<string, ClaveFrase[]>();
const clavesDe = (f: FichaSaber) => {
  let c = claveCanon.get(f.id);
  if (!c) {
    const ix = indiceSaber();
    // Una clave que se queda en una sola palabra vacía tras los sinónimos («fútbol de salón» → «futsal») no distingue nada.
    const tit = canonizar(f.titulo);
    const canon = [...new Set([tit, ...f.claves.map(canonizar)])].filter((x) => x.length > 1 && !VACIAS.has(x));
    c = [...new Map(
      canon.map((x) => {
        const ts = tokensSaber(x);
        const idf = Math.max(0, ...ts.map((t) => ix.idf.get(t) ?? 0));
        // Una clave que se queda sin palabras con contenido («comer» → «com», igual que «cómo») no distingue nada.
        const cf: ClaveFrase = { raiz: fraseRaiz(x), palabras: x.split(" ").length, especifica: ts.length ? idf / ix.idfMax : 0, generica: GENERICAS.has(x) || (!ts.length && x.split(" ").length < 3), titulo: x === tit };
        return [cf.raiz, cf] as const;
      }),
    ).values()];
    claveCanon.set(f.id, c);
  }
  return c;
};
// ───────── Índice de texto completo (BM25, 2026-12-21) ─────────
//
// Las claves cubren cómo suele preguntarse; el índice cubre todo lo que la ficha dice (respuesta, explicación, pasos,
// errores, ejemplo…), para entender preguntas nuevas dichas con otras palabras. Cada campo pesa distinto y cada
// palabra pesa según lo rara que es en el conocimiento (IDF): «partido» casi no distingue, «basculación» sí.

const PESOS: { peso: number; de: (f: FichaSaber) => string[] }[] = [
  { peso: 3, de: (f) => [f.titulo] },
  { peso: 1.5, de: (f) => [f.sub] },
  { peso: 2.5, de: (f) => f.claves },
  { peso: 1.5, de: (f) => f.preguntas ?? [] },
  { peso: 1, de: (f) => [f.directa, f.explicacion] },
  { peso: 0.4, de: (f) => [...(f.pasos ?? []), f.cuando ?? "", f.ejemplo ?? "", ...(f.errores ?? []).flatMap((e) => [e.error, e.correccion]), ...(f.mejorar ?? [])] },
];
const K1 = 1.2;
const B = 0.5;

interface Indice {
  /** token → (ficha → frecuencia ponderada) */
  tf: Map<string, Map<string, number>>;
  largo: Map<string, number>;
  medio: number;
  idf: Map<string, number>;
  idfMax: number;
  /** Vocabulario agrupado por longitud, para buscar erratas sin recorrerlo entero. */
  porLargo: Map<number, string[]>;
}
let indice: Indice | null = null;
function indiceSaber(): Indice {
  if (indice) return indice;
  const tf = new Map<string, Map<string, number>>();
  const largo = new Map<string, number>();
  for (const f of FICHAS_SABER) {
    let n = 0;
    for (const { peso, de } of PESOS) {
      for (const t of de(f).flatMap(tokensSaber)) {
        const m = tf.get(t) ?? new Map<string, number>();
        m.set(f.id, (m.get(f.id) ?? 0) + peso);
        tf.set(t, m);
        n += peso;
      }
    }
    largo.set(f.id, n);
  }
  const N = FICHAS_SABER.length;
  const idf = new Map([...tf].map(([t, m]) => [t, Math.log(1 + (N - m.size + 0.5) / (m.size + 0.5))]));
  const porLargo = new Map<number, string[]>();
  for (const t of tf.keys()) porLargo.set(t.length, [...(porLargo.get(t.length) ?? []), t]);
  indice = { tf, largo, medio: [...largo.values()].reduce((a, b) => a + b, 0) / N, idf, idfMax: Math.max(...idf.values()), porLargo };
  return indice;
}

/** Distancia de edición con tope: devuelve tope + 1 en cuanto se pasa. */
function distancia(a: string, b: string, tope: number): number {
  if (Math.abs(a.length - b.length) > tope) return tope + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let min = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      min = Math.min(min, cur[j]);
    }
    if (min > tope) return tope + 1;
    prev = cur;
  }
  return prev[b.length];
}

/**
 * Palabra de la pregunta que no está en el conocimiento → la más parecida que sí está (errata). Solo palabras de 4 o
 * más letras, una letra de diferencia (dos desde 7 letras). Si hay varias igual de cerca, la que empieza igual y,
 * después, la más común (una errata suele estar en una palabra corriente).
 */
function corregir(t: string, ix: Indice): string | null {
  if (ix.tf.has(t) || t.length < 4) return ix.tf.has(t) ? t : null;
  const tope = t.length >= 7 ? 2 : 1;
  let mejor: string | null = null;
  let dMejor = tope + 1;
  for (let l = t.length - tope; l <= t.length + tope; l++) {
    for (const v of ix.porLargo.get(l) ?? []) {
      const d = distancia(t, v, tope);
      const mejorEmpate = mejor && (Number(v.startsWith(t)) - Number(mejor.startsWith(t)) || (ix.idf.get(mejor) ?? 0) - (ix.idf.get(v) ?? 0)) > 0;
      if (d < dMejor || (d === dMejor && mejorEmpate)) {
        mejor = v;
        dMejor = d;
      }
    }
  }
  return dMejor <= tope ? mejor : null;
}

/** Puntos BM25 de cada ficha para los tokens de la pregunta (con las erratas ya corregidas). */
function bm25(tokens: string[]): Map<string, number> {
  const ix = indiceSaber();
  const r = new Map<string, number>();
  for (const bruto of new Set(tokens)) {
    const t = corregir(bruto, ix);
    if (!t) continue;
    // Una palabra corregida cuenta algo menos que una escrita bien.
    const factor = t === bruto ? 1 : 0.8;
    const idf = ix.idf.get(t) ?? 0;
    for (const [id, frec] of ix.tf.get(t) ?? []) {
      const norma = frec + K1 * (1 - B + (B * (ix.largo.get(id) ?? 0)) / ix.medio);
      r.set(id, (r.get(id) ?? 0) + factor * idf * ((frec * (K1 + 1)) / norma));
    }
  }
  return r;
}

/** Pistas de que la pregunta es de reglas. */
const REGLA_PISTA =
  / (regla|reglas|reglamento|reglamentario|se permite|esta permitido|permitido|prohibido|puede el|se puede|es legal|cuanto dura|cuantos|cuantas|cuatro segundos|que pasa|tarjeta|expulsion|sancion|se sanciona|es falta|cesion al portero|sustitucion|sustituciones|se pita|pita|pitar|puede (salir|coger|tocar|marcar|jugar|cambiar|volver|entrar)) /;
const DEFENDER = /\b(defiend|defend|defens|contrarrest|parar a|frenar a|lo paro|la paro|le paro|lo paramos|anular|anulo|neutraliz)\w*/;
/**
 * Refuerzos por contexto, para distinguir preguntas parecidas: «¿cómo defiendo un 4-0?» es de la ficha de defender
 * según el sistema y no de la del 4-0; «defender al portero-jugador» es de la de inferioridad; las preguntas sobre el
 * portero favorecen las fichas de portería y las de reglas, las de reglamento.
 */
function refuerzo(f: FichaSaber, q: string): number {
  let p = 0;
  const defiende = DEFENDER.test(q);
  const sistema = / (3-1|4-0|2-2|rotacion|rotaciones) /.test(q);
  if (defiende && sistema) p += f.id === "guia:dm-segun-sistema" ? 12 : f.id.startsWith("guia:sis-") ? -6 : 0;
  if (defiende && / portero-jugador /.test(q)) p += f.id === "guia:dm-superioridad-inferioridad" ? 12 : f.id === "guia:pos-portero-jugador" ? -6 : 0;
  if (defiende && / pivot /.test(q) && !/ (jugar de|juego de|soy) pivot /.test(q)) p += f.id === "guia:dm-pivot" ? 10 : f.id === "guia:pos-pivot" || f.id === "tec-giros" ? -4 : 0;
  // La ficha general del portero no recibe el refuerzo: así gana la específica (salidas, pies, reflejos).
  if (/ portero /.test(q) && !/ sin portero /.test(q) && f.area === "porteros") p += 3;
  // Defender el balón parado: la ficha de defenderlo, no la de atacarlo.
  if (defiende && / (saque de esquina|saque de banda|saques|falta|faltas|balon parado|estrategia) /.test(q)) p += f.id === "guia:abp-defender" ? 10 : ["guia:abp-corner", "guia:abp-banda", "guia:abp-faltas", "reg-saques"].includes(f.id) ? -4 : 0;
  if (/ barrera /.test(q) && !/ (lanzar|lanzo|tirar|tiro|ensayad|atacar|superar|jugada|jugadas) /.test(q)) p += f.id === "por-comunicacion" ? 4 : 0;
  // El portero que pregunta dónde ponerse: colocación, no la ficha general de la posición.
  if (/ portero /.test(q) && / (me pongo|me coloco|colocarme|ponerme|me situo|situarme|colocacion|donde me) /.test(q)) p += f.id === "guia:pt-colocacion" ? 8 : 0;
  // El 1 contra 1: defenderlo o superarlo.
  if (/ 1 contra 1 /.test(q)) {
    // «Superar a un defensor» contiene «defens», pero es atacar.
    const ataca = / (supero|superar|gano|ganar|regate|regatear|encarar|encaro|desbordar|desbordo) /.test(q);
    if (ataca) p += f.id === "tec-regate" ? 4 : f.id === "def-1v1" ? -4 : 0;
    else if (defiende) p += f.id === "def-1v1" ? 10 : f.id === "tec-regate" ? -4 : 0;
  }
  if (/ nos presionan /.test(q)) p += f.id === "guia:at-contra-presion" ? 6 : f.id === "guia:dm-alturas" || f.id === "guia:dm-presion" ? -4 : 0;
  // Reglamento solo cuando la pregunta es de reglas; si no, pierde frente a la táctica del mismo tema (banda, 10 m).
  if (f.area === "reglamento") p += REGLA_PISTA.test(q) ? 6 : -3;
  if (/ (describo|describir|te cuento|te lo cuento|si te digo) /.test(q)) p += f.id === "an-descripcion" ? 8 : 0;
  return p;
}

/** Puntúa todas las fichas para una pregunta; devuelve las relevantes ordenadas. */
export function buscarSaber(pregunta: string, max = 5): Coincidencia[] {
  const q = ` ${canonizar(pregunta)} `;
  const qr = ` ${fraseRaiz(canonizar(pregunta))} `;
  const todos = tokensSaber(pregunta);
  // Las palabras de intención solo cuentan para el tema si la pregunta no trae otras.
  const temaPropio = todos.some((t) => !GENERICAS_T.has(t));
  const texto = bm25(temaPropio ? todos.filter((t) => !GENERICAS_T.has(t)) : todos);
  const r: Coincidencia[] = [];
  for (const f of FICHAS_SABER) {
    let puntos = 0;
    let frase = false;
    for (const c of clavesDe(f)) {
      if (!qr.includes(` ${c.raiz} `)) continue;
      // Una clave que solo dice la intención («errores», «fallo») no basta para elegir tema si la pregunta trae otro.
      if (c.generica && temaPropio) {
        puntos += 1;
        continue;
      }
      // Las frases largas pesan más que una palabra suelta, y una palabra corriente («portero», «pase») menos que una
      // que distingue («basculación»): sola no basta para dar la respuesta por segura.
      puntos += (4 + Math.min(8, c.palabras * 2)) * (0.4 + 0.6 * c.especifica);
      if (c.titulo || c.palabras >= 2 || c.especifica >= FRASE_MIN) frase = true;
    }
    puntos += PESO_TEXTO * (texto.get(f.id) ?? 0);
    // Los refuerzos solo desempatan entre fichas que ya tienen algo que ver con la pregunta.
    if (puntos > 0) puntos += refuerzo(f, q);
    if (puntos > 0) r.push({ ficha: f, puntos: Math.round(puntos * 10) / 10, frase });
  }
  r.sort((a, b) => b.puntos - a.puntos || Number(b.ficha.id.startsWith("guia:")) - Number(a.ficha.id.startsWith("guia:")));
  r.forEach((c, i) => (c.clara = c.puntos >= 1.6 * (r[i + 1]?.puntos ?? 0)));
  return r.slice(0, max);
}
/** Especificidad mínima para que una clave de una sola palabra cuente como frase segura. */
const FRASE_MIN = 0.35;
/** Palabras que dicen qué se quiere saber (la intención), no de qué tema. */
const GENERICAS = new Set(["error", "errores", "fallo", "fallos", "ejemplo", "ejemplos", "riesgo", "riesgos", "habituales", "conviene", "ventajas", "desventajas"]);
const GENERICAS_T = new Set([...GENERICAS, "comunes", "tipicos", "habitual", "funciona", "entreno", "entrenar", "entrenarlo", "practicar", "practico", "ejercicio", "ejercicios"].map((p) => fonetica(raiz(p))));
/** Cuánto pesa el texto completo frente a las frases clave (calibrado con el catálogo y el conjunto de control). */
const PESO_TEXTO = 1;

/** Umbral a partir del cual la IA propia responde con una ficha (por debajo, pide aclaración o dice que no sabe). */
export const UMBRAL_FUERTE = 7;
/** Por debajo del umbral, basta con que destaque claramente sobre la siguiente y tenga un mínimo de puntos. */
export const UMBRAL_CLARO = 4.5;
export const esFuerte = (c: Coincidencia | undefined) => Boolean(c && (c.frase || c.puntos >= UMBRAL_FUERTE || (c.clara && c.puntos >= UMBRAL_CLARO)));

// ───────── Respuesta ─────────

export interface Seccion {
  titulo: string;
  parrafos?: string[];
  lista?: string[];
}

export interface EnlaceSaber {
  texto: string;
  href: string;
  detalle?: string;
}

export interface RespuestaSaber {
  ficha: FichaSaber;
  intencion: Intencion;
  directa: string;
  secciones: Seccion[];
  ejercicios: string[];
  /** Ids de lecciones, conceptos y guía para enlazar (la vista o el envoltorio los convierte en enlaces). */
  lecciones: string[];
  conceptos: string[];
  guias: string[];
  enlaces: EnlaceSaber[];
  profundizar: string[];
  limites: string[];
}

/** Compone la respuesta de una ficha según la intención y el nivel. Breve si la pregunta es sencilla. */
export function componer(f: FichaSaber, intencion: Intencion, o: { nivel?: NivelSaber; extensa?: boolean } = {}): RespuestaSaber {
  const s: Seccion[] = [];
  const explicacion = (): Seccion => ({ titulo: "Explicación", parrafos: [f.explicacion] });
  const pasos = (): Seccion | null => (f.pasos?.length ? { titulo: f.area === "reglamento" ? "Lo esencial" : "Cómo se hace en fútbol sala", lista: f.pasos } : null);
  const cuando = (): Seccion | null => (f.cuando ? { titulo: f.area === "reglamento" ? "Fuente" : "Cuándo aparece o conviene", parrafos: [f.cuando] } : null);
  const ejemplo = (): Seccion | null => (f.ejemplo ? { titulo: "Ejemplo práctico", parrafos: [f.ejemplo] } : null);
  const errores = (): Seccion | null => (f.errores?.length ? { titulo: "Errores habituales", lista: f.errores.map((e) => `${e.error} → ${e.correccion}`) } : null);
  const mejorar = (): Seccion | null => (f.mejorar?.length ? { titulo: f.id.startsWith("guia:") ? "Si no sale" : "Cómo mejorarlo", lista: f.mejorar } : null);
  const evitar = (): Seccion | null => (f.evitar ? { titulo: "Ten en cuenta", parrafos: [f.evitar] } : null);
  const principiante = o.nivel === "principiante";
  const add = (...xs: (Seccion | null)[]) => xs.forEach((x) => x && !s.some((y) => y.titulo === x.titulo) && s.push(x));

  switch (intencion) {
    case "errores":
      add(errores(), mejorar(), evitar());
      break;
    case "ejemplo":
      add(ejemplo(), pasos());
      break;
    case "riesgos":
      add(evitar(), errores(), cuando());
      break;
    case "cuando":
      add(cuando(), evitar(), ejemplo());
      break;
    case "entrenar":
      add(mejorar(), errores());
      break;
    case "como":
      add(pasos(), errores(), mejorar());
      break;
    default:
      add(explicacion(), pasos());
      if (!principiante || o.extensa) add(cuando(), ejemplo(), errores());
  }
  if (o.extensa) add(explicacion(), pasos(), cuando(), ejemplo(), errores(), mejorar(), evitar());
  // Si la ficha no tiene el apartado que pide la pregunta, se explica igualmente (nunca una respuesta sin contenido).
  if (!s.length) add(explicacion(), pasos(), errores());
  else if (!principiante && intencion !== "general" && intencion !== "que") add(evitar());

  const limites = [
    "Respondo con conocimiento revisado de Futsal Vision y reglas fijas: no soy un modelo de lenguaje, no invento datos y no he visto tus partidos.",
    ...(f.actualizable ? [f.actualizable] : []),
  ];
  return {
    ficha: f,
    intencion,
    directa: f.directa,
    secciones: s,
    ejercicios: f.ejercicios ?? [],
    lecciones: f.lecciones ?? [],
    conceptos: f.conceptos ?? [],
    guias: f.guias ?? [],
    enlaces: f.enlaces ?? [],
    profundizar: f.profundizar ?? [],
    limites,
  };
}

/** Comparación de dos fichas (por ejemplo, 3-1 frente a 4-0): qué es cada una, cuándo y sus riesgos. */
export function comparar(a: FichaSaber, b: FichaSaber): { directa: string; secciones: Seccion[] } {
  const bloque = (f: FichaSaber): Seccion => ({
    titulo: f.titulo,
    parrafos: [f.directa, ...(f.cuando ? [`Cuándo: ${f.cuando}`] : []), ...(f.evitar ? [`Riesgo: ${f.evitar}`] : [])],
  });
  return {
    directa: `La diferencia principal: ${a.titulo} — ${a.explicacion} En cambio, ${b.titulo.charAt(0).toLowerCase()}${b.titulo.slice(1)} — ${b.explicacion}`,
    secciones: [bloque(a), bloque(b)],
  };
}

// ───────── Conversación: aspectos, resumen y elección (2026-12-21) ─────────

/** Puntos de texto completo (BM25) de cada ficha para una pregunta: sirve para elegir entre dos temas ya nombrados. */
export const puntosTexto = (pregunta: string) => bm25(tokensSaber(pregunta));

/** ¿La pregunta solo dice qué se quiere saber («¿y los errores?», «un ejemplo»), sin nombrar un tema? */
export const soloIntencion = (pregunta: string) => tokensSaber(pregunta).every((t) => GENERICAS_T.has(t));

/**
 * Cuánto encaja lo que dice la pregunta con un texto (por raíz), para elegir el perfil que encaja con lo que cuentas.
 * Un perfil enumera los rasgos de más a menos importante: un rasgo que aparece antes pesa más («Rápido, con regate…»
 * frente a «…remate rápido»).
 */
export function coincidenEn(pregunta: string, texto: string): number {
  const t = tokensSaber(texto);
  return tokensSaber(pregunta).reduce((suma, p) => {
    const i = t.indexOf(p);
    return i < 0 ? suma : suma + 1 / (1 + i / 3);
  }, 0);
}

/** Aspectos por los que se repregunta («¿y en ataque?», «¿y en el 3-1?»), con lo que buscan en la ficha. */
export const ASPECTOS: readonly { id: string; nombre: string; pregunta: RegExp; linea: RegExp }[] = [
  { id: "ataque", nombre: "en ataque", pregunta: /\b(ataque|atacar|atacando|ofensiv\w*|con balon)\b/, linea: /\b(ataque|atac\w*|ofensiv\w*|con balon)\b/ },
  { id: "defensa", nombre: "en defensa", pregunta: /\b(defensa|defender|defendiendo|defensiv\w*|sin balon)\b/, linea: /\b(defensa|defend\w*|defensiv\w*|sin balon|marca\w*)\b/ },
  { id: "transicion", nombre: "en las transiciones", pregunta: /\b(transicion\w*|al perder|al recuperar|tras perder|tras recuperar|contraataque)\b/, linea: /\b(transicion\w*|perd\w*|recuper\w*|contraataque|repliegue)\b/ },
  { id: "portero", nombre: "para el portero", pregunta: /\bportero\b/, linea: /\bportero\b/ },
  { id: "pivot", nombre: "para el pívot", pregunta: /\bpivot\b/, linea: /\bpivot\b/ },
  { id: "ala", nombre: "para el ala", pregunta: /\bala\b/, linea: /\bala\b/ },
  { id: "cierre", nombre: "para el cierre", pregunta: /\bcierre\b/, linea: /\bcierre\b/ },
  { id: "3-1", nombre: "en el 3-1", pregunta: /\b3-1\b/, linea: /\b3-1\b/ },
  { id: "4-0", nombre: "en el 4-0", pregunta: /\b4-0\b/, linea: /\b4-0\b/ },
  { id: "2-2", nombre: "en el 2-2", pregunta: /\b2-2\b/, linea: /\b2-2\b/ },
  { id: "ninos", nombre: "con niños y jóvenes", pregunta: /\b(ninos|jovenes|base|iniciacion|principiantes)\b/, linea: /\b(ninos|jovenes|base|iniciacion|principiante\w*)\b/ },
];

export function aspectoDe(consulta: string) {
  const q = canonizar(consulta);
  const todos = ASPECTOS.filter((a) => a.pregunta.test(q));
  // «¿Qué hace un ala en ataque y en defensa?» pide los dos: no se recorta a uno.
  if (todos.some((a) => a.id === "ataque") && todos.some((a) => a.id === "defensa")) return undefined;
  return todos[0];
}

/** Lo que la ficha dice sobre un aspecto: pasos, errores, cuándo y ejemplo que lo mencionan. */
export function lineasDeAspecto(f: FichaSaber, aspecto: { id?: string; linea: RegExp }): Seccion[] {
  // Ataque y defensa se nombran juntos a menudo («en ataque posicional contra defensas…»): cuenta el que va primero.
  const opuesto = aspecto.id === "ataque" ? ASPECTOS.find((x) => x.id === "defensa") : aspecto.id === "defensa" ? ASPECTOS.find((x) => x.id === "ataque") : undefined;
  const hay = (s: string) => {
    const c = canonizar(s);
    const i = c.search(aspecto.linea);
    if (i < 0) return false;
    const j = opuesto ? c.search(opuesto.linea) : -1;
    return j < 0 || i < j;
  };
  const pasos = (f.pasos ?? []).filter(hay);
  const errores = (f.errores ?? []).filter((e) => hay(`${e.error} ${e.correccion}`)).map((e) => `${e.error} → ${e.correccion}`);
  const otros = [f.cuando, f.ejemplo, f.evitar, ...(f.mejorar ?? [])].filter((x): x is string => Boolean(x && hay(x)));
  const s: Seccion[] = [];
  if (pasos.length) s.push({ titulo: "Lo que tienes que hacer", lista: pasos });
  if (errores.length) s.push({ titulo: "Errores habituales", lista: errores });
  if (otros.length) s.push({ titulo: "Ten en cuenta", parrafos: otros.slice(0, 2) });
  return s;
}

/** Resumen corto: la respuesta directa y, como mucho, tres claves. */
export function resumir(f: FichaSaber): Seccion[] {
  const claves = [...(f.pasos ?? []).slice(0, 3), ...(f.pasos?.length ? [] : (f.errores ?? []).slice(0, 2).map((e) => e.correccion))];
  return claves.length ? [{ titulo: "En tres claves", lista: claves }] : [];
}
