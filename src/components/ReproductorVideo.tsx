"use client";

import { useId, useRef, useState } from "react";

const VELOCIDADES = [
  { valor: 1, texto: "Normal" },
  { valor: 0.5, texto: "Lenta" },
  { valor: 0.25, texto: "Muy lenta" },
] as const;

/**
 * Vídeo de demostración con cámara lenta. La biblioteca inicial todavía no
 * incluye vídeos, así que lo habitual es ver el estado vacío.
 */
export function ReproductorVideo({
  src,
  titulo,
  alternativa,
}: {
  src?: string;
  titulo: string;
  /** Qué otra ayuda visual tiene la ficha mientras no haya vídeo. */
  alternativa: "cancha" | "demostracion" | null;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [velocidad, setVelocidad] = useState<number>(1);
  const [error, setError] = useState(false);
  const id = useId();

  if (!src || error) {
    return (
      <div className="rounded-(--radius-panel) border-2 border-dashed border-borde-control bg-linea px-5 py-6">
        <p className="font-semibold">{error ? "No se ha podido cargar el vídeo" : "Este ejercicio todavía no tiene vídeo"}</p>
        <p className="mt-1 max-w-prose text-grada-suave">
          {error ? "Comprueba tu conexión y vuelve a abrir la ficha. " : ""}
          {alternativa === "cancha"
            ? "Mientras tanto, sigue la animación sobre la cancha y la explicación paso a paso."
            : alternativa === "demostracion"
              ? "Mientras tanto, sigue la demostración animada y la explicación paso a paso."
              : "Mientras tanto, sigue la explicación paso a paso."}
        </p>
      </div>
    );
  }

  return (
    <div>
      <video
        ref={ref}
        src={src}
        controls
        playsInline
        preload="metadata"
        aria-label={`Vídeo de demostración: ${titulo}`}
        onError={() => setError(true)}
        className="w-full rounded-(--radius-panel) bg-grada"
      />
      <fieldset className="mt-3">
        <legend className="mb-1 text-sm font-semibold">Velocidad del vídeo</legend>
        <div className="flex flex-wrap gap-2">
          {VELOCIDADES.map((v) => (
            <label key={v.valor} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name={`${id}-velocidad`}
                className="size-5 accent-pista"
                checked={velocidad === v.valor}
                onChange={() => {
                  setVelocidad(v.valor);
                  if (ref.current) ref.current.playbackRate = v.valor;
                }}
              />
              {v.texto}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
