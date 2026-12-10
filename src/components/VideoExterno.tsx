"use client";

import { useState } from "react";
import { Boton } from "@/components/ui";
import type { GuiaVideo } from "@/domain/guia-video";
import { NOMBRE_IDIOMA, duracionLegible, urlInsercion, type RecursoVideo } from "@/domain/videos";
import { useEnLinea } from "@/lib/conexion";

/**
 * Vídeo de otra persona u organización, con el reproductor oficial de YouTube (lote 91). Hasta que se pulsa «Ver el
 * vídeo» no se pide nada a YouTube (ni la miniatura): así abrir la ficha no avisa a terceros. Necesita conexión y no
 * se guarda para verlo sin ella. Solo se carga un reproductor a la vez por ficha.
 */
export function VideosExternos({ videos, tituloEjercicio, guia }: { videos: RecursoVideo[]; tituloEjercicio: string; guia?: GuiaVideo }) {
  const [abierto, setAbierto] = useState<string | null>(null);
  const enLinea = useEnLinea();
  return (
    <div className="space-y-4" data-videos-externos>
      <p className="max-w-prose text-sm text-grada-suave">
        {videos.length === 1 ? "Un vídeo de otro autor que trata" : `${videos.length} vídeos de otros autores que tratan`} este tema. No son la
        demostración de «{tituloEjercicio}» ni los ha revisado un entrenador de Futsal Vision: úsalos para ver el gesto real y sigue la
        explicación de la ficha. Necesitan conexión y no se guardan en el dispositivo.
      </p>
      <ul className="space-y-4">
        {videos.map((v) => {
          const src = urlInsercion(v);
          const visible = abierto === v.id && src && enLinea;
          return (
            <li key={v.id} className="rounded-(--radius-panel) border-2 border-borde bg-linea p-4" data-video={v.id}>
              <p className="font-semibold">{v.titulo}</p>
              <p className="text-sm text-grada-suave">
                {[v.canal, v.plataforma === "youtube" ? "YouTube" : "enlace a su web", v.duracionSegundos ? duracionLegible(v.duracionSegundos) : "", NOMBRE_IDIOMA[v.idioma]]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {v.tituloOriginal !== v.titulo ? <p className="text-sm text-grada-suave">Título original: «{v.tituloOriginal}»</p> : null}
              <p className="mt-2 max-w-prose">
                <span className="font-semibold">Qué mirar:</span> {v.queVer}
              </p>
              {visible ? (
                <div className="mt-3 aspect-video w-full overflow-hidden rounded-(--radius-panel) bg-noche">
                  <iframe
                    src={src}
                    title={`Vídeo de YouTube: ${v.titulo}`}
                    className="size-full"
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    loading="lazy"
                  />
                </div>
              ) : null}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {visible ? (
                  <Boton variante="secundario" onClick={() => setAbierto(null)}>
                    Cerrar el vídeo
                  </Boton>
                ) : src ? (
                  <Boton variante="secundario" onClick={() => setAbierto(v.id)} disabled={!enLinea}>
                    Ver el vídeo
                  </Boton>
                ) : null}
                <a href={v.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-enlace underline underline-offset-4">
                  {v.plataforma === "youtube" ? "Abrir en YouTube" : `Ver en ${v.canal}`}
                  <span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </div>
              {!enLinea ? (
                <p className="mt-2 text-sm font-semibold" role="status">
                  Sin conexión: {v.modalidad === "enlace" ? "esta página" : "este vídeo"} no está disponible. La explicación y la demostración de la ficha sí.
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {guia && (guia.errores.length || guia.comprobar || guia.progresar) ? (
        <div className="max-w-prose rounded-(--radius-panel) border-l-4 border-pista bg-linea px-4 py-3" data-guia-video>
          <p className="font-semibold">Mientras lo ves, y luego al practicarlo</p>
          {guia.errores.length ? (
            <>
              <p className="mt-2 text-sm font-semibold text-grada-suave">Errores que debes saber reconocer</p>
              <ul className="list-disc space-y-1 pl-5">
                {guia.errores.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </>
          ) : null}
          {guia.comprobar ? (
            <p className="mt-2">
              <span className="font-semibold">Cómo saber si lo haces bien:</span> {guia.comprobar}
            </p>
          ) : null}
          {guia.progresar ? (
            <p className="mt-2">
              <span className="font-semibold">Cuando ya te salga:</span> {guia.progresar}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
