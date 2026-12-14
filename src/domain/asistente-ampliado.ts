/**
 * Respuestas del Entrenador Futsal Vision para preguntas que el motor general resolvía mal (lote 92). Se consultan al
 * principio de `responder` (después de la seguridad) y devuelven `null` si no aplican. Todo sale de datos de la app:
 * las fichas de sistemas (`fichas-tacticas.ts`), los conceptos y «Decide tú». No hay modelo de lenguaje.
 *
 * Módulo aparte a propósito: `asistente.ts` lo modifica también la rama `codex/auditoria-entrenador`, y así la
 * integración solo tiene que conservar una llamada.
 */

import type { Respuesta } from "./asistente";
import { CASOS_TACTICOS } from "./casos-tacticos";
import { COMPETENCIAS } from "./competencias";
import { CONCEPTOS } from "./conceptos";
import { SITUACIONES } from "./decisiones";
import { FICHAS_DEFENSIVAS, enlaceDefensa } from "./defensas";
import { EJERCICIOS } from "./ejercicios";
import { escenaPorId } from "./escenas";
import { minimoPersonas } from "./fundamentos";
import { LECCIONES } from "./lecciones";
import { RUTAS_APRENDIZAJE } from "./rutas";
import type { Ejercicio } from "./types";
import { FICHAS_TACTICAS } from "./fichas-tacticas";
import { enlaceSituacion } from "./recorrido-competencia";
import { NOMBRE_PLATAFORMA, type RecursoVideo } from "./videos";
import { filtrarVideos, ordenarVideos, videosIntegrados, type BloqueVideo } from "./videoteca";

const LIMITE_REGLAS = "Respondo con el contenido de la app y reglas fijas: no soy un modelo de lenguaje y no invento datos.";

const base = (r: Pick<Respuesta, "tipo" | "texto" | "bloques"> & Partial<Respuesta>): Respuesta => ({
  datosUsados: [],
  limites: [LIMITE_REGLAS],
  origen: "reglas",
  ...r,
});

const SISTEMAS = [
  { id: "sistema-31", nombre: "3-1" },
  { id: "rotacion-40", nombre: "4-0" },
  { id: "sistema-22", nombre: "2-2" },
] as const;

/** Enlace a una jugada con su título real (si cambia en `escenas`, cambia aquí). */
const jugada = (id: string, _alternativo?: string) => ({ texto: escenaPorId(id)?.titulo ?? _alternativo ?? id, href: `/cancha?jugada=${id}`, detalle: "Jugada animada" });
const CONCEPTO_SISTEMAS = { texto: "Sistema, variante y disposición", href: "/conceptos#sistema-variante-disposicion", detalle: "Concepto" };
const DECIDE_PIVOT = { texto: "¿Seguir en 4-0 o meter un pívot?", href: enlaceSituacion("decide-4-0-o-pivot"), detalle: "Decide tú" };

/** Resultados, marcadores, campeones y estadísticas de partidos: la app no los tiene y no los inventa. */
function resultados(q: string): Respuesta | null {
  if (/\bmis? (estadistic|resultado)/.test(q)) return null;
  if (!/quien (gano|gana|ganara|ganaria|fue campeon|es (el )?campeon)|que (equipo|seleccion) (gano|gana)|cuantos goles (marco|metio|hizo|lleva|tiene|marcaron|metieron)|marcador|resultado (del|de la|final|de los)|campeon(es)? (del|de la|de)|estadisticas de(l| la| los)? (partido|mundial|liga|jugador|equipo|seleccion)/.test(q)) return null;
  return base({
    tipo: "sin-resultados",
    texto: [
      "No tengo resultados, marcadores, campeones ni estadísticas de partidos, y no me los invento.",
      "Lo que sí tengo son casos de equipos reales con su fuente: qué hicieron tácticamente y qué se puede aprender de ello. Para un resultado, consulta la web oficial de la competición.",
    ],
    bloques: [{ titulo: "Te puede servir", enlaces: [{ texto: "Aprende de equipos reales", href: "/cancha#equipos-reales", detalle: "Casos con su fuente" }] }],
  });
}

function saludo(q: string): Respuesta | null {
  if (!/^[¡\s]*(hola|buenas( tardes| noches)?|buenos dias|hey|saludos|que tal|ey)[\s!.,?]*$/.test(q)) return null;
  return base({
    tipo: "ayuda",
    texto: [
      "¡Hola! Soy el Entrenador Futsal Vision. Respondo con los ejercicios, lecciones, conceptos, jugadas y casos reales de la app, y con tu perfil si lo tienes.",
      "Pregúntame, por ejemplo: «¿Cómo ataco una defensa zonal?», «¿Qué ejercicio hago para mejorar el remate?» o «¿Qué debo estudiar después?».",
    ],
    bloques: [],
  });
}

/** El rombo (1-2-1) es una disposición del 3-1, no otro sistema. */
function rombo(q: string): Respuesta | null {
  if (!/\brombo\b|\b1-2-1\b/.test(q) || /defien|defend|defensa|presion/.test(q)) return null;
  const variante = FICHAS_TACTICAS["sistema-31"]?.sistema?.variantes?.find((v) => /rombo/i.test(v.nombre));
  return base({
    tipo: "explicacion",
    texto: [
      `El rombo o 1-2-1 no es un sistema distinto del 3-1. ${variante?.texto ?? "Es el dibujo del 3-1: el cierre atrás, dos alas a los lados y el pívot arriba."}`,
      "Un sistema reparte las funciones de forma estable; una disposición es el dibujo de un momento. Por eso, durante una misma posesión, un 3-1 puede verse como un rombo, como una línea de tres o como un 2-2 sin dejar de ser 3-1.",
      "Ojo: en defensa también se habla de «defender en rombo» (por ejemplo, contra el portero-jugador). Ahí describe cómo se colocan cuatro defensores, no el sistema de ataque.",
    ],
    bloques: [
      { titulo: "Para entenderlo", enlaces: [CONCEPTO_SISTEMAS, jugada("sistema-31", "Sistema 3-1")] },
    ],
  });
}

const PIDE_SISTEMA = /(que|cual|que tipo de) sistema (me )?(recomiend|uso|usar|elijo|elegir|deberia|conviene|usamos|juego|jugar|pongo|poner)|sistema (para|de) mi equipo|mejor sistema|sistema me recomiendas/;

/** «¿Qué sistema me recomiendas?»: no hay uno mejor para todos; depende de los jugadores y del rival. */
function recomendarSistema(q: string): Respuesta | null {
  // Contra una defensa o presión concreta ya responde el motor general con «Cómo atacarla» (lote 87).
  if (!PIDE_SISTEMA.test(q) || /\bcontra\b/.test(q)) return null;
  const lineas = SISTEMAS.flatMap(({ id, nombre }) => {
    const s = FICHAS_TACTICAS[id]?.sistema;
    return s?.cuandoUsar ? [`${nombre}: ${s.cuandoUsar}${s.cuandoEvitar ? ` Evítalo ${s.cuandoEvitar.charAt(0).toLowerCase()}${s.cuandoEvitar.slice(1)}` : ""}`] : [];
  });
  return base({
    tipo: "explicacion",
    texto: [
      "No hay un sistema mejor para todos: depende de tus jugadores y del rival. Para elegir, fíjate en tres cosas: si tienes un pívot que proteja el balón de espaldas, si tus jugadores rotan y cambian de puesto con soltura, y cómo defiende el rival (al hombre, en zona, arriba o abajo).",
      ...lineas,
      "Una forma prudente de empezar: el sistema que tus jugadores entienden mejor, y practicar el cambio a otro durante la jugada (ver las transiciones animadas). Si me dices cómo es tu equipo o cómo defiende el rival, te concreto más.",
    ],
    bloques: [
      { titulo: "Verlo en la cancha", enlaces: SISTEMAS.map(({ id, nombre }) => jugada(id, `Sistema ${nombre}`)) },
      { titulo: "Decidir tú", enlaces: [DECIDE_PIVOT] },
      { titulo: "Para entenderlo", enlaces: [CONCEPTO_SISTEMAS] },
    ],
    limites: [LIMITE_REGLAS, "No conozco a tu equipo: es una orientación general a partir de las fichas de la app, no un análisis de tus jugadores."],
  });
}

/** «¿Cuándo conviene un pívot?»: la ficha del 3-1 dice cuándo y cuándo no. */
function cuandoPivot(q: string): Respuesta | null {
  const pregunta = /cuando (conviene|interesa|vale la pena|es mejor|usar|utilizar|poner|meter|jugar)( (usar|utilizar|poner|meter|jugar con|tener))?( a| con)? (un |el )?pivot|para que sirve (un |el )?pivot|merece la pena (un |el )?pivot/;
  if (!pregunta.test(q)) return null;
  const s = FICHAS_TACTICAS["sistema-31"]?.sistema;
  if (!s?.cuandoUsar) return null;
  return base({
    tipo: "explicacion",
    texto: [
      `Conviene jugar con pívot (3-1): ${s.cuandoUsar.charAt(0).toLowerCase()}${s.cuandoUsar.slice(1)}`,
      ...(s.cuandoEvitar ? [`Mejor sin pívot fijo (4-0) ${s.cuandoEvitar.charAt(0).toLowerCase()}${s.cuandoEvitar.slice(1)}`] : []),
      "El pívot fija a los defensores y da un pase de referencia: protege, gira si puede o descarga para el que llega. Si el rival lo anticipa con cobertura, que baje a recibir o que entre solo unos segundos (falso pívot).",
    ],
    bloques: [
      { titulo: "Verlo en la cancha", enlaces: [jugada("sistema-31", "Sistema 3-1"), jugada("pivot-girar-y-tirar", "Pívot: proteger, girar y tirar")] },
      { titulo: "Decidir tú", enlaces: [DECIDE_PIVOT] },
    ],
  });
}

/** El portero acaba de atrapar o el equipo acaba de robar: ¿saque rápido o asegurar? (situación del lote 86). */
function porteroTrasRecuperar(q: string): Respuesta | null {
  if (!/portero|arquero|guardameta/.test(q) || !/recuper|atrap|blocar|blocad|robo|robar|despues de parar|tras parar/.test(q)) return null;
  return base({
    tipo: "explicacion",
    texto: [
      "Lo primero es mirar antes de soltar el balón: ¿el rival está descolocado y hay un compañero libre arrancando? Entonces, saque rápido con la mano, raso y por delante de él: es la mejor ocasión de contraataque.",
      "Si el compañero ya está marcado o el rival ha replegado, asegura en corto con el cierre o el compañero más cercano: no es un error, solo se pierde la ventaja del contraataque. Y si vais ganando y queda poco tiempo, también conviene asegurar.",
      "Evita el saque largo a un compañero marcado: si el defensor anticipa, roba cerca de tu portería. Recuerda que en tu mitad solo tienes cuatro segundos con el balón controlado.",
      "Para comprobar si lo haces bien: cuenta cuántos saques rápidos acaban en ocasión y cuántos en pérdida; si pierdes muchos, mira antes y asegura más.",
    ],
    bloques: [
      { titulo: "Decidir tú", enlaces: [{ texto: "Portero: atrapas con el rival descolocado", href: enlaceSituacion("decide-portero-saque"), detalle: "Decide tú" }] },
      { titulo: "Verlo en la cancha", enlaces: [jugada("robo-y-contraataque", "Robo y contraataque"), jugada("contraataque-a-posicional", "Sin superioridad, asegurar")] },
    ],
    limites: [LIMITE_REGLAS, "Es una orientación general: la decisión depende de lo que veas en cada jugada."],
  });
}

/** Atacar con uno más (expulsión del rival o portero-jugador): cómo crear, reconocer y no regalar la ventaja. */
function atacarEnSuperioridad(q: string): Respuesta | null {
  if (/defien|defend|defensa|frenar|parar/.test(q)) return null;
  if (!/(jugador|uno) (mas|de mas)|superioridad( numerica)?\b/.test(q) || !/ataca|ataco|atacamos|aprovech|jugar|juego|hago|hacemos|como/.test(q)) return null;
  return base({
    tipo: "explicacion",
    texto: [
      "Con uno más sobra un atacante: el objetivo es encontrarlo. Reconócelo contando: si un defensor tiene que elegir entre dos de los vuestros, la ventaja está ahí.",
      "Cómo crearla: mover el balón rápido de lado a lado para que la defensa bascule tarde, fijar al defensor conduciendo hacia él antes de pasar y atacar el segundo palo, donde suele quedar el libre.",
      "Errores frecuentes: precipitarse y tirar de lejos contra la defensa cerrada, pases horizontales lentos que el rival anticipa y quedarse todos por delante del balón sin nadie que asegure atrás.",
      "Si el rival se adapta (defiende en rombo o en cuadrado y solo salta a los pases lentos), acelera la circulación y busca el tiro con alguien preparado para el rechace. Por reglamento, una inferioridad por expulsión dura dos minutos o hasta que el equipo con uno más marca.",
      "Para comprobar si lo haces bien: en el ejercicio de 4 contra 3, cuenta cuántos ataques acaban en tiro desde dentro y cuántos en pérdida.",
    ],
    bloques: [
      { titulo: "Verlo en la cancha", enlaces: [jugada("portero-jugador-5v4", "Portero-jugador: 5 contra 4")] },
      { titulo: "Practicarlo", enlaces: [{ texto: "4 contra 3: mover el balón y atacar el segundo palo", href: "/biblioteca/jue-4v3-superioridad", detalle: "Ejercicio" }] },
      { titulo: "Para entenderlo", enlaces: [{ texto: "Superioridades e inferioridades: qué permite el reglamento", href: "/conceptos#superioridades-reglamento", detalle: "Regla" }] },
      { titulo: "Desde el otro lado", enlaces: [jugada("inferioridad-temporizar")] },
    ],
  });
}

// ───────── Lote 110: preguntas que el motor general dejaba sin respuesta aunque la app tenía el contenido ─────────

const AVISO_VIDEOS =
  "Son vídeos de otros autores: tratan el tema, no son la demostración validada del ejercicio, y nadie de Futsal Vision ha revisado sus imágenes. Se ven con conexión.";

/** Bloque de la videoteca que nombra la pregunta («vídeos de porteros»), si nombra alguno. */
function bloqueDe(q: string): BloqueVideo | undefined {
  if (/\b(porter|arquer|guardamet)/.test(q)) return "portero";
  if (/\b(defens|defend|defien)/.test(q)) return "defensa";
  if (/\b(preparacion fisica|fisic|calentamiento|prevencion)/.test(q)) return "fisico";
  if (/\b(ataque|ofensiv|atacar)\b/.test(q)) return "ataque";
  if (/\btecnica\b/.test(q)) return "tecnica";
  return undefined;
}

const VACIAS = new Set(
  ("que hay de del la las el los un una unos unas algun alguno alguna tienes tiene teneis hay dame dime pon ponme ensename muestrame " +
    "quiero ver video videos sobre para con como se puedo mas mejor mejores buen bueno buenos me y o en app aplicacion futsal futbol sala " +
    "porteros portero porteria arquero arqueros defensa defensiva defender ataque ofensiva tecnica fisico fisica preparacion calentamiento prevencion")
    .split(" "),
);

const destinoDe = (v: RecursoVideo) =>
  v.ejercicios[0] ? `/biblioteca/${v.ejercicios[0]}` : v.jugadas?.[0] ? `/cancha?jugada=${v.jugadas[0]}` : "/biblioteca/videos";

/** «¿Qué vídeos hay de porteros?», «dame un vídeo de tiro»: el entrenador no conocía la videoteca. */
function videos(q: string): Respuesta | null {
  if (!/\bvideos?\b/.test(q)) return null;
  const bloque = bloqueDe(q);
  const palabras = q.replace(/[¿?¡!.,;:]/g, " ").split(/\s+/).filter((p) => p.length > 2 && !VACIAS.has(p));
  const todos = ordenarVideos(videosIntegrados());
  let lista = filtrarVideos(todos, { bloque: bloque ?? "", texto: palabras.join(" ") });
  // Si ninguno tiene todas las palabras, los que tengan alguna (por ejemplo, «vídeo de tiro con el empeine»).
  if (!lista.length && palabras.length > 1) lista = todos.filter((v) => palabras.some((p) => filtrarVideos([v], { bloque: bloque ?? "", texto: p }).length));
  const consulta = palabras.join(" ");
  const enVideoteca = { texto: "Abrir la videoteca", href: consulta ? `/biblioteca/videos?q=${encodeURIComponent(consulta)}` : "/biblioteca/videos", detalle: "Todos los vídeos, con filtros" };
  if (!lista.length)
    return base({
      tipo: "sin-resultados",
      texto: [`No tengo vídeos sobre «${consulta || "eso"}». En la videoteca puedes buscar con otras palabras o filtrar por bloque y nivel; muchas fichas tienen además animaciones y esquemas propios.`],
      bloques: [{ titulo: "Te puede servir", enlaces: [{ texto: "Abrir la videoteca", href: "/biblioteca/videos", detalle: "Todos los vídeos" }] }],
    });
  return base({
    tipo: "explicacion",
    texto: [
      `Tengo ${lista.length === 1 ? "1 vídeo" : `${lista.length} vídeos`} sobre eso. Cada enlace lleva a la ficha o la jugada donde se ve, con qué mirar y cómo practicarlo.`,
      AVISO_VIDEOS,
    ],
    bloques: [
      {
        titulo: "Vídeos",
        enlaces: lista.slice(0, 5).map((v) => ({
          texto: v.titulo,
          href: destinoDe(v),
          detalle: v.modalidad === "insercion" ? `${NOMBRE_PLATAFORMA[v.plataforma]} · se ve en la app` : `Abre ${NOMBRE_PLATAFORMA[v.plataforma]}`,
        })),
      },
      { titulo: "Ver todos", enlaces: [enVideoteca] },
    ],
    limites: [LIMITE_REGLAS, "Los vídeos externos no están disponibles sin conexión."],
  });
}

/** «¿Cuántas faltas para doble penalti?»: el concepto existía, pero el buscador no lo encontraba. */
function faltasAcumuladas(q: string): Respuesta | null {
  if (!/doble penalti|faltas? acumulad|(quinta|sexta) falta|cuantas faltas|tiro libre sin barrera|segundo punto penal/.test(q)) return null;
  const c = CONCEPTOS.find((x) => x.id === "faltas-acumuladas");
  const l = LECCIONES.find((x) => x.id === "gestionar-el-final");
  if (!c) return null;
  return base({
    tipo: "explicacion",
    texto: [
      `${c.titulo}: ${c.resumen}`,
      c.detalle,
      ...(/quinta/.test(q) ? ["Ojo: no es la quinta. Las cinco primeras faltas acumuladas no tienen ese castigo; empieza en la sexta."] : []),
    ],
    bloques: [
      { titulo: "Para entenderlo", enlaces: [{ texto: c.titulo, href: `/conceptos#${c.id}`, detalle: "Regla" }] },
      ...(l ? [{ titulo: "Aplicarlo en el partido", enlaces: [{ texto: l.titulo, href: `/lecciones/${l.id}`, detalle: "Lección" }] }] : []),
    ],
    limites: [LIMITE_REGLAS, "Resumen de las Reglas de Juego de Futsal; ante una duda en un partido, manda el reglamento vigente de tu competición."],
  });
}

/**
 * «¿Cómo defender el 5 contra 4?»: el motor reconoce «portero-jugador» (ficha defensiva y casos por equipo), pero no
 * esta forma de decirlo, y contestaba que no había nada. Solo para esa formulación; el texto es el de la ficha.
 */
function defenderCincoContraCuatro(q: string): Respuesta | null {
  if (!/defien|defend|defensa|frenar|parar/.test(q) || /portero[ -]?jugador/.test(q)) return null;
  if (!/\b5 ?(contra|v|x|c|vs) ?4\b|cinco contra cuatro|4 contra 5|cuatro contra cinco/.test(q)) return null;
  const ficha = FICHAS_DEFENSIVAS.find((f) => f.id === "portero-jugador");
  if (!ficha) return null;
  const situacion = SITUACIONES.find((s) => s.id === "decide-portero-jugador-rival");
  const caso = CASOS_TACTICOS.find((c) => c.id === "palma-2023-defensa-1-3-portero-jugador");
  return base({
    tipo: "explicacion",
    texto: [`${ficha.nombre}: ${ficha.resumen}`, ficha.organizacion],
    bloques: [
      { titulo: "La defensa, explicada", enlaces: [{ texto: ficha.nombre, href: enlaceDefensa(ficha.id), detalle: "Organización defensiva" }] },
      ...(situacion ? [{ titulo: "Decidir tú", enlaces: [{ texto: situacion.titulo, href: enlaceSituacion(situacion.id), detalle: "Decide tú" }] }] : []),
      ...(caso ? [{ titulo: "Caso real", enlaces: [{ texto: caso.titulo, href: `/cancha?caso=${caso.id}`, detalle: caso.equipo }] }] : []),
      { titulo: "Verlo en la cancha", enlaces: [jugada("portero-jugador-5v4", "Portero-jugador: 5 contra 4")] },
    ],
  });
}

/**
 * Nombres de ejercicios que el buscador general no reconocía («rondo», «copenhague», «pierna mala», «en casa»). Solo
 * enlaza fichas que existen; no filtra por el perfil, y lo dice.
 */
const NOMBRES: readonly { re: RegExp; idea: string; elige: (e: Ejercicio) => boolean }[] = [
  { re: /\brondos?\b/, idea: "rondos", elige: (e) => /rondo/i.test(e.titulo) || (e.etiquetas ?? []).includes("rondo") },
  { re: /copenhag/, idea: "el Copenhague (aductores)", elige: (e) => e.id === "fis-prevencion-aductores" },
  { re: /apertura en x|\bsplit\b|paso de valla/, idea: "la apertura en X del portero", elige: (e) => e.id === "por-apertura-x" },
  {
    re: /pierna (mala|debil|no dominante|torpe|menos habil)|(perfil|pie) (malo|debil|no dominante)|ambas piernas|las dos piernas/,
    idea: "la pierna menos hábil",
    elige: (e) => e.temas.includes("hab-pierna-menos-habil") || /pierna menos h[aá]bil/i.test(e.titulo),
  },
  {
    re: /\ben (casa|mi casa|el salon|la habitacion)\b|sin pista/,
    idea: "entrenar en casa, solo y con poco material",
    elige: (e) => minimoPersonas(e) <= 1 && e.categoria !== "movilidad" && e.material.every((m) => m === "balon" || m === "pared") && e.intensidad !== "alta",
  },
];

function ejerciciosPorNombre(q: string): Respuesta | null {
  const n = NOMBRES.find((x) => x.re.test(q));
  if (!n) return null;
  const lista = EJERCICIOS.filter(n.elige).slice(0, 5);
  if (!lista.length) return null;
  return base({
    tipo: "ejercicios",
    texto: [`${lista.length === 1 ? "Este ejercicio trabaja" : `Estos ${lista.length} ejercicios trabajan`} ${n.idea}.`, ...guiaDeEjercicios(lista)],
    bloques: [{ titulo: "Ejercicios", enlaces: lista.map((e) => ({ texto: e.titulo, href: `/biblioteca/${e.id}`, detalle: "Ejercicio" })) }],
    limites: [LIMITE_REGLAS, "No los he filtrado por tu perfil: si me dices con cuántas personas entrenas (p. ej. «solo» o «somos cuatro»), elijo mejor."],
  });
}

// ───────── Lote 111 ─────────

const NOMBRE_POS: Record<string, { pos: "portero" | "cierre" | "ala" | "pivot"; con: string }> = {
  cierre: { pos: "cierre", con: "un cierre" },
  ala: { pos: "ala", con: "un ala" },
  alas: { pos: "ala", con: "un ala" },
  pivot: { pos: "pivot", con: "un pívot" },
  portero: { pos: "portero", con: "un portero" },
  arquero: { pos: "portero", con: "un portero" },
};

/**
 * «¿Cómo juega el cierre?», «¿qué hace el pívot?»: el motor general solo reconocía «soy cierre» o «jugar de cierre».
 * La respuesta sale del concepto «Portero, cierre, alas y pívot» y de la ruta de esa posición.
 */
function comoJuegaPosicion(q: string): Respuesta | null {
  const m = q.match(/\b(?:como juegan?|que hacen?|que funcion(?:es)? tienen?|funciones? del?|papel del?|tareas? del?|que debe hacer) (?:el |la |los |las |un |una )?(cierre|alas?|pivot|portero|arquero)\b/);
  // Solo la pregunta general: «¿qué hace el portero en el portero-jugador?» sigue en su respuesta específica.
  if (!m || /portero[ -]?jugador/.test(q) || q.slice((m.index ?? 0) + m[0].length).replace(/[¿?¡!.,]/g, " ").trim().split(/\s+/).filter(Boolean).length > 2) return null;
  const { pos, con } = NOMBRE_POS[m[1]];
  const ruta = RUTAS_APRENDIZAJE.find((r) => r.posicion === pos);
  const concepto = CONCEPTOS.find((c) => c.id === "posiciones");
  const raiz = pos === "pivot" ? "pívot" : pos === "ala" ? "ala" : pos;
  const frase = concepto?.detalle.split(/(?<=\.)\s+/).find((f) => f.toLowerCase().includes(raiz));
  if (!ruta) return null;
  const lecciones = ruta.lecciones.flatMap((id) => LECCIONES.filter((l) => l.id === id)).slice(0, 4);
  return base({
    tipo: "explicacion",
    texto: [...(frase ? [frase] : []), `Lo que tiene que dominar ${con}: ${ruta.descripcion}`, "Los papeles se intercambian durante el juego: en un 4-0, por ejemplo, todos pasan por todos los puestos."],
    bloques: [
      { titulo: "Para aprenderlo", enlaces: lecciones.map((l) => ({ texto: l.titulo, href: `/lecciones/${l.id}`, detalle: "Lección" })) },
      { titulo: "Ruta completa", enlaces: [{ texto: `Ruta: ${ruta.titulo} (${ruta.lecciones.length} lecciones)`, href: `/rutas#ruta-${ruta.id}`, detalle: "Ruta" }] },
      { titulo: "Para entenderlo", enlaces: [{ texto: "Portero, cierre, alas y pívot", href: "/conceptos#posiciones", detalle: "Concepto" }] },
    ],
  });
}

/** «¿Qué lección hago primero?», «empiezo desde cero»: antes caía en una lección cualquiera (la de repliegue). */
function empezarDesdeCero(q: string): Respuesta | null {
  if (!/(que|cual|cuales) lecci\w* (hago|empiezo|va|veo|toca)s? (primero|al principio|para empezar)|empez\w* desde cero|desde cero|nunca he jugado|soy (un |una )?principiante|acabo de empezar/.test(q)) return null;
  const ruta = RUTAS_APRENDIZAJE.find((r) => r.id === "desde-cero");
  if (!ruta) return null;
  const primeras = ruta.lecciones.flatMap((id) => LECCIONES.filter((l) => l.id === id)).slice(0, 3);
  return base({
    tipo: "explicacion",
    texto: [
      `Empieza por la ruta «${ruta.titulo}»: ${ruta.descripcion}`,
      ...(primeras[0] ? [`La primera lección es «${primeras[0].titulo}» (${primeras[0].minutos} minutos): ${primeras[0].objetivo}`] : []),
      "Si ya juegas y quieres saber por dónde seguir, haz la prueba inicial: te dice qué dominas y qué te conviene estudiar.",
    ],
    bloques: [
      { titulo: "Para empezar", enlaces: primeras.map((l) => ({ texto: l.titulo, href: `/lecciones/${l.id}`, detalle: "Lección" })) },
      { titulo: "Tu recorrido", enlaces: [{ texto: `Ruta: ${ruta.titulo}`, href: `/rutas#ruta-${ruta.id}`, detalle: "Ruta" }, { texto: "Prueba inicial", href: "/prueba-inicial", detalle: "Saber tu punto de partida" }] },
    ],
  });
}

/** «¿Cómo paro un tiro desde muy cerca?»: sin la palabra «portero», el motor general no encontraba las figuras. */
function pararUnTiro(q: string): Respuesta | null {
  if (!/\b(parar|paro|atajar|atajo|detener|tapar|parada)\b.*\b(tiros?|remates?|disparos?|chuts?)\b/.test(q)) return null;
  const c = CONCEPTOS.find((x) => x.id === "figuras-portero");
  if (!c) return null;
  const cerca = /cerca|bocajarro|de primeras/.test(q);
  const sit = (id: string) => SITUACIONES.find((x) => x.id === id);
  const situaciones = (cerca ? ["decide-portero-cruz", "decide-portero-rechace"] : ["decide-portero-rechace", "decide-portero-cruz", "decide-portero-segundo-palo"])
    .map(sit)
    .filter((x) => x !== undefined);
  const ejercicios = (cerca ? ["por-cruz", "por-apertura-x"] : ["por-blocaje", "por-desvio-banda", "por-cruz"]).flatMap((id) => EJERCICIOS.filter((e) => e.id === id));
  return base({
    tipo: "explicacion",
    texto: [`${c.titulo}: ${c.resumen}`, c.detalle],
    bloques: [
      { titulo: "Decidir tú", enlaces: situaciones.map((s) => ({ texto: s.titulo, href: enlaceSituacion(s.id), detalle: "Decide tú" })) },
      { titulo: "Para practicarlo", enlaces: ejercicios.map((e) => ({ texto: e.titulo, href: `/biblioteca/${e.id}`, detalle: "Ejercicio" })) },
      { titulo: "Para entenderlo", enlaces: [{ texto: c.titulo, href: `/conceptos#${c.id}`, detalle: "Concepto" }] },
    ],
  });
}

/**
 * Lote 115: temas concretos que el buscador general confundía («¿cómo protejo el balón?» daba el concepto «El balón»).
 * Cada uno junta lo que ya existe: el observable de su competencia, la lección, los ejercicios, la situación de
 * «Decide tú» y, si la hay, la jugada. Solo ids que existen (lo vigilan las pruebas).
 */
const TEMAS: readonly {
  re: RegExp;
  competencia: string;
  lecciones: string[];
  ejercicios: string[];
  situaciones: string[];
  jugadas?: string[];
  concepto?: string;
}[] = [
  {
    re: /\bdefend\w* (?:un |una |el |la |los |las )?(saque de banda|saques de banda|pantallas?|bloqueos?)\b|\bdefiend\w* (?:un |una |el |la )?(saque de banda|pantalla|bloqueo)\b|\bcomo se defiende (?:un |una |el |la )?(saque de banda|pantalla|bloqueo)\b/,
    competencia: "ata-balon-parado",
    lecciones: ["corner-ensayado", "marcaje-al-hombre"],
    ejercicios: ["def-cambio-marca", "jue-banda-pantalla"],
    situaciones: [],
    jugadas: ["defender-banda-pantalla"],
    concepto: "bloqueo-pantalla",
  },
  {
    re: /\b(protej\w*|proteger|proteccion)\b.*\bbalon\b|\bproteger(lo)?\b$|aguantar (el balon )?de espaldas/,
    competencia: "tec-proteccion",
    lecciones: ["pivot-proteger-girar", "la-suela"],
    ejercicios: ["hab-proteccion-cono", "hab-proteccion-espaldas-puertas"],
    situaciones: ["decide-pivot"],
  },
  {
    re: /\b(a que|que) pie\b.*\b(pas|pase)|\bpase a la pierna\b|\bpasar al pivot\b|\bpaso al pivot\b/,
    competencia: "tec-pase",
    lecciones: ["pase-a-la-pierna", "jugar-con-pivot"],
    ejercicios: ["pas-interior-diana", "pas-primera-pared"],
    situaciones: ["decide-pase-pierna"],
  },
  {
    re: /\b(control\w*|dominar|parar)\b.*\b(balon(es)? (alto|altos|aereo|aereos|por alto)|del aire|por alto|aereo)\b/,
    competencia: "tec-control",
    lecciones: ["control-orientado"],
    ejercicios: ["hab-control-aereo-pared", "hab-control-aereo-dos-puertas", "tiro-control-pecho-y-tiro"],
    situaciones: [],
  },
];

function temaConcreto(q: string): Respuesta | null {
  const t = TEMAS.find((x) => x.re.test(q));
  if (!t) return null;
  const comp = COMPETENCIAS.find((c) => c.id === t.competencia);
  const lecciones = t.lecciones.flatMap((id) => LECCIONES.filter((l) => l.id === id));
  const ejercicios = t.ejercicios.flatMap((id) => EJERCICIOS.filter((e) => e.id === id));
  const situaciones = t.situaciones.flatMap((id) => SITUACIONES.filter((s) => s.id === id));
  const jugadas = (t.jugadas ?? []).filter((id) => escenaPorId(id));
  const concepto = t.concepto ? CONCEPTOS.find((c) => c.id === t.concepto) : undefined;
  const leccion = lecciones[0];
  return base({
    tipo: "explicacion",
    texto: [
      ...(concepto ? [`${concepto.titulo}: ${concepto.resumen}`] : []),
      ...(leccion ? [`${leccion.titulo}: ${leccion.objetivo}`] : []),
      ...(comp ? [`Cómo saber si lo haces bien: ${comp.observable}`] : []),
    ],
    bloques: [
      ...(jugadas.length ? [{ titulo: "Verlo en la cancha", enlaces: jugadas.map((id) => jugada(id)) }] : []),
      ...(situaciones.length ? [{ titulo: "Decidir tú", enlaces: situaciones.map((x) => ({ texto: x.titulo, href: enlaceSituacion(x.id), detalle: "Decide tú" })) }] : []),
      ...(lecciones.length ? [{ titulo: "Para aprenderlo", enlaces: lecciones.map((l) => ({ texto: l.titulo, href: `/lecciones/${l.id}`, detalle: "Lección" })) }] : []),
      ...(ejercicios.length ? [{ titulo: "Para practicarlo", enlaces: ejercicios.map((e) => ({ texto: e.titulo, href: `/biblioteca/${e.id}`, detalle: "Ejercicio" })) }] : []),
      ...(concepto ? [{ titulo: "Para entenderlo", enlaces: [{ texto: concepto.titulo, href: `/conceptos#${concepto.id}`, detalle: "Concepto" }] }] : []),
    ],
  });
}

/** Primera respuesta especializada que encaje, o `null` para seguir con el motor general. `q` ya va normalizada. */
export function respuestaAmpliada(q: string): Respuesta | null {
  return (
    resultados(q) ??
    saludo(q) ??
    videos(q) ??
    faltasAcumuladas(q) ??
    defenderCincoContraCuatro(q) ??
    comoJuegaPosicion(q) ??
    empezarDesdeCero(q) ??
    pararUnTiro(q) ??
    temaConcreto(q) ??
    rombo(q) ??
    recomendarSistema(q) ??
    cuandoPivot(q) ??
    porteroTrasRecuperar(q) ??
    atacarEnSuperioridad(q) ??
    ejerciciosPorNombre(q)
  );
}

/**
 * Lote 96: una respuesta de ejercicios no es solo una lista. Con datos de la app añade la idea (resumen de la lección o
 * el concepto relacionado), por dónde empezar (objetivo del primer ejercicio), los errores frecuentes de ese ejercicio
 * y cómo comprobar el progreso (lo observable de su competencia). Si falta un dato, se omite esa línea.
 */
export function guiaDeEjercicios(lista: readonly Ejercicio[], idea?: string): string[] {
  const e = lista[0];
  if (!e) return [];
  const lineas: string[] = [];
  if (idea) lineas.push(`La idea: ${idea}`);
  lineas.push(`Empieza por «${e.titulo}»: ${e.objetivo}`);
  if (e.erroresFrecuentes.length) lineas.push(`Errores frecuentes: ${e.erroresFrecuentes.slice(0, 2).join(" ")}`);
  const competencia = COMPETENCIAS.find((c) => c.temas.includes(e.temas[0]));
  if (competencia) lineas.push(`Cómo comprobar tu progreso: ${competencia.observable}`);
  return lineas;
}

/**
 * Lote 104: qué ayuda visual tiene un ejercicio, distinguiendo el tipo, para que el entrenador no confunda un vídeo de
 * otro autor con un enlace a otra web, ni una animación propia con una grabación. Solo lo que existe en la app.
 */
export function recursosVisuales(e: Ejercicio, videos: readonly { modalidad: string }[]): string {
  const partes: string[] = [];
  if (videos.some((v) => v.modalidad === "insercion")) partes.push("vídeo de otro autor");
  if (videos.some((v) => v.modalidad === "enlace")) partes.push("enlace a vídeo en otra web");
  if (e.multimedia.escenaId) partes.push("animación en la cancha");
  else if ((e.multimedia.demos ?? []).length) partes.push("esquema o ilustración propios");
  return partes.length ? partes.join(", ") : "sin ayuda visual";
}

