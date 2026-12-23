import { docDelCatalogo, responder, type BloqueRespuesta, type ContextoAsistente, type Enlace, type Respuesta } from "./asistente";
import { entradaGuia } from "./guia-tactica";
import { relacionadas, PREGUNTAS } from "./preguntas-propia";
import {
  aspectoDe,
  buscarSaber,
  canonizar,
  comparar,
  componer,
  esFuerte,
  fichaSaber,
  intencionDe,
  lineasDeAspecto,
  coincidenEn,
  puntosTexto,
  resumir,
  soloIntencion,
  type Coincidencia,
  type Intencion,
  type Seccion,
} from "./saber";
import type { FichaSaber, NivelSaber } from "./saber-tipos";

/**
 * Conversación de la IA propia (expansión 2026-12-17, ampliada el 2026-12-21). Envuelve al motor de siempre
 * (`responder`), sin cambiarlo:
 * - La seguridad (dolor, lesiones) va siempre primero, y lo que se pregunta justo después de un aviso de seguridad
 *   («¿y cuándo vuelvo a entrenar?») se responde con prudencia, nunca con un plan de entrenamiento.
 * - Las sesiones, la evaluación, la carga y las rutas siguen saliendo del motor, con tus datos.
 * - Si una ficha de conocimiento (`saber.ts`) encaja con claridad, la respuesta se compone con ella según la intención
 *   (qué es, cómo se hace, errores, cuándo, cómo entrenarlo, ejemplo, riesgos, comparar), el aspecto («en ataque»,
 *   «en el 3-1», «para el portero») y el nivel del perfil, y se le añaden los enlaces del motor.
 * - Las repreguntas usan el tema anterior: «¿y los errores?», «¿y en defensa?», «resúmelo», «¿por qué?», «cuéntame
 *   más», «más fácil», «volvamos a lo de antes», «¿y cuál me pega más?» (tras una comparación).
 * - Si dos temas empatan, pregunta cuál; si nada encaja, lo dice y propone preguntas que sí sabe responder.
 * Determinista y sin red: funciona igual sin conexión. TypeScript puro.
 */

/** Temas recientes de la conversación (ids de ficha), el más reciente al final. Se deduce de los turnos guardados. */
export interface MemoriaConversacion {
  temas: string[];
  /** Tipo de la última respuesta (para saber si venimos de un aviso de seguridad). */
  ultimoTipo?: Respuesta["tipo"];
  /** Las dos fichas de la última comparación, si la última respuesta lo fue. */
  comparados?: string[];
}
export const MEMORIA_VACIA: MemoriaConversacion = { temas: [] };
const MAX_TEMAS = 6;

/** La memoria sale de las respuestas ya dadas: no hace falta guardarla aparte. */
export function memoriaDe(respuestas: readonly (Respuesta | undefined)[]): MemoriaConversacion {
  const temas = respuestas.map((r) => r?.tema).filter((t): t is string => Boolean(t));
  const ultima = [...respuestas].reverse().find((r): r is Respuesta => Boolean(r));
  return {
    temas: [...new Set(temas.reverse())].reverse().slice(-MAX_TEMAS),
    ultimoTipo: ultima?.tipo,
    comparados: ultima?.comparados,
  };
}

/**
 * Respuestas que el motor de siempre resuelve con tus datos, el planificador o la cancha (jugadas): se respetan tal
 * cual y solo se les añaden el tema y preguntas para seguir.
 */
const DEL_MOTOR = new Set<Respuesta["tipo"]>(["seguridad", "sesion", "evaluacion", "recomendacion", "carga", "ruta", "jugada", "partido"]);

// ───────── Cómo se repregunta ─────────

/** Empieza enlazando con lo anterior: «¿y…?», «pero…», «entonces…». */
const ENLAZA = /^(y|e|pero|entonces|vale y|ok y|bueno y|y si|y en|y para|y con|y el|y la|y los|y las|y cuando|y como|y que|y quien|y por que)\b/;
const PRONOMBRE = /\b(eso|esto|lo anterior|lo mismo|ese sistema|esa posicion|ese ejercicio|ahi|lo entreno|lo practico|lo hago|lo mejoro|lo aplico|lo defiendo|lo corrijo|la entreno|la practico|la hago|la mejoro|la aplico|la defiendo)\b/;
const MAS_FACIL = /\b(mas facil|mas sencillo|sencillo|para principiantes|no lo entiendo|no entiendo|explicalo mejor|explicamelo mejor|en palabras simples|para un nino)\b/;
const A_FONDO = /\b(a fondo|en detalle|detallad\w*|completo|todo sobre|mas detalle|ampli\w*|profundiz\w*|cuentame mas|dime mas|algo mas|y que mas|sigue|continua|mas informacion|desarrollalo)\b/;
const RESUMEN = /\b(resum\w*|en resumen|en pocas palabras|lo basico|lo esencial|corto|breve|brevemente|en una frase)\b/;
const POR_QUE = /^(y )?(por que|porque|para que)( es| sirve| importa| hay que| se hace)?$|\bpor que (es|importa|se hace|hay que hacerlo)\b/;
const VOLVER = /\b(volvamos|volviendo|retomemos|retomando|vuelve a|regresemos|lo de antes|de antes)\b/;
const ELEGIR = /\b(cual|quien|que me (pega|conviene|va|encaja)|me pega|me conviene|encajo|me va mejor)\b/;

const NIVEL_PERFIL: Record<string, NivelSaber> = { iniciacion: "principiante", intermedio: "intermedio", avanzado: "avanzado" };

/** ¿Es una repregunta corta que depende del tema anterior? */
export function esRepregunta(consulta: string): boolean {
  const q = canonizar(consulta);
  const palabras = q.split(" ").filter(Boolean).length;
  if (palabras > 12) return false;
  if (ENLAZA.test(q) || PRONOMBRE.test(q) || MAS_FACIL.test(q) || A_FONDO.test(q) || RESUMEN.test(q) || POR_QUE.test(q) || VOLVER.test(q)) return true;
  // Corta, sin tema propio claro y diciendo algo reconocible (qué quiere saber o de qué aspecto): «dame un ejemplo»,
  // «¿qué errores?», «ejercicios». Un texto sin sentido («xqzw plimbo») no es una repregunta.
  if (palabras > 5 || esFuerte(buscarSaber(consulta, 1)[0])) return false;
  return soloIntencion(consulta) || intencionDe(consulta) !== "general" || Boolean(aspectoDe(consulta));
}

// ───────── Enlaces y sugerencias ─────────

const guiaEnlace = (id: string): Enlace | null => {
  const e = entradaGuia(id);
  return e ? { texto: e.titulo, href: `/conceptos#guia-${e.id}`, detalle: "Guía táctica" } : null;
};

function bloquesDe(f: FichaSaber, ejercicios: string[]): BloqueRespuesta[] {
  const ej = ejercicios
    .map((id) => docDelCatalogo("ejercicio", id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .slice(0, 4)
    .map((d) => ({ texto: d.titulo, href: d.href, detalle: "Ejercicio de la biblioteca" }));
  const estudiar: Enlace[] = [
    ...(f.lecciones ?? []).map((id) => docDelCatalogo("leccion", id)).filter((d): d is NonNullable<typeof d> => Boolean(d)).map((d) => ({ texto: d.titulo, href: d.href, detalle: "Lección" })),
    ...(f.conceptos ?? []).map((id) => docDelCatalogo("concepto", id)).filter((d): d is NonNullable<typeof d> => Boolean(d)).map((d) => ({ texto: d.titulo, href: d.href, detalle: "Concepto" })),
    ...(f.guias ?? []).map(guiaEnlace).filter((e): e is Enlace => Boolean(e)),
    ...(f.enlaces ?? []).map((e) => ({ ...e, detalle: "En la app" })),
  ].slice(0, 6);
  return [
    { titulo: "Ejercicios para practicarlo", enlaces: ej },
    { titulo: "Para seguir aprendiendo", enlaces: estudiar },
  ];
}

/** Une bloques sin enlaces repetidos y sin bloques vacíos. */
function unir(...grupos: BloqueRespuesta[][]): BloqueRespuesta[] {
  const vistos = new Set<string>();
  return grupos
    .flat()
    .map((b) => ({ ...b, enlaces: b.enlaces.filter((e) => !vistos.has(e.href) && vistos.add(e.href)) }))
    .filter((b) => b.enlaces.length);
}

/**
 * Seguimientos naturales sobre el mismo tema, que funcionan porque la conversación recuerda el tema: solo los que la
 * ficha puede responder y que esta respuesta todavía no ha dado.
 */
const SEGUIMIENTOS: { texto: string; seccion: RegExp; hay: (f: FichaSaber) => boolean }[] = [
  { texto: "¿Y los errores habituales?", seccion: /^Errores/, hay: (f) => Boolean(f.errores?.length) },
  { texto: "¿Cómo lo entreno?", seccion: /^Ejercicios/, hay: (f) => Boolean(f.ejercicios?.length) },
  { texto: "¿Me pones un ejemplo?", seccion: /^Ejemplo/, hay: (f) => Boolean(f.ejemplo) },
  { texto: "¿Cuándo conviene?", seccion: /^Cuándo/, hay: (f) => Boolean(f.cuando) && f.area !== "reglamento" },
  { texto: "Explícamelo más fácil", seccion: /^$/, hay: () => true },
];

function sugerenciasDe(f: FichaSaber, consulta: string, dadas: Seccion[] = [], extra: string[] = []): string[] {
  const vistos = new Set([canonizar(consulta)]);
  const r: string[] = [];
  const meter = (s: string, max: number) => {
    const k = canonizar(s);
    if (!vistos.has(k) && r.length < max) {
      vistos.add(k);
      r.push(s);
    }
  };
  // Dos seguimientos del mismo tema y, después, temas cercanos para seguir aprendiendo.
  for (const s of SEGUIMIENTOS) if (s.hay(f) && !dadas.some((d) => s.seccion.test(d.titulo))) meter(s.texto, 2);
  // De las fichas vecinas, una pregunta por ficha (la primera, que es la escrita a mano si la hay).
  const vecinas = [...new Map(relacionadas(f.id, [consulta], 8).filter((p) => p.ficha !== f.id).map((p) => [p.ficha, p.texto] as const).reverse()).values()].reverse();
  for (const s of [...extra, ...(f.profundizar ?? []), ...vecinas]) meter(s, 4);
  return r;
}

const primeraPregunta = (f: FichaSaber) => f.preguntas?.[0] ?? PREGUNTAS.find((p) => p.ficha === f.id)?.texto ?? `${f.titulo}: ¿cómo funciona?`;

// ───────── Respuestas con una ficha ─────────

interface ModoFicha {
  nivel?: NivelSaber;
  extensa?: boolean;
  /** «Resúmelo»: la respuesta directa y tres claves. */
  resumen?: boolean;
  /** «¿Por qué?»: para qué sirve y cuándo importa. */
  porque?: boolean;
  /** Solo lo que la ficha dice de un aspecto («en defensa», «en el 3-1»). */
  aspecto?: ReturnType<typeof aspectoDe>;
  /** Repregunta: el tema ya se nombra delante («Sobre «Cierre»: …»), así que no se repite. */
  enContexto?: boolean;
}

/** Responde con la ficha `f` y la intención dada, añadiendo los enlaces del motor. */
function conFicha(f: FichaSaber, intencion: Intencion, consulta: string, base: Respuesta, m: ModoFicha, datos: string[]): Respuesta {
  const rs = componer(f, intencion, { nivel: m.nivel, extensa: m.extensa });
  let secciones = rs.secciones;
  let directa = rs.directa;
  if (m.resumen) secciones = resumir(f);
  else if (m.porque) {
    secciones = [{ titulo: "Por qué importa", parrafos: [f.explicacion] }, ...(f.cuando && f.area !== "reglamento" ? [{ titulo: "Cuándo aparece o conviene", parrafos: [f.cuando] }] : [])];
  } else if (m.aspecto) {
    const propias = lineasDeAspecto(f, m.aspecto);
    if (propias.length) {
      secciones = propias;
      const nombre = `${m.aspecto.nombre.charAt(0).toUpperCase()}${m.aspecto.nombre.slice(1)}`;
      directa = m.enContexto ? `${nombre}, esto es lo esencial.` : `${nombre}, esto es lo esencial de «${f.titulo}».`;
    } else {
      directa = `«${f.titulo}» no tiene un apartado propio ${m.aspecto.nombre}; te dejo lo general, que también se aplica. ${rs.directa}`;
    }
  }
  // «¿Cómo lo entreno?»: los ejercicios reales de la biblioteca, por su nombre, como primer apartado.
  if (intencion === "entrenar" && !m.resumen) {
    const ej = rs.ejercicios.map((id) => docDelCatalogo("ejercicio", id)?.titulo).filter((t): t is string => Boolean(t)).slice(0, 5);
    if (ej.length) secciones = [{ titulo: "Ejercicios de la biblioteca para practicarlo", lista: ej }, ...secciones.filter((s) => !s.titulo.startsWith("Ejercicios"))];
    else directa = `Para esto no hay un ejercicio concreto en la biblioteca; lo que funciona es practicarlo así. ${directa}`;
  }
  return {
    tipo: base.tipo === "comparacion" ? "comparacion" : "explicacion",
    texto: [directa],
    secciones,
    bloques: unir(bloquesDe(f, rs.ejercicios), base.tipo === "sin-resultados" ? [] : base.bloques),
    datosUsados: datos,
    limites: [...rs.limites, ...base.limites.filter((l) => !/no soy un modelo de lenguaje/i.test(l))],
    origen: "reglas",
    sugerencias: sugerenciasDe(f, consulta, secciones),
    tema: f.id,
  };
}

/** Preguntas claramente ajenas al fútbol sala: se dice, en lugar de forzar una respuesta. */
const AJENA = /\b(capital de|presidente|receta|cocina|pelicula|cancion|bolsa|criptomoneda|bitcoin|tiempo hace|horoscopo|matematicas|ecuacion|politica)\b/;
/** Cortesía: no es una pregunta, pero merece respuesta. */
const GRACIAS = /^(muchas )?(gracias|grasias|thx|perfecto|genial|vale gracias|ok gracias|entendido|de acuerdo|muy bien|estupendo|guay)( entrenador)?$/;
const ADIOS = /^(adios|hasta luego|hasta manana|nos vemos|chao|chau|bye|me voy)( entrenador)?$/;
/** «¿Qué me recomiendas para hoy / mañana?»: lo responde la ruta del motor con tu progreso. */
const PARA_HOY = /\b(que|cual) (me recomiendas|me aconsejas|entreno|hago|toca|trabajo|practico)\b.*\b(hoy|manana|esta semana|ahora)\b/;
/** Volver a jugar o entrenar, justo después de hablar de un dolor. */
const VOLVER_A_JUGAR = /\b(vuelvo|volver|cuando|puedo|empiezo|empezar|entrenar|entreno|jugar|juego|correr|ejercicio|ejercicios|estirar)\b/;
/** Estado propio de cansancio («estoy muy cansado»): eso lo responde el motor con tus registros. */
const ESTADO = /\b(estoy|me siento|ando|voy|acabo) (muy |un poco |bastante )?(cansad|agotad|fatigad|reventad|sobrecargad)\w*/;

export interface OpcionesPropia {
  /** Contexto de la conversación (temas recientes). */
  memoria?: MemoriaConversacion;
}

/** La IA propia, con conocimiento estructurado y contexto de conversación. */
export function responderPropio(consulta: string, ctx: ContextoAsistente, o: OpcionesPropia = {}): Respuesta {
  const memoria = o.memoria ?? MEMORIA_VACIA;
  const q = canonizar(consulta);
  const ultimo = memoria.temas.at(-1);
  const anterior = ultimo ? fichaSaber(ultimo) : undefined;

  if (GRACIAS.test(q) || ADIOS.test(q)) return cortesia(ADIOS.test(q), anterior, consulta);

  if (AJENA.test(q) && !buscarSaber(consulta, 1)[0]?.frase) {
    // Ajena: solo se responde si una clave del fútbol sala aparece tal cual (una errata corregida no basta).
    return {
      tipo: "sin-resultados",
      texto: ["Eso no es de fútbol sala, y solo sé de fútbol sala: táctica, técnica, posiciones, porteros, preparación física, entrenamiento, reglamento, análisis, mentalidad e historia."],
      bloques: [],
      datosUsados: [],
      limites: ["Respondo con el conocimiento revisado de Futsal Vision: no soy un modelo de lenguaje general."],
      origen: "reglas",
      sugerencias: PREGUNTAS.filter((p) => p.intencion === "general").slice(0, 3).map((p) => p.texto),
    };
  }

  const base = responder(consulta, ctx);
  // La seguridad va primero, siempre.
  if (base.tipo === "seguridad") return { ...base, sugerencias: SUGERENCIAS_SEGURAS };
  // Justo después de un aviso de seguridad, «¿y cuándo vuelvo a entrenar?» sigue siendo sobre ese dolor.
  if (memoria.ultimoTipo === "seguridad" && esRepregunta(consulta) && VOLVER_A_JUGAR.test(q)) return trasSeguridad();

  const nivelPerfil = ctx.perfil?.nivel ? NIVEL_PERFIL[ctx.perfil.nivel] : undefined;
  const nivel: NivelSaber | undefined = MAS_FACIL.test(q) ? "principiante" : nivelPerfil;
  const datos = [...base.datosUsados, ...(nivelPerfil ? ["tu nivel del perfil (para ajustar la explicación)"] : [])];
  const intencion = intencionDe(consulta);
  const encontradas = buscarSaber(consulta, 4);
  const [a, b] = encontradas;

  // Repregunta sobre el tema anterior («¿y los errores?», «¿y en defensa?», «resúmelo», «¿y cuál me pega más?»).
  if (anterior && esRepregunta(consulta)) return repregunta(consulta, q, anterior, memoria, a, base, nivel, datos, intencion);

  // El motor de siempre responde «partido» a cualquier pregunta con esa palabra (con un consejo genérico de
  // preparación) y «carga» a cualquiera que hable de recuperar o de carga; si el conocimiento tiene una ficha clara
  // («¿cómo analizo un partido?», «¿cómo reparto la carga de la semana?»), responde la ficha, salvo que la persona
  // hable de su propio cansancio, que el motor responde con sus registros.
  const sustituible = (base.tipo === "partido" && esFuerte(a)) || (base.tipo === "carga" && Boolean(a?.frase) && !ESTADO.test(q));
  if (DEL_MOTOR.has(base.tipo) && !sustituible) {
    const tema = a && esFuerte(a) ? a.ficha : undefined;
    return { ...base, ...(tema ? { tema: tema.id, sugerencias: sugerenciasDe(tema, consulta) } : {}) };
  }

  // «¿Qué me recomiendas para mañana?»: la ruta del motor, con tu progreso.
  if (PARA_HOY.test(q) && !a?.frase) {
    const ruta = responder("¿qué debo hacer hoy?", ctx);
    return { ...ruta, texto: ["Para tu próxima sesión, esto es lo que la app te propone con tu progreso:", ...ruta.texto] };
  }

  // Comparación de dos temas claros (por ejemplo, 3-1 frente a 4-0): los dos nombrados con una frase propia.
  const nombrados = encontradas.filter((c) => c.frase);
  const [ca, cb] = nombrados.length >= 2 ? nombrados : [a, b];
  if (intencion === "comparar" && esFuerte(ca) && esFuerte(cb) && ca.ficha.id !== cb.ficha.id) {
    const c = comparar(ca.ficha, cb.ficha);
    return {
      tipo: "comparacion",
      texto: [c.directa],
      secciones: c.secciones,
      bloques: unir(bloquesDe(ca.ficha, ca.ficha.ejercicios ?? []), bloquesDe(cb.ficha, cb.ficha.ejercicios ?? []), base.bloques),
      datosUsados: datos,
      limites: componer(ca.ficha, "general").limites,
      origen: "reglas",
      sugerencias: [...new Set(["¿Cuál me conviene más?", ...sugerenciasDe(ca.ficha, consulta, c.secciones, [primeraPregunta(cb.ficha)])])].slice(0, 4),
      tema: ca.ficha.id,
      comparados: [ca.ficha.id, cb.ficha.id],
    };
  }

  // Una comparación que el conocimiento no cubre por los dos lados (por ejemplo, cobertura frente a temporización)
  // la sigue haciendo el motor de siempre con los conceptos.
  if (base.tipo === "comparacion") return { ...base, sugerencias: a ? sugerenciasDe(a.ficha, consulta) : base.sugerencias };

  if (esFuerte(a)) {
    // Empate claro entre dos temas distintos sin pistas: se pregunta antes de responder mal.
    if (b && b.puntos === a.puntos && !a.frase && !b.frase) return aclarar(a, b, base);
    return conFicha(a.ficha, intencion, consulta, base, { nivel, extensa: A_FONDO.test(q), aspecto: aspectoSoloSiAnade(consulta, a.ficha) }, datos);
  }

  // Coincidencias débiles y empatadas: mejor preguntar.
  if (a && b && a.puntos >= 4 && a.puntos - b.puntos <= 1) return aclarar(a, b, base);

  if (base.tipo === "sin-resultados") {
    return {
      ...base,
      texto: [
        "No tengo una respuesta fiable para eso. Respondo con el conocimiento revisado de Futsal Vision y no invento: prueba a decirlo de otra forma, a concretar (posición, sistema, momento del juego) o elige una de estas preguntas.",
      ],
      sugerencias: encontradas.length ? encontradas.slice(0, 3).map((c) => primeraPregunta(c.ficha)) : PREGUNTAS.slice(0, 3).map((p) => p.texto),
    };
  }
  // El motor de siempre respondió algo útil (ejercicios, jugadas, conceptos) o saludó: se añaden preguntas para seguir.
  return { ...base, sugerencias: a ? sugerenciasDe(a.ficha, consulta) : (base.sugerencias ?? PREGUNTAS.filter((p) => p.intencion === "general").slice(0, 3).map((p) => p.texto)) };
}

/** El aspecto de una pregunta nueva («¿qué hace el ala en defensa?») solo si no es el propio tema de la ficha. */
function aspectoSoloSiAnade(consulta: string, f: FichaSaber) {
  const asp = aspectoDe(consulta);
  if (!asp) return undefined;
  // «¿Qué hace un buen pívot?»: «pívot» es el tema, no un aspecto.
  if (asp.pregunta.test(canonizar(`${f.titulo} ${f.sub}`))) return undefined;
  return lineasDeAspecto(f, asp).length ? asp : undefined;
}

function repregunta(
  consulta: string,
  q: string,
  anterior: FichaSaber,
  memoria: MemoriaConversacion,
  a: Coincidencia | undefined,
  base: Respuesta,
  nivel: NivelSaber | undefined,
  datos: string[],
  intencion: Intencion,
): Respuesta {
  const conContexto = [...datos, "el tema anterior de esta conversación"];

  // «¿Y cuál me pega más si soy rápido?» tras comparar dos temas: se elige entre ellos con lo que dices.
  if (memoria.comparados?.length === 2 && ELEGIR.test(q)) {
    const [x, y] = memoria.comparados.map((id) => fichaSaber(id));
    if (x && y) return elegirEntre(x, y, consulta, conContexto);
  }

  // «Volvamos a lo de antes»: el tema anterior al último (si no se nombra otro).
  const nombraOtro =
    Boolean(a?.frase && a.ficha.id !== anterior.id) && !soloIntencion(consulta) && !PRONOMBRE.test(q) && !MAS_FACIL.test(q) && !A_FONDO.test(q) && !RESUMEN.test(q);
  if (VOLVER.test(q) && !nombraOtro) {
    const id = memoria.temas.at(-2);
    const previo = id ? fichaSaber(id) : undefined;
    if (previo) {
      const r = conFicha(previo, "general", consulta, base, { nivel }, conContexto);
      return { ...r, texto: [`Volvemos a «${previo.titulo}»: ${r.texto[0]}`] };
    }
  }

  const aspecto = aspectoDe(consulta);
  const modo: ModoFicha = { nivel, extensa: A_FONDO.test(q), resumen: RESUMEN.test(q), porque: POR_QUE.test(q), enContexto: true };

  // ¿Nombra otro tema? Se busca junto con el anterior: «¿y con uno menos?» tras defender un sistema lleva a defender
  // en inferioridad; «¿y la basculación?» lleva a la basculación.
  const junto = buscarSaber(`${anterior.titulo} ${consulta}`, 1)[0];
  const aspectoPropio = Boolean(aspecto && lineasDeAspecto(anterior, aspecto).length);
  // El aspecto es el propio tema nombrado y del mismo tipo que el anterior («¿y el pívot?» tras hablar del cierre):
  // entonces cambia de tema. «¿Y si juegan 3-1?» tras defender un sistema sigue en defender, en el 3-1.
  const temaEsAspecto = Boolean(a && aspecto && nombraOtro && a.ficha.sub === anterior.sub && aspecto.pregunta.test(canonizar(`${a.ficha.titulo} ${a.ficha.sub}`)));
  let f = anterior;
  if (aspectoPropio && !temaEsAspecto) {
    modo.aspecto = aspecto;
  } else if (nombraOtro && junto && esFuerte(junto) && junto.ficha.id !== anterior.id) {
    f = junto.ficha;
  } else if (nombraOtro && a) {
    f = a.ficha;
  } else if (aspecto) {
    // El anterior no dice nada de ese aspecto: ¿lo dice otra ficha cercana? Si no, lo general del anterior.
    f = junto && esFuerte(junto) && junto.ficha.id !== anterior.id ? junto.ficha : anterior;
    modo.aspecto = aspecto;
  }

  const i: Intencion = intencion === "general" || intencion === "que" ? (modo.extensa || MAS_FACIL.test(q) ? "general" : "como") : intencion;
  const r = conFicha(f, i, consulta, base, modo, conContexto);
  const enlace = f.id === anterior.id ? `Sobre «${f.titulo}»` : `Siguiendo con «${anterior.titulo}», sobre «${f.titulo}»`;
  return { ...r, texto: [`${enlace}: ${r.texto[0]}`] };
}

/** Tras comparar dos temas, elige el que encaja con lo que se dice («si soy rápido», «con jugadores técnicos»). */
function elegirEntre(x: FichaSaber, y: FichaSaber, consulta: string, datos: string[]): Respuesta {
  // Solo lo que cuentas de ti («si soy rápido»), sin las palabras de elegir («me pega», que casaría con «pegado»).
  const dice = canonizar(consulta).replace(new RegExp(ELEGIR.source, "g"), " ");
  const perfil = (f: FichaSaber) => (f.pasos ?? []).find((l) => /^Perfil que encaja/.test(l)) ?? f.cuando ?? f.directa;
  // Primero el perfil de cada tema; si empatan, todo lo que dice cada ficha.
  const [cx, cy] = [coincidenEn(dice, perfil(x)), coincidenEn(dice, perfil(y))];
  const p = puntosTexto(dice);
  const porPerfil = cx !== cy;
  const [px, py] = porPerfil ? [cx, cy] : [p.get(x.id) ?? 0, p.get(y.id) ?? 0];
  const [mayor, menor] = [Math.max(px, py), Math.min(px, py)];
  const claro = mayor > 0 && (porPerfil ? mayor >= 1.5 * menor : mayor - menor >= 0.5);
  const [g, otro] = px >= py ? [x, y] : [y, x];
  return {
    tipo: "explicacion",
    texto: [
      claro
        ? `Con lo que me dices, encaja más «${g.titulo}». Es una orientación con lo que sé de cada tema, no una evaluación tuya: pruébalo en los entrenamientos.`
        : `Con lo que me dices no puedo elegir con seguridad entre «${x.titulo}» y «${y.titulo}». Te dejo el perfil de cada uno para que decidas; si me cuentas más (velocidad, técnica, juego de espaldas, defensa), te oriento mejor.`,
    ],
    secciones: claro
      ? [
          { titulo: `Por qué «${g.titulo}»`, parrafos: [perfil(g)] },
          { titulo: `Y «${otro.titulo}»`, parrafos: [perfil(otro)] },
        ]
      : [
          { titulo: x.titulo, parrafos: [perfil(x)] },
          { titulo: y.titulo, parrafos: [perfil(y)] },
        ],
    bloques: unir(bloquesDe(g, g.ejercicios ?? [])),
    datosUsados: [...datos, "lo que me has contado en esta pregunta"],
    limites: ["No he visto cómo juegas: la elección es orientativa y depende también de tu equipo y tu entrenador."],
    origen: "reglas",
    sugerencias: sugerenciasDe(g, consulta),
    tema: g.id,
  };
}

const SUGERENCIAS_SEGURAS = ["¿Cómo debe ser el calentamiento antes de entrenar?", "¿Cómo puedo prevenir lesiones?", "¿Cómo me recupero después de un partido?"];

/** Después de un aviso de seguridad: volver a entrenar es decisión de un profesional, y siempre de forma gradual. */
function trasSeguridad(): Respuesta {
  return {
    tipo: "seguridad",
    texto: [
      "Sobre volver a entrenar después de ese dolor: no puedo decirte cuándo, porque no puedo valorarlo. Si fue agudo, hubo hinchazón o inestabilidad, o sigue doliendo, que te lo diga un profesional sanitario.",
    ],
    secciones: [
      {
        titulo: "Pautas generales y prudentes",
        lista: [
          "No entrenes con dolor: si aparece al hacer algo, para.",
          "La vuelta es gradual: primero moverte sin dolor, luego carrera suave, luego cambios de dirección, y el balón y el contacto al final.",
          "Apunta la molestia en tu perfil: la app quitará los ejercicios que cargan esa zona.",
        ],
      },
    ],
    bloques: [{ titulo: "En la app", enlaces: [{ texto: "Tu perfil (molestias)", href: "/perfil" }, { texto: "Rutinas de recuperación", href: "/recuperacion" }] }],
    datosUsados: ["la conversación: me hablaste de un dolor"],
    limites: ["No soy un profesional sanitario y no puedo diagnosticar ni fijar plazos de vuelta."],
    origen: "reglas",
    sugerencias: SUGERENCIAS_SEGURAS,
  };
}

function cortesia(despedida: boolean, anterior: FichaSaber | undefined, consulta: string): Respuesta {
  return {
    tipo: "ayuda",
    texto: [
      despedida
        ? "¡Hasta pronto! Aquí me tienes, también sin conexión, cuando quieras seguir."
        : anterior
          ? `¡De nada! Si quieres, seguimos con «${anterior.titulo}» o cambiamos de tema.`
          : "¡De nada! Pregúntame lo que quieras de fútbol sala.",
    ],
    bloques: [],
    datosUsados: [],
    limites: [],
    origen: "reglas",
    sugerencias: anterior && !despedida ? sugerenciasDe(anterior, consulta) : PREGUNTAS.filter((p) => p.intencion === "general").slice(0, 3).map((p) => p.texto),
  };
}

function aclarar(a: Coincidencia, b: Coincidencia, base: Respuesta): Respuesta {
  return {
    tipo: "ayuda",
    texto: [`Tu pregunta puede referirse a «${a.ficha.titulo}» o a «${b.ficha.titulo}». ¿Cuál te interesa? Elige una de estas preguntas o concreta un poco más.`],
    bloques: base.tipo === "sin-resultados" ? [] : base.bloques,
    datosUsados: [],
    limites: ["Prefiero preguntarte antes que responder sobre otro tema."],
    origen: "reglas",
    sugerencias: [primeraPregunta(a.ficha), primeraPregunta(b.ficha)],
  };
}
