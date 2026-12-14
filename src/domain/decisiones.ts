import { atacante, defensor, pelota, porteroDe, ruta } from "./escenas-ampliacion";
import { SITUACIONES_ACADEMIA } from "./decisiones-academia";
import { SITUACIONES_DEFENSA } from "./decisiones-defensa";
import { SITUACIONES_SISTEMAS } from "./decisiones-sistemas";
import { SITUACIONES_TRANSICION } from "./decisiones-transicion";
import { SITUACIONES_POSICIONAL } from "./decisiones-posicional";
import { CONTEXTO_1V2_PEGADO, SITUACIONES_CONTEXTO } from "./decisiones-contexto";
import { SITUACIONES_PORTERO } from "./decisiones-portero";
import { SITUACIONES_TECNICA } from "./decisiones-tecnica";
import { posicionesEn, type Escena, type Fotograma, type Paso } from "./escenas";

/**
 * Situaciones «Decide tú»: la jugada se detiene en un momento clave, eliges y ves qué pasa. Cada opción
 * continúa la misma jugada (no es otra distinta). Las consecuencias muestran lo MÁS PROBABLE en esa
 * situación, no lo único que puede pasar: es práctica de campo [P], sin evidencia de frecuencias.
 */

export interface RamaDecision {
  id: string;
  texto: string;
  correcta: boolean;
  /** Se muestra al elegir: qué ha pasado y por qué. */
  consecuencia: string;
  /** Movimientos posteriores al momento de la decisión. */
  fotogramas: Fotograma[];
  pasos: Paso[];
  duracion: number;
}

export const FASES_DECISION = [
  { id: "ataque", nombre: "Atacando" },
  { id: "defensa", nombre: "Defendiendo" },
  { id: "transicion", nombre: "Al perder o recuperar" },
] as const;

export interface Situacion {
  id: string;
  titulo: string;
  /** Para agrupar la lista de situaciones. */
  fase: (typeof FASES_DECISION)[number]["id"];
  pregunta: string;
  /** Qué dato de la situación haría cambiar la mejor opción: ninguna es correcta en todos los casos. */
  cambiaria: string;
  /** La jugada hasta el momento de decidir: su duración es ese momento. */
  base: Escena;
  opciones: RamaDecision[];
  /**
   * Situaciones gemelas: la misma jugada y las mismas opciones con UN dato distinto que cambia la mejor
   * decisión. Solo difieren las entidades de `difiere`; las pruebas lo comprueban.
   */
  contexto?: ContextoDecision;
  /**
   * Caso de equipo real del que nace la situación (lote 72). La situación es ORIGINAL e inspirada en él: no es una
   * reconstrucción del partido, y la pantalla lo dice.
   */
  casoReal?: string;
}

export interface ContextoDecision {
  /** Une a las gemelas. */
  grupo: string;
  /** La pregunta que separa las gemelas, p. ej. «¿Tienes un compañero en cobertura detrás?». */
  variable: string;
  /** El valor en esta gemela, p. ej. «Con cobertura». */
  valor: string;
  /** Ids de las entidades que cambian entre gemelas; todo lo demás es idéntico. */
  difiere: string[];
  /** Qué información de la escena importa para decidir. */
  importa: string;
  /** Otra opción razonable en este contexto. */
  alternativa: string;
  /** El error que hay que evitar. */
  evitar: string;
}

/** Las otras situaciones del mismo grupo de contexto (vacío si no tiene). */
export function gemelas(s: Situacion): Situacion[] {
  return s.contexto ? SITUACIONES.filter((x) => x.id !== s.id && x.contexto?.grupo === s.contexto!.grupo) : [];
}

const CANCHA = { largo: 40, ancho: 20 };

/** La jugada completa de una opción: lo anterior a la decisión más su consecuencia. */
export function escenaDeRama(s: Situacion, rama: RamaDecision): Escena {
  const momento = s.base.duracion;
  const enElMomento = posicionesEn(s.base, momento);
  // Quien se mueve en la consecuencia sale desde donde estaba al decidir: sin esta marca, la
  // interpolación empezaría a moverlo antes de que hayas elegido.
  const anclas: Fotograma[] = [...new Set(rama.fotogramas.map((f) => f.entidad))]
    .filter((id) => !s.base.fotogramas.some((f) => f.entidad === id && f.t === momento))
    .map((id) => ({ t: momento, entidad: id, pos: enElMomento[id] }));
  return {
    ...s.base,
    id: `${s.id}-${rama.id}`,
    titulo: `${s.titulo}: ${rama.texto}`,
    fotogramas: [...s.base.fotogramas, ...anclas, ...rama.fotogramas],
    pasos: [...s.base.pasos, ...rama.pasos],
    duracion: rama.duracion,
  };
}

const SITUACIONES_BASE: readonly Situacion[] = [
  {
    id: "decide-2v1",
    titulo: "2 contra 1",
    fase: "ataque",
    pregunta: "El defensor ha salido a por ti y tu compañero está libre a tu derecha. ¿Qué haces?",
    cambiaria: "Si el defensor no sale a por ti y se queda tapando el pase, avanza y finaliza tú.",
    base: {
      id: "decide-2v1",
      titulo: "2 contra 1: ¿qué haces?",
      descripcion: "Conduces hacia el único defensor con un compañero abierto.",
      cancha: CANCHA,
      requisito: { campo: 3, porteros: 1 },
      entidades: [
        atacante("a", "A", "Tú", "ala", [4, 2]),
        atacante("b", "B", "Compañero", "ala", [4, -4]),
        defensor("d", "1", "Defensor", [11.5, 0]),
        porteroDe([19.2, 0]),
        pelota([5, 2]),
      ],
      fotogramas: [
        ...ruta("a", [1.6, 8.2, 1.4]),
        ...ruta("b", [1.6, 10.5, -4.2]),
        ...ruta("d", [1.6, 10.4, 0.9]),
        ...ruta("balon", [1.6, 9, 1.3]),
      ],
      pasos: [
        { t: 0, texto: "Conduces hacia el defensor." },
        { t: 1.2, texto: "El defensor sale a por ti. Decide." },
      ],
      duracion: 1.6,
      fuentes: ["S3"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "tirar",
        texto: "Tirar desde donde estás",
        correcta: false,
        consecuencia: "Tiras desde lejos y con el defensor delante: el balón choca con él y se pierde la superioridad.",
        fotogramas: [
          ...ruta("d", [2.2, 10.9, 1]),
          ...ruta("balon", [1.8, 9, 1.3], [2.1, 10.2, 1.05], [3, 7, 4.5]),
        ],
        pasos: [
          { t: 1.8, texto: "El tiro sale con el defensor encima…" },
          { t: 2.1, texto: "…y lo bloquea. Se acabó la ventaja." },
        ],
        duracion: 3.4,
      },
      {
        id: "pasar",
        texto: "Pasar ahora a tu compañero",
        correcta: true,
        consecuencia: "El defensor ya está comprometido contigo y no llega: tu compañero finaliza con ventaja.",
        fotogramas: [
          ...ruta("b", [2.4, 12.8, -3.9], [3.1, 14.5, -3]),
          ...ruta("po", [2.5, 19, -0.8]),
          ...ruta("balon", [1.75, 9, 1.3], [2.4, 13.2, -3.6], [3.1, 15.2, -2.7], [3.3, 15.3, -2.7], [3.9, 20, 0.9]),
        ],
        pasos: [
          { t: 1.75, texto: "Pase raso al espacio." },
          { t: 3.3, texto: "Tu compañero marca." },
        ],
        duracion: 4.2,
      },
      {
        id: "regatear",
        texto: "Intentar regatear al defensor",
        correcta: false,
        consecuencia: "Vas al 1 contra 1 teniendo un compañero libre: el defensor mete el pie y sale al contraataque.",
        fotogramas: [
          ...ruta("a", [2.5, 10.2, 2.3]),
          ...ruta("d", [2.5, 10.9, 1.5], [3.6, 7.5, 0.2]),
          ...ruta("balon", [2.4, 10.6, 1.9], [2.5, 10.6, 1.8], [3.6, 6.7, 0.2]),
        ],
        pasos: [
          { t: 1.8, texto: "Intentas salir por fuera…" },
          { t: 2.5, texto: "…el defensor roba y contraataca." },
        ],
        duracion: 3.9,
      },
    ],
  },
  {
    id: "decide-defensa-1v2",
    titulo: "Defender 1 contra 2",
    fase: "defensa",
    pregunta: "Eres el único defensor y el poseedor avanza. ¿Qué haces?",
    cambiaria: "Si el balón se le va largo o se queda de espaldas, puedes salir a robarlo.",
    contexto: CONTEXTO_1V2_PEGADO,
    base: {
      id: "decide-defensa-1v2",
      titulo: "1 contra 2: ¿qué haces?",
      descripcion: "Dos atacantes avanzan contra un defensor y el portero.",
      cancha: CANCHA,
      requisito: { campo: 3, porteros: 1 },
      entidades: [
        atacante("a", "A", "Atacante con balón", "ala", [3, 3]),
        atacante("b", "B", "Atacante sin balón", "ala", [3, -4]),
        defensor("d", "1", "Tú", [11, 0]),
        porteroDe([19.2, 0]),
        pelota([4, 3]),
      ],
      fotogramas: [
        ...ruta("a", [1.5, 7, 2.5]),
        ...ruta("b", [1.5, 8.5, -4]),
        ...ruta("d", [1.5, 11.6, 0.2]),
        ...ruta("balon", [1.5, 7.9, 2.4]),
      ],
      pasos: [
        { t: 0, texto: "Los dos atacantes avanzan." },
        { t: 1.2, texto: "El poseedor se acerca. Decide." },
      ],
      duracion: 1.5,
      fuentes: ["S3"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "salir",
        texto: "Salir a quitarle el balón",
        correcta: false,
        consecuencia: "Un pase te deja fuera de la jugada: el segundo atacante llega solo ante el portero.",
        fotogramas: [
          ...ruta("d", [2.4, 9.6, 2.2]),
          ...ruta("b", [3.1, 15, -2.6]),
          ...ruta("po", [3.5, 19, -0.8]),
          ...ruta("balon", [1.9, 8.2, 2.4], [2.7, 13.6, -2.8], [3.1, 15.7, -2.4], [3.3, 15.8, -2.4], [3.9, 20, 0.8]),
        ],
        pasos: [
          { t: 1.9, texto: "Sales y el poseedor pasa." },
          { t: 3.3, texto: "Gol: nadie protegía la portería." },
        ],
        duracion: 4.2,
      },
      {
        id: "marcar",
        texto: "Pegarte al atacante sin balón",
        correcta: false,
        consecuencia: "El poseedor avanza libre hasta la zona de tiro y finaliza sin oposición.",
        fotogramas: [
          ...ruta("d", [2.8, 11, -3]),
          ...ruta("b", [2.8, 11.5, -4.8]),
          ...ruta("a", [3, 13, 1.5]),
          ...ruta("po", [3.6, 19, 0.7]),
          ...ruta("balon", [3, 13.9, 1.4], [3.2, 14, 1.35], [3.8, 20, -0.9]),
        ],
        pasos: [
          { t: 1.8, texto: "Te vas con el que no tiene el balón." },
          { t: 3.2, texto: "El poseedor tira solo y marca." },
        ],
        duracion: 4.2,
      },
      {
        id: "retroceder",
        texto: "Retroceder por el centro y amagar",
        correcta: true,
        consecuencia: "Proteges el centro y ganas tiempo: el poseedor acaba tirando desde un ángulo peor y el portero lo para.",
        fotogramas: [
          ...ruta("d", [2.4, 13.4, 0.8], [3.2, 14.8, 1]),
          ...ruta("a", [3.2, 12.6, 4.8]),
          ...ruta("b", [3.2, 13.5, -3.5]),
          ...ruta("po", [3.4, 19.2, 0.8]),
          ...ruta("balon", [3.2, 13.5, 4.6], [3.4, 13.6, 4.55], [4.2, 19, 1.1]),
        ],
        pasos: [
          { t: 1.7, texto: "Retrocedes entre el balón y la portería, amagando." },
          { t: 3.4, texto: "Tiro forzado: el portero lo para." },
        ],
        duracion: 4.6,
      },
    ],
  },
  {
    id: "decide-salida",
    titulo: "Salida de presión",
    fase: "ataque",
    pregunta: "Recibes en la banda con un rival encima. ¿Qué haces?",
    cambiaria: "Si el rival no te sigue y te deja sitio, controla orientado y avanza sin pared.",
    base: {
      id: "decide-salida",
      titulo: "Salida de presión: ¿qué haces?",
      descripcion: "El portero te saca a la banda y el rival presiona.",
      cancha: CANCHA,
      requisito: { campo: 5, porteros: 1 },
      entidades: [
        porteroDe([-19.2, 0], "A"),
        atacante("i", "A", "Tú", "ala", [-14, 7.5]),
        atacante("c", "C", "Apoyo por dentro", "cierre", [-9, 1]),
        atacante("r", "B", "Banda contraria", "ala", [-13, -7.5]),
        defensor("r1", "1", "Rival que te presiona", [-10, 5.5]),
        defensor("r2", "2", "Segundo rival", [-11.5, -1.5]),
        pelota([-18.4, 0]),
      ],
      fotogramas: [
        ...ruta("r1", [1.8, -12.6, 8.4]),
        ...ruta("c", [1.8, -9.5, 3]),
        ...ruta("balon", [0.5, -18.4, 0], [1.3, -13.5, 7.2], [1.8, -13.4, 7.2]),
      ],
      pasos: [
        { t: 0, texto: "El portero saca a tu banda." },
        { t: 1.3, texto: "El rival llega. Decide." },
      ],
      duracion: 1.8,
      fuentes: ["S3", "S24"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "apoyo",
        texto: "Pasar al apoyo de dentro y correr por la banda",
        correcta: true,
        consecuencia: "La pared supera al rival: recibes por delante, con campo para avanzar.",
        fotogramas: [
          ...ruta("i", [3.6, -5.5, 8]),
          ...ruta("r1", [2.4, -11.7, 6.2], [3, -11, 5.5]),
          ...ruta("balon", [1.95, -13.4, 7.2], [2.5, -9.9, 3.3], [2.7, -9.8, 3.4], [3.5, -5, 7.4], [3.9, -3.8, 7.5]),
        ],
        pasos: [
          { t: 1.95, texto: "Pase al apoyo y carrera." },
          { t: 2.7, texto: "Devolución al espacio: presión superada." },
        ],
        duracion: 4.2,
      },
      {
        id: "portero",
        texto: "Devolverla al portero",
        correcta: false,
        consecuencia: "El portero ya la ha jugado y ningún rival la ha tocado: no puede volver a tocarla en su mitad. Es infracción y saca el rival.",
        fotogramas: [
          ...ruta("balon", [1.95, -13.4, 7.2], [2.8, -18.5, 0.6]),
          ...ruta("r2", [2.8, -13.5, -0.8]),
        ],
        pasos: [
          { t: 1.95, texto: "Cesión al portero…" },
          { t: 2.8, texto: "…la toca: el árbitro señala la infracción." },
        ],
        duracion: 3.4,
      },
      {
        id: "conducir",
        texto: "Conducir hacia dentro",
        correcta: false,
        consecuencia: "Vas hacia donde está la ayuda: te roban cerca de tu portería.",
        fotogramas: [
          ...ruta("i", [2.8, -12.5, 4]),
          ...ruta("r1", [2.8, -12.2, 5.4], [3.6, -14.6, 5.2]),
          ...ruta("balon", [2.8, -12, 3.7], [3, -12.1, 4], [3.6, -15.1, 4.9], [3.8, -15.2, 4.85], [4.4, -20, 0.6]),
        ],
        pasos: [
          { t: 1.95, texto: "Giras hacia el centro…" },
          { t: 2.8, texto: "…te roban y marcan." },
        ],
        duracion: 4.6,
      },
    ],
  },
  {
    id: "decide-segundo-palo",
    titulo: "El balón en la banda contraria",
    fase: "ataque",
    pregunta: "Tu compañero llega con ventaja por la izquierda y tú estás en la derecha. ¿Dónde vas?",
    cambiaria: "Si perderíais el balón y nadie quedara atrás, conviene quedarte a cubrir en vez de atacar el palo.",
    base: {
      id: "decide-segundo-palo",
      titulo: "Banda contraria: ¿dónde vas?",
      descripcion: "El ala izquierda avanza hacia el fondo; tú estás en el lado contrario.",
      cancha: CANCHA,
      requisito: { campo: 4, porteros: 1 },
      entidades: [
        atacante("i", "A", "Compañero con balón", "ala", [6, 7]),
        atacante("t", "T", "Tú", "ala", [6, -7]),
        defensor("d1", "1", "Defensor del balón", [10, 5]),
        defensor("d2", "2", "Defensor del área", [13, 0.5]),
        porteroDe([19.2, 0]),
        pelota([7, 7]),
      ],
      fotogramas: [
        ...ruta("i", [1.8, 13, 7]),
        ...ruta("d1", [1.8, 13.5, 5]),
        ...ruta("d2", [1.8, 15.5, 1.5]),
        ...ruta("po", [1.8, 19.2, 0.8]),
        ...ruta("balon", [1.8, 14, 6.9]),
      ],
      pasos: [
        { t: 0, texto: "Tu compañero avanza hacia el fondo." },
        { t: 1.4, texto: "La defensa bascula hacia el balón. Decide." },
      ],
      duracion: 1.8,
      fuentes: ["S3"],
      nivelEvidencia: "P",
    },
    opciones: [
      {
        id: "acercar",
        texto: "Acercarte al balón para apoyar",
        correcta: false,
        consecuencia: "Llevas defensores al lado del balón y nadie amenaza el palo lejano: el pase cruzado no tiene destino.",
        fotogramas: [
          ...ruta("t", [3.4, 12, 2]),
          ...ruta("d2", [3.4, 15, 2.8]),
          ...ruta("balon", [2.6, 14.6, 6.8], [3.3, 14.9, 3.4], [4, 10, 8]),
        ],
        pasos: [
          { t: 1.9, texto: "Vas hacia tu compañero." },
          { t: 3.3, texto: "El pase es interceptado." },
        ],
        duracion: 4.2,
      },
      {
        id: "palo",
        texto: "Atacar el segundo palo",
        correcta: true,
        consecuencia: "Llegas al espacio que la basculación deja libre: el pase cruzado te encuentra con la portería casi vacía.",
        fotogramas: [
          ...ruta("t", [3.4, 18.4, -2.2]),
          ...ruta("balon", [2.4, 14.4, 6.8], [3.4, 18.4, -1.5], [3.5, 18.45, -1.5], [3.7, 20, -0.8]),
        ],
        pasos: [
          { t: 1.9, texto: "Corres al palo lejano." },
          { t: 3.5, texto: "Gol en el segundo palo." },
        ],
        duracion: 4.2,
      },
      {
        id: "quedarte",
        texto: "Quedarte abierto en tu banda",
        correcta: false,
        consecuencia: "Estás libre, pero lejos: el pase largo tarda demasiado y la defensa llega.",
        fotogramas: [
          ...ruta("t", [3, 8, -7.8]),
          ...ruta("d2", [3.4, 14, -4.2]),
          ...ruta("balon", [2.4, 14.4, 6.8], [3.4, 14.1, -3.6], [4.2, 9, -2]),
        ],
        pasos: [
          { t: 1.9, texto: "Esperas abierto." },
          { t: 3.4, texto: "La defensa corta el pase antes de que llegue." },
        ],
        duracion: 4.4,
      },
    ],
  },
];

export const SITUACIONES: readonly Situacion[] = [...SITUACIONES_BASE, ...SITUACIONES_SISTEMAS, ...SITUACIONES_DEFENSA, ...SITUACIONES_TRANSICION, ...SITUACIONES_POSICIONAL, ...SITUACIONES_CONTEXTO, ...SITUACIONES_ACADEMIA, ...SITUACIONES_PORTERO, ...SITUACIONES_TECNICA];
