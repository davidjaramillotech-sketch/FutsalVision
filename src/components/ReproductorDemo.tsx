"use client";

import { useState, type ReactNode } from "react";
import type { Demo } from "@/domain/catalogo-demos";
import type { Esquema } from "@/domain/demostraciones";
import type { Gesto } from "@/domain/gestos";
import { Reproductor } from "./Reproductor";
import { Evidencia, clasesBoton } from "./ui";
import { VistaEsquema } from "./VistaEsquema";
import { COLORES_GESTO, VistaGesto } from "./VistaGesto";

export function ReproductorDemo({ demo }: { demo: Demo }) {
  return demo.tipo === "esquema" ? <DemoEsquema demo={demo} /> : <DemoGesto demo={demo} />;
}

function DemoGesto({ demo }: { demo: Gesto }) {
  /** Seguir la acción con la cámara: por defecto, solo en pantallas estrechas; quien mira lo decide. */
  const [plano, setPlano] = useState<"accion" | "completo" | null>(null);
  const seguir = (estrecha: boolean) => (plano ?? (estrecha ? "accion" : "completo")) === "accion";
  const roles = [...new Set(demo.figuras.map((f) => f.rol ?? "jugador"))];
  const NOMBRE_ROL = { jugador: "Jugador", portero: "Portero", companero: "Compañero" } as const;
  const muestra = (color: string, contorno: string) => (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <rect x="1.5" y="1.5" width="13" height="13" rx="3" fill={color} stroke={contorno} strokeWidth="2" />
    </svg>
  );
  return (
    <Reproductor
      duracion={demo.duracion}
      pasos={demo.pasos}
      etiquetaMomento="Momento de la demostración"
      dibujo={(t, estrecha) => <VistaGesto gesto={demo} t={t} seguir={seguir(estrecha)} />}
      acciones={
        demo.camara
          ? (estrecha) => (
              <button type="button" aria-pressed={seguir(estrecha)} onClick={() => setPlano(seguir(estrecha) ? "completo" : "accion")} className={clasesBoton("secundario", "aria-pressed:border-pista aria-pressed:bg-pista-clara")}>
                {/* Casilla visible: marcada mientras la cámara sigue la acción. */}
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
                  <rect x="1.5" y="1.5" width="13" height="13" rx="2" fill={seguir(estrecha) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" />
                  {seguir(estrecha) ? <path d="m4.5 8.5 2.5 2.5 4.5-5" fill="none" stroke="var(--color-linea)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /> : null}
                </svg>
                Seguir la acción
              </button>
            )
          : undefined
      }
      nivelTitulo={4}
      leyenda={
        <ul className="mt-4 space-y-1 text-sm">
          {roles.map((rol) => {
            const c = COLORES_GESTO[rol];
            return (
              <li key={rol} className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{NOMBRE_ROL[rol]}:</span>
                {muestra(c.cerca, c.contorno === "#ffffff" ? "#0f2540" : c.contorno)}
                {demo.vista === "lateral" ? "lado cercano" : "lado izquierdo"}
                {muestra(c.lejos, c.contorno === "#ffffff" ? "#0f2540" : c.contorno)}
                {demo.vista === "lateral" ? "lado lejano" : "lado derecho"}
              </li>
            );
          })}
          {demo.vista === "lateral" ? (
            <li>Vista de lado: el brazo y la pierna más cercanos van en color claro; los del otro lado, más oscuros.</li>
          ) : (
            <li>Vista de frente: el lado derecho de la persona queda a la izquierda de la imagen y va más oscuro; el izquierdo, claro.</li>
          )}
          {demo.figuras.length > 1 ? (
            <li>{demo.figuras.map((f) => `${f.nombre}${f.etiqueta ? ` (${f.etiqueta})` : ""}`).join(" · ")}</li>
          ) : null}
          {demo.objetos.some((o) => o.tipo === "balon") ? <li>La línea discontinua es el recorrido del balón en este paso.</li> : null}
          {demo.camara ? <li>«Seguir la acción» acerca la cámara a quien toca el balón; desactívalo para ver la escena entera.</li> : null}
          {demo.balonFisico ? <li>El balón vuela con la gravedad real: las líneas de 1 y 2 metros marcan su altura.</li> : null}
          {tieneContactos(demo) ? <li>El anillo blanco señala la parte del cuerpo que toca el balón, con su nombre; el punto oscuro, la parte del balón que toca.</li> : null}
          {demo.objetos.some((o) => o.huella) ? <li>La línea fina y continua que queda es el recorrido de cada tiro, con su nombre, para compararlos.</li> : null}
          {demo.objetos.some((o) => o.tipo === "pared") ? <li>La zona gris es la pared.</li> : null}
        </ul>
      }
      pie={
        <>
          {demo.fidelidad ? <Fidelidad muestra={demo.fidelidad.muestra} noMuestra={demo.fidelidad.noMuestra} /> : null}
          <Evidencia nivel={demo.nivelEvidencia} fuentes={demo.fuentes} />
        </>
      }
    />
  );
}

/** ¿Hay algún contacto del balón con el cuerpo que se marque (los de la mano al lanzar no)? */
const tieneContactos = (g: Gesto) => g.objetos.some((o) => (o.fotogramas ?? []).some((f) => f.contacto && !f.contacto.punto.startsWith("mano")));

/** Separa lo que el dibujo enseña de verdad de lo que solo explica el texto. */
function Fidelidad({ muestra, noMuestra }: { muestra: string[]; noMuestra: string[] }) {
  return (
    <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
      <div>
        <p className="font-semibold">Lo que muestra el dibujo</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {muestra.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-semibold">Lo que no muestra (solo en el texto)</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {noMuestra.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DemoEsquema({ demo }: { demo: Esquema }) {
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
  const porteria = demo.marcas.some((m) => m.tipo === "porteria");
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
          {porteria ? (
            <li className="flex items-center gap-2">
              {muestra(
                <>
                  <rect width="16" height="16" rx="2" fill="var(--color-cancha)" />
                  <rect x="5.5" y="2" width="5" height="12" fill="rgb(255 255 255 / 0.22)" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
                </>,
              )}
              Portería (3 metros)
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
