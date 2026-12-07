import { LECCIONES } from "./lecciones";
import { NOMBRE_ESTADO_COMPETENCIA, competenciaPorId, evaluarCompetencias, type CampoMedible, type EstadoCompetencia } from "./competencias";
import { estadoDeLeccion, type ProgresoAprendizaje } from "./aprendizaje";
import { fechaCorta, sumarDias } from "./fechas";
import type { Evaluacion, Perfil, Posicion, RegistroSesion, Zona } from "./types";

/**
 * Evaluación modular del jugador (lote 41, piloto). Separa lo que la app sabe por tipo de dato y dice qué
 * mide cada parte y qué no puede medir:
 * - objetivo: respuestas a las preguntas de las lecciones;
 * - declarado: sesiones que la persona registra como hechas;
 * - autopercepción: lo que la persona cree que hace (en esta pantalla, sin guardarse);
 * - medido: las pruebas físicas registradas, con su protocolo;
 * - incompleto: lo que la app no guarda (p. ej. «Decide tú»).
 * Nunca deduce la condición física ni el dominio técnico de preguntas teóricas. No guarda nada nuevo.
 * Protocolos y periodicidad: práctica de campo [P]; los márgenes de error del cronometraje manual son una
 * estimación prudente [H].
 */

export type TipoDato = "objetivo" | "declarado" | "autopercepcion" | "medido" | "incompleto";

export const NOMBRE_TIPO_DATO: Record<TipoDato, string> = {
  objetivo: "Respuestas comprobables",
  declarado: "Práctica que registras",
  autopercepcion: "Lo que tú percibes",
  medido: "Medido con una prueba",
  incompleto: "Datos incompletos",
};

export interface Protocolo {
  campo: CampoMedible;
  nombre: string;
  unidad: string;
  mejor: "menos" | "mas";
  mide: string;
  noMide: string;
  material: string;
  pasos: string[];
  seguridad: string[];
  /** Diferencias por debajo de esta cifra pueden ser ruido de la medición [H]. */
  ruido: { valor: number; texto: string };
}

const CALENTAR = "Calienta al menos 10 minutos antes (movilidad, carrera suave y 2 o 3 aceleraciones progresivas).";
const PARAR = "Para si notas dolor, mareo o una molestia que cambia tu forma de moverte; repítela otro día.";
const MENORES = "Si eres menor de edad, hazla con un adulto que supervise, sin forzar al límite y priorizando la técnica.";

export const PROTOCOLOS: Record<CampoMedible, Protocolo> = {
  sprint10m: {
    campo: "sprint10m", nombre: "Sprint de 10 m", unidad: "s", mejor: "menos",
    mide: "La aceleración en los primeros metros, en línea recta y sin balón.",
    noMide: "La velocidad máxima, la capacidad de repetir esprints, la reacción a un estímulo del juego ni la velocidad con balón.",
    material: "Cinta métrica, dos conos y un cronómetro (mejor si cronometra otra persona).",
    pasos: [
      "Marca 10 m exactos con dos conos, siempre en la misma superficie.",
      "Sal parado desde medio metro detrás de la línea de salida: el tiempo empieza al primer movimiento.",
      "Corre a tope hasta pasar el segundo cono, sin frenar antes.",
      "Haz 2 intentos con 2 o 3 minutos de descanso y anota el mejor.",
    ],
    seguridad: [CALENTAR, "No la hagas con molestias en isquiotibiales, rodilla o tobillo, ni en suelo mojado.", PARAR, MENORES],
    ruido: { valor: 0.2, texto: "Con cronómetro manual, diferencias de menos de 0,2 s pueden deberse al cronometraje." },
  },
  zigzagBalon: {
    campo: "zigzagBalon", nombre: "Zigzag con balón", unidad: "s", mejor: "menos",
    mide: "La conducción con cambios de dirección por un recorrido fijo de conos.",
    noMide: "El regate ante un rival, la decisión de cuándo regatear ni la protección del balón.",
    material: "Balón, 5 o 6 conos y un cronómetro.",
    pasos: [
      "Coloca los conos siempre a la misma distancia (anótala, p. ej. 2 m entre conos) y en la misma superficie.",
      "Conduce rodeando cada cono y vuelve a la salida; el tiempo para al cruzar la línea con el balón controlado.",
      "Si derribas un cono o pierdes el balón, el intento no cuenta.",
      "Haz 2 intentos con 2 minutos de descanso y anota el mejor.",
    ],
    seguridad: [CALENTAR, "Cuidado con los tobillos en los giros: calzado de sala y suelo seco.", PARAR, MENORES],
    ruido: { valor: 0.3, texto: "Con cronómetro manual y un recorrido corto, diferencias de menos de 0,3 s pueden ser ruido." },
  },
  saltoVertical: {
    campo: "saltoVertical", nombre: "Salto vertical", unidad: "cm", mejor: "mas",
    mide: "La potencia del salto con contramovimiento, si se mide siempre igual.",
    noMide: "El salto en el partido, la fuerza máxima ni la capacidad de repetir saltos.",
    material: "Una pared lisa, tiza o cinta adhesiva y una cinta métrica.",
    pasos: [
      "De lado a la pared, estira el brazo y marca tu alcance de pie.",
      "Sin dar pasos, flexiona y salta tocando la pared lo más alto que puedas.",
      "La diferencia entre las dos marcas, en centímetros, es el resultado.",
      "Haz 3 intentos con 1 minuto de descanso y anota el mejor.",
    ],
    seguridad: [CALENTAR, "Aterriza con los dos pies y las rodillas alineadas, sin que se vayan hacia dentro.", "No la hagas con molestias en rodilla o tobillo.", PARAR, MENORES],
    ruido: { valor: 2, texto: "Con marcas a mano, diferencias de menos de 2 cm pueden ser ruido." },
  },
  toques: {
    campo: "toques", nombre: "Toques seguidos", unidad: "toques", mejor: "mas",
    mide: "El dominio del balón en el aire con toques seguidos.",
    noMide: "El control orientado bajo presión, el primer toque en el partido ni el pase.",
    material: "Un balón y un espacio libre de obstáculos.",
    pasos: [
      "Levanta el balón como quieras y cuenta los toques hasta que caiga al suelo.",
      "Vale cualquier superficie menos brazos y manos.",
      "Haz 3 intentos y anota el mejor.",
    ],
    seguridad: ["Despeja el espacio alrededor para no tropezar.", PARAR],
    ruido: { valor: 5, texto: "Es una prueba muy variable: un intento afortunado cambia mucho el número." },
  },
};

/** Zonas que carga cada prueba: con una molestia en ellas, la prueba no se recomienda ese día [P]. */
export const ZONAS_PRUEBA: Record<CampoMedible, Zona[]> = {
  sprint10m: ["tobillo", "rodilla", "cadera", "ingle"],
  zigzagBalon: ["tobillo", "rodilla", "ingle"],
  saltoVertical: ["tobillo", "rodilla", "cadera", "espalda"],
  toques: [],
};

const NOMBRE_ZONA_MOLESTIA: Record<Zona, string> = {
  tobillo: "el tobillo", rodilla: "la rodilla", cadera: "la cadera", ingle: "la ingle", espalda: "la espalda", hombro: "el hombro", muneca: "la muñeca",
};

/** Adaptación para quien empieza: hace la prueba más segura o más repetible sin cambiar lo que mide [P]. */
const INICIACION: Record<CampoMedible, string> = {
  sprint10m: "Si empiezas, haz antes 2 o 3 carreras al 70 u 80 % para aprender la salida.",
  zigzagBalon: "Si empiezas, separa los conos 3 m y anota esa distancia: compara siempre con la misma.",
  saltoVertical: "Si empiezas, practica antes 3 o 4 aterrizajes suaves desde un salto pequeño.",
  toques: "Si empiezas, puedes dejar que el balón bote una vez entre toques; anótalo así y compara siempre igual.",
};

export interface ProtocoloParaTi {
  /** Con una molestia en una zona que carga la prueba, mejor no hacerla hoy. */
  recomendada: boolean;
  /** Avisos y adaptaciones según el perfil, de más a menos importante. */
  avisos: string[];
}

/** Lo que cambia de una prueba para esta persona: molestias registradas, edad y nivel. Sin perfil, nada. */
export function protocoloParaPerfil(p: Protocolo, perfil: Pick<Perfil, "molestias" | "menorDeEdad" | "nivel"> | null): ProtocoloParaTi {
  if (!perfil) return { recomendada: true, avisos: [] };
  const avisos: string[] = [];
  const zonas = ZONAS_PRUEBA[p.campo].filter((z) => perfil.molestias.includes(z));
  if (zonas.length) {
    avisos.push(
      `Tienes registrada una molestia en ${zonas.map((z) => NOMBRE_ZONA_MOLESTIA[z]).join(" y ")}, que esta prueba carga: no la hagas hasta que pase. Si no mejora, consulta a un profesional sanitario.`,
    );
  }
  if (perfil.menorDeEdad) avisos.push("Eres menor de edad: hazla con un adulto que supervise y sin forzar al límite.");
  if (perfil.nivel === "iniciacion") avisos.push(INICIACION[p.campo]);
  return { recomendada: zonas.length === 0, avisos };
}

export type Percepcion = "no-todavia" | "a-veces" | "con-seguridad";

export const NOMBRE_PERCEPCION: Record<Percepcion, string> = {
  "no-todavia": "Todavía no",
  "a-veces": "A veces",
  "con-seguridad": "Con seguridad",
};

export interface ItemAutoevaluacion {
  id: string;
  texto: string;
  competenciaId: string;
}

const CAMPO: ItemAutoevaluacion[] = [
  { id: "pase-dos-piernas", texto: "Paso tenso y a ras de suelo con las dos piernas a unos 10 metros.", competenciaId: "tec-pase" },
  { id: "mirar-antes", texto: "Miro alrededor antes de recibir y oriento el primer toque.", competenciaId: "tec-recepcion" },
  { id: "suela", texto: "Controlo y protejo el balón con la planta cuando me presionan.", competenciaId: "tec-control" },
  { id: "regatear-cuando", texto: "Sé cuándo regatear y cuándo pasar.", competenciaId: "tec-regate" },
  { id: "remate-primeras", texto: "Remato de primeras mirando antes dónde está el portero.", competenciaId: "tec-finalizacion" },
  { id: "defender-1v1", texto: "Defiendo un 1 contra 1 sin lanzarme y orientando al rival hacia fuera.", competenciaId: "def-contencion" },
  { id: "cubrir", texto: "Cuando un compañero presiona, me coloco para cubrirle.", competenciaId: "def-coberturas" },
];

const PORTERO: ItemAutoevaluacion[] = [
  { id: "arco", texto: "Me muevo en arco entre el balón y el centro de la portería.", competenciaId: "por-posicionamiento" },
  { id: "blocaje-raso", texto: "Atrapo un tiro raso sin dar rebote.", competenciaId: "por-blocaje" },
  { id: "salir-1v1", texto: "En el 1 contra 1 salgo cuando el atacante controla, no cuando remata de primeras.", competenciaId: "por-salidas" },
  { id: "saque-mano", texto: "Saco con la mano a un compañero lejano dentro de los cuatro segundos.", competenciaId: "por-distribucion" },
  { id: "pies-presion", texto: "Controlo y paso con los pies cuando me presionan.", competenciaId: "por-juego-pies" },
];

/** Afirmaciones para autoevaluarse según la posición (las de portero o las de campo). */
export function itemsAutoevaluacion(posicion: Posicion | undefined): ItemAutoevaluacion[] {
  return posicion === "portero" ? PORTERO : CAMPO;
}

/** Competencias que más pesan en cada posición (práctica de campo [P]), para el resumen por posición. */
export const CLAVE_POR_POSICION: Record<Posicion | "comun", string[]> = {
  portero: ["por-posicionamiento", "por-blocaje", "por-salidas", "por-distribucion", "por-juego-pies"],
  cierre: ["def-contencion", "def-coberturas", "ata-salida-presion", "tec-pase"],
  ala: ["tec-regate", "ata-amplitud-profundidad", "def-contencion", "tec-finalizacion"],
  pivot: ["ata-pivot", "tec-proteccion", "tec-finalizacion", "tec-recepcion"],
  /** Sin perfil: competencias comunes a todas las posiciones. */
  comun: ["tec-pase", "tec-control", "def-contencion", "men-decisiones"],
};

export interface ModuloInforme {
  id: "conocimiento" | "decisiones" | "practica" | "autopercepcion" | "pruebas" | "posicion";
  nombre: string;
  tipo: TipoDato;
  /** Qué mide este módulo y qué no puede medir. */
  mide: string;
  noMide: string;
  lineas: string[];
  incertidumbre: string;
  accion?: { texto: string; href: string };
}

/** Días entre evaluaciones físicas: al cierre de cada bloque de 4 a 6 semanas [P]. */
export const DIAS_ENTRE_EVALUACIONES = 42;

export function informeEvaluacion(entrada: {
  perfil: Perfil | null;
  aprendizaje: ProgresoAprendizaje | undefined;
  registros: readonly RegistroSesion[];
  evaluaciones: readonly Evaluacion[];
  hoy: string;
  percepcion?: Readonly<Record<string, Percepcion>>;
}): { modulos: ModuloInforme[]; proxima: string } {
  const { perfil, aprendizaje, registros, evaluaciones, hoy } = entrada;
  const competencias = evaluarCompetencias({ aprendizaje, registros, evaluaciones, hoy });
  const estado = (id: string): EstadoCompetencia => competencias.find((c) => c.competencia.id === id)?.estado ?? "sin-datos";
  const modulos: ModuloInforme[] = [];

  // 1. Conocimiento: solo respuestas a las preguntas de las lecciones.
  const estados = LECCIONES.map((l) => estadoDeLeccion(aprendizaje, l, registros, hoy));
  const respondidas = estados.filter((e) => e !== "nueva").length;
  const falladas = estados.filter((e) => e === "repasar").length;
  const acertadas = respondidas - falladas;
  modulos.push({
    id: "conocimiento",
    nombre: "Conocimiento técnico y táctico",
    tipo: respondidas ? "objetivo" : "incompleto",
    mide: "Si entiendes las ideas de cada lección, con una pregunta por lección.",
    noMide: "Si las aplicas en el partido ni cómo ejecutas el gesto.",
    lineas: respondidas
      ? [`${respondidas} de ${LECCIONES.length} lecciones respondidas: ${acertadas} ${acertadas === 1 ? "acertada" : "acertadas"} la última vez y ${falladas} para repasar.`]
      : ["Todavía no has respondido ninguna lección."],
    incertidumbre: "Una sola pregunta por lección puede acertarse por azar o fallarse por un despiste: tómalo como orientación.",
    accion: falladas ? { texto: "Ver tus lecciones", href: "/lecciones" } : respondidas < LECCIONES.length ? { texto: "Hacer la prueba inicial", href: "/prueba-inicial" } : undefined,
  });

  // 2. Decisiones bajo contexto: «Decide tú» no se guarda.
  modulos.push({
    id: "decisiones",
    nombre: "Decisiones bajo contexto",
    tipo: "incompleto",
    mide: "Elegir la mejor opción en una jugada parada en el momento clave, y entender cuándo cambiaría.",
    noMide: "Decidir a la velocidad del partido, con cansancio y con rivales reales.",
    lineas: ["Las respuestas de «Decide tú» no se guardan: la app no tiene datos de tus decisiones."],
    incertidumbre: "Sin datos guardados no se puede valorar; practícalas igualmente para entrenar la lectura del juego.",
    accion: { texto: "Practicar en «Decide tú»", href: "/cancha" },
  });

  // 3. Práctica declarada: las sesiones registradas.
  const ultimas = registros.filter((r) => r.fecha <= hoy && r.fecha > sumarDias(hoy, -56));
  modulos.push({
    id: "practica",
    nombre: "Práctica registrada",
    tipo: ultimas.length ? "declarado" : "incompleto",
    mide: "Cuánto y qué entrenas, según las sesiones que marcas como hechas.",
    noMide: "Cómo de bien ejecutas cada ejercicio: la app solo sabe que lo hiciste.",
    lineas: ultimas.length
      ? [`${ultimas.length} ${ultimas.length === 1 ? "sesión" : "sesiones"} en las últimas 8 semanas.`, `Esfuerzo medio registrado: ${(ultimas.reduce((t, r) => t + r.rpe, 0) / ultimas.length).toFixed(1).replace(".", ",")} de 10.`]
      : ["No hay sesiones registradas en las últimas 8 semanas."],
    incertidumbre: "Es lo que tú registras: no comprueba la calidad del trabajo.",
    accion: ultimas.length ? undefined : { texto: "Entrenar hoy", href: "/entrenar" },
  });

  // 4. Autopercepción: lo que la persona cree, comparado con la evidencia que hay. No se guarda.
  const items = itemsAutoevaluacion(perfil?.posicion);
  const respuestas = items.filter((i) => entrada.percepcion?.[i.id]);
  modulos.push({
    id: "autopercepcion",
    nombre: "Autoevaluación",
    tipo: respuestas.length ? "autopercepcion" : "incompleto",
    mide: "Cómo ves tú tu propio juego, afirmación por afirmación.",
    noMide: "Tu nivel real: es tu percepción y no la confirma nadie.",
    lineas: respuestas.map((i) => {
      const p = entrada.percepcion![i.id];
      const ev = estado(i.competenciaId);
      const nombre = competenciaPorId(i.competenciaId)?.nombre ?? i.competenciaId;
      const datos = ev === "sin-datos" ? `la app aún no tiene datos de ${nombre.toLowerCase()}` : `según la app, ${nombre.toLowerCase()} está en «${NOMBRE_ESTADO_COMPETENCIA[ev].toLowerCase()}»`;
      return `«${i.texto}» → ${NOMBRE_PERCEPCION[p]}; ${datos}.`;
    }),
    incertidumbre: "Lo que percibes no se guarda ni cambia ningún otro dato; sirve para pensar en qué trabajar y para hablarlo con quien te entrene.",
  });

  // 5. Pruebas físicas: solo lo medido, con su fecha y su margen de ruido.
  const lineasPruebas: string[] = [];
  for (const p of Object.values(PROTOCOLOS)) {
    const valores = evaluaciones.filter((e) => typeof e[p.campo] === "number").sort((a, b) => a.fecha.localeCompare(b.fecha));
    if (!valores.length) continue;
    const ult = valores.at(-1)!;
    const v = (x: number) => String(x).replace(".", ",");
    let texto = `${p.nombre}: ${v(ult[p.campo] as number)} ${p.unidad} (${fechaCorta(ult.fecha)}).`;
    if (valores.length >= 2) {
      const ant = valores.at(-2)![p.campo] as number;
      const dif = (ult[p.campo] as number) - ant;
      const mejora = p.mejor === "menos" ? dif < 0 : dif > 0;
      texto += Math.abs(dif) < p.ruido.valor ? ` Igual que la anterior dentro del ruido. ${p.ruido.texto}` : ` ${mejora ? "Mejor" : "Peor"} que la anterior (${v(ant)} ${p.unidad}); confírmalo repitiéndola en las mismas condiciones.`;
    }
    lineasPruebas.push(texto);
  }
  modulos.push({
    id: "pruebas",
    nombre: "Pruebas físicas sencillas",
    tipo: lineasPruebas.length ? "medido" : "incompleto",
    mide: "Aceleración, conducción con cambios de dirección, salto y dominio del balón, con protocolos repetibles.",
    noMide: "Tu condición física completa ni cómo rindes en el partido. Ninguna pregunta teórica la sustituye.",
    lineas: lineasPruebas.length ? lineasPruebas : ["Todavía no has registrado ninguna prueba física."],
    incertidumbre: "Cada prueba mide un día y unas condiciones: compara solo con tus propias medidas hechas igual.",
    accion: { texto: "Registrar una prueba en Progreso", href: "/estadisticas" },
  });

  // 6. Por posición: estado de las competencias que más pesan.
  const posicion = perfil?.posicion ?? "comun";
  const clave = CLAVE_POR_POSICION[posicion];
  const conDatos = clave.filter((id) => estado(id) !== "sin-datos");
  modulos.push({
    id: "posicion",
    nombre: "Lo que más pesa en tu posición",
    tipo: conDatos.length ? "declarado" : "incompleto",
    mide: "El estado de las competencias más importantes para tu posición, con las mismas evidencias que el mapa de la Academia.",
    noMide: "Tu rendimiento en esa posición: eso solo lo ve alguien que te vea jugar.",
    lineas: clave.map((id) => `${competenciaPorId(id)?.nombre ?? id}: ${NOMBRE_ESTADO_COMPETENCIA[estado(id)].toLowerCase()}.`),
    incertidumbre: perfil ? "Qué pesa más en cada posición es una orientación de práctica de campo, no una regla." : "Sin perfil se muestran competencias comunes a todas las posiciones.",
    accion: perfil ? { texto: "Ver el mapa de competencias", href: "/academia" } : { texto: "Completar tu perfil", href: "/perfil" },
  });

  const ultimaPrueba = [...evaluaciones].sort((a, b) => a.fecha.localeCompare(b.fecha)).at(-1);
  const proxima = ultimaPrueba
    ? (() => {
        const f = sumarDias(ultimaPrueba.fecha, DIAS_ENTRE_EVALUACIONES);
        return f <= hoy ? `Toca repetir las pruebas: la última fue el ${fechaCorta(ultimaPrueba.fecha)}.` : `Próxima evaluación física orientativa: hacia el ${fechaCorta(f)} (unas 6 semanas después de la última).`;
      })()
    : "Haz una primera evaluación física cuando puedas: será tu referencia para comparar dentro de 4 a 6 semanas.";
  return { modulos, proxima };
}
