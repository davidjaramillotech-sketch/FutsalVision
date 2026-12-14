import { estadoDeLeccion, type EstadoLeccion, type ProgresoAprendizaje } from "./aprendizaje";
import { EJERCICIOS } from "./ejercicios";
import { diasEntre, fechaCorta } from "./fechas";
import { leccionPorId, type Leccion } from "./lecciones";
import { TEMAS, type Area, type Tema } from "./taxonomia";
import type { Evaluacion, RegistroSesion } from "./types";

/**
 * Competencias de fútbol sala: un mapa estable que agrupa lecciones, ejercicios y situaciones de «Decide tú»
 * por lo que se aprende, y una lectura EXPLICABLE de las evidencias que la app ya guarda.
 *
 * Es un cálculo derivado y puro: no añade nada a los datos guardados ni a las copias (no hay migración). Las
 * evidencias que existen son tres: respuestas a las preguntas de las lecciones (conocimiento), sesiones
 * terminadas con series hechas (práctica que declara la persona) y evaluaciones físicas (medidas). La app no
 * registra lo que se lee ni las respuestas de «Decide tú», y nunca certifica el dominio de una destreza: eso
 * solo lo confirma alguien que vea jugar. Los umbrales de práctica son una regla orientativa de la app [H].
 */

export type BloqueCompetencia = "tecnica" | "ataque" | "defensa" | "portero" | "fisico-mental";

/**
 * - destreza: gesto técnico; las preguntas y la práctica no demuestran que se domine.
 * - comprension: idea táctica o reglamentaria; las preguntas comprueban la idea, no su aplicación en partido.
 * - capacidad: cualidad física; se mide con pruebas sencillas, con su ruido.
 */
export type TipoCompetencia = "destreza" | "comprension" | "capacidad";

export type CampoMedible = "sprint10m" | "zigzagBalon" | "saltoVertical" | "toques";

export interface Competencia {
  id: string;
  nombre: string;
  bloque: BloqueCompetencia;
  tipo: TipoCompetencia;
  /** Qué vería un entrenador si se domina: la evidencia que la app no puede recoger. */
  observable: string;
  lecciones: string[];
  /** Temas de ejercicio que la practican (el tema principal del ejercicio cuenta como práctica). */
  temas: Tema[];
  situaciones: string[];
  medibles: CampoMedible[];
  prerrequisitos: string[];
  /** Práctica sin lecciones ni ejercicios propios (p. ej. Mente y Flow, que no queda registrada). */
  enlace?: { href: string; texto: string };
  /** Las sesiones registradas con su esfuerzo y fatiga son la práctica (control de la carga). */
  practicaEsRegistrar?: boolean;
  /** Las preguntas bastan para comprobarla (reglas): no exige práctica regular. */
  soloConocimiento?: boolean;
}

export const BLOQUES_COMPETENCIA: readonly { id: BloqueCompetencia; nombre: string }[] = [
  { id: "tecnica", nombre: "Técnica" },
  { id: "ataque", nombre: "Táctica ofensiva" },
  { id: "defensa", nombre: "Táctica defensiva" },
  { id: "portero", nombre: "Portero" },
  { id: "fisico-mental", nombre: "Preparación física y mental" },
];

const c = (x: Omit<Competencia, "situaciones" | "medibles" | "prerrequisitos"> & Partial<Pick<Competencia, "situaciones" | "medibles" | "prerrequisitos">>): Competencia => ({
  situaciones: [],
  medibles: [],
  prerrequisitos: [],
  ...x,
});

export const COMPETENCIAS: readonly Competencia[] = [
  // ── Técnica ──
  c({
    id: "tec-pase", nombre: "Pase", bloque: "tecnica", tipo: "destreza",
    situaciones: ["decide-pase-pierna"],
    observable: "El pase llega a la pierna que toca, tenso y a ras de suelo, con las dos piernas y sin mirar el balón al golpear.",
    lecciones: ["pase-a-la-pierna"],
    temas: ["hab-pase", "pas-corto", "pas-largo", "pas-interior", "pas-exterior", "pas-suela", "pas-primera", "pas-precision"],
  }),
  c({
    id: "tec-control", nombre: "Control y dominio del balón", bloque: "tecnica", tipo: "destreza",
    situaciones: ["decide-control-orientado"],
    observable: "El balón queda pegado al primer contacto, por el suelo o por el aire, con la suela o con cualquier superficie y con las dos piernas.",
    lecciones: ["la-suela"],
    temas: ["hab-control-suelo", "hab-control-aereo", "hab-suela", "hab-coordinacion-balon", "hab-tecnica", "hab-pierna-menos-habil"],
    medibles: ["toques"],
  }),
  c({
    id: "tec-recepcion", nombre: "Recepción orientada", bloque: "tecnica", tipo: "destreza",
    situaciones: ["decide-control-orientado"],
    observable: "Recibe perfilado, mira antes de que llegue el balón y orienta el primer toque hacia el espacio libre.",
    lecciones: ["perfil-corporal", "control-orientado"],
    temas: ["hab-control-orientado", "hab-primer-toque", "hab-recepcion-perfilada"],
    prerrequisitos: ["tec-control"],
  }),
  c({
    id: "tec-regate", nombre: "Regate y conducción", bloque: "tecnica", tipo: "destreza",
    situaciones: ["decide-regatear-ultimo"],
    observable: "Conduce con la cabeza levantada y regatea cuando tiene espacio detrás del defensor, con cambio de ritmo al salir.",
    lecciones: ["cuando-regatear"],
    temas: ["hab-regate", "hab-fintas", "hab-cambio-ritmo", "hab-conduccion", "hab-giros"],
    medibles: ["zigzagBalon"],
    prerrequisitos: ["tec-control"],
  }),
  c({
    id: "tec-proteccion", nombre: "Protección del balón", bloque: "tecnica", tipo: "destreza",
    situaciones: ["decide-pivot"],
    observable: "Interpone el cuerpo entre el rival y el balón, siente al defensor con el brazo sin agarrar y no pierde el balón de espaldas.",
    lecciones: ["pivot-proteger-girar"],
    temas: ["hab-proteccion", "hab-bajo-presion"],
    prerrequisitos: ["tec-control"],
  }),
  c({
    id: "tec-finalizacion", nombre: "Finalización", bloque: "tecnica", tipo: "destreza",
    situaciones: ["decide-remate-angulo"],
    observable: "Mira al portero antes de rematar y elige superficie, altura y palo según su posición; remata de primeras cuando no hay tiempo.",
    lecciones: ["elegir-remate", "segundo-palo"],
    temas: [
      "tiro-puntera", "tiro-empeine", "tiro-interior", "tiro-exterior", "tiro-precision", "tiro-potencia", "tiro-primera", "tiro-movimiento",
      "tiro-tras-regate", "tiro-tras-control", "tiro-ante-portero", "tiro-segundo-palo", "tiro-espacio-reducido", "tiro-pierna-menos-habil",
      "tiro-volea", "tiro-seleccion",
    ],
    prerrequisitos: ["tec-control"],
  }),
  // ── Táctica ofensiva ──
  c({
    id: "ata-apoyos", nombre: "Apoyos y paredes", bloque: "ataque", tipo: "comprension",
    situaciones: ["decide-apoyo"],
    observable: "Se ofrece en una línea de pase libre, a la distancia justa, y tras pasar se mueve para la pared o el tercer hombre.",
    lecciones: ["apoyo-sin-balon", "la-pared", "tercer-hombre"],
    temas: ["hab-paredes", "tac-combinaciones"],
    prerrequisitos: ["tec-pase"],
  }),
  c({
    id: "ata-fijaciones", nombre: "Fijar al defensor", bloque: "ataque", tipo: "comprension",
    observable: "Conduce hacia el defensor hasta que este se compromete y entonces pasa, en lugar de soltar el balón antes de tiempo.",
    lecciones: ["superioridad"],
    temas: ["tac-superioridades"],
    situaciones: ["decide-2v1"],
    prerrequisitos: ["tec-pase"],
  }),
  c({
    id: "ata-amplitud-profundidad", nombre: "Amplitud, profundidad y desmarques", bloque: "ataque", tipo: "comprension",
    observable: "Ocupa la banda y el fondo para abrir la defensa y ataca el espacio con desmarques en paralela o en diagonal, también al segundo palo.",
    lecciones: ["amplitud-y-profundidad", "paralela-y-diagonal", "segundo-palo"],
    temas: ["tac-desmarques", "tiro-segundo-palo"],
    situaciones: ["decide-segundo-palo"],
    prerrequisitos: ["ata-apoyos"],
  }),
  c({
    id: "ata-pivot", nombre: "Juego con pívot", bloque: "ataque", tipo: "comprension",
    observable: "Encuentra al pívot con el pase tenso y le apoya para la descarga; el pívot protege, gira o devuelve según tenga al defensor.",
    lecciones: ["jugar-con-pivot", "pivot-proteger-girar"],
    temas: ["tac-pivot"],
    situaciones: ["decide-pivot"],
    prerrequisitos: ["tec-proteccion", "ata-apoyos"],
  }),
  c({
    id: "ata-rotaciones", nombre: "Rotaciones y sistemas", bloque: "ataque", tipo: "comprension",
    observable: "Reconoce el sistema del equipo y rota para ocupar el hueco que deja un compañero, arrastrando a su marca.",
    lecciones: ["sistemas-juego", "marcaje-al-hombre"],
    temas: ["tac-rotaciones"],
    situaciones: ["decide-dejar-espacio", "decide-4-0-o-pivot"],
    prerrequisitos: ["ata-amplitud-profundidad"],
  }),
  c({
    id: "ata-superioridades", nombre: "Superioridades y portero-jugador", bloque: "ataque", tipo: "comprension",
    observable: "Con un jugador de más, circula rápido hasta encontrar al libre y no regala la pérdida que deja la portería vacía.",
    lecciones: ["superioridad", "portero-jugador"],
    temas: ["tac-superioridades"],
    situaciones: ["decide-2v1", "decide-portero-jugador-propio"],
    prerrequisitos: ["ata-fijaciones"],
  }),
  c({
    id: "ata-transiciones", nombre: "Transiciones al ataque", bloque: "ataque", tipo: "comprension",
    observable: "Al recuperar, mira primero adelante y ataca en superioridad antes de que el rival se reorganice.",
    lecciones: ["primer-segundo"],
    temas: ["tac-transiciones"],
    situaciones: ["decide-contra-3v2"],
    prerrequisitos: ["ata-superioridades"],
  }),
  c({
    id: "ata-salida-presion", nombre: "Salida de presión", bloque: "ataque", tipo: "comprension",
    observable: "Ante la presión, el equipo abre líneas de pase y el poseedor elige el pase que supera la línea en vez de conducir hacia ella.",
    lecciones: ["salida-de-presion"],
    temas: ["tac-salida-presion"],
    situaciones: ["decide-salida", "decide-presion-banda"],
    prerrequisitos: ["tec-recepcion", "ata-apoyos"],
  }),
  c({
    id: "ata-balon-parado", nombre: "Balón parado", bloque: "ataque", tipo: "comprension",
    situaciones: ["decide-saque-banda"],
    observable: "Ejecuta las jugadas ensayadas dentro de los cuatro segundos y cada uno sabe su sitio en el saque.",
    lecciones: ["corner-ensayado"],
    temas: ["tac-balon-parado"],
    prerrequisitos: ["tec-pase"],
  }),
  // ── Táctica defensiva ──
  c({
    id: "def-contencion", nombre: "Contención y 1 contra 1", bloque: "defensa", tipo: "comprension",
    situaciones: ["decide-contencion", "decide-regateador-ayuda"],
    observable: "Se coloca entre el balón y la portería, perfilado, temporiza sin lanzarse y orienta al rival hacia fuera.",
    lecciones: ["entre-balon-y-porteria", "temporizar", "uno-contra-uno-defensivo"],
    temas: ["def-posicion", "def-temporizar", "def-1v1"],
  }),
  c({
    id: "def-coberturas", nombre: "Coberturas", bloque: "defensa", tipo: "comprension",
    observable: "Cuando un compañero sale a presionar, se coloca detrás en diagonal para cubrirle sin abandonar su zona.",
    lecciones: ["presionar-y-cubrir"],
    temas: ["tac-defensa"],
    situaciones: ["decide-lado-lejano"],
    prerrequisitos: ["def-contencion"],
  }),
  c({
    id: "def-basculacion", nombre: "Basculación", bloque: "defensa", tipo: "comprension",
    observable: "El bloque se desplaza junto hacia el lado del balón y cierra el centro, sin dejar libre al rival del lado lejano.",
    lecciones: ["basculacion"],
    temas: ["def-basculacion"],
    situaciones: ["decide-lado-lejano"],
    prerrequisitos: ["def-coberturas"],
  }),
  c({
    id: "def-presion", nombre: "Presión", bloque: "defensa", tipo: "comprension",
    observable: "Presiona a la señal acordada, cerrando la línea de pase cercana, y presiona al instante tras perder el balón.",
    lecciones: ["presionar-y-cubrir", "presion-alta"],
    temas: ["def-presion"],
    situaciones: ["decide-tras-perdida"],
    prerrequisitos: ["def-coberturas"],
  }),
  c({
    id: "def-repliegue", nombre: "Repliegue", bloque: "defensa", tipo: "comprension",
    observable: "Al perder, vuelve por dentro hacia su portería, cerrando primero el centro, sin quedarse lamentando la pérdida.",
    lecciones: ["repliegue", "primer-segundo"],
    temas: ["def-repliegue"],
    situaciones: ["decide-tras-perdida"],
    prerrequisitos: ["def-contencion"],
  }),
  c({
    id: "def-interceptacion", nombre: "Interceptación", bloque: "defensa", tipo: "comprension",
    observable: "Lee el pase y corta la línea por delante del receptor, en vez de disputar el balón cuerpo a cuerpo.",
    lecciones: ["interceptar"],
    temas: ["def-robo"],
    situaciones: ["decide-anticipar-pivot-con-cobertura", "decide-anticipar-pivot-sin-cobertura"],
    prerrequisitos: ["def-contencion"],
  }),
  c({
    id: "def-inferioridad", nombre: "Defender en inferioridad", bloque: "defensa", tipo: "comprension",
    observable: "Con un jugador de menos, protege el centro y la portería, temporiza y obliga a pasar por fuera en vez de saltar a todos.",
    lecciones: ["defender-inferioridad"],
    temas: ["def-inferioridad"],
    situaciones: ["decide-defensa-1v2", "decide-defensa-1v2-toque-largo", "decide-portero-jugador-rival", "decide-presion-portero-jugador"],
    prerrequisitos: ["def-basculacion"],
  }),
  c({
    id: "def-pivot", nombre: "Defensa del pívot", bloque: "defensa", tipo: "comprension",
    observable: "Se pega a la espalda del pívot sin agarrarlo, le impide girar y anticipa el pase cuando puede hacerlo con cobertura.",
    lecciones: ["defender-pivot"],
    temas: ["def-pivot"],
    situaciones: ["decide-defender-pivot", "decide-anticipar-pivot-con-cobertura", "decide-anticipar-pivot-sin-cobertura"],
    prerrequisitos: ["def-contencion"],
  }),
  // ── Portero ──
  c({
    id: "por-posicionamiento", nombre: "Posicionamiento", bloque: "portero", tipo: "destreza",
    situaciones: ["decide-portero-banda"],
    observable: "Se mueve en arco entre el balón y el centro de la portería, en posición base, y reduce el ángulo antes del tiro.",
    lecciones: ["portero-angulo"],
    temas: ["por-posicion"],
  }),
  c({
    id: "por-desplazamientos", nombre: "Desplazamientos", bloque: "portero", tipo: "destreza",
    situaciones: ["decide-portero-segundo-palo"],
    observable: "Se desplaza con pasos laterales cortos sin cruzar las piernas y llega asentado al momento del tiro.",
    lecciones: ["portero-desplazamientos"],
    temas: ["por-posicion"],
    prerrequisitos: ["por-posicionamiento"],
  }),
  c({
    id: "por-blocaje", nombre: "Blocaje, caídas y figuras", bloque: "portero", tipo: "destreza",
    situaciones: ["decide-portero-rechace", "decide-portero-cruz"],
    observable: "Atrapa con las manos detrás del balón, cae de lado sin golpearse y hace el cuerpo grande en los tiros cercanos.",
    lecciones: ["portero-blocar-desviar"],
    temas: ["por-blocaje", "por-caidas", "por-figuras"],
    prerrequisitos: ["por-posicionamiento"],
  }),
  c({
    id: "por-salidas", nombre: "Salidas y 1 contra 1", bloque: "portero", tipo: "destreza",
    situaciones: ["decide-portero-salida"],
    observable: "Sale cuando el atacante controla y no cuando remata de primeras, y frena antes del duelo para no ser superado.",
    lecciones: ["portero-uno-contra-uno"],
    temas: ["por-1v1"],
    prerrequisitos: ["por-posicionamiento"],
  }),
  c({
    id: "por-distribucion", nombre: "Distribución", bloque: "portero", tipo: "destreza",
    situaciones: ["decide-portero-saque"],
    observable: "Saca rápido y con precisión con la mano o el pie, dentro de los cuatro segundos, al compañero libre.",
    lecciones: ["portero-pies-y-reloj"],
    temas: ["por-saque"],
    prerrequisitos: ["por-juego-pies"],
  }),
  c({
    id: "por-juego-pies", nombre: "Juego con los pies", bloque: "portero", tipo: "destreza",
    observable: "Controla y pasa como un jugador más respetando sus límites reglamentarios en su propio campo.",
    lecciones: ["portero-pies-y-reloj"],
    temas: ["por-juego-pies"],
    prerrequisitos: ["tec-pase"],
  }),
  // ── Preparación física y mental ──
  c({
    id: "fis-velocidad-agilidad", nombre: "Velocidad y agilidad", bloque: "fisico-mental", tipo: "capacidad",
    observable: "Acelera en los primeros metros y cambia de dirección con apoyos cortos, sin perder el equilibrio.",
    lecciones: [],
    temas: ["fis-velocidad", "fis-agilidad", "fis-cambios-direccion", "fis-coordinacion"],
    medibles: ["sprint10m"],
  }),
  c({
    id: "fis-fuerza-potencia", nombre: "Fuerza y potencia", bloque: "fisico-mental", tipo: "capacidad",
    observable: "Salta y arranca con potencia y aterriza con las rodillas alineadas, sin hundirse hacia dentro.",
    lecciones: [],
    temas: ["fis-fuerza", "fis-potencia", "fis-pliometria"],
    medibles: ["saltoVertical"],
  }),
  c({
    id: "fis-resistencia", nombre: "Resistencia intermitente", bloque: "fisico-mental", tipo: "capacidad",
    observable: "Repite esfuerzos intensos con pausas cortas y mantiene la calidad de sus acciones al final del partido.",
    lecciones: [],
    temas: ["fis-resistencia"],
  }),
  c({
    id: "fis-prevencion-movilidad", nombre: "Movilidad, estabilidad y prevención", bloque: "fisico-mental", tipo: "capacidad",
    observable: "Calienta antes de jugar y controla tobillos, rodillas y tronco en frenadas y aterrizajes.",
    lecciones: [],
    temas: ["fis-calentamiento", "fis-movilidad", "fis-elongacion", "fis-equilibrio", "fis-estabilidad", "fis-core", "fis-prevencion"],
  }),
  c({
    id: "fis-carga-recuperacion", nombre: "Control de la carga y recuperación", bloque: "fisico-mental", tipo: "capacidad",
    observable: "Registra el esfuerzo y la fatiga de cada sesión, ajusta lo siguiente a lo que registró y descansa cuando toca.",
    lecciones: [],
    temas: ["fis-recuperacion"],
    practicaEsRegistrar: true,
  }),
  c({
    id: "men-decisiones", nombre: "Lectura del juego y decisiones", bloque: "fisico-mental", tipo: "comprension",
    situaciones: ["decide-control-orientado", "decide-regatear-ultimo"],
    observable: "Antes de recibir ya ha mirado al rival cercano, al compañero libre y al espacio, y decide sin dudar.",
    lecciones: ["leer-el-juego", "gestionar-el-final"],
    temas: ["tac-juego-reducido"],
  }),
  c({
    id: "men-reglas", nombre: "Reglas que deciden partidos", bloque: "fisico-mental", tipo: "comprension",
    situaciones: ["decide-cinco-faltas"],
    observable: "Saca en cuatro segundos, controla las faltas acumuladas y gestiona el reloj en el final del partido.",
    lecciones: ["saques-cuatro-segundos", "faltas-acumuladas", "gestionar-el-final"],
    temas: [],
    soloConocimiento: true,
  }),
  c({
    id: "men-preparacion", nombre: "Preparación mental", bloque: "fisico-mental", tipo: "comprension",
    observable: "Recupera la concentración tras un error y llega al partido con una rutina previa que le calma.",
    lecciones: [],
    temas: [],
    enlace: { href: "/mente", texto: "Probar una práctica de Mente y Flow" },
  }),
];

const POR_ID = new Map(COMPETENCIAS.map((x) => [x.id, x]));
export const competenciaPorId = (id: string) => POR_ID.get(id);

// ── Evidencias ──

export type EstadoCompetencia = "sin-datos" | "repasar" | "toca-repaso" | "en-estudio" | "en-practica" | "evidencia-solida";

export const NOMBRE_ESTADO_COMPETENCIA: Record<EstadoCompetencia, string> = {
  "sin-datos": "Sin datos todavía",
  repasar: "Para repasar",
  "toca-repaso": "Toca repasar",
  "en-estudio": "En estudio",
  "en-practica": "En práctica",
  "evidencia-solida": "Evidencias sólidas",
};

/** Qué significa cada estado, en una línea, para la leyenda. */
export const DESCRIPCION_ESTADO_COMPETENCIA: Record<EstadoCompetencia, string> = {
  "sin-datos": "No hay respuestas, sesiones ni mediciones que digan algo.",
  repasar: "Fallaste la última respuesta de alguna de sus lecciones.",
  "toca-repaso": "La acertaste hace tiempo: un repaso corto la fija.",
  "en-estudio": "Has respondido bien, pero aún no la has practicado lo bastante.",
  "en-practica": "La estás entrenando; falta comprobar la idea o practicar con regularidad.",
  "evidencia-solida": "Preguntas acertadas y práctica regular. No certifica el dominio.",
};

/** Ventana de práctica: ocho semanas. Regla orientativa de la app [H]: cuatro sesiones en tres semanas distintas. */
export const VENTANA_PRACTICA_DIAS = 56;
export const SESIONES_REGULARES = 4;
export const SEMANAS_REGULARES = 3;

export interface EvidenciaCompetencia {
  competencia: Competencia;
  estado: EstadoCompetencia;
  conocimiento: { total: number; correctas: string[]; falladas: string[]; porRepasar: string[]; sinResponder: string[] };
  practica: { sesiones: number; semanas: number; ultima?: string };
  medicion: { campo: CampoMedible; valores: { fecha: string; valor: number }[] }[];
  /** Lo que dicen los datos, con cifras. */
  motivos: string[];
  /** Lo que la app no puede saber de esta competencia. */
  limite: string;
  siguiente: { accion: string; href: string; motivo: string } | null;
}

const NOMBRE_MEDIBLE: Record<CampoMedible, { nombre: string; unidad: string }> = {
  sprint10m: { nombre: "Sprint de 10 m", unidad: "s" },
  zigzagBalon: { nombre: "Zigzag con balón", unidad: "s" },
  saltoVertical: { nombre: "Salto vertical", unidad: "cm" },
  toques: { nombre: "Toques seguidos", unidad: "toques" },
};

const LIMITE: Record<TipoCompetencia, string> = {
  destreza: "Responder y entrenar no demuestran el dominio técnico: solo lo confirma alguien que te vea jugar.",
  comprension: "Las preguntas comprueban que entiendes la idea; aplicarla a tiempo en un partido solo lo confirma alguien que te vea jugar.",
  capacidad: "Las pruebas miden cómo estabas ese día y en esas condiciones: una sola medición no demuestra progreso.",
};

/** Qué competencias practica cada ejercicio: su tema principal y las lecciones que lo proponen. */
const COMPETENCIAS_DE_EJERCICIO: ReadonlyMap<string, ReadonlySet<string>> = (() => {
  const mapa = new Map<string, Set<string>>();
  const anota = (ej: string, comp: string) => mapa.set(ej, (mapa.get(ej) ?? new Set()).add(comp));
  for (const comp of COMPETENCIAS) {
    for (const e of EJERCICIOS) if (comp.temas.includes(e.temas[0])) anota(e.id, comp.id);
    for (const l of comp.lecciones) for (const ej of leccionPorId(l)?.ejercicios ?? []) anota(ej, comp.id);
  }
  return mapa;
})();

/** Ejercicios que practican una competencia (por su tema principal o porque los propone una de sus lecciones). */
export function ejerciciosDeCompetencia(id: string): string[] {
  return EJERCICIOS.filter((e) => COMPETENCIAS_DE_EJERCICIO.get(e.id)?.has(id)).map((e) => e.id);
}

const lista = (titulos: string[]) => titulos.map((t) => `«${t}»`).join(", ");
const area = (comp: Competencia): Area | undefined => (comp.temas[0] ? TEMAS[comp.temas[0]].area : undefined);
const cifra = (n: number) => String(n).replace(".", ",");

/** Lo que se calcula una sola vez para todas las competencias: estado de cada lección y práctica reciente. */
interface Previo {
  estadoLeccion: (l: Leccion) => EstadoLeccion;
  /** Sesiones de las últimas ocho semanas con los días que han pasado. */
  recientes: { r: RegistroSesion; dias: number }[];
  /** Por competencia, las sesiones recientes con alguna serie hecha de uno de sus ejercicios. */
  practicadas: ReadonlyMap<string, { r: RegistroSesion; dias: number }[]>;
}

function evaluarUna(comp: Competencia, previo: Previo, evaluaciones: readonly Evaluacion[]): EvidenciaCompetencia {
  // Conocimiento: el estado de cada lección (fallada, por repasar, acertada o sin responder).
  const conocimiento = { total: 0, correctas: [] as string[], falladas: [] as string[], porRepasar: [] as string[], sinResponder: [] as string[] };
  const lecciones = comp.lecciones.flatMap((id) => leccionPorId(id) ?? []);
  conocimiento.total = lecciones.length;
  for (const l of lecciones) {
    const e = previo.estadoLeccion(l);
    if (e === "nueva") conocimiento.sinResponder.push(l.id);
    else if (e === "repasar") conocimiento.falladas.push(l.id);
    else if (e === "toca-repaso") conocimiento.porRepasar.push(l.id);
    else conocimiento.correctas.push(l.id);
  }

  // Práctica: sesiones de las últimas ocho semanas con alguna serie hecha de un ejercicio de la competencia.
  const conPractica = comp.practicaEsRegistrar ? previo.recientes : (previo.practicadas.get(comp.id) ?? []);
  const semanas = new Set(conPractica.map((x) => Math.floor(x.dias / 7))).size;
  const ultima = conPractica.map((x) => x.r.fecha).sort().at(-1);
  const practica = { sesiones: conPractica.length, semanas, ultima };

  // Medición: solo se ordenan y se muestran; no se calcula una mejora.
  const medicion = comp.medibles
    .map((campo) => ({
      campo,
      valores: evaluaciones
        .filter((ev) => typeof ev[campo] === "number" && Number.isFinite(ev[campo]))
        .map((ev) => ({ fecha: ev.fecha, valor: ev[campo] as number }))
        .sort((a, b) => a.fecha.localeCompare(b.fecha)),
    }))
    .filter((m) => m.valores.length > 0);

  const titulo = (id: string) => leccionPorId(id)?.titulo ?? id;
  const motivos: string[] = [];
  if (conocimiento.total > 0) {
    const respondidas = conocimiento.total - conocimiento.sinResponder.length;
    if (respondidas === 0) motivos.push(conocimiento.total === 1 ? "Su pregunta está sin responder." : `Sus ${conocimiento.total} preguntas están sin responder.`);
    else motivos.push(`Preguntas: ${conocimiento.correctas.length + conocimiento.porRepasar.length} de ${conocimiento.total} acertadas la última vez${conocimiento.sinResponder.length ? `, ${conocimiento.sinResponder.length} sin responder` : ""}.`);
    if (conocimiento.falladas.length) motivos.push(`Fallaste la última respuesta de ${lista(conocimiento.falladas.map(titulo))}.`);
  }
  if (comp.practicaEsRegistrar) {
    motivos.push(practica.sesiones ? `Registraste el esfuerzo y la fatiga de ${practica.sesiones} ${practica.sesiones === 1 ? "sesión" : "sesiones"} en las últimas 8 semanas.` : "No hay sesiones registradas con su esfuerzo en las últimas 8 semanas.");
  } else if (comp.temas.length || conocimiento.total) {
    motivos.push(
      practica.sesiones
        ? `Práctica: ${practica.sesiones} ${practica.sesiones === 1 ? "sesión" : "sesiones"} en ${practica.semanas} ${practica.semanas === 1 ? "semana" : "semanas"} distintas de las últimas 8.`
        : "Sin práctica registrada en las últimas 8 semanas.",
    );
  }
  for (const m of medicion) {
    const n = NOMBRE_MEDIBLE[m.campo];
    const ult = m.valores.at(-1)!;
    const pri = m.valores[0];
    motivos.push(
      m.valores.length === 1
        ? `${n.nombre}: ${cifra(ult.valor)} ${n.unidad} (${fechaCorta(ult.fecha)}). Con una sola medición no hay comparación posible.`
        : `${n.nombre}: ${cifra(ult.valor)} ${n.unidad} el ${fechaCorta(ult.fecha)}; la primera, ${cifra(pri.valor)} ${n.unidad} el ${fechaCorta(pri.fecha)}. Una sola diferencia no demuestra progreso: repite la prueba en las mismas condiciones.`,
    );
  }
  if (comp.situaciones.length) motivos.push("Las respuestas de «Decide tú» no se guardan, así que no cuentan aquí.");
  if (!comp.lecciones.length && !comp.temas.length) motivos.push("La app no guarda evidencias de esta competencia.");

  // Estado: primero lo que pide repaso, luego lo que hay. La práctica regular exige sesiones en varias semanas.
  const respondida = conocimiento.correctas.length + conocimiento.porRepasar.length + conocimiento.falladas.length > 0;
  const conocimientoCompleto = conocimiento.total > 0 && conocimiento.correctas.length === conocimiento.total;
  const regular = practica.sesiones >= SESIONES_REGULARES && practica.semanas >= SEMANAS_REGULARES;
  const practicable = comp.temas.length > 0 || comp.practicaEsRegistrar || lecciones.some((l) => l.ejercicios.length > 0);
  let estado: EstadoCompetencia;
  if (conocimiento.falladas.length) estado = "repasar";
  else if (conocimiento.porRepasar.length) estado = "toca-repaso";
  else if (!respondida && practica.sesiones === 0 && medicion.length === 0) estado = "sin-datos";
  else if ((conocimientoCompleto || conocimiento.total === 0) && (regular || (conocimientoCompleto && (!practicable || comp.soloConocimiento)))) estado = "evidencia-solida";
  else if (practica.sesiones > 0 || medicion.length > 0) estado = "en-practica";
  else estado = "en-estudio";

  // Siguiente paso: repasar, responder, practicar o medir, en ese orden.
  let siguiente: EvidenciaCompetencia["siguiente"] = null;
  const primeraConEjercicios = lecciones.find((l) => l.ejercicios.length > 0);
  const zona = area(comp);
  const practicar = primeraConEjercicios
    ? { href: `/entrenar?leccion=${primeraConEjercicios.id}`, de: `los ejercicios de «${primeraConEjercicios.titulo}»` }
    : zona
      ? { href: `/entrenar?area=${zona}`, de: "una sesión de su área" }
      : null;
  if (conocimiento.falladas.length) {
    siguiente = { accion: "Repasar la lección", href: `/lecciones/${conocimiento.falladas[0]}`, motivo: `La última vez fallaste «${titulo(conocimiento.falladas[0])}».` };
  } else if (conocimiento.porRepasar.length) {
    siguiente = { accion: "Hacer el repaso", href: `/lecciones/${conocimiento.porRepasar[0]}`, motivo: "Ha pasado el tiempo de repaso de esta lección." };
  } else if (conocimiento.sinResponder.length && (estado !== "sin-datos" || !practicar || comp.tipo === "comprension")) {
    siguiente = { accion: "Estudiar la lección", href: `/lecciones/${conocimiento.sinResponder[0]}`, motivo: `«${titulo(conocimiento.sinResponder[0])}» está sin responder.` };
  } else if (practicar && !regular && !(comp.soloConocimiento && conocimientoCompleto)) {
    siguiente = { accion: "Practicarla", href: practicar.href, motivo: `Con ${SESIONES_REGULARES} sesiones en ${SEMANAS_REGULARES} semanas distintas la práctica ya es regular; ahora llevas ${practica.sesiones}. Empieza por ${practicar.de}.` };
  } else if (comp.medibles.length && !medicion.some((m) => m.valores.length >= 2)) {
    siguiente = { accion: "Registrar una prueba", href: "/estadisticas", motivo: `Repite ${NOMBRE_MEDIBLE[comp.medibles[0]].nombre.toLowerCase()} en las mismas condiciones para poder comparar.` };
  } else if (comp.enlace) {
    siguiente = { accion: comp.enlace.texto, href: comp.enlace.href, motivo: "Es una práctica guiada; la app no la registra." };
  }

  return { competencia: comp, estado, conocimiento, practica, medicion, motivos, limite: LIMITE[comp.tipo], siguiente };
}

export function evaluarCompetencias(entrada: {
  aprendizaje: ProgresoAprendizaje | undefined;
  registros: readonly RegistroSesion[];
  evaluaciones: readonly Evaluacion[];
  hoy: string;
}): EvidenciaCompetencia[] {
  const { aprendizaje, registros, hoy } = entrada;
  // Una sola pasada por las fechas y los ejercicios de las sesiones (antes se repetía por competencia).
  const estados = new Map<string, EstadoLeccion>();
  const estadoLeccion = (l: Leccion) => {
    if (!estados.has(l.id)) estados.set(l.id, estadoDeLeccion(aprendizaje, l, registros, hoy));
    return estados.get(l.id)!;
  };
  const recientes = registros.flatMap((r) => {
    const dias = diasEntre(r.fecha, hoy);
    return dias >= 0 && dias < VENTANA_PRACTICA_DIAS ? [{ r, dias }] : [];
  });
  const practicadas = new Map<string, { r: RegistroSesion; dias: number }[]>();
  for (const x of recientes) {
    const comps = new Set<string>();
    for (const i of x.r.items) if (i.series.some((s) => s.hecho)) for (const c of COMPETENCIAS_DE_EJERCICIO.get(i.ejercicioId) ?? []) comps.add(c);
    for (const c of comps) practicadas.set(c, [...(practicadas.get(c) ?? []), x]);
  }
  return COMPETENCIAS.map((comp) => evaluarUna(comp, { estadoLeccion, recientes, practicadas }, entrada.evaluaciones));
}
