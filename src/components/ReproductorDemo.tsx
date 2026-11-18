"use client";

import type { ReactNode } from "react";
import type { Esquema } from "@/domain/demostraciones";
import { Reproductor } from "./Reproductor";
import { Evidencia } from "./ui";
import { VistaEsquema } from "./VistaEsquema";

/** Qué es cada demostración, dicho en la ficha: ninguna es un vídeo ni está validada por un entrenador. */
export const TIPO_DEMO = {
  esquema: "Esquema del ejercicio · vista desde arriba",
} as const;

export function ReproductorDemo({ demo }: { demo: Esquema }) {
  const personas = demo.piezas.filter((p) => p.tipo === "campo" || p.tipo === "portero");
  /** «Jugador de fuera (1, 2, 3)», «Quien pasa (P)»…: el nombre sin número y sus etiquetas. */
  const nombres = (grupo: typeof personas) => {
    const porNombre = new Map<string, string[]>();
    for (const p of grupo) {
      const base = p.nombre.replace(/\s+\d+$/, "");
      porNombre.set(base, [...(porNombre.get(base) ?? []), p.etiqueta]);
    }
    return [...porNombre].map(([n, et]) => `${n} (${[...new Set(et)].join(", ")})`).join(" · ");
  };
  const propios = personas.filter((p) => p.tipo === "campo" && p.equipo !== "B");
  const rivales = personas.filter((p) => p.tipo === "campo" && p.equipo === "B");
  const porteros = personas.filter((p) => p.tipo === "portero");
  const conos = demo.piezas.some((p) => p.tipo === "cono");
  const balon = demo.piezas.some((p) => p.tipo === "balon");
  const pared = demo.marcas.some((m) => m.tipo === "pared");
  const dianas = [...new Set(demo.marcas.filter((m) => m.tipo === "diana").map((m) => m.texto ?? "Zona marcada"))];
  /** Muestra de la leyenda dibujada como en el esquema (SVG de 16 px). */
  const muestra = (contenido: ReactNode) => (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      {contenido}
    </svg>
  );

  return (
    <Reproductor
      duracion={demo.duracion}
      pasos={demo.pasos}
      etiquetaMomento="Momento de la demostración"
      dibujo={(t, estrecha) => <VistaEsquema esquema={demo} t={t} vertical={estrecha} />}
      nivelTitulo={4}
      leyenda={
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {propios.length ? (
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block size-4 shrink-0 rounded-full border-2 border-grada bg-peto" />
              {nombres(propios)}
            </li>
          ) : null}
          {rivales.length ? (
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block size-4 shrink-0 rounded-full border-2 border-grada bg-linea" />
              {nombres(rivales)}
            </li>
          ) : null}
          {porteros.length ? (
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block size-4 shrink-0 rounded-[3px] bg-portero" />
              {nombres(porteros)}
            </li>
          ) : null}
          <li className="flex items-center gap-2">
            {muestra(<path d="M15 8 3 2v12z" fill="#ffffff" stroke="#0f2540" strokeWidth="1.5" strokeLinejoin="round" />)}
            Hacia dónde mira
          </li>
          <li className="flex items-center gap-2">
            {muestra(
              <>
                <path d="M1 8h12" stroke="#5d6f86" strokeWidth="2" />
                <path d="M10 4.5 14 8l-4 3.5" fill="none" stroke="#5d6f86" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </>,
            )}
            Recorrido de la persona en este paso
          </li>
          {conos ? (
            <li className="flex items-center gap-2">
              {muestra(<path d="M8 2 14.5 14h-13z" fill="#ffc61a" stroke="#0f2540" strokeWidth="1.5" strokeLinejoin="round" />)}
              Cono
            </li>
          ) : null}
          {pared ? (
            <li className="flex items-center gap-2">
              {muestra(<rect x="1" y="5" width="14" height="6" rx="1" fill="#d7dde5" stroke="#0f2540" strokeWidth="1.5" />)}
              Pared
            </li>
          ) : null}
          {dianas.map((texto) => (
            <li key={texto} className="flex items-center gap-2">
              {muestra(<rect x="1" y="5" width="14" height="6" rx="1" fill="#ffc61a" stroke="#0f2540" strokeWidth="1.5" />)}
              {texto}
            </li>
          ))}
          {balon ? (
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block w-6 border-t-2 border-dashed border-grada" />
              Recorrido del balón
            </li>
          ) : null}
        </ul>
      }
      pie={<Evidencia nivel={demo.nivelEvidencia} fuentes={demo.fuentes} />}
    />
  );
}
