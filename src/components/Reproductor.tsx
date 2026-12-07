// Sin "use client": solo lo importan componentes de cliente (ReproductorEscena y ReproductorDemo), y
// recibe una función de dibujo, que no se podría pasar desde el servidor.
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Paso } from "@/domain/escenas";
import { useApp } from "@/lib/almacen";
import { IconoPausa, IconoPlay, IconoReiniciar } from "./Iconos";
import { clasesBoton } from "./ui";

const VELOCIDADES = [
  { valor: 1, texto: "Normal" },
  { valor: 0.5, texto: "Lenta" },
  { valor: 0.25, texto: "Muy lenta" },
] as const;

export function useMedia(consulta: string): boolean {
  return useSyncExternalStore(
    (alCambiar) => {
      const mq = window.matchMedia(consulta);
      mq.addEventListener("change", alCambiar);
      return () => mq.removeEventListener("change", alCambiar);
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}

function pasoEn(pasos: Paso[], t: number): number {
  let activo = 0;
  pasos.forEach((p, i) => {
    if (t >= p.t) activo = i;
  });
  return activo;
}

/**
 * Controles comunes de las animaciones (jugadas tácticas y demostraciones de ejercicios). La animación
 * solo empieza cuando la persona pulsa «Reproducir»; con movimiento reducido se recorre paso a paso.
 * Los botones van encima del dibujo para que, en móvil, se vea entero nada más pulsar.
 */
export function Reproductor({
  duracion,
  pasos,
  etiquetaMomento,
  dibujo,
  acciones,
  leyenda,
  pie,
  nivelTitulo = 3,
  inicio = 0,
}: {
  duracion: number;
  pasos: Paso[];
  /** Nombre del control deslizante, p. ej. «Momento de la jugada». */
  etiquetaMomento: string;
  dibujo: (t: number, estrecha: boolean) => ReactNode;
  /** Botones propios de la vista (p. ej. seguir la acción), junto a los de reproducción. */
  acciones?: (estrecha: boolean) => ReactNode;
  leyenda?: ReactNode;
  pie?: ReactNode;
  /** Nivel del encabezado «Paso a paso»: 4 cuando el reproductor cuelga de otro h3. */
  nivelTitulo?: 3 | 4;
  /** Instante en que empieza (para continuar una jugada desde un momento concreto). */
  inicio?: number;
}) {
  const [t, setT] = useState(inicio);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [velocidad, setVelocidad] = useState<number>(1);
  const tRef = useRef(inicio);
  const id = useId();
  const estrecha = useMedia("(max-width: 639px)");
  const pideMenosMovimiento = useMedia("(prefers-reduced-motion: reduce)");
  const app = useApp();
  const sinMovimiento = pideMenosMovimiento || Boolean(app?.datos.ajustes.reducirMovimiento);

  useEffect(() => {
    if (!reproduciendo) return;
    let anterior = performance.now();
    let cuadro = requestAnimationFrame(function avanzar(ahora) {
      const siguiente = tRef.current + ((ahora - anterior) / 1000) * velocidad;
      anterior = ahora;
      if (siguiente >= duracion) {
        tRef.current = duracion;
        setT(duracion);
        setReproduciendo(false);
        return;
      }
      tRef.current = siguiente;
      setT(siguiente);
      cuadro = requestAnimationFrame(avanzar);
    });
    return () => cancelAnimationFrame(cuadro);
  }, [reproduciendo, velocidad, duracion]);

  const irA = (momento: number) => {
    tRef.current = momento;
    setT(momento);
  };
  const enElFinal = t >= duracion;
  const alternar = () => {
    // Al repetir desde el final se vuelve al punto de partida (el momento de la decisión, si lo hay).
    if (!reproduciendo && enElFinal) irA(inicio);
    setReproduciendo(!reproduciendo);
  };
  const reiniciar = () => {
    setReproduciendo(false);
    irA(0);
  };

  const paso = pasoEn(pasos, t);
  const Titulo = nivelTitulo === 4 ? "h4" : "h3";
  const irAlPaso = (delta: 1 | -1) => {
    if (delta === 1) irA(paso + 1 < pasos.length ? pasos[paso + 1].t : duracion);
    else irA(enElFinal ? pasos[paso].t : pasos[Math.max(0, paso - 1)].t);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {sinMovimiento ? (
            <>
              {/* aria-disabled y no disabled: así el foco no se pierde al llegar al primer o al último paso. */}
              <button
                type="button"
                aria-disabled={enElFinal}
                onClick={() => (enElFinal ? undefined : irAlPaso(1))}
                className={clasesBoton("accion", "aria-disabled:cursor-not-allowed aria-disabled:opacity-50")}
              >
                Paso siguiente
              </button>
              <button
                type="button"
                aria-disabled={t === 0}
                onClick={() => (t === 0 ? undefined : irAlPaso(-1))}
                className={clasesBoton("secundario", "aria-disabled:cursor-not-allowed aria-disabled:opacity-50")}
              >
                Paso anterior
              </button>
            </>
          ) : (
            <button type="button" onClick={alternar} className={clasesBoton("accion", "min-w-36")}>
              {reproduciendo ? <IconoPausa /> : <IconoPlay />}
              {reproduciendo ? "Pausar" : t > 0 && !enElFinal ? "Continuar" : "Reproducir"}
            </button>
          )}
          <button type="button" onClick={reiniciar} className={clasesBoton("secundario")}>
            <IconoReiniciar />
            Reiniciar
          </button>
          {acciones?.(estrecha)}
        </div>

        <div className="overflow-hidden rounded-(--radius-panel) border-2 border-trazo/80 bg-pista-oscura">{dibujo(t, estrecha)}</div>

        <label htmlFor={`${id}-momento`} className="mt-3 block text-sm font-semibold">
          {etiquetaMomento}
        </label>
        <input
          id={`${id}-momento`}
          type="range"
          min={0}
          max={duracion}
          step={0.05}
          value={t}
          onChange={(e) => {
            setReproduciendo(false);
            irA(Number(e.target.value));
          }}
          aria-valuetext={`${t.toFixed(1)} de ${duracion.toFixed(1)} segundos. ${pasos[paso].texto}`}
          className="h-11 w-full accent-accion"
        />

        {sinMovimiento ? null : (
          <fieldset className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <legend className="float-left text-sm font-semibold">Velocidad</legend>
            <div className="flex overflow-hidden rounded-(--radius-control) border-[1.5px] border-borde-control">
              {VELOCIDADES.map((v) => (
                <label key={v.valor} className="relative">
                  <input
                    type="radio"
                    name={`${id}-velocidad`}
                    className="peer sr-only"
                    checked={velocidad === v.valor}
                    onChange={() => setVelocidad(v.valor)}
                  />
                  <span className="flex min-h-11 cursor-pointer items-center bg-linea px-3 text-sm peer-checked:bg-pista peer-checked:font-semibold peer-checked:text-blanco peer-focus-visible:outline-3 peer-focus-visible:-outline-offset-3 peer-focus-visible:outline-foco">
                    {v.texto}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <div>
        <Titulo className="font-semibold">Paso a paso</Titulo>
        {/* Anuncia el paso al avanzar o retroceder; con la animación en marcha no habla cada fotograma. */}
        <p className="sr-only" aria-live="polite">
          {reproduciendo ? "" : `Paso ${paso + 1} de ${pasos.length}: ${pasos[paso].texto}`}
        </p>
        <ol className="mt-2 space-y-1">
          {pasos.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                aria-current={i === paso ? "step" : undefined}
                onClick={() => {
                  setReproduciendo(false);
                  irA(p.t);
                }}
                className={`flex min-h-11 w-full gap-3 rounded-(--radius-control) px-3 py-2 text-left ${
                  i === paso ? "bg-pista-clara font-semibold shadow-[inset_4px_0_0_var(--color-accion)]" : "hover:bg-pared"
                }`}
              >
                <span className="cifra text-xl text-enlace">{i + 1}</span>
                <span>{p.texto}</span>
              </button>
            </li>
          ))}
        </ol>
        {leyenda}
        {pie ? <div className="mt-4">{pie}</div> : null}
      </div>
    </div>
  );
}
