/**
 * Pitidos del entrenamiento guiado, generados en el dispositivo con Web Audio: sin archivos, sin red
 * y sin licencias de terceros.
 *
 * Los navegadores solo dejan sonar audio después de un gesto del usuario. Por eso `prepararSonido()`
 * se llama desde un toque (empezar, reanudar, activar el sonido); hasta entonces `pitar()` no hace
 * nada. Si el navegador no tiene Web Audio, todo falla en silencio: las señales visuales siguen.
 */

type Tipo = "cuenta" | "fin-serie" | "a-trabajar";

let contexto: AudioContext | null = null;

export function prepararSonido(): void {
  try {
    if (typeof window === "undefined" || typeof window.AudioContext !== "function") return;
    contexto ??= new window.AudioContext();
    if (contexto.state === "suspended") void contexto.resume();
  } catch {
    contexto = null;
  }
}

function tono(ctx: AudioContext, frecuencia: number, inicio: number, duracion: number) {
  const osc = ctx.createOscillator();
  const volumen = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = frecuencia;
  // Subida y bajada cortas para que no haga «clic».
  volumen.gain.setValueAtTime(0.0001, inicio);
  volumen.gain.exponentialRampToValueAtTime(0.25, inicio + 0.02);
  volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
  osc.connect(volumen).connect(ctx.destination);
  osc.start(inicio);
  osc.stop(inicio + duracion + 0.02);
}

/** Cuenta atrás: un pitido corto. Fin de serie: dos tonos bajando. A trabajar: un tono largo y agudo. */
export function pitar(tipo: Tipo): void {
  const ctx = contexto;
  if (!ctx || ctx.state !== "running") return;
  try {
    const t = ctx.currentTime;
    if (tipo === "cuenta") tono(ctx, 660, t, 0.12);
    else if (tipo === "fin-serie") {
      tono(ctx, 880, t, 0.18);
      tono(ctx, 590, t + 0.22, 0.25);
    } else tono(ctx, 990, t, 0.45);
  } catch {
    // Sin sonido: las señales visuales y el aviso para lectores de pantalla siguen funcionando.
  }
}

/** Vibración corta en móviles que la permiten. */
export function vibrar(ms: number | number[]): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") navigator.vibrate(ms);
  } catch {
    // Opcional.
  }
}
