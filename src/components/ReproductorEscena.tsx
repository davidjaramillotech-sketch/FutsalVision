"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { pasoActivo, posicionesEn, type Escena } from "@/domain/escenas";
import { useApp } from "@/lib/almacen";
import { Cancha } from "./Cancha";
import { IconoPausa, IconoPlay, IconoReiniciar } from "./Iconos";
import { Evidencia, clasesBoton } from "./ui";

const VELOCIDADES = [
  { valor: 1, texto: "Normal" },
  { valor: 0.5, texto: "Lenta" },
  { valor: 0.25, texto: "Muy lenta" },
] as const;

function useMedia(consulta: string): boolean {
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

/**
 * Cancha con controles de reproducción. La animación solo empieza cuando la
 * persona pulsa "Reproducir"; quien prefiera no ver movimiento recorre la
 * jugada paso a paso. Los botones van encima de la cancha para que, en móvil,
 * se vea la jugada entera nada más pulsar.
 */
export function ReproductorEscena({ escena, leyenda = true }: { escena: Escena; leyenda?: boolean }) {
  const [t, setT] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [velocidad, setVelocidad] = useState<number>(1);
  const tRef = useRef(0);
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
      if (siguiente >= escena.duracion) {
        tRef.current = escena.duracion;
        setT(escena.duracion);
        setReproduciendo(false);
        return;
      }
      tRef.current = siguiente;
      setT(siguiente);
      cuadro = requestAnimationFrame(avanzar);
    });
    return () => cancelAnimationFrame(cuadro);
  }, [reproduciendo, velocidad, escena.duracion]);

  const irA = (momento: number) => {
    tRef.current = momento;
    setT(momento);
  };
  const enElFinal = t >= escena.duracion;
  const alternar = () => {
    if (!reproduciendo && enElFinal) irA(0);
    setReproduciendo(!reproduciendo);
  };
  const reiniciar = () => {
    setReproduciendo(false);
    irA(0);
  };

  const paso = pasoActivo(escena, t);
  const irAlPaso = (delta: 1 | -1) => {
    if (delta === 1) irA(paso + 1 < escena.pasos.length ? escena.pasos[paso + 1].t : escena.duracion);
    else irA(enElFinal ? escena.pasos[paso].t : escena.pasos[Math.max(0, paso - 1)].t);
  };
  const campo = escena.entidades.filter((e) => e.tipo === "campo");
  const hayRivales = campo.some((e) => e.equipo === "B");
  const hayPortero = escena.entidades.some((e) => e.tipo === "portero");
  const hayConos = escena.entidades.some((e) => e.tipo === "cono");

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {sinMovimiento ? (
            <>
              <button type="button" onClick={() => irAlPaso(1)} disabled={enElFinal} className={clasesBoton("accion")}>
                Paso siguiente
              </button>
              <button type="button" onClick={() => irAlPaso(-1)} disabled={t === 0} className={clasesBoton("secundario")}>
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
        </div>

        <div className="overflow-hidden rounded-(--radius-panel) bg-pista-oscura">
          <Cancha
            escena={escena}
            posiciones={posicionesEn(escena, t)}
            vertical={estrecha}
            className={estrecha ? "max-h-[68dvh]" : ""}
          />
        </div>

        <label htmlFor={`${id}-momento`} className="mt-3 block text-sm font-semibold">
          Momento de la jugada
        </label>
        <input
          id={`${id}-momento`}
          type="range"
          min={0}
          max={escena.duracion}
          step={0.05}
          value={t}
          onChange={(e) => {
            setReproduciendo(false);
            irA(Number(e.target.value));
          }}
          aria-valuetext={`${t.toFixed(1)} de ${escena.duracion.toFixed(1)} segundos. ${escena.pasos[paso].texto}`}
          className="h-11 w-full accent-pista"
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
                  <span className="flex min-h-11 cursor-pointer items-center bg-linea px-3 text-sm peer-checked:bg-pista peer-checked:font-semibold peer-checked:text-linea peer-focus-visible:outline-3 peer-focus-visible:-outline-offset-3 peer-focus-visible:outline-peto">
                    {v.texto}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <div>
        <h3 className="font-semibold">Paso a paso</h3>
        <ol className="mt-2 space-y-1">
          {escena.pasos.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                aria-current={i === paso ? "step" : undefined}
                onClick={() => {
                  setReproduciendo(false);
                  irA(p.t);
                }}
                className={`flex min-h-11 w-full gap-3 rounded-(--radius-control) px-3 py-2 text-left ${
                  i === paso ? "bg-pista-clara font-semibold" : "hover:bg-pared"
                }`}
              >
                <span className="cifra text-xl text-pista-oscura">{i + 1}</span>
                <span>{p.texto}</span>
              </button>
            </li>
          ))}
        </ol>

        {leyenda ? (
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block size-4 rounded-full border-2 border-grada bg-peto" />
              {hayRivales ? "Atacante" : "Jugador de campo"}
            </li>
            {hayRivales ? (
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="inline-block size-4 rounded-full border-2 border-grada bg-linea" />
                Defensor
              </li>
            ) : null}
            {hayPortero ? (
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="inline-block size-4 rounded-[3px] bg-portero" />
                Portero
              </li>
            ) : null}
            {hayConos ? (
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="inline-block size-0 border-x-8 border-b-[14px] border-x-transparent border-b-peto-oscuro" />
                Cono
              </li>
            ) : null}
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block w-6 border-t-2 border-dashed border-grada" />
              Pase o tiro
            </li>
          </ul>
        ) : null}

        <div className="mt-4">
          <Evidencia nivel={escena.nivelEvidencia} fuentes={escena.fuentes} />
        </div>
      </div>
    </div>
  );
}
