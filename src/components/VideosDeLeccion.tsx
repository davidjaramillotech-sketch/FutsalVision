"use client";

import Link from "next/link";
import { Seccion } from "@/components/ui";
import { MisVideos } from "@/components/MisVideos";
import { VideosExternos } from "@/components/VideoExterno";
import type { Leccion } from "@/domain/lecciones";
import { videosDeLeccion } from "@/domain/videoteca";

/**
 * Lote 107: los vídeos de otros autores que tratan lo mismo que la lección. Salen de su jugada y de sus ejercicios
 * (`videosDeLeccion`), así que son los mismos que la persona encontrará al practicar. Lote 121: sin vídeos de la app
 * la sección se queda solo con «Añadir un vídeo tuyo» (y los que se hayan añadido); la lección sigue completa.
 */
export function VideosDeLeccion({ leccion }: { leccion: Pick<Leccion, "id" | "titulo" | "escenaId" | "ejercicios"> }) {
  const videos = videosDeLeccion(leccion, 3);
  // Lote 121: la sección aparece también sin vídeos de la app, para poder añadir uno propio.
  return (
    <Seccion titulo="Míralo en vídeo">
      <div data-videos-leccion>
        {videos.length ? <VideosExternos videos={videos} tituloEjercicio={leccion.titulo} donde="lección" /> : null}
        <MisVideos destino={{ tipo: "leccion", id: leccion.id }} tituloDestino={leccion.titulo} />
        <p className="mt-3 text-sm">
          <Link href="/biblioteca/videos" className="font-semibold text-enlace underline underline-offset-4">
            Más vídeos en la videoteca
          </Link>
        </p>
      </div>
    </Seccion>
  );
}
