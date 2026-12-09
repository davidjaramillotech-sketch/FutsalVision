"use client";
import Link from "next/link";
import { casoPorId, casosDeSituacion } from "@/domain/casos-tacticos";

import { useEffect, useRef, useState } from "react";
import { escenaDeRama, gemelas, type Situacion } from "@/domain/decisiones";
import { ReproductorEscena } from "./ReproductorEscena";
import { Boton } from "./ui";

/**
 * Una situación «Decide tú»: se ve la jugada hasta el momento clave, se elige y se reproduce la
 * consecuencia desde ese momento, con la explicación. No guarda nada. Si la situación tiene contexto, se
 * dice el dato que la distingue antes de elegir y, al elegir, qué información importa, una alternativa
 * razonable, el error a evitar y un acceso a la misma jugada con el otro dato.
 */
export function DecideTu({ situacion, alCambiar, enfocar = false }: { situacion: Situacion; alCambiar?: (id: string) => void; enfocar?: boolean }) {
  const [elegida, setElegida] = useState<string | null>(null);
  const datoClave = useRef<HTMLParagraphElement>(null);
  // Al llegar desde la situación gemela, el botón pulsado desaparece: el foco pasa al dato que cambia.
  useEffect(() => {
    if (enfocar) datoClave.current?.focus();
  }, [enfocar]);
  const rama = situacion.opciones.find((o) => o.id === elegida);
  // Casos reales que enlazan esta situación (lote 84); el que la inspira ya se muestra arriba.
  const casosRelacionados = casosDeSituacion(situacion.id).filter((c) => c.id !== situacion.casoReal).slice(0, 2);
  const ctx = situacion.contexto;
  const otras = gemelas(situacion);

  return (
    <div className="space-y-4">
      {ctx ? (
        <p ref={datoClave} tabIndex={-1} className="max-w-prose rounded-(--radius-control) border-l-4 border-pista bg-linea px-4 py-3 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco">
          <span className="font-semibold">{ctx.variable}</span> <span data-contexto-valor>{ctx.valor}.</span> Es lo único que cambia respecto a{" "}
          {otras.length === 1 ? "su situación gemela" : "sus situaciones gemelas"}: fíjate en la cancha antes de elegir.
        </p>
      ) : null}

      {rama ? (
        <ReproductorEscena
          key={rama.id}
          escena={escenaDeRama(situacion, rama)}
          inicio={situacion.base.duracion}
          etiquetaMomento="Momento de la situación"
        />
      ) : (
        <ReproductorEscena key="base" escena={situacion.base} etiquetaMomento="Momento de la situación" />
      )}

      {situacion.casoReal && casoPorId(situacion.casoReal) ? (
        <p className="mb-2 max-w-prose text-sm" data-caso-real>
          Situación original inspirada en un caso real, no una reconstrucción del partido:{" "}
          <Link href={`/cancha?caso=${situacion.casoReal}`} className="font-semibold underline underline-offset-2">
            {casoPorId(situacion.casoReal)!.titulo}
          </Link>
          .
        </p>
      ) : null}
      <fieldset>
        <legend className="mb-2 max-w-prose text-lg font-semibold">{situacion.pregunta}</legend>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {situacion.opciones.map((o) => (
            <label key={o.id} className="relative block cursor-pointer">
              <input
                type="radio"
                name={`decision-${situacion.id}`}
                className="peer sr-only"
                checked={elegida === o.id}
                onChange={() => setElegida(o.id)}
              />
              <span className="flex min-h-12 items-center rounded-(--radius-control) border-2 border-borde-control bg-linea px-4 py-2 peer-checked:border-pista peer-checked:bg-seleccion peer-checked:font-semibold peer-checked:text-sobre-seleccion peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foco">
                {o.texto}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Siempre presente para que el lector de pantalla anuncie la consecuencia. */}
      <div role="status">
        {rama ? (
          <div className={`max-w-prose rounded-(--radius-control) border-l-4 px-4 py-3 ${rama.correcta ? "border-ok bg-ok-clara" : "border-peto-oscuro bg-aviso-clara"}`}>
            <p className="font-semibold">{rama.correcta ? "Buena decisión" : "Hay una opción mejor"}</p>
            <p>{rama.consecuencia}</p>
            {ctx ? (
              <dl className="mt-2 space-y-1">
                <div>
                  <dt className="inline font-semibold">Qué información importa:</dt> <dd className="inline">{ctx.importa}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Alternativa razonable:</dt> <dd className="inline">{ctx.alternativa}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Error a evitar:</dt> <dd className="inline">{ctx.evitar}</dd>
                </div>
              </dl>
            ) : null}
            <p className="mt-2">
              <span className="font-semibold">Cuándo cambiaría:</span> {situacion.cambiaria}
            </p>
            <p className="mt-1 text-sm">Pulsa «Continuar» (o «Paso siguiente») para ver qué pasa.</p>
          </div>
        ) : (
          <p className="text-sm text-grada-suave">Mira la jugada y elige. Después verás la consecuencia.</p>
        )}
      </div>
      {rama && casosRelacionados.length ? (
        <p className="max-w-prose text-sm" data-casos-situacion>
          <span className="font-semibold">Equipos reales en situaciones parecidas: </span>
          {casosRelacionados.map((c, i) => (
            <span key={c.id}>
              {i > 0 ? " · " : ""}
              <Link href={`/cancha?caso=${c.id}`} className="font-semibold underline underline-offset-2">
                {c.titulo}
              </Link>
            </span>
          ))}
        </p>
      ) : null}
      {rama ? (
        <div className="flex flex-wrap gap-3">
          <Boton variante="secundario" onClick={() => setElegida(null)}>
            Volver a la situación
          </Boton>
          {alCambiar
            ? otras.map((g) => (
                <Boton key={g.id} variante="secundario" onClick={() => alCambiar(g.id)}>
                  {`La misma jugada: ${g.contexto!.valor.toLowerCase()}`}
                </Boton>
              ))
            : null}
        </div>
      ) : null}
    </div>
  );
}
