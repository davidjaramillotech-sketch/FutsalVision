import { guiaDeEjercicios, recursosVisuales, respuestaAmpliada } from "./asistente-ampliado";
import { comparacionesDe } from "./comparaciones";
import { videosDeEjercicio } from "./videos";
import type { ProgresoAprendizaje } from "./aprendizaje";
import { COMPETENCIAS, evaluarCompetencias } from "./competencias";
import { CONCEPTOS } from "./conceptos";
import { SITUACIONES } from "./decisiones";
import { EJERCICIOS } from "./ejercicios";
import { motorDeReglas } from "./entrenador";
import { ESCENAS } from "./escenas";
import { NOMBRE_MATERIAL, NOMBRE_NIVEL, NOMBRE_POSICION } from "./etiquetas";
import { NOMBRE_TIPO_DATO, informeEvaluacion } from "./evaluacion-jugador";
import { CASOS_TACTICOS, type CasoTactico, casosDeEquipo, equiposMencionados, resumenDeCaso, textoDeCaso } from "./casos-tacticos";
import { FICHAS_DEFENSIVAS, defensasDeJugada, enlaceDefensa } from "./defensas";
import { FICHAS_TACTICAS } from "./fichas-tacticas";
import { FUENTES } from "./fuentes";
import { FUNDAMENTOS, type IdFundamento } from "./fundamentos";
import { LECCIONES } from "./lecciones";
import { encaja, repartoSeguro } from "./participantes";
import { enlaceJugada, enlaceSituacion } from "./recorrido-competencia";
import { NOMBRE_SUGERENCIA, porDondeSeguir } from "./ruta-competencias";
import { RUTAS_APRENDIZAJE } from "./rutas";
import { practicaDeRuta } from "./rutas-practica";
import { construirSesion, ejerciciosDisponibles } from "./sesion";
import { TEMAS } from "./taxonomia";
import type { Ejercicio, Evaluacion, Modo, Participantes, Perfil, Plan, Posicion, RegistroSesion } from "./types";

/**
 * Entrenador offline de Futsal Vision (nivel A). NO es un modelo generativo: es un motor de reglas explicables
 * que entiende qué se le pide (seguridad, explicar, comparar, ejercicios, sesión, jugada, ruta, por qué, evaluación,
 * partido o carga) y responde con el catálogo real: ejercicios, lecciones, conceptos, jugadas, situaciones,
 * competencias y rutas. Las sesiones las arma el planificador de siempre (`construirSesion`) y los ejercicios
 * pasan por el mismo filtro de seguridad (`ejerciciosDisponibles`): el asistente no se salta ninguna regla.
 *
 * Todos los enlaces se construyen con ids que existen (lo comprueban las pruebas). Solo lee: no guarda nada, ni la
 * conversación. Ante dolor o lesiones no diagnostica ni propone entrenar: lo dice y remite a un profesional.
 */

export interface Enlace {
  texto: string;
  href: string;
  /** Por qué aparece o un dato útil (nivel, personas, material). */
  detalle?: string;
}

export interface BloqueRespuesta {
  titulo: string;
  enlaces: Enlace[];
}

export type TipoRespuesta =
  | "ayuda"
  | "seguridad"
  | "explicacion"
  | "comparacion"
  | "ejercicios"
  | "sesion"
  | "jugada"
  | "ruta"
  | "recomendacion"
  | "evaluacion"
  | "partido"
  | "carga"
  | "sin-resultados";

export interface Respuesta {
  tipo: TipoRespuesta;
  /** Párrafos cortos. */
  texto: string[];
  bloques: BloqueRespuesta[];
  /** Qué datos se han usado para responder (perfil, historial…), para que se entienda el porqué. */
  datosUsados: string[];
  /** Lo que el asistente no sabe o no puede hacer en esta respuesta. */
  limites: string[];
  origen: "reglas";
  /**
   * Expansión de la IA propia (2026-12-17), opcionales: la explicación por apartados (`conversacion-propia.ts`), las
   * preguntas para seguir y el tema (ficha de conocimiento) que da el contexto a la siguiente repregunta.
   */
  secciones?: { titulo: string; parrafos?: string[]; lista?: string[] }[];
  sugerencias?: string[];
  tema?: string;
  /** Las dos fichas de una comparación: «¿y cuál me pega más?» elige entre ellas (2026-12-21). */
  comparados?: string[];
}

export interface ContextoAsistente {
  perfil: Perfil | null;
  plan: Plan | null;
  registros: readonly RegistroSesion[];
  evaluaciones: readonly Evaluacion[];
  aprendizaje: ProgresoAprendizaje | undefined;
  hoy: string;
}

// ───────── Texto ─────────

export const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const VACIAS = new Set(
  "a al algo como con contra cual cuando de del desde donde el ella en entre es esa ese esta este esto hay la las le lo los me mas mi mis muy no o para pero por que se si sin sobre su sus te tu tus un una uno unos y ya yo quiero puedo puede debo tengo hacer haces hago quieres podria seria favor ayuda ayudame dime explicame explica ensename muestrame mostrar ver quiero mejorar aprender entrenar practicar trabajar ejercicio ejercicios cosa cosas manera forma bien mejor dos tres cuatro cinco seis persona personas jugador jugadores companero companeros solo sola minuto minutos durante hora sesion rutina despues antes ahora luego funciona funcionan funcionar futbol sala futsal tiene tienen hacemos hace haced nuestra nuestro nuestros nuestras vuestra vuestro estamos somos equipo muchos muchas reacciono practico".split(
    " ",
  ),
);

/** Expresiones que el catálogo dice de otra forma («después de perder» → «tras perder», «transición»). */
const EXPRESIONES: [RegExp, string][] = [
  [/despues de perder( el balon)?|tras (la )?perdida|al perder( el balon)?/g, "tras perder transicion"],
  [/primer toque/g, "primer toque control orientado"],
  [/de espaldas/g, "de espaldas pivot"],
  // Lote 87: preguntas de partido dichas con otras palabras.
  [/nos presionan( arriba| alto)?|presionan (arriba|alto)/g, "salida de presion"],
  [/perdemos (muchos )?balones en la salida|salir jugando|salida de balon/g, "salida de presion"],
  [/(con )?uno menos|nos falta uno/g, "inferioridad"],
  // Lote 92: más preguntas de partido.
  [/(con )?(un jugador|uno) (mas|de mas)|superioridad numerica/g, "superioridad"],
  [/(despues de|tras|al) (recuperar|robar|atrapar|blocar)( el balon)?|recupera(r|mos)? el balon/g, "robo atrapas saque rapido contraataque"],
  [/cuando perdemos (la posesion|el balon)|perdemos la posesion|al perder la posesion/g, "tras perder transicion repliegue"],
];

/** Palabras que significan lo mismo en el catálogo. */
const SINONIMOS: Record<string, string> = {
  arquero: "portero", guardameta: "portero", golero: "portero", pivote: "pivot", chut: "tiro", chutar: "tiro", disparo: "tiro",
  disparar: "tiro", disparos: "tiro", tirar: "tiro", rematar: "remate", gambeta: "regate", dribling: "regate", regatear: "regate",
  pasar: "pase", pases: "pase", controlar: "control", recibir: "recepcion", defender: "defensa", presionar: "presion", bascular: "basculacion",
  cubrir: "cobertura", temporizacion: "temporizar", replegar: "repliegue", defendemos: "defensa", defiendo: "defensa",
  // Lote 92.
  saltar: "salto", salta: "salto", saltamos: "salto",
};

const formas = (p: string) => {
  const r = [p];
  if (p.length >= 4 && p.endsWith("s")) r.push(p.slice(0, -1));
  if (p.length >= 5 && p.endsWith("es")) r.push(p.slice(0, -2));
  return r;
};

/** Palabras con contenido, normalizadas, con sinónimos. Conserva «3-1», «4-0», «2-2». */
export function palabrasClave(consulta: string): string[] {
  return EXPRESIONES.reduce((t, [re, por]) => t.replace(re, por), normalizar(consulta))
    .split(/[^a-z0-9ñ-]+/)
    .map((p) => p.replace(/^-+|-+$/g, ""))
    .filter((p) => p.length >= 3 || /^\d-\d$/.test(p))
    .filter((p) => !VACIAS.has(p))
    .map((p) => SINONIMOS[p] ?? p);
}

// ───────── Índice del catálogo ─────────

export type TipoDoc = "ejercicio" | "leccion" | "concepto" | "jugada" | "situacion" | "competencia" | "ruta" | "caso";

interface Doc {
  tipo: TipoDoc;
  id: string;
  titulo: string;
  href: string;
  resumen: string;
  /** Texto normalizado y su peso: el título pesa más que la descripción. */
  campos: [string, number][];
}

let INDICE: Doc[] | undefined;
let DF: Map<string, number> | undefined;

function indice(): Doc[] {
  if (INDICE) return INDICE;
  const n = (...t: (string | undefined)[]) => normalizar(t.filter(Boolean).join(" "));
  INDICE = [
    ...EJERCICIOS.map((e): Doc => ({
      tipo: "ejercicio", id: e.id, titulo: e.titulo, href: `/biblioteca/${e.id}`, resumen: e.objetivo,
      campos: [[n(e.titulo), 3], [n(...e.temas.map((t) => TEMAS[t].nombre), ...(e.etiquetas ?? [])), 2], [n(e.objetivo), 1]],
    })),
    ...LECCIONES.map((l): Doc => ({
      tipo: "leccion", id: l.id, titulo: l.titulo, href: `/lecciones/${l.id}`, resumen: l.objetivo,
      campos: [[n(l.titulo), 3], [n(l.objetivo), 2], [n(...l.explicacion), 1]],
    })),
    ...CONCEPTOS.map((c): Doc => ({
      tipo: "concepto", id: c.id, titulo: c.titulo, href: `/conceptos#${c.id}`, resumen: c.resumen,
      campos: [[n(c.titulo), 3], [n(c.resumen), 2], [n(c.detalle), 1]],
    })),
    ...ESCENAS.map((e): Doc => {
      const f = FICHAS_TACTICAS[e.id];
      // Los sistemas (lote 69) aportan su organización, papeles y cómo defenderlos: el modelo los recibe como datos.
      const sis = f?.sistema;
      return {
        tipo: "jugada", id: e.id, titulo: e.titulo, href: enlaceJugada(e.id),
        resumen: sis ? `${sis.organizacion} ${sis.responsabilidades.join(" ")} Para defenderlo: ${sis.comoDefenderlo.slice(0, 2).join(" ")}` : e.descripcion,
        campos: [[n(e.titulo), 3], [n(e.descripcion, f?.objetivo), 2], [n(...(f?.claves ?? []), ...(sis ? [sis.organizacion, ...sis.responsabilidades, ...sis.comoAtacar, ...sis.comoDefenderlo] : [])), 1]],
      };
    }),
    ...SITUACIONES.map((s): Doc => ({
      tipo: "situacion", id: s.id, titulo: s.titulo, href: enlaceSituacion(s.id), resumen: s.pregunta,
      campos: [[n(s.titulo), 3], [n(s.pregunta, s.base.descripcion), 2], [n(s.cambiaria), 1]],
    })),
    ...COMPETENCIAS.map((c): Doc => ({
      tipo: "competencia", id: c.id, titulo: c.nombre, href: "/academia", resumen: c.observable,
      campos: [[n(c.nombre), 3], [n(...c.temas.map((t) => TEMAS[t]?.nombre)), 2], [n(c.observable), 1]],
    })),
    // Organizaciones defensivas (lote 78), como conceptos: su ancla está en Conceptos.
    ...FICHAS_DEFENSIVAS.map((f): Doc => ({
      tipo: "concepto", id: `defensa-${f.id}`, titulo: f.nombre, href: enlaceDefensa(f.id),
      resumen: `${f.resumen} ${f.organizacion} Cómo atacarla: ${f.comoAtacarla.slice(0, 2).join(" ")} Si el rival cambia: ${f.adaptacion[0]}`,
      campos: [[n(f.nombre), 3], [n(f.resumen, f.impedir), 2], [n(f.organizacion, ...f.claves, ...f.comoAtacarla, ...f.adaptacion), 1]],
    })),
    // Casos de equipos reales (lote T9): el título lleva el equipo y el resumen separa hechos de análisis.
    ...CASOS_TACTICOS.map((c): Doc => ({
      tipo: "caso", id: c.id, titulo: c.titulo, href: `/cancha?caso=${c.id}`, resumen: resumenDeCaso(c),
      campos: [[n(c.titulo, c.equipo, c.rival), 3], [n(c.principio, c.sistema, c.competicion, "equipo real ejemplo real caso"), 2], [n(textoDeCaso(c)), 1]],
    })),
    ...RUTAS_APRENDIZAJE.map((r): Doc => ({
      tipo: "ruta", id: r.id, titulo: `Ruta: ${r.titulo}`, href: `/rutas#ruta-${r.id}`, resumen: r.descripcion,
      campos: [[n(r.titulo), 3], [n(r.descripcion), 1]],
    })),
  ];
  DF = new Map();
  return INDICE;
}

/** Un documento concreto del catálogo (para anclar respuestas a una ruta o a un concepto conocidos). */
export function docDelCatalogo(tipo: TipoDoc, id: string): Encontrado | undefined {
  const d = indice().find((x) => x.tipo === tipo && x.id === id);
  return d && { tipo: d.tipo, id: d.id, titulo: d.titulo, href: d.href, resumen: d.resumen, puntos: 0 };
}

const contiene = (texto: string, palabra: string) => formas(palabra).some((f) => texto.includes(f));

function frecuencia(palabra: string): number {
  const docs = indice();
  if (!DF!.has(palabra)) DF!.set(palabra, docs.filter((d) => d.campos.some(([t]) => contiene(t, palabra))).length);
  return DF!.get(palabra)!;
}

export interface Encontrado {
  tipo: TipoDoc;
  id: string;
  titulo: string;
  href: string;
  resumen: string;
  puntos: number;
}

/** Busca en todo el catálogo: cada palabra suma según lo rara que es y dónde aparece; las frases del título, más. */
export function buscarEnCatalogo(consulta: string, tipos?: readonly TipoDoc[]): Encontrado[] {
  const palabras = palabrasClave(consulta);
  if (!palabras.length) return [];
  const docs = indice().filter((d) => !tipos || tipos.includes(d.tipo));
  const total = indice().length;
  const q = normalizar(consulta);
  return docs
    .map((d) => {
      let puntos = 0;
      let encontradas = 0;
      for (const p of palabras) {
        const peso = Math.max(0, ...d.campos.filter(([t]) => contiene(t, p)).map(([, w]) => w));
        if (peso) {
          encontradas++;
          puntos += peso * Math.log(1 + total / (1 + frecuencia(p)));
        }
      }
      // Frase entera en el título (p. ej. «tercer hombre», «segundo palo»).
      const titulo = d.campos[0][0];
      for (let i = 0; i + 1 < palabras.length; i++) if (titulo.includes(`${palabras[i]} ${palabras[i + 1]}`)) puntos += 4;
      if (q.includes(titulo) && titulo.length > 6) puntos += 6;
      // Más de la mitad de las palabras tienen que aparecer para contar (evita coincidencias sueltas).
      if (encontradas < Math.ceil(palabras.length / 2)) puntos = 0;
      // La competencia es un resumen del mapa: si hay lección o concepto que lo explican, van antes.
      if (d.tipo === "competencia") puntos *= 0.7;
      return { tipo: d.tipo, id: d.id, titulo: d.titulo, href: d.href, resumen: d.resumen, puntos };
    })
    .filter((x) => x.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos);
}

// ───────── Lectura de la consulta ─────────

const RE = {
  seguridad: /\b(dolor|duele|dolia|lesion|lesionad|molestia|mareo|torced|esguince|rotura|hinchad|sangr|fractura|tendinitis|contractura|pinchazo|diagnost|medicament|operad)/,
  otroDeporte: /futbol ?(11|once)|futbol playa|playa|baloncesto|rugby/,
  porQue: /por ?que me (has )?(recomend|sugier|propon|aconsej)/,
  siguiente: /(que|cual) (debo|tengo que|puedo|toca|deberia) (estudiar|aprender|hacer|repasar|practicar)? ?(despues|ahora|luego|siguiente|hoy)|por donde (sigo|empiezo|continuo)|mi ruta|siguiente paso|que estudio/,
  evaluacion: /evaluaci|mi nivel|que se de mi|estoy preparado|domino|que significa mi/,
  partido: /partido/,
  despues: /despues (del|de un|de los|de mis) partido|tras (el|un|los) partido|analiz/,
  // «Recuperar el balón» es táctica, no recuperación física (lote 92).
  carga: /cansad|fatiga|agotad|recuper(?!(ar|amos|a|o|e|an)? (el|la) (balon|pelota|posesion))|descans|sobrecarg|sobreentren|carga/,
  // «Soy pívot», «quiero aprender a jugar de portero», «me gustaría ser cierre», «juego de ala».
  posicion: /\b(soy|ser|jugar de|juego de|juega de|jugando de|posicion de) (?:el |un |una )?(pivot|ala|cierre|portero|arquero)\b/,
  diferencia: /diferencia|distingue|distinguir|\bvs\b|versus|comparar|compara/,
  jugada: /jugada|cancha|sistema|\b[234]-[0-4]\b|animaci|portero.jugador|5 ?contra ?4|como (se )?(defiende|defender|ataca|atacar|funciona)|movimiento/,
  // «\b»: «posesión» contiene «sesion» (lote 92).
  sesion: /\bsesion|rutina|entrenamiento de|\d+ ?min/,
  ejercicios: /ejercicio|entrenar|practicar|mejorar|mejoro|mejoramos|trabajar|perfeccionar|aprender a|para (el|la|mi)/,
  explicar: /que es|que son|explica|en que consiste|para que sirve|que hace|como funciona|que significa|ensena/,
};

/** Personas y porteros que dice la consulta («solo», «dos personas», «con portero»). */
export function participantesDeConsulta(q: string): Participantes | undefined {
  const n = normalizar(q);
  const conPortero = /con (un )?(portero|arquero)/.test(n);
  const numeros: Record<string, number> = { una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
  let total: number | undefined;
  if (/\b(solo|sola|yo solo|individual|sin companeros|una persona)\b/.test(n)) total = 1;
  const m = n.match(/\b(\d+|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) (personas|jugadores|companeros|amigos)\b/);
  if (m) total = Number(m[1]) || numeros[m[1]];
  if (/en pareja|con un companero|con otra persona/.test(n)) total = 2;
  if (total === undefined && !conPortero) return undefined;
  const t = Math.min(10, Math.max(1, total ?? 1));
  return conPortero ? { total: t + (/mas un (portero|arquero)/.test(n) || t === 1 ? 1 : 0), porteros: 1 } : { total: t, porteros: 0 };
}

export function minutosDeConsulta(q: string): number | undefined {
  const m = normalizar(q).match(/(\d{1,3}) ?(min|minutos)\b/);
  if (m) return Math.min(180, Math.max(15, Number(m[1])));
  if (/media hora/.test(normalizar(q))) return 30;
  if (/una hora/.test(normalizar(q))) return 60;
  return undefined;
}

const POSICIONES: Record<string, Posicion> = { pivot: "pivot", ala: "ala", cierre: "cierre", portero: "portero", arquero: "portero" };

function fundamentoDeConsulta(q: string): IdFundamento | undefined {
  const n = normalizar(q);
  const pistas: [RegExp, IdFundamento][] = [
    [/portero|arquero|parada|blocaje/, "portero"],
    [/pase|pasar/, "pase"],
    [/control|primer toque|recepcion|suela/, "control"],
    [/regate|conduc|finta|gambeta/, "regate"],
    [/tiro|remate|finaliz|chut|disparo/, "tiro"],
    [/defens|marcar|cobertura|presion/, "defensa"],
    [/fisic|velocidad|fuerza|resistencia|agilidad/, "fisico"],
    [/tactic|sistema|desmarque|rotacion/, "tactica"],
  ];
  return pistas.find(([re]) => re.test(n))?.[1];
}

// ───────── Ayudas para responder ─────────

const NOMBRE_TIPO_DOC: Record<TipoDoc, string> = {
  ejercicio: "Ejercicio", leccion: "Lección", concepto: "Concepto", jugada: "Jugada en la cancha", situacion: "Decide tú", competencia: "Competencia", ruta: "Ruta", caso: "Caso de equipo real",
};

const enlace = (x: Encontrado): Enlace => ({ texto: x.titulo, href: x.href, detalle: NOMBRE_TIPO_DOC[x.tipo] });
const recorte = (s: string, n = 220) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n))}…`);

/** Monta la respuesta sin enlaces repetidos entre bloques (gana el primero) y sin bloques vacíos. */
const respuesta = (r: Partial<Respuesta> & Pick<Respuesta, "tipo" | "texto">): Respuesta => {
  const vistos = new Set<string>();
  const bloques = (r.bloques ?? [])
    .map((b) => ({ ...b, enlaces: b.enlaces.filter((e) => !vistos.has(e.href) && vistos.add(e.href)) }))
    .filter((b) => b.enlaces.length);
  return { datosUsados: [], limites: [], origen: "reglas", ...r, bloques };
};

const describirEjercicio = (e: Ejercicio) =>
  `${NOMBRE_NIVEL[e.nivel]} · ${e.participantes.minCampo === 1 && !e.participantes.minPorteros ? "solo" : `${e.participantes.minCampo} de campo${e.participantes.minPorteros ? ` + ${e.participantes.minPorteros} portero` : ""}`} · ${e.material.map((m) => NOMBRE_MATERIAL[m].toLowerCase()).join(", ") || "sin material"} · ${recursosVisuales(e, videosDeEjercicio(e.id))}${comparacionesDe(e.id).length ? " · con «así sí, así no»" : ""}`;

const SUGERENCIAS_INICIALES = [
  "¿Cómo puedo mejorar mi primer toque?",
  "Soy pívot y quiero aprender a jugar de espaldas",
  "¿Qué puedo entrenar solo durante 30 minutos?",
  "¿Qué diferencia hay entre cobertura y temporización?",
  "Muéstrame una jugada para aprender el tercer hombre",
  "¿Qué debo estudiar después?",
];
export { SUGERENCIAS_INICIALES };

// ───────── Respuestas ─────────

function seguridad(): Respuesta {
  return respuesta({
    tipo: "seguridad",
    texto: [
      "No puedo valorar un dolor ni una lesión, y no te voy a proponer entrenar con dolor.",
      "Si el dolor es agudo, hay hinchazón, inestabilidad, mareo o empeora, para y consulta a un profesional sanitario. Con una molestia leve, apúntala en tu perfil: la app quitará los ejercicios que cargan esa zona.",
    ],
    bloques: [{ titulo: "Te puede servir", enlaces: [{ texto: "Anotar molestias en tu perfil", href: "/perfil" }, { texto: "Recuperación: rutinas suaves", href: "/recuperacion" }] }],
    limites: ["El asistente no diagnostica ni sustituye a un profesional sanitario."],
  });
}

function explicar(consulta: string): Respuesta | null {
  const [mejor, ...resto] = buscarEnCatalogo(consulta, ["concepto", "leccion", "competencia", "jugada"]);
  if (!mejor) return null;
  const relevantes = (tipos: TipoDoc[], n: number) => {
    const r = buscarEnCatalogo(consulta, tipos);
    return r.filter((x) => x.puntos >= (r[0]?.puntos ?? 0) * 0.5).slice(0, n);
  };
  const relacionados = [...relevantes(["jugada", "situacion"], 2), ...relevantes(["ejercicio"], 3)].filter((x) => x.id !== mejor.id);
  const casos = relevantes(["caso"], 2);
  // Una organización defensiva se explica desde los dos lados (lote 78): si se pregunta cómo atacarla, eso primero.
  const defensa = mejor.id.startsWith("defensa-") ? FICHAS_DEFENSIVAS.find((f) => `defensa-${f.id}` === mejor.id) : undefined;
  const quiereAtacarla = /atac|superar|vencer|romper|contrarrest|(uso|usar|jugar|juego) contra|contra (una|la|el) /.test(normalizar(consulta));
  const texto = defensa
    ? [
        `${defensa.nombre}: ${defensa.resumen}`,
        quiereAtacarla ? `Cómo atacarla: ${defensa.comoAtacarla.join(" ")}` : `Organización: ${defensa.organizacion}`,
        `Si el rival cambia: ${defensa.adaptacion[0]}`,
      ]
    : [`${mejor.titulo}: ${recorte(mejor.resumen)}`];
  // Se pregunta cómo defender una jugada de ataque (lote 87): se dice y se añaden las lecciones de defensa.
  const defenderAtaque = /defien|defend|parar|frenar/.test(normalizar(consulta)) && mejor.tipo === "jugada" && FICHAS_TACTICAS[mejor.id]?.tipo !== "defensa";
  const deDefensa = defenderAtaque ? buscarEnCatalogo(`defensa ${consulta}`, ["leccion"]).slice(0, 2) : [];
  if (defenderAtaque) texto.unshift("La app no tiene todavía una jugada de cómo defender esto. Esta muestra cómo se ataca: entenderla es el primer paso para defenderla.");
  return respuesta({
    tipo: "explicacion",
    texto,
    bloques: [
      { titulo: "Para entenderlo", enlaces: [enlace(mejor), ...resto.filter((x) => x.tipo !== mejor.tipo || x.puntos >= mejor.puntos * 0.6).slice(0, 2).map(enlace)] },
      ...(relacionados.length ? [{ titulo: "Para verlo y practicarlo", enlaces: relacionados.map(enlace) }] : []),
      ...(deDefensa.length ? [{ titulo: "Para defenderlo", enlaces: deDefensa.map(enlace) }] : []),
      ...(casos.length ? [{ titulo: "En equipos reales", enlaces: casos.map(enlace) }] : []),
    ],
  });
}

function comparar(consulta: string): Respuesta | null {
  const n = normalizar(consulta);
  const m = n.match(/entre (.+?) y (.+?)[?.!]*$/) ?? n.match(/(.+?) (?:o|vs|versus) (.+?)[?.!]*$/);
  if (!m) return null;
  // «entre defensa individual y zonal»: la segunda parte hereda el sustantivo de la primera (lote 78).
  const [kw1, kw2] = [palabrasClave(m[1]), palabrasClave(m[2])];
  const segunda = kw2.length === 1 && kw1.length >= 2 ? `${kw1[0]} ${m[2]}` : m[2];
  const primera = buscarEnCatalogo(m[1], ["concepto", "leccion", "competencia"])[0];
  const partes = [primera, buscarEnCatalogo(segunda, ["concepto", "leccion", "competencia"]).find((x) => x.id !== primera?.id)];
  const ps = partes.filter((p): p is Encontrado => p !== undefined);
  if (ps.length < 2 || ps[0].id === ps[1].id) return null;
  return respuesta({
    tipo: "comparacion",
    texto: ps.map((p) => `${p.titulo}: ${recorte(p.resumen, 180)}`),
    bloques: [{ titulo: "Compáralos con calma", enlaces: ps.map(enlace) }],
    limites: ["La comparación junta las dos definiciones del catálogo; no es una explicación redactada para tu caso."],
  });
}

/** Los sistemas se nombran por sus cifras: «3-1», «4-0», «2-2» llevan a su jugada aunque la consulta diga más cosas. */
const SISTEMAS: Record<string, string> = { "3-1": "sistema-31", "4-0": "rotacion-40", "2-2": "sistema-22" };

function jugadas(consulta: string): Respuesta | null {
  const q = normalizar(consulta);
  const sistema = Object.entries(SISTEMAS).find(([k]) => q.includes(k))?.[1];
  let hallado = buscarEnCatalogo(consulta, ["jugada", "situacion"]);
  if (sistema) {
    const doc = buscarEnCatalogo(ESCENAS.find((e) => e.id === sistema)!.titulo, ["jugada"]).find((x) => x.id === sistema)!;
    hallado = [doc, ...hallado.filter((x) => x.id !== sistema)];
  }
  if (!hallado.length) return null;
  const jug = hallado.filter((x) => x.tipo === "jugada").slice(0, 3);
  const sit = hallado.filter((x) => x.tipo === "situacion").slice(0, 3);
  const primera = jug[0] ?? sit[0];
  const ficha = jug[0] ? FICHAS_TACTICAS[jug[0].id] : undefined;
  // Se pregunta cómo defender algo y la jugada que hay es de ataque: se dice, y se añaden las lecciones de defensa.
  const defenderAtaque = /defien|defend|defensa|parar|frenar/.test(q) && ficha !== undefined && ficha.tipo !== "defensa";
  // Si es un sistema, su ficha ya dice cómo defenderlo (lote 87).
  const comoDefenderlo = defenderAtaque ? ficha?.sistema?.comoDefenderlo : undefined;
  const defensa = defenderAtaque ? buscarEnCatalogo(`defensa ${consulta}`, ["leccion"]).slice(0, 2) : [];
  return respuesta({
    tipo: "jugada",
    texto: [
      ...(comoDefenderlo ? [`Para defenderlo: ${comoDefenderlo.join(" ")}`] : defenderAtaque ? ["La app no tiene todavía una jugada de cómo defender esto. Esta muestra cómo se ataca: entenderla es el primer paso para defenderla."] : []),
      `${primera.titulo}: ${recorte(primera.resumen)}`,
      ...(ficha ? [`En qué fijarte: ${ficha.claves.slice(0, 2).join(" ")}`] : []),
    ],
    bloques: [
      ...(jug.length ? [{ titulo: "Verlo en la cancha", enlaces: jug.map(enlace) }] : []),
      ...(sit.length ? [{ titulo: "Decidir tú", enlaces: sit.map(enlace) }] : []),
      ...(defenderAtaque && jug[0] && defensasDeJugada(jug[0].id).length
        ? [{ titulo: "La defensa, explicada", enlaces: defensasDeJugada(jug[0].id).map((f) => ({ texto: f.nombre, href: enlaceDefensa(f.id), detalle: "Organización defensiva" })) }]
        : []),
      ...(defensa.length ? [{ titulo: "Para defenderlo", enlaces: defensa.map(enlace) }] : []),
      ...(ficha?.ejercicios.length
        ? [{ titulo: "Practicarlo", enlaces: ficha.ejercicios.flatMap((id) => EJERCICIOS.filter((e) => e.id === id)).slice(0, 3).map((e) => ({ texto: e.titulo, href: `/biblioteca/${e.id}`, detalle: describirEjercicio(e) })) }]
        : []),
    ],
    limites: ["Las jugadas son las que ya están dibujadas y comprobadas en la app: no se inventan movimientos nuevos."],
  });
}

/** Ejercicios posibles para la consulta, con las restricciones del perfil y de la consulta. */
const GENERICAS_LECCION = new Set(["jugar", "juego", "hacer", "hago", "antes", "despues", "mejorar", "mejoro", "ejercicio", "ejercicios", "entrenar", "practicar", "trabajar"]);

function ejercicios(consulta: string, ctx: ContextoAsistente): Respuesta {
  const datosUsados: string[] = [];
  const limites: string[] = [];
  const pedido = participantesDeConsulta(consulta);
  const participantes = pedido ?? ctx.perfil?.participantesHabituales;
  if (pedido) datosUsados.push(`Personas que has dicho: ${pedido.total}${pedido.porteros ? ", con portero" : ""}.`);
  else if (participantes) datosUsados.push(`Tus compañeros habituales del perfil: ${participantes.total}${participantes.porteros ? `, ${participantes.porteros} portero` : ""}.`);
  else limites.push("No sé con cuántas personas entrenas: dilo (p. ej. «solo» o «dos personas») o complétalo en tu perfil.");

  const fatiga = motorDeReglas.sugerir({ perfil: ctx.perfil, plan: ctx.plan, registros: [...ctx.registros], hoy: ctx.hoy }).find((s) => s.id === "fatiga-alta");
  const modo: Modo = fatiga ? "recuperacion" : "normal";
  if (fatiga) datosUsados.push(`${fatiga.motivo} Solo te propongo trabajo suave.`);

  let posibles: Ejercicio[];
  if (ctx.perfil) {
    const r = ejerciciosDisponibles(ctx.perfil, repartoSeguro(participantes ?? ctx.perfil.participantesHabituales), modo);
    posibles = r.disponibles;
    datosUsados.push(`Tu nivel (${NOMBRE_NIVEL[ctx.perfil.nivel].toLowerCase()}) y tu material del perfil.`);
    if (r.quitadosPorMolestia) datosUsados.push(`He quitado ${r.quitadosPorMolestia} ejercicios que cargan zonas con molestias de tu perfil.`);
    if (ctx.perfil.menorDeEdad) datosUsados.push("Eres menor de edad: nada de fuerza de intensidad alta.");
  } else {
    posibles = EJERCICIOS.filter((e) => !participantes || encaja(e.participantes, repartoSeguro(participantes))).filter((e) => modo !== "recuperacion" || e.intensidad === "baja");
    limites.push("Sin perfil no sé tu nivel, tu material ni tus molestias: mira el nivel y el material de cada ejercicio antes de hacerlo.");
  }
  const ids = new Set(posibles.map((e) => e.id));
  const pos = (posicionDe(consulta) ?? ctx.perfil?.posicion) as Posicion | undefined;
  const orden = { iniciacion: 0, intermedio: 1, avanzado: 2 } as const;
  const encontrados = buscarEnCatalogo(consulta, ["ejercicio"]);
  // Solo los que de verdad tratan de lo pedido: al menos la mitad de la relevancia del mejor.
  // Si se pregunta por el portero, solo trabajo de portero (los que piden portero o tienen tema de portero).
  const dePortero = (id: string) => {
    const e = EJERCICIOS.find((x) => x.id === id)!;
    return e.participantes.minPorteros > 0 || e.temas.some((t) => t.startsWith("por-"));
  };
  const pidePortero = palabrasClave(consulta).includes("portero");
  // Y al revés: a un jugador de campo no se le proponen ejercicios cuyo tema principal es del portero.
  const soloPortero = (id: string) => EJERCICIOS.find((x) => x.id === id)!.temas[0].startsWith("por-");
  const esPortero = pidePortero || pos === "portero";
  let hallados = encontrados.filter(
    (x) => ids.has(x.id) && x.puntos >= (encontrados[0]?.puntos ?? 0) * 0.5 && (pidePortero ? dePortero(x.id) : esPortero || !soloPortero(x.id)),
  );
  // Sin tema claro en la consulta: los posibles, de su posición si la hay, de menos a más nivel.
  if (!hallados.length && !palabrasClave(consulta).some((p) => !/^\d/.test(p) && p !== "portero")) {
    hallados = posibles
      .filter((e) => !pos || e.posiciones.length === 0 || e.posiciones.includes(pos))
      .sort((a, b) => orden[a.nivel] - orden[b.nivel])
      .map((e) => ({ tipo: "ejercicio" as const, id: e.id, titulo: e.titulo, href: `/biblioteca/${e.id}`, resumen: e.objetivo, puntos: 1 }));
  }
  const lista = hallados.slice(0, 5).map((x) => EJERCICIOS.find((e) => e.id === x.id)!);
  if (!lista.length) {
    // Con fatiga alta no se enseñan los ejercicios intensos que no caben: se remite a recuperar.
    if (fatiga) {
      return respuesta({
        tipo: "carga",
        texto: ["Con tu fatiga reciente no hay ejercicios suaves de eso. Hoy mejor recuperar y dejarlo para otro día."],
        bloques: [{ titulo: "Para hoy", enlaces: [{ texto: "Rutinas de recuperación", href: "/recuperacion" }] }],
        datosUsados,
        limites,
      });
    }
    const sinFiltro = buscarEnCatalogo(consulta, ["ejercicio"]).slice(0, 3);
    return respuesta({
      tipo: "sin-resultados",
      texto: [
        sinFiltro.length
          ? "Hay ejercicios de eso, pero ninguno se puede hacer con lo que me has dicho (personas, material, nivel o molestias)."
          : "No he encontrado ejercicios de eso en la biblioteca.",
      ],
      bloques: sinFiltro.length ? [{ titulo: "Necesitan algo más (míralo en la ficha)", enlaces: sinFiltro.map(enlace) }] : [],
      datosUsados,
      limites: [...limites, "No invento ejercicios: solo propongo los de la biblioteca."],
    });
  }
  // Lote 92: verbos genéricos («jugar», «hacer») no bastan para enlazar una lección («movilidad antes de jugar» → pívot).
  const temaConsulta = palabrasClave(consulta).filter((p) => !GENERICAS_LECCION.has(p)).join(" ");
  const candidata = temaConsulta ? buscarEnCatalogo(temaConsulta, ["leccion", "concepto"])[0] : undefined;
  // Y su título tiene que compartir alguna palabra de la pregunta: «potencia de salto» no es la defensa zonal (lote 96).
  const enTitulo = candidata ? palabrasClave(candidata.titulo).flatMap(formas) : [];
  // «Portero» solo cuenta si no hay otra palabra: «caídas del portero» no es «el ángulo del portero».
  const temas = temaConsulta.split(" ").filter((p, _, todas) => p !== "portero" || todas.length === 1);
  const relacionada = candidata && temas.some((p) => formas(p).some((f) => enTitulo.includes(f))) ? candidata : undefined;
  return respuesta({
    tipo: "ejercicios",
    texto: [
      `${lista.length === 1 ? "Este ejercicio encaja" : `Estos ${lista.length} ejercicios encajan`} con lo que pides${fatiga ? ", todos suaves" : ""}.`,
      // Lote 96: idea, por dónde empezar, errores y cómo comprobarlo (`asistente-ampliado.ts`).
      ...guiaDeEjercicios(lista, relacionada?.resumen),
    ],
    bloques: [
      { titulo: "Ejercicios posibles", enlaces: lista.map((e) => ({ texto: e.titulo, href: `/biblioteca/${e.id}`, detalle: describirEjercicio(e) })) },
      ...(relacionada ? [{ titulo: "Antes, entiéndelo", enlaces: [enlace(relacionada)] }] : []),
    ],
    datosUsados,
    limites,
  });
}

function posicionDe(consulta: string): Posicion | undefined {
  const m = normalizar(consulta).match(RE.posicion);
  return m ? POSICIONES[m[2]] : undefined;
}

function sesion(consulta: string, ctx: ContextoAsistente): Respuesta {
  const fundamento = fundamentoDeConsulta(consulta);
  const minutos = minutosDeConsulta(consulta);
  const enlaceEntrenar: Enlace = { texto: fundamento ? `Preparar la sesión de ${FUNDAMENTOS.find((f) => f.id === fundamento)!.nombre.toLowerCase()} en Entrenar` : "Preparar la sesión en Entrenar", href: fundamento ? `/entrenar?fundamento=${fundamento}` : "/entrenar" };
  if (!ctx.perfil) {
    return respuesta({
      tipo: "sesion",
      texto: ["Para armar una sesión segura necesito tu perfil: nivel, material, molestias y con quién entrenas. Sin él te enseño ejercicios, pero no una sesión."],
      bloques: [{ titulo: "Siguiente paso", enlaces: [{ texto: "Completar el perfil", href: "/perfil" }, enlaceEntrenar] }],
      limites: ["Sin perfil no se pueden aplicar las reglas de seguridad del planificador."],
    });
  }
  const participantes = participantesDeConsulta(consulta) ?? ctx.perfil.participantesHabituales;
  const fatiga = motorDeReglas.sugerir({ perfil: ctx.perfil, plan: ctx.plan, registros: [...ctx.registros], hoy: ctx.hoy }).find((s) => s.id === "fatiga-alta");
  const s = construirSesion({
    perfil: { ...ctx.perfil, minutosPorSesion: minutos ?? ctx.perfil.minutosPorSesion },
    focos: ["tecnica"],
    participantes,
    modo: fatiga ? "recuperacion" : "normal",
    fecha: ctx.hoy,
    fundamento,
  });
  return respuesta({
    tipo: "sesion",
    texto: [`Una sesión de unos ${s.minutos} minutos${fundamento ? ` centrada en ${FUNDAMENTOS.find((f) => f.id === fundamento)!.nombre.toLowerCase()}` : ""}, hecha con el planificador de la app: respeta tu nivel, material, molestias y personas.`, ...s.avisos],
    bloques: [
      { titulo: "La sesión, en orden", enlaces: s.ejercicios.map((x) => ({ texto: x.ejercicio.titulo, href: `/biblioteca/${x.ejercicio.id}`, detalle: `${x.series} ${x.series === 1 ? "serie" : "series"}` })) },
      { titulo: "Para hacerla con cronómetro y registrarla", enlaces: [enlaceEntrenar] },
    ],
    datosUsados: [
      `${participantes.total} ${participantes.total === 1 ? "persona" : "personas"}${participantes.porteros ? `, ${participantes.porteros} portero` : ""}.`,
      ...(minutos ? [`Los ${minutos} minutos que has pedido.`] : [`Tus ${ctx.perfil.minutosPorSesion} minutos habituales del perfil.`]),
      ...(fatiga ? [`${fatiga.motivo} Por eso la sesión es de recuperación.`] : []),
    ],
    limites: ["Esta sesión no se guarda: para hacerla y registrarla, ábrela en Entrenar."],
  });
}

function siguiente(ctx: ContextoAsistente): Respuesta {
  const evidencias = evaluarCompetencias({ aprendizaje: ctx.aprendizaje, registros: ctx.registros, evaluaciones: ctx.evaluaciones, hoy: ctx.hoy });
  const pos = ctx.perfil?.posicion;
  const s = porDondeSeguir(evidencias, pos);
  const ruta = RUTAS_APRENDIZAJE.find((r) => r.posicion === pos);
  return respuesta({
    tipo: "ruta",
    texto: s.map((x, i) => `${i + 1}. ${NOMBRE_SUGERENCIA[x.tipo]}: ${x.competencia.nombre}. ${x.motivo}`),
    bloques: [
      { titulo: "Por dónde seguir", enlaces: s.flatMap((x) => (x.accion ? [{ texto: x.accion.texto, href: x.accion.href, detalle: x.competencia.nombre }] : [])) },
      ...(ruta ? [{ titulo: "Tu ruta", enlaces: [{ texto: `Ruta: ${ruta.titulo}`, href: `/rutas#ruta-${ruta.id}` }] }] : []),
    ],
    datosUsados: [
      ctx.aprendizaje?.lecciones.length ? `Tus respuestas a ${ctx.aprendizaje.lecciones.length} lecciones.` : "Todavía no has respondido lecciones.",
      ctx.registros.length ? `Tus ${ctx.registros.length} sesiones registradas.` : "Todavía no hay sesiones registradas.",
      pos ? `Tu posición del perfil: ${NOMBRE_POSICION[pos].toLowerCase()}.` : "Sin posición en el perfil: competencias comunes.",
    ],
    limites: ["Es un orden orientativo de la app, no un plan de un entrenador. Responder bien no demuestra que domines una destreza."],
  });
}

function porQue(ctx: ContextoAsistente): Respuesta {
  const r = siguiente(ctx);
  const carga = motorDeReglas.sugerir({ perfil: ctx.perfil, plan: ctx.plan, registros: [...ctx.registros], hoy: ctx.hoy });
  return respuesta({
    ...r,
    tipo: "recomendacion",
    texto: [
      "No guardo la conversación, así que te explico las recomendaciones que la app hace ahora y con qué datos:",
      ...r.texto,
      ...carga.map((c) => `${c.titulo}: ${c.motivo}`),
    ],
  });
}

function evaluacion(ctx: ContextoAsistente): Respuesta {
  const { modulos, proxima } = informeEvaluacion({ perfil: ctx.perfil, aprendizaje: ctx.aprendizaje, registros: ctx.registros, evaluaciones: ctx.evaluaciones, hoy: ctx.hoy });
  return respuesta({
    tipo: "evaluacion",
    texto: [
      "La app separa lo que sabe de ti por tipo de dato:",
      ...modulos.map((m) => `${m.nombre}: ${NOMBRE_TIPO_DATO[m.tipo].toLowerCase()}.`),
      proxima,
    ],
    bloques: [{ titulo: "Verlo entero", enlaces: [{ texto: "Evaluación por módulos", href: "/evaluacion" }] }],
    limites: ["Ningún resultado de la app certifica tu nivel: acertar preguntas no demuestra la destreza, y una medición sola no demuestra progreso."],
  });
}

function partido(consulta: string): Respuesta {
  if (RE.despues.test(normalizar(consulta))) {
    return respuesta({
      tipo: "partido",
      texto: ["La app todavía no registra partidos, así que no puedo analizar el tuyo. Sí puedes registrar cómo terminaste (esfuerzo y fatiga) y recuperarte con prudencia."],
      bloques: [{ titulo: "Después de jugar", enlaces: [{ texto: "Recuperación", href: "/recuperacion" }, { texto: "Mente y Flow: después de jugar", href: "/mente" }] }],
      limites: ["Analizar un partido necesitaría registrarlo; esa función no existe todavía."],
    });
  }
  return respuesta({
    tipo: "partido",
    texto: ["Para preparar un partido: un calentamiento con balón y cambios de dirección, y unos minutos de preparación mental. Repasa también las reglas que deciden partidos."],
    bloques: [
      { titulo: "Antes de jugar", enlaces: [{ texto: "Calentamiento", href: "/calentamiento" }, { texto: "Mente y Flow: prepararme", href: "/mente" }, { texto: "Lección: gestionar el final", href: "/lecciones/gestionar-el-final" }] },
    ],
  });
}

function carga(ctx: ContextoAsistente): Respuesta {
  const sug = motorDeReglas.sugerir({ perfil: ctx.perfil, plan: ctx.plan, registros: [...ctx.registros], hoy: ctx.hoy });
  return respuesta({
    tipo: "carga",
    texto: sug.length
      ? sug.map((s) => `${s.titulo}. ${s.motivo}`)
      : [ctx.registros.length ? "Con tus últimas sesiones no veo motivos para cambiar la carga. Si notas cansancio, baja el volumen antes que la técnica." : "Todavía no hay sesiones registradas: registra el esfuerzo y la fatiga al terminar para poder orientarte."],
    bloques: [{ titulo: "Recuperar", enlaces: [{ texto: "Rutinas de recuperación", href: "/recuperacion" }, { texto: "Entrenar en modo recuperación", href: "/entrenar" }] }],
    datosUsados: ctx.registros.length ? [`Tus ${ctx.registros.length} sesiones registradas (esfuerzo y fatiga).`] : [],
    limites: ["La relación entre esfuerzo y fatiga es solo moderada: escucha también cómo te encuentras. Ante dolor, para."],
  });
}

function posicion(consulta: string, ctx: ContextoAsistente): Respuesta {
  const pos = posicionDe(consulta)!;
  const ruta = RUTAS_APRENDIZAJE.find((r) => r.posicion === pos)!;
  const practica = practicaDeRuta(ruta);
  const resto = normalizar(consulta).replace(RE.posicion, "");
  const extra = palabrasClave(resto).length ? buscarEnCatalogo(resto, ["leccion", "jugada", "ejercicio"]).slice(0, 3) : [];
  return respuesta({
    tipo: "ruta",
    texto: [`Para ${pos === "ala" ? "un ala" : pos === "cierre" ? "un cierre" : pos === "pivot" ? "un pívot" : "un portero"}: ${ruta.descripcion}`],
    bloques: [
      ...(extra.length ? [{ titulo: "Sobre lo que preguntas", enlaces: extra.map(enlace) }] : []),
      { titulo: "Tu ruta", enlaces: [{ texto: `Ruta: ${ruta.titulo} (${ruta.lecciones.length} lecciones)`, href: `/rutas#ruta-${ruta.id}` }] },
      { titulo: "La posición, explicada", enlaces: [{ texto: "Portero, cierre, alas y pívot", href: "/conceptos#posiciones" }] },
      {
        titulo: "Lo clave de la posición, en la pista",
        enlaces: practica.flatMap((p) => (p.practicar ? [{ texto: p.practicar.texto, href: p.practicar.href, detalle: p.competencia }] : [])),
      },
    ],
    datosUsados: ctx.perfil?.posicion && ctx.perfil.posicion !== pos ? [`En tu perfil figuras como ${NOMBRE_POSICION[ctx.perfil.posicion].toLowerCase()}; te respondo para la posición que has dicho.`] : [],
  });
}

/**
 * Casos de equipos reales (lote T9): si la consulta nombra un equipo, sus casos; si el equipo no tiene casos, se dice
 * y se ofrecen los que hay. Lo documentado y lo interpretado se distinguen en el propio texto.
 */
function casosReales(consulta: string): Respuesta | null {
  const equipos = equiposMencionados(consulta);
  if (!equipos.length) {
    // Sin equipo nombrado, solo si se piden ejemplos reales («ejemplos reales», «en el Mundial», «qué equipos…»).
    // «Mi equipo…» no pide casos reales: solo «ejemplos reales», «grandes equipos», «selección», «Mundial»… (lote 87).
    if (!/\breal(es)?\b|grandes equipos|que equipos|seleccion|mundial|champions|\beuro\b|\bcasos?\b/.test(normalizar(consulta))) return null;
    const ids = buscarEnCatalogo(consulta, ["caso"]).map((x) => x.id);
    return ids.length ? respuestaDeCasos(ids.map((id) => CASOS_TACTICOS.find((c) => c.id === id)!)) : null;
  }
  const conCasos = equipos.filter((e) => casosDeEquipo(e).length > 0);
  if (!conCasos.length) {
    return respuesta({
      tipo: "explicacion",
      texto: [`La app no tiene casos documentados de ${equipos.join(" ni de ")}: prefiero no contarte nada que no esté respaldado por una fuente. Estos son los equipos con casos documentados por FIFA o UEFA.`],
      bloques: [
        {
          titulo: "Casos de equipos reales",
          enlaces: [
            ...CASOS_TACTICOS.slice(0, 8).map((c) => ({ texto: c.titulo, href: `/cancha?caso=${c.id}`, detalle: c.equipo })),
            { texto: `Ver los ${CASOS_TACTICOS.length} casos, filtrables por equipo`, href: "/cancha#equipos-reales" },
          ],
        },
      ],
      limites: ["Solo cuento lo que dicen las fuentes de cada caso."],
    });
  }
  const candidatos = conCasos.flatMap(casosDeEquipo);
  // Entre los casos del equipo, el que mejor encaja con el resto de la pregunta.
  const orden = buscarEnCatalogo(consulta, ["caso"]).map((x) => x.id);
  return respuestaDeCasos([...new Set([...orden.filter((id) => candidatos.some((c) => c.id === id)).map((id) => candidatos.find((c) => c.id === id)!), ...candidatos])]);
}

/** El primer caso explicado (hecho con su fuente, análisis y principio) y los demás enlazados. */
function respuestaDeCasos(casos: readonly CasoTactico[]): Respuesta {
  const c = casos[0];
  const hecho = c.queSucedio.find((a) => a.tipo === "hecho");
  const fuente = c.fuentes.map((f) => FUENTES[f]?.organizacion).filter(Boolean)[0];
  return respuesta({
    tipo: "explicacion",
    texto: [
      `${c.titulo} (${[c.competicion, c.temporada].filter(Boolean).join(", ")}).`,
      ...(hecho ? [`Hecho documentado${fuente ? ` (${fuente})` : ""}: ${hecho.texto}`] : []),
      ...c.porQue.slice(0, 1).map((a) => `Análisis: ${a.texto}`),
      ...(c.comoContrarrestarlo ?? []).slice(0, 1).map((a) => `Desde el otro lado (análisis): ${a.texto}`),
      `Principio: ${c.principio}`,
    ],
    bloques: [
      { titulo: "Casos de equipos reales", enlaces: casos.slice(0, 4).map((x) => ({ texto: x.titulo, href: `/cancha?caso=${x.id}`, detalle: x.equipo })) },
      {
        titulo: "Para practicarlo",
        enlaces: [
          ...c.ejercicios.flatMap((id) => EJERCICIOS.filter((e) => e.id === id)).map((e) => ({ texto: e.titulo, href: `/biblioteca/${e.id}`, detalle: "Ejercicio" })),
          ...c.situaciones.flatMap((id) => SITUACIONES.filter((s) => s.id === id)).map((s) => ({ texto: s.titulo, href: enlaceSituacion(s.id), detalle: "Decide tú" })),
        ],
      },
    ],
    limites: [`Lo que no se puede concluir: ${c.limites}`],
  });
}

function sinResultados(): Respuesta {
  return respuesta({
    tipo: "sin-resultados",
    texto: ["No he encontrado nada sobre eso en Futsal Vision. Prueba con otras palabras o con una de estas preguntas."],
    bloques: [{ titulo: "Puedo ayudarte con", enlaces: [{ texto: "Biblioteca de ejercicios", href: "/biblioteca" }, { texto: "Lecciones", href: "/lecciones" }, { texto: "Cancha y táctica", href: "/cancha" }] }],
    limites: ["Respondo con el contenido de la app y reglas fijas: no soy un modelo de lenguaje y no invento respuestas."],
  });
}

/** Responde a una consulta con el catálogo real y los datos del usuario. Determinista y sin efectos. */
export function responder(consulta: string, ctx: ContextoAsistente): Respuesta {
  const q = normalizar(consulta.slice(0, 500)).trim();
  if (!q) return respuesta({ tipo: "ayuda", texto: ["Pregúntame por ejercicios, táctica, lecciones o qué estudiar después."], bloques: [] });
  if (RE.seguridad.test(q)) return seguridad();

  const notaDeporte = RE.otroDeporte.test(q)
    ? ["Futsal Vision es de fútbol sala: balón más pequeño y con menos bote, 5 contra 5, sin fueras de juego y con 4 segundos para sacar. Lo de otras modalidades no se traslada sin adaptarlo."]
    : [];
  const r = (() => {
    // Lote 92 (`asistente-ampliado.ts`): resultados que no tenemos, saludo, rombo, qué sistema elegir y el pívot.
    const ampliada = respuestaAmpliada(q);
    if (ampliada) return ampliada;
    if (RE.porQue.test(q)) return porQue(ctx);
    if (RE.siguiente.test(q)) return siguiente(ctx);
    if (RE.evaluacion.test(q)) return evaluacion(ctx);
    if (RE.partido.test(q)) return partido(q);
    if (RE.carga.test(q)) return carga(ctx);
    if (RE.posicion.test(q)) return posicion(q, ctx);
    const casos = casosReales(q);
    if (casos) return casos;
    if (RE.diferencia.test(q)) return comparar(q) ?? explicar(q);
    if (RE.sesion.test(q) && /\bsesion|rutina|\d+ ?min/.test(q)) return sesion(q, ctx);
    if (RE.jugada.test(q)) {
      // Si un concepto o una lección encajan mucho mejor que cualquier jugada, se explica (lote 78).
      const [c, j] = [buscarEnCatalogo(q, ["concepto", "leccion"])[0], buscarEnCatalogo(q, ["jugada"])[0]];
      // Al preguntar cómo defender algo, solo si el concepto es una ficha defensiva: si no, la rama de jugadas avisa y
      // añade las lecciones de defensa (lote 87, corrige una regresión del lote 78).
      const defiende = /defien|defend|defensa|parar|frenar/.test(q);
      if (c && (!j || c.puntos > j.puntos * 1.5) && (!defiende || c.id.startsWith("defensa-"))) return explicar(q) ?? jugadas(q);
      return jugadas(q) ?? explicar(q);
    }
    if (RE.explicar.test(q) && !RE.ejercicios.test(q)) return explicar(q) ?? jugadas(q);
    if (RE.ejercicios.test(q) || participantesDeConsulta(q)) return ejercicios(q, ctx);
    return explicar(q) ?? jugadas(q);
  })() ?? sinResultados();
  return notaDeporte.length ? { ...r, limites: [...notaDeporte, ...r.limites] } : r;
}
