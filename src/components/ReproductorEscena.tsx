"use client";

import { posicionesEn, type Escena } from "@/domain/escenas";
import { Cancha } from "./Cancha";
import { Reproductor } from "./Reproductor";
import { Evidencia } from "./ui";

/** Jugada táctica sobre la cancha entera, con los controles comunes de reproducción. */
export function ReproductorEscena({
  escena,
  leyenda = true,
  inicio,
  etiquetaMomento = "Momento de la jugada",
}: {
  escena: Escena;
  leyenda?: boolean;
  /** Instante en que empieza (continuar desde el momento de una decisión). */
  inicio?: number;
  etiquetaMomento?: string;
}) {
  const campo = escena.entidades.filter((e) => e.tipo === "campo");
  const hayRivales = campo.some((e) => e.equipo === "B");
  const hayPortero = escena.entidades.some((e) => e.tipo === "portero");
  const hayConos = escena.entidades.some((e) => e.tipo === "cono");

  return (
    <Reproductor
      inicio={inicio}
      duracion={escena.duracion}
      pasos={escena.pasos}
      etiquetaMomento={etiquetaMomento}
      dibujo={(t, estrecha) => (
        <Cancha escena={escena} posiciones={posicionesEn(escena, t)} vertical={estrecha} className={estrecha ? "max-h-[68dvh]" : ""} />
      )}
      leyenda={
        leyenda ? (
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
        ) : null
      }
      pie={<Evidencia nivel={escena.nivelEvidencia} fuentes={escena.fuentes} />}
    />
  );
}
