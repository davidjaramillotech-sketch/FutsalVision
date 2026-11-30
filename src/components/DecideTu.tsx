"use client";

import { useState } from "react";
import { escenaDeRama, type Situacion } from "@/domain/decisiones";
import { ReproductorEscena } from "./ReproductorEscena";
import { Boton, Evidencia } from "./ui";

/**
 * Una situación «Decide tú»: se ve la jugada hasta el momento clave, se elige y se reproduce la
 * consecuencia desde ese momento, con la explicación. No guarda nada.
 */
export function DecideTu({ situacion }: { situacion: Situacion }) {
  const [elegida, setElegida] = useState<string | null>(null);
  const rama = situacion.opciones.find((o) => o.id === elegida);

  return (
    <div className="space-y-4">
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
            <p className="mt-1 text-sm">Pulsa «Continuar» (o «Paso siguiente») para ver qué pasa.</p>
          </div>
        ) : (
          <p className="text-sm text-grada-suave">Mira la jugada y elige. Después verás la consecuencia.</p>
        )}
      </div>
      {rama ? (
        <Boton variante="secundario" onClick={() => setElegida(null)}>
          Volver a la situación
        </Boton>
      ) : null}
      <Evidencia
        nivel={situacion.base.nivelEvidencia}
        fuentes={situacion.base.fuentes}
        sinFuente="Situación de práctica habitual, sin una fuente publicada concreta."
      />
    </div>
  );
}
