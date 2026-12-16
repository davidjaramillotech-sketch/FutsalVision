"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Boton } from "@/components/ui";
import type { RecursoVideo } from "@/domain/videos";
import { useEnLinea } from "@/lib/conexion";
import { FalloGuardado, borrarVideo, guardarVideo, tamanoLegible, urlParaReproducir, useVideoGuardado } from "@/lib/videos-guardados";

/**
 * Reproductor integrado de los vídeos propios (lote 120): el archivo se ve dentro de Futsal Vision, con controles
 * propios (reproducir, ±5 s, progreso, volumen, velocidad y pantalla completa) y se puede guardar para verlo sin
 * conexión. Lo usan la videoteca, las fichas de ejercicio, las lecciones y la guía a través de `TarjetaVideo`: un solo
 * archivo para todas, sin copias.
 *
 * Estados que distingue: guardado (se ve sin conexión), con conexión (se descarga al verlo), sin conexión y no guardado
 * (no disponible ahora), cargando y error.
 */
const VELOCIDADES = [
  { valor: 1, texto: "Normal" },
  { valor: 0.5, texto: "Lenta" },
  { valor: 0.25, texto: "Muy lenta" },
] as const;

const tiempo = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/**
 * `propio` (lote 121): vídeo que la persona añadió; ya está en el dispositivo, así que no se ofrece guardarlo ni quitarlo
 * (se elimina desde su tarjeta, con confirmación).
 */
export function ReproductorLocal({ video: v, propio = false }: { video: RecursoVideo; propio?: boolean }) {
  const archivo = v.archivo!;
  const ref = useRef<HTMLVideoElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const id = useId();
  const enLinea = useEnLinea();
  const guardado = useVideoGuardado(archivo);
  const [fuente, setFuente] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(false);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [actual, setActual] = useState(0);
  const [duracion, setDuracion] = useState(v.duracionSegundos ?? 0);
  const [volumen, setVolumen] = useState(1);
  const [mudo, setMudo] = useState(false);
  const [velocidad, setVelocidad] = useState(1);
  const [completa, setCompleta] = useState(false);
  const [progreso, setProgreso] = useState<number | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  // Fuente: el Blob guardado (sin red) o el archivo del servidor. Cambia al guardar o borrar; las URL de Blob se revocan.
  useEffect(() => {
    let vivo = true;
    let creada: string | null = null;
    void urlParaReproducir(archivo).then(({ url, local }) => {
      if (!vivo) {
        if (local) URL.revokeObjectURL(url);
        return;
      }
      if (local) creada = url;
      setFuente(url);
      setError(false);
    });
    return () => {
      vivo = false;
      if (creada) URL.revokeObjectURL(creada);
    };
  }, [archivo, guardado]);

  useEffect(() => {
    const salir = () => setCompleta(document.fullscreenElement === caja.current);
    document.addEventListener("fullscreenchange", salir);
    return () => document.removeEventListener("fullscreenchange", salir);
  }, []);

  const disponible = guardado === true || enLinea;
  const el = () => ref.current;

  const alternar = () => {
    const x = el();
    if (!x || !disponible) return;
    if (x.paused) {
      setCargando(true);
      x.play().catch(() => setCargando(false));
    } else x.pause();
  };
  const mover = (segundos: number) => {
    const x = el();
    if (!x) return;
    x.currentTime = Math.min(Math.max(0, x.currentTime + segundos), Number.isFinite(x.duration) ? x.duration : x.currentTime + segundos);
  };
  const pantallaCompleta = async () => {
    const c = caja.current;
    if (!c) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
      } else {
        await c.requestFullscreen();
        // En el móvil, el vídeo horizontal se ve mejor en horizontal (si el sistema lo permite; si no, no pasa nada).
        await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.("landscape").catch(() => undefined);
      }
    } catch {
      // Pantalla completa no disponible: el vídeo sigue en la ficha.
    }
  };
  // Lote 124: la descarga se puede cancelar y, si falla, reintentar.
  const descarga = useRef<AbortController | null>(null);
  const [fallo, setFallo] = useState(false);
  const guardar = async () => {
    setAviso(null);
    setFallo(false);
    setProgreso(0);
    const control = new AbortController();
    descarga.current = control;
    try {
      await guardarVideo(archivo, setProgreso, control.signal);
      setAviso("Guardado y comprobado: ya lo puedes ver sin conexión.");
    } catch (e) {
      setAviso(e instanceof FalloGuardado ? e.message : "No se ha podido guardar.");
      setFallo(!(e instanceof FalloGuardado && e.tipo === "cancelada"));
    } finally {
      descarga.current = null;
      setProgreso(null);
    }
  };
  const cancelar = () => descarga.current?.abort();
  const quitar = async () => {
    await borrarVideo(archivo);
    setAviso("Quitado del dispositivo: ahora se ve solo con conexión.");
  };
  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== caja.current) return;
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      alternar();
    } else if (e.key === "ArrowLeft") mover(-5);
    else if (e.key === "ArrowRight") mover(5);
  };

  const estado =
    guardado === true
      ? "Guardado en el dispositivo: se ve sin conexión."
      : enLinea
        ? `Con conexión. Puedes guardarlo para verlo sin ella (${tamanoLegible(archivo.bytes)}).`
        : "Sin conexión y sin guardar: no está disponible ahora.";

  return (
    <div className="mt-3 max-w-2xl space-y-2" data-reproductor-local={v.id}>
      <div
        ref={caja}
        tabIndex={0}
        onKeyDown={teclas}
        role="group"
        aria-label={`Vídeo: ${v.titulo}. Espacio para reproducir o pausar; flechas para retroceder o avanzar 5 segundos.`}
        className={`overflow-hidden rounded-(--radius-panel) bg-noche focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco ${completa ? "flex flex-col justify-center" : ""}`}
      >
        <div className="relative">
          {disponible && fuente ? (
            <video
              ref={ref}
              src={fuente}
              poster={archivo.poster}
              preload="metadata"
              playsInline
              className={`w-full bg-noche ${completa ? "max-h-[85vh]" : "aspect-video"} object-contain`}
              onClick={alternar}
              onLoadedMetadata={(e) => {
                setDuracion(e.currentTarget.duration);
                e.currentTarget.playbackRate = velocidad;
              }}
              onTimeUpdate={(e) => setActual(e.currentTarget.currentTime)}
              onPlay={() => setReproduciendo(true)}
              onPlaying={() => setCargando(false)}
              onPause={() => setReproduciendo(false)}
              onWaiting={() => setCargando(true)}
              onCanPlay={() => setCargando(false)}
              onEnded={() => setReproduciendo(false)}
              onError={() => {
                setCargando(false);
                setError(true);
              }}
              data-estado={error ? "error" : reproduciendo ? "reproduciendo" : "pausa"}
            >
              {archivo.subtitulos ? <track kind="captions" src={archivo.subtitulos} srcLang="es" label="Español" /> : null}
            </video>
          ) : (
            <div className="flex aspect-video items-center justify-center p-6 text-center text-blanco">
              <p>{disponible ? "Preparando el vídeo…" : "Sin conexión: este vídeo no está guardado en el dispositivo."}</p>
            </div>
          )}
          {cargando && !error ? (
            <p className="absolute inset-x-0 top-2 mx-auto w-fit rounded-full bg-noche/80 px-3 py-1 text-sm text-blanco" aria-hidden="true">
              Cargando…
            </p>
          ) : null}
        </div>
        {error ? (
          <div className="bg-linea p-3">
            <p className="font-semibold">No se ha podido cargar el vídeo.</p>
            <p className="text-sm text-grada-suave">{enLinea ? "Puede ser un fallo puntual del servidor." : "No hay conexión y el vídeo no está guardado."}</p>
            <Boton
              variante="secundario"
              className="mt-2"
              onClick={() => {
                setError(false);
                el()?.load();
              }}
            >
              Reintentar
            </Boton>
          </div>
        ) : null}
        <div className="flex flex-wrap items-center gap-2 bg-linea p-2">
          <Boton variante="accion" onClick={alternar} disabled={!disponible || !fuente || error} aria-label={reproduciendo ? "Pausar" : "Reproducir"}>
            {reproduciendo ? "Pausa" : "Reproducir"}
          </Boton>
          <Boton variante="secundario" onClick={() => mover(-5)} disabled={!disponible || error} aria-label="Retroceder 5 segundos">
            −5 s
          </Boton>
          <Boton variante="secundario" onClick={() => mover(5)} disabled={!disponible || error} aria-label="Avanzar 5 segundos">
            +5 s
          </Boton>
          <span className="cifra text-sm" aria-live="off" data-tiempo>
            {tiempo(actual)} / {tiempo(duracion)}
          </span>
          <Boton variante="secundario" onClick={pantallaCompleta} disabled={!disponible || error} className="ml-auto">
            {completa ? "Salir de pantalla completa" : "Pantalla completa"}
          </Boton>
        </div>
        <div className="grid gap-2 bg-linea px-3 pb-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
          <label className="flex items-center gap-2 text-sm">
            <span className="shrink-0">Posición</span>
            <input
              type="range"
              min={0}
              max={duracion || 0}
              step="any"
              value={Math.min(actual, duracion || 0)}
              onChange={(e) => {
                const x = el();
                if (x) x.currentTime = Number(e.target.value);
              }}
              // Teclado explícito: con un valor decimal y paso libre, cada navegador movería la barra a su manera.
              onKeyDown={(e) => {
                const x = el();
                if (!x) return;
                const salto: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
                if (e.key in salto) mover(salto[e.key]);
                else if (e.key === "Home") x.currentTime = 0;
                else if (e.key === "End") x.currentTime = Number.isFinite(x.duration) ? x.duration : x.currentTime;
                else return;
                e.preventDefault();
              }}
              disabled={!disponible || error || !duracion}
              className="min-h-11 w-full"
              aria-valuetext={`${tiempo(actual)} de ${tiempo(duracion)}`}
            />
          </label>
          {archivo.audio ? (
          <label className="flex items-center gap-2 text-sm">
            <span>Volumen</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={mudo ? 0 : volumen}
              onChange={(e) => {
                const n = Number(e.target.value);
                setVolumen(n);
                setMudo(n === 0);
                const x = el();
                if (x) {
                  x.volume = n;
                  x.muted = n === 0;
                }
              }}
              className="min-h-11 w-28"
            />
          </label>
          ) : null}
          <label htmlFor={`${id}-vel`} className="flex items-center gap-2 text-sm">
            Velocidad
            <select
              id={`${id}-vel`}
              value={velocidad}
              onChange={(e) => {
                const n = Number(e.target.value);
                setVelocidad(n);
                const x = el();
                if (x) x.playbackRate = n;
              }}
              className="control min-h-11"
            >
              {VELOCIDADES.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.texto}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {propio ? null : (
      <div className="flex flex-wrap items-center gap-3" data-guardado={guardado === true ? "si" : guardado === false ? "no" : "comprobando"}>
        <p className="text-sm font-semibold">{estado}</p>
        {guardado === true ? (
          <Boton variante="secundario" onClick={quitar}>
            Quitar del dispositivo
          </Boton>
        ) : enLinea && guardado === false ? (
          <>
            <Boton variante="secundario" onClick={guardar} disabled={progreso !== null}>
              {progreso !== null ? `Guardando… ${Math.round(progreso * 100)} %` : fallo ? "Reintentar la descarga" : "Guardar para verlo sin conexión"}
            </Boton>
            {progreso !== null ? (
              <Boton variante="secundario" onClick={cancelar}>
                Cancelar la descarga
              </Boton>
            ) : null}
          </>
        ) : null}
      </div>
      )}
      <p role="status" className="text-sm">
        {aviso}
      </p>
    </div>
  );
}
