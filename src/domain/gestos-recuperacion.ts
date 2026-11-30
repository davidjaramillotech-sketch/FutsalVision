import { HUESOS, construirPose, type FotogramaPose, type Gesto, type Pose, type PosturaPorPuntos } from "./gestos";

/**
 * Ilustraciones del gesto de la recuperación (ampliación, lote 1). Mismas reglas que `gestos-datos.ts`:
 * figuras esquemáticas de práctica de campo [P], sin revisión de un entrenador ni de un fisioterapeuta.
 * Lo que el modelo no puede dibujar con fidelidad (círculos de tobillo, giros de la columna, rotación de
 * cadera) no se dibuja: lo dicen los pasos, y los ejercicios que dependen de ello quedan sin
 * ilustración (ver la lista de pendientes en las pruebas de calidad de las demostraciones).
 */

const TOBILLO = HUESOS.tobillo;
const CADERA_DE_PIE = HUESOS.muslo + HUESOS.pierna + HUESOS.tobillo;
const AMBOS = ["pie:0", "pie:1"] as NonNullable<FotogramaPose["apoyos"]>;
const PUNTAS = ["punta:0", "punta:1"] as NonNullable<FotogramaPose["apoyos"]>;

// ── Elevaciones lentas de talón, con una mano en la pared ──
const PARED = 0.5;
const talonesAbajo = construirPose({
  cadera: [0, CADERA_DE_PIE - 0.005],
  tronco: 2,
  tobillos: [[0, TOBILLO], [0, TOBILLO]],
  manos: [[PARED - 0.04, 1.2], [0.06, 0.88]],
  ancla: "tobillo:0",
});
const ARRIBA = 0.15;
const talonesArriba = construirPose({
  cadera: [0.03, CADERA_DE_PIE - 0.005 + ARRIBA - TOBILLO],
  tronco: 2,
  tobillos: [[0.03, ARRIBA], [0.03, ARRIBA]],
  pies: [38, 38],
  manos: [[PARED - 0.04, 1.26], [0.09, 0.95]],
  ancla: "punta:0",
});

// ── Elevaciones de brazos por los lados (vista frontal) ──
const frontal = (o: Omit<PosturaPorPuntos, "vista">): Pose => construirPose({ ...o, vista: "frontal" });
const DE_PIE_FRONTAL = { cadera: [0, 0.945] as [number, number], tronco: 0, tobillos: [[-0.12, 0.085], [0.12, 0.085]] as [[number, number], [number, number]], ancla: "tobillo:0" as const };
const brazosAbajo = frontal({ ...DE_PIE_FRONTAL, manos: [[-0.3, 0.95], [0.3, 0.95]] });
const brazosEnCruz = frontal({ ...DE_PIE_FRONTAL, manos: [[-0.8, 1.42], [0.8, 1.42]] });
const brazosArriba = frontal({ ...DE_PIE_FRONTAL, manos: [[-0.24, 2.02], [0.24, 2.02]] });

export const GESTOS_RECUPERACION: Gesto[] = [
  {
    id: "talones-lentos",
    tipo: "gesto",
    vista: "lateral",
    titulo: "Elevaciones lentas de talón",
    descripcion: "De pie, con una mano en la pared, sube a puntillas con los dos pies, aguanta un segundo y baja despacio.",
    ancho: 2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: talonesAbajo, apoyos: AMBOS },
          { t: 1.0, pose: talonesArriba, apoyos: PUNTAS },
          { t: 2.0, pose: talonesArriba, curva: "lineal", apoyos: PUNTAS },
          { t: 5.0, pose: talonesAbajo, curva: "lineal", apoyos: AMBOS },
          { t: 5.6, pose: talonesAbajo, curva: "lineal", apoyos: AMBOS },
        ],
      },
    ],
    objetos: [{ id: "pared", tipo: "pared", nombre: "Pared", inicio: [PARED, 0] }],
    pasos: [
      { t: 0, texto: "De pie, con una mano en la pared o en el respaldo de una silla." },
      { t: 0.1, texto: "Sube despacio a puntillas con los dos pies, con el peso sobre el dedo gordo." },
      { t: 1.0, texto: "Aguanta un segundo arriba…" },
      { t: 2.0, texto: "…y baja en tres segundos. 10 veces. Los círculos de tobillo y los dedos, sentado, no se dibujan." },
    ],
    duracion: 5.8,
    fuentes: [],
    nivelEvidencia: "P",
  },
  {
    id: "brazos-elevaciones",
    tipo: "gesto",
    vista: "frontal",
    titulo: "Elevaciones de brazos por los lados",
    descripcion: "Visto de frente: los brazos suben despacio por los lados hasta arriba y bajan igual, sin encoger los hombros.",
    ancho: 2,
    figuras: [
      {
        id: "j",
        nombre: "Jugador",
        fotogramas: [
          { t: 0, pose: brazosAbajo, apoyos: AMBOS },
          { t: 1.5, pose: brazosEnCruz, curva: "lineal", apoyos: AMBOS },
          { t: 3.0, pose: brazosArriba, curva: "lineal", apoyos: AMBOS },
          { t: 4.5, pose: brazosEnCruz, curva: "lineal", apoyos: AMBOS },
          { t: 6.0, pose: brazosAbajo, curva: "lineal", apoyos: AMBOS },
        ],
      },
    ],
    objetos: [],
    pasos: [
      { t: 0, texto: "De pie, con los brazos relajados." },
      { t: 0.1, texto: "Súbelos despacio por los lados, sin encoger los hombros…" },
      { t: 3.0, texto: "…hasta arriba, y bájalos igual de lento. 8 veces. Los círculos de hombros y el cuello no se dibujan." },
    ],
    duracion: 6.4,
    fuentes: [],
    nivelEvidencia: "P",
  },
];
