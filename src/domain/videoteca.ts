/**
 * Videoteca (lote 107): el mismo manifiesto de `videos.ts`, ordenado para descubrirlo desde la biblioteca y desde las
 * lecciones. No añade recursos ni copia datos: clasifica cada vídeo por bloque y nivel y deriva sus relaciones con
 * lecciones y ejercicios a partir de las que ya existen (los ejercicios y las jugadas que acompaña cada vídeo).
 */
import { coincideTexto } from "./busqueda";
import { LECCIONES, type Leccion } from "./lecciones";
import { NOMBRE_PLATAFORMA, VIDEOS, type ModalidadVideo, type RecursoVideo } from "./videos";

export type BloqueVideo = "tecnica" | "ataque" | "defensa" | "portero" | "fisico";
export type NivelVideo = "iniciacion" | "intermedio" | "avanzado";

export const BLOQUES_VIDEO: readonly { id: BloqueVideo; nombre: string }[] = [
  { id: "tecnica", nombre: "Técnica individual" },
  { id: "ataque", nombre: "Táctica ofensiva" },
  { id: "defensa", nombre: "Táctica defensiva" },
  { id: "portero", nombre: "Porteros" },
  { id: "fisico", nombre: "Preparación física" },
];

export const NOMBRE_NIVEL_VIDEO: Record<NivelVideo, string> = {
  iniciacion: "Iniciación",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

/**
 * Bloque y nivel de cada vídeo. «Avanzado» reúne la formación para quien ya domina lo básico: sistemas completos,
 * charlas largas de entrenadores y análisis. Lo vigila `tests/unit/videoteca.test.ts`: ningún vídeo sin clasificar.
 */
const CLASIFICACION: Record<string, { bloque: BloqueVideo; nivel: NivelVideo }> = {
  // Lote 120: vídeos alojados por la app (se ven sin conexión si se guardan).
  "local-porteros-estiradas-y-recolocarse": { bloque: "portero", nivel: "intermedio" },
  "local-porteros-paradas-con-la-pierna": { bloque: "portero", nivel: "intermedio" },
  "local-futsal-pivot-funciones-3-1": { bloque: "ataque", nivel: "intermedio" },
  "yt-AGKO9grz0-M-1227": { bloque: "ataque", nivel: "iniciacion" },
  "yt-AGKO9grz0-M-1411": { bloque: "defensa", nivel: "iniciacion" },
  "yt-2BVBmx7tX8Q-1249": { bloque: "portero", nivel: "intermedio" },
  "yt-Ave_8m6o8Is": { bloque: "ataque", nivel: "intermedio" },
  "yt-Lfgt_NbUx6c": { bloque: "ataque", nivel: "intermedio" },
  "yt-xNSVJQE4G1I": { bloque: "ataque", nivel: "intermedio" },
  "yt-NIudxW9-7mY": { bloque: "ataque", nivel: "iniciacion" },
  "yt-Hto2SeeYG9E": { bloque: "ataque", nivel: "intermedio" },
  "yt-jwNZrK_D83k": { bloque: "ataque", nivel: "intermedio" },
  "yt-L06x0qKd-so": { bloque: "portero", nivel: "iniciacion" },
  "yt-n42Yzw36xes": { bloque: "defensa", nivel: "intermedio" },
  "yt-P-V8bUHR6MY": { bloque: "defensa", nivel: "iniciacion" },
  "yt-V-T8OCYhO0U": { bloque: "ataque", nivel: "iniciacion" },
  "yt-k3sM8e6g9TU": { bloque: "ataque", nivel: "intermedio" },
  "yt-i6vwGPmdPoI": { bloque: "portero", nivel: "avanzado" },
  "yt-5w9gzmpdOeU": { bloque: "ataque", nivel: "iniciacion" },
  "yt-STds7mQWTLI": { bloque: "ataque", nivel: "intermedio" },
  "yt-hbGc3O0mSo0": { bloque: "ataque", nivel: "iniciacion" },
  "yt-JEek2i6GFPI": { bloque: "ataque", nivel: "intermedio" },
  "yt-7tAQ0ik2yr4": { bloque: "defensa", nivel: "intermedio" },
  "yt-owoDz7NIjmw": { bloque: "ataque", nivel: "intermedio" },
  "yt-9YbywW-ycOI": { bloque: "ataque", nivel: "avanzado" },
  "yt-6Wx4xgovdqI": { bloque: "defensa", nivel: "iniciacion" },
  "yt-V6AOEKb0Abo": { bloque: "defensa", nivel: "intermedio" },
  "yt-nl_DEVFYh-g": { bloque: "fisico", nivel: "iniciacion" },
  "yt-h0yDwPtKgIo": { bloque: "ataque", nivel: "intermedio" },
  "yt-X28OoV4XF9A": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-NDUuh2i4eLw": { bloque: "ataque", nivel: "iniciacion" },
  "yt-A5BW9TYab3o": { bloque: "ataque", nivel: "intermedio" },
  "yt-g5ahmHIueJI": { bloque: "ataque", nivel: "intermedio" },
  "yt-xJ_wVS5L51E": { bloque: "ataque", nivel: "intermedio" },
  "yt-p4wR_6cqw6g": { bloque: "ataque", nivel: "iniciacion" },
  "yt-rm_fbSfzNFI": { bloque: "ataque", nivel: "intermedio" },
  "yt-yEHH3VwGtwA": { bloque: "defensa", nivel: "intermedio" },
  "yt-BYpeRngHevM": { bloque: "ataque", nivel: "iniciacion" },
  "yt--9ggTfHSUzc": { bloque: "ataque", nivel: "intermedio" },
  "yt-9KE6a_r1bLU": { bloque: "ataque", nivel: "intermedio" },
  "yt-RaKeFtR94gY": { bloque: "ataque", nivel: "iniciacion" },
  "yt-JoG6lDYAM14": { bloque: "ataque", nivel: "intermedio" },
  "yt-MG6CpTML72I": { bloque: "defensa", nivel: "intermedio" },
  "yt-ngKbXpKZ3VU": { bloque: "portero", nivel: "iniciacion" },
  "yt-F81MIbx3mvY": { bloque: "portero", nivel: "iniciacion" },
  "yt-t_nBgbrbyAA": { bloque: "portero", nivel: "iniciacion" },
  "yt-a4mvaQJsBx8": { bloque: "ataque", nivel: "intermedio" },
  "yt-FaLrF30WB_M": { bloque: "defensa", nivel: "intermedio" },
  // Lote 124: alternativas a los vídeos bloqueados.
  "yt-eMpu5GQbF58-30": { bloque: "fisico", nivel: "iniciacion" },
  "yt-eMpu5GQbF58-135": { bloque: "fisico", nivel: "iniciacion" },
  "yt-eMpu5GQbF58-150": { bloque: "fisico", nivel: "iniciacion" },
  "yt-eMpu5GQbF58-225": { bloque: "fisico", nivel: "intermedio" },
  "yt-eMpu5GQbF58-275": { bloque: "fisico", nivel: "iniciacion" },
  "yt-eMpu5GQbF58-285": { bloque: "fisico", nivel: "iniciacion" },
  "yt-eMpu5GQbF58-330": { bloque: "fisico", nivel: "iniciacion" },
  "yt-eMpu5GQbF58-340": { bloque: "fisico", nivel: "intermedio" },
  "yt-eMpu5GQbF58-350": { bloque: "fisico", nivel: "intermedio" },
  "yt-Yb6yPPLXMM8": { bloque: "fisico", nivel: "intermedio" },
  "yt--4LVK1crLSw": { bloque: "fisico", nivel: "intermedio" },
  "yt-AzZLYpEc93E": { bloque: "fisico", nivel: "iniciacion" },
  "yt-glnA5hh4EXs": { bloque: "fisico", nivel: "intermedio" },
  "yt-YiBqolSvDQg": { bloque: "fisico", nivel: "iniciacion" },
  "yt-FX-PGQSDNP8": { bloque: "fisico", nivel: "iniciacion" },
  "yt-Ae82sBA6JGo": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-Syvr7sWm3rU": { bloque: "tecnica", nivel: "iniciacion" },
  // Lote 121: externos nuevos.
  "yt-GuDv31ql0oo": { bloque: "fisico", nivel: "iniciacion" },
  "yt-iqpHgeGxo40": { bloque: "defensa", nivel: "intermedio" },
  "yt-cXU7vs_jepY": { bloque: "defensa", nivel: "intermedio" },
  "yt-8NMpYB6YeX0": { bloque: "ataque", nivel: "iniciacion" },
  "yt-q5QVVnrVuXI": { bloque: "ataque", nivel: "intermedio" },
  "yt-bxBuV0EOh5w": { bloque: "ataque", nivel: "intermedio" },
  "yt-muYmJuqr4j0": { bloque: "defensa", nivel: "intermedio" },
  "yt-WRzv31ikZOs": { bloque: "portero", nivel: "intermedio" },
  "yt-GtTN6xrcTSo": { bloque: "portero", nivel: "iniciacion" },
  "yt-ltrY1K8YbEA": { bloque: "fisico", nivel: "iniciacion" },
  "local-futsal-sistema-1-1-2-1-cierre": { bloque: "ataque", nivel: "iniciacion" },
  "local-futsal-ala-funciones-3-1": { bloque: "ataque", nivel: "iniciacion" },
  // Técnica individual
  "yt-8X5j57YHPSw": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-I2AZq3zbs5U": { bloque: "tecnica", nivel: "intermedio" },
  "yt-h88qrSc-M-Y": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-PuG-Ffhc-yM": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-QpLZ2VbBN0o": { bloque: "tecnica", nivel: "iniciacion" },
  "ftc-control-under-pressure": { bloque: "tecnica", nivel: "iniciacion" },
  "ftc-dribbling-to-beat-an-opponent": { bloque: "tecnica", nivel: "intermedio" },
  "ftc-passing-to-progress-play": { bloque: "tecnica", nivel: "intermedio" },
  "ftc-shooting-in-tight-spaces": { bloque: "tecnica", nivel: "intermedio" },
  "yt-WlywDwvx6QI": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-Fuddt_xH-7w": { bloque: "tecnica", nivel: "intermedio" },
  "yt-n2_mRDOcILQ": { bloque: "tecnica", nivel: "intermedio" },
  "yt-qrL4luxCsdA": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-jARlTstYBfs": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-f8Hlsn29LUY": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-eVGw3O8Vm5o": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-7MiEKmKN8EQ": { bloque: "tecnica", nivel: "iniciacion" },
  "fa-futsal-passing-receiving-and-combination-play": { bloque: "tecnica", nivel: "iniciacion" },
  "tt-7508770452303531269": { bloque: "tecnica", nivel: "iniciacion" },
  "tt-7485542729821326610": { bloque: "tecnica", nivel: "intermedio" },
  // Táctica ofensiva
  "yt-IakY8aoNjWc": { bloque: "ataque", nivel: "intermedio" },
  "yt-CTpRbKZD2Fc": { bloque: "ataque", nivel: "iniciacion" },
  "yt-rqh5a1g360s": { bloque: "ataque", nivel: "iniciacion" },
  "yt-2CHvC-SobAI": { bloque: "ataque", nivel: "intermedio" },
  "yt-Fm0g_NhTl_8": { bloque: "ataque", nivel: "intermedio" },
  "yt-dkMhF1h_2so": { bloque: "ataque", nivel: "intermedio" },
  "yt-cAuaptIpn5U": { bloque: "ataque", nivel: "intermedio" },
  "yt-4_DEqdkRyBU": { bloque: "ataque", nivel: "intermedio" },
  "yt-_lMLsPmJK8I": { bloque: "ataque", nivel: "avanzado" },
  "yt-wUsc-6OzD_s": { bloque: "ataque", nivel: "avanzado" },
  "yt-ol6fL3E1ePY": { bloque: "ataque", nivel: "avanzado" },
  "yt-4TJWi3H28-E": { bloque: "ataque", nivel: "avanzado" },
  "yt-GFUKYkf0qOs": { bloque: "ataque", nivel: "avanzado" },
  "ftc-3-1-system-role-of-the-pivot": { bloque: "ataque", nivel: "intermedio" },
  "ftc-1-3-system-space-and-verticality": { bloque: "ataque", nivel: "avanzado" },
  "yt-sHHFagXQVsI": { bloque: "ataque", nivel: "intermedio" },
  "yt-aLcjjjcsOUk": { bloque: "ataque", nivel: "avanzado" },
  "yt-DKWMASQzgkM": { bloque: "ataque", nivel: "intermedio" },
  "yt-9v55Hj7ZGow": { bloque: "ataque", nivel: "intermedio" },
  "fa-futsal-possession-and-counter-attacking": { bloque: "ataque", nivel: "intermedio" },
  "fa-linking-futsal-and-football": { bloque: "ataque", nivel: "intermedio" },
  "tt-7675298917654727956": { bloque: "ataque", nivel: "intermedio" },
  "tt-7625447754629909767": { bloque: "ataque", nivel: "intermedio" },
  // Táctica defensiva
  "yt-g4DSicux4jA": { bloque: "defensa", nivel: "intermedio" },
  "yt-7A6gm2_IQxQ": { bloque: "defensa", nivel: "intermedio" },
  "yt-iknsNTGAy7g": { bloque: "defensa", nivel: "iniciacion" },
  "yt-IpYqshZO7pU": { bloque: "defensa", nivel: "intermedio" },
  "yt-QX-BD29oo0U": { bloque: "defensa", nivel: "intermedio" },
  "yt-5t2aouhu5LI": { bloque: "defensa", nivel: "intermedio" },
  "yt-ImgBM-YKtVQ": { bloque: "defensa", nivel: "avanzado" },
  "yt-G6nv_P2iEFI": { bloque: "defensa", nivel: "avanzado" },
  "yt-uNHRTGGDuu0": { bloque: "defensa", nivel: "avanzado" },
  "yt-mmGUQazSNkU": { bloque: "defensa", nivel: "avanzado" },
  "yt-1g4MOpuOOBc": { bloque: "defensa", nivel: "iniciacion" },
  "yt-6qCnGP7pHAI": { bloque: "defensa", nivel: "iniciacion" },
  "fa-futsal-defensive-techniques": { bloque: "defensa", nivel: "iniciacion" },
  "fa-futsal-press-or-cover": { bloque: "defensa", nivel: "avanzado" },
  // Porteros
  "ftc-goalkeeper-techniques": { bloque: "portero", nivel: "iniciacion" },
  "yt-4fHDFZrqnn4": { bloque: "portero", nivel: "intermedio" },
  "yt-3tnBwiZ41vg": { bloque: "portero", nivel: "intermedio" },
  "yt-go_AoQ8eADk": { bloque: "portero", nivel: "intermedio" },
  "yt-45AQkdPB6n4": { bloque: "portero", nivel: "intermedio" },
  "ftc-saving-frontal-shots": { bloque: "portero", nivel: "intermedio" },
  "ftc-blocking-and-continuing-play": { bloque: "portero", nivel: "intermedio" },
  "ftc-defending-the-edge-of-the-penalty-area": { bloque: "portero", nivel: "avanzado" },
  "ftc-defending-from-the-goal-line": { bloque: "portero", nivel: "avanzado" },
  "ftc-defending-mid-range-shots": { bloque: "portero", nivel: "avanzado" },
  "yt-1LPbR9REAKA": { bloque: "portero", nivel: "iniciacion" },
  "yt-tIqEmuQ0MfY": { bloque: "portero", nivel: "intermedio" },
  "fa-futsal-goalkeeper-activation": { bloque: "portero", nivel: "iniciacion" },
  "fa-futsal-goalkeeper-technical-warm-up": { bloque: "portero", nivel: "iniciacion" },
  "fa-futsal-goalkeeping-fundamentals": { bloque: "portero", nivel: "intermedio" },
  "tt-7390727302008573190": { bloque: "portero", nivel: "intermedio" },
  // Preparación física
  "yt-OtsdH11G5gw": { bloque: "fisico", nivel: "intermedio" },
  "ftc-agility-speed-activation": { bloque: "fisico", nivel: "iniciacion" },
  "ftc-mulitball-passing": { bloque: "fisico", nivel: "intermedio" },
  "ftc-anaerobic-training-using-a-possession-game": { bloque: "fisico", nivel: "intermedio" },
  "ftc-gary-phillips-on-fitness": { bloque: "fisico", nivel: "avanzado" },
  // Lote 110
  "yt-siJcgZzQAoI": { bloque: "tecnica", nivel: "intermedio" },
  "yt-TnopVf6skKA": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-umsyKz_zAlk": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-IIeZ_Kbf-vg": { bloque: "tecnica", nivel: "intermedio" },
  "yt-UAqifUL3gKw": { bloque: "tecnica", nivel: "intermedio" },
  "yt-zAfsPt4nPD4": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-PYOMxVeVbSk": { bloque: "tecnica", nivel: "intermedio" },
  "yt-9XvnbiSCRII": { bloque: "tecnica", nivel: "intermedio" },
  "yt-gYufcG9Tbv4": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-u5-HcEuaQIw": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-81RwxAkBNBw": { bloque: "tecnica", nivel: "intermedio" },
  "yt-XdaWbUyo-lU": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-oXeFSkwqcfk": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-9I91nnjDqrU": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-sbTmK4Ju_2o": { bloque: "tecnica", nivel: "intermedio" },
  "yt-dKsjSQ3ICzs": { bloque: "ataque", nivel: "intermedio" },
  "yt-kZETEl8f9A0": { bloque: "ataque", nivel: "iniciacion" },
  "yt-_EvCoG4DQ-0": { bloque: "ataque", nivel: "intermedio" },
  "yt-WT1xKC8I9lk": { bloque: "ataque", nivel: "iniciacion" },
  "yt-SX4bvVi_DzA": { bloque: "ataque", nivel: "iniciacion" },
  "yt-JmLqqiLcUZ8": { bloque: "ataque", nivel: "intermedio" },
  "yt-po5MWI5vpts": { bloque: "ataque", nivel: "intermedio" },
  "yt-D1CeyfvT7QQ": { bloque: "ataque", nivel: "intermedio" },
  "yt-222MKZX4mA4": { bloque: "ataque", nivel: "intermedio" },
  "yt-WWDAUXx9H5g": { bloque: "defensa", nivel: "intermedio" },
  "yt-_wnjuNRjfTM": { bloque: "defensa", nivel: "avanzado" },
  "yt-hvihHzJUaKI": { bloque: "defensa", nivel: "avanzado" },
  "yt-YJXzl130S28": { bloque: "defensa", nivel: "intermedio" },
  "yt-mGwzgcbmzFk": { bloque: "defensa", nivel: "intermedio" },
  "yt-vdFfYVp5bhc": { bloque: "portero", nivel: "avanzado" },
  "yt-X1Hd2nyEzF4": { bloque: "portero", nivel: "intermedio" },
  "yt-_IWT-pWSDdQ": { bloque: "portero", nivel: "intermedio" },
  "yt-ue1GHuv826s": { bloque: "portero", nivel: "iniciacion" },
  "yt-h-Zdk8hBKVM": { bloque: "portero", nivel: "intermedio" },
  "yt-rD8B1XnK-fI": { bloque: "portero", nivel: "iniciacion" },
  "yt-ZuddTLknWXY": { bloque: "fisico", nivel: "iniciacion" },
  "yt-ougbplWKXYM": { bloque: "fisico", nivel: "intermedio" },
  "yt-GFS-DzHk_nQ": { bloque: "fisico", nivel: "intermedio" },
  "yt-Ot6EsGs1Wj8": { bloque: "fisico", nivel: "iniciacion" },
  "yt-VNdqiNQyG8Q": { bloque: "fisico", nivel: "iniciacion" },
  "yt-4YdMfn-OiT8": { bloque: "fisico", nivel: "intermedio" },
  "yt-CUDKXcI5X1o": { bloque: "fisico", nivel: "intermedio" },
  // Lote 113
  "yt-SLfGgFWt1yY": { bloque: "tecnica", nivel: "intermedio" },
  "yt-W5vTzDNARx4": { bloque: "tecnica", nivel: "iniciacion" },
  "yt-C3ElUhNr0DU": { bloque: "tecnica", nivel: "avanzado" },
  "yt-pyEp2yCQJg0": { bloque: "portero", nivel: "iniciacion" },
  "yt-j9IO9f2WJMc": { bloque: "ataque", nivel: "intermedio" },
  "yt-oKvZv9dH3fE": { bloque: "ataque", nivel: "intermedio" },
  "yt-B7-ihHYBZ3I": { bloque: "defensa", nivel: "intermedio" },
  "yt-VjrfF2NEjxw": { bloque: "defensa", nivel: "intermedio" },
};

/** Los vídeos del programa «11+» de FIFA: prevención, siempre de iniciación (es un calentamiento para todos). */
function esOnceMas(v: RecursoVideo): boolean {
  return v.canal === "FIFA" && v.tituloOriginal.startsWith('The "11+" Warm-up');
}

export function clasificacionDe(v: RecursoVideo): { bloque: BloqueVideo; nivel: NivelVideo } | undefined {
  if (esOnceMas(v)) return { bloque: "fisico", nivel: "iniciacion" };
  return CLASIFICACION[v.id];
}

/** Los vídeos que se pueden mostrar: los integrados. */
export function videosIntegrados(): RecursoVideo[] {
  return VIDEOS.filter((v) => v.estado === "integrado");
}

function sinRepetir(lista: RecursoVideo[]): RecursoVideo[] {
  const vistos = new Set<string>();
  return lista.filter((v) => (vistos.has(v.id) ? false : (vistos.add(v.id), true)));
}

/**
 * Vídeos de una lección: primero los de su jugada (si tiene `escenaId`), después los de sus ejercicios, sin repetir.
 * Así una lección enseña los mismos vídeos que el usuario verá al practicarla, sin otra lista que mantener.
 */
export function videosDeLeccion(l: Pick<Leccion, "escenaId" | "ejercicios">, max = 4): RecursoVideo[] {
  const integrados = videosIntegrados();
  const deJugada = l.escenaId ? integrados.filter((v) => (v.jugadas ?? []).includes(l.escenaId!)) : [];
  const deEjercicios = l.ejercicios.flatMap((id) => integrados.filter((v) => v.ejercicios.includes(id)));
  const candidatos = sinRepetir([...deJugada, ...deEjercicios]);
  // Lote 120: primero los que se ven en la app también sin conexión (locales); después, en su orden de siempre.
  // Lote 124: los bloqueados por su titular, al final (solo se abren en YouTube).
  const rango = (v: RecursoVideo) => (v.modalidad === "local" ? 0 : v.bloqueoInsercion ? 2 : 1);
  return [...candidatos].sort((a, b) => rango(a) - rango(b)).slice(0, max);
}

/** Lecciones que estudian lo mismo que el vídeo: comparten un ejercicio o su jugada. */
export function leccionesDeVideo(v: RecursoVideo): Leccion[] {
  const jugadas = new Set(v.jugadas ?? []);
  return LECCIONES.filter((l) => (l.escenaId && jugadas.has(l.escenaId)) || l.ejercicios.some((e) => v.ejercicios.includes(e)));
}

export interface FiltroVideos {
  texto?: string;
  bloque?: BloqueVideo | "";
  nivel?: NivelVideo | "";
  /**
   * `insercion`: se ve dentro de la app con el reproductor de su plataforma (con conexión); `enlace`: se abre en su
   * plataforma (FIFA, The FA, TikTok); `local` (lote 120): archivo de la app, se puede guardar para verlo sin conexión.
   */
  modalidad?: ModalidadVideo | "";
  idioma?: RecursoVideo["idioma"] | "";
  /** Lote 120: duración. Los vídeos sin duración conocida (páginas enlazadas) solo aparecen sin este filtro. */
  duracion?: TramoDuracion | "";
}

export type TramoDuracion = "corto" | "medio" | "largo";
export const TRAMOS_DURACION: { id: TramoDuracion; nombre: string; hasta: number }[] = [
  { id: "corto", nombre: "Hasta 1 min", hasta: 60 },
  { id: "medio", nombre: "De 1 a 5 min", hasta: 300 },
  { id: "largo", nombre: "Más de 5 min", hasta: Infinity },
];
export function tramoDe(segundos: number | undefined): TramoDuracion | undefined {
  if (!segundos) return undefined;
  return TRAMOS_DURACION.find((t) => segundos <= t.hasta)!.id;
}

export function filtrarVideos(lista: readonly RecursoVideo[], f: FiltroVideos): RecursoVideo[] {
  return lista.filter((v) => {
    const c = clasificacionDe(v);
    if (f.bloque && c?.bloque !== f.bloque) return false;
    if (f.nivel && c?.nivel !== f.nivel) return false;
    if (f.modalidad && v.modalidad !== f.modalidad) return false;
    if (f.idioma && v.idioma !== f.idioma) return false;
    if (f.duracion && tramoDe(v.duracionSegundos) !== f.duracion) return false;
    const texto = f.texto?.trim();
    // Lote 109: también por plataforma («tiktok», «the fa»).
    return !texto || coincideTexto([v.titulo, v.tituloOriginal, v.canal, v.queVer, NOMBRE_PLATAFORMA[v.plataforma]].join(" "), texto);
  });
}

const ORDEN_NIVEL: Record<NivelVideo, number> = { iniciacion: 0, intermedio: 1, avanzado: 2 };

const ORDEN_BLOQUE = Object.fromEntries(BLOQUES_VIDEO.map((b, i) => [b.id, i])) as Record<BloqueVideo, number>;

/**
 * Del más sencillo al más avanzado; a igual nivel, por bloque (técnica, ataque, defensa, porteros y físico) y, dentro
 * del bloque, los más cortos primero (más fáciles de ver en el móvil). El bloque evita que la primera página sean solo
 * las nueve partes del calentamiento «11+», que son las más cortas.
 */
export function ordenarVideos(lista: readonly RecursoVideo[]): RecursoVideo[] {
  return [...lista].sort((a, b) => {
    const ca = clasificacionDe(a);
    const cb = clasificacionDe(b);
    return (
      ORDEN_NIVEL[ca?.nivel ?? "avanzado"] - ORDEN_NIVEL[cb?.nivel ?? "avanzado"] ||
      ORDEN_BLOQUE[ca?.bloque ?? "fisico"] - ORDEN_BLOQUE[cb?.bloque ?? "fisico"] ||
      (a.duracionSegundos ?? Infinity) - (b.duracionSegundos ?? Infinity)
    );
  });
}

/** Recuento por bloque, para los chips del filtro. */
export function recuentoPorBloque(lista: readonly RecursoVideo[]): Record<BloqueVideo, number> {
  const r = Object.fromEntries(BLOQUES_VIDEO.map((b) => [b.id, 0])) as Record<BloqueVideo, number>;
  for (const v of lista) {
    const c = clasificacionDe(v);
    if (c) r[c.bloque]++;
  }
  return r;
}
