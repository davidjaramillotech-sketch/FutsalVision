"use client";

import Link from "next/link";
import { Seccion } from "@/components/ui";
import { VideosExternos } from "@/components/VideoExterno";
import type { Leccion } from "@/domain/lecciones";
import { videosDeLeccion } from "@/domain/videoteca";

/**
 * Lote 107: los vídeos de otros autores que tratan lo mismo que la lección. Salen de su jugada y de sus ejercicios
 * (`videosDeLeccion`), así que son los mismos que la persona encontrará al practicar. Sin vídeos no se muestra la
 * sección: la lección sigue completa con su explicación, su pregunta y sus ejercicios.
 */
export function VideosDeLeccion({ leccion }: { leccion: Pick<Leccion, "titulo" | "escenaId" | "ejercicios"> }) {
  const videos = videosDeLeccion(leccion, 3);
  if (!videos.length) return null;
  return (
    <Seccion titulo="Míralo en vídeo">
      <div data-videos-leccion>
        <VideosExternos videos={videos} tituloEjercicio={leccion.titulo} donde="lección" />
        <p className="mt-3 text-sm">
          <Link href="/biblioteca/videos" className="font-semibold text-enlace underline underline-offset-4">
            Más vídeos en la videoteca
          </Link>
        </p>
      </div>
    </Seccion>
  );
}
