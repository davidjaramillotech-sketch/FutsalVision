"use client";

import { useState, type ReactNode } from "react";
import { Boton } from "@/components/ui";
import type { GuiaVideo } from "@/domain/guia-video";
import { ReproductorLocal } from "@/components/ReproductorLocal";
import { NOMBRE_CORRESPONDENCIA, NOMBRE_IDIOMA, NOMBRE_PLATAFORMA, TEXTO_DISPONIBILIDAD, derechosDe, disponibilidadDe, duracionLegible, urlInsercion, type RecursoVideo } from "@/domain/videos";
import { useEnLinea } from "@/lib/conexion";
import { useVideoGuardado } from "@/lib/videos-guardados";

/**
 * Vídeo de otra persona u organización, con el reproductor oficial de YouTube (lote 91). Hasta que se pulsa «Ver el
 * vídeo» no se pide nada a YouTube (ni la miniatura): así abrir la ficha no avisa a terceros. Necesita conexión y no
 * se guarda para verlo sin ella. Solo se carga un reproductor a la vez por ficha.
 */
export function VideosExternos({
  videos,
  tituloEjercicio,
  guia,
  donde = "ficha",
}: {
  videos: RecursoVideo[];
  tituloEjercicio: string;
  guia?: GuiaVideo;
  /** Lote 107: también se usa en las lecciones, y el texto lo dice. */
  donde?: "ficha" | "lección";
}) {
  const [abierto, setAbierto] = useState<string | null>(null);
  const enLinea = useEnLinea();
  return (
    <div className="space-y-4" data-videos-externos>
      {videos.some((v) => v.modalidad === "local") ? (
        <p className="max-w-prose text-sm text-grada-suave" data-hay-locales>
          Los vídeos con licencia libre se ven aquí mismo y puedes guardarlos para verlos sin conexión. Los demás son de otras plataformas y necesitan conexión.
        </p>
      ) : null}
      <p className="max-w-prose text-sm text-grada-suave">
        {videos.length === 1
          ? `Un vídeo de otro autor que trata este tema. No es la demostración de «${tituloEjercicio}» ni lo ha revisado un entrenador de Futsal Vision: úsalo para ver el gesto real y sigue la explicación de la ${donde}. Necesita conexión y no se guarda en el dispositivo.`
          : `${videos.length} vídeos de otros autores que tratan este tema. No son la demostración de «${tituloEjercicio}» ni los ha revisado un entrenador de Futsal Vision: úsalos para ver el gesto real y sigue la explicación de la ${donde}. Necesitan conexión y no se guardan en el dispositivo.`}
      </p>
      <ul className="space-y-4">
        {videos.map((v) => (
          <TarjetaVideo key={v.id} video={v} abierto={abierto === v.id} onAbrir={() => setAbierto(v.id)} onCerrar={() => setAbierto(null)}
            enLinea={enLinea}
            sinConexion={`La explicación de la ${donde} sí.`}
          />
        ))}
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

/**
 * Una tarjeta de vídeo (lote 107: compartida entre la ficha, la lección y la videoteca). El reproductor solo se carga
 * cuando `abierto` y hay conexión; `extra` añade lo propio de cada pantalla (en la videoteca, nivel y relaciones).
 */
export function TarjetaVideo({
  video: v,
  abierto,
  onAbrir,
  onCerrar,
  enLinea,
  extra,
  sinConexion = "La explicación de la ficha sí.",
}: {
  video: RecursoVideo;
  abierto: boolean;
  onAbrir: () => void;
  onCerrar: () => void;
  enLinea: boolean;
  extra?: ReactNode;
  /** Qué sigue funcionando sin red en la pantalla donde está la tarjeta. */
  sinConexion?: string;
}) {
  const src = urlInsercion(v);
  const local = v.modalidad === "local" && v.archivo;
  // Lote 123: la etiqueta dice si se ve sin Internet ahora mismo, no solo si podría.
  const guardado = useVideoGuardado(v.archivo ?? null);
  const disponibilidad = disponibilidadDe(v, guardado === true);
  const visible = abierto && src && enLinea;
  const plataforma = NOMBRE_PLATAFORMA[v.plataforma];
  // Lote 109: la tarjeta dice siempre en qué plataforma se abre (si el canal no lo dice ya).
  const donde = local ? "se ve en la app" : v.plataforma === "youtube" ? "YouTube" : v.canal === plataforma ? "enlace a su web" : `enlace a ${plataforma}`;
  return (
    <li className="rounded-(--radius-panel) border-2 border-borde bg-linea p-4" data-video={v.id}>
      <p className="font-semibold">{v.titulo}</p>
      <p
        className={`my-1 inline-block rounded-full border px-3 py-0.5 text-sm font-semibold ${disponibilidad === "sin-conexion" ? "border-pista text-grada" : "border-borde text-grada-suave"}`}
        data-disponibilidad={disponibilidad}
      >
        {TEXTO_DISPONIBILIDAD[disponibilidad]}
      </p>
      <p className="text-sm text-grada-suave">
        {[v.canal, donde, v.duracionSegundos ? duracionLegible(v.duracionSegundos) : "", local ? "sin sonido" : NOMBRE_IDIOMA[v.idioma]]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {v.tituloOriginal !== v.titulo ? <p className="text-sm text-grada-suave">Título original: «{v.tituloOriginal}»</p> : null}
      <p className="text-sm font-semibold" data-correspondencia={v.correspondencia}>
        {NOMBRE_CORRESPONDENCIA[v.correspondencia]}
        {v.inicioSegundos ? ` · empieza en el minuto ${Math.floor(v.inicioSegundos / 60)}:${String(v.inicioSegundos % 60).padStart(2, "0")}` : ""}
      </p>
      {v.puedeCaducar ? (
        <p className="text-sm text-grada-suave" data-puede-caducar>
          Publicación de {plataforma}: puede dejar de estar disponible si su autor la borra, y {plataforma} puede pedir iniciar sesión.
        </p>
      ) : null}
      <p className="mt-2 max-w-prose">
        <span className="font-semibold">Qué mirar:</span> {v.queVer}
      </p>
      {v.limitaciones ? (
        <p className="mt-1 max-w-prose text-sm" data-limitaciones>
          <span className="font-semibold">Ten en cuenta:</span> {v.limitaciones}
        </p>
      ) : null}
      <p className="mt-1 text-sm text-grada-suave" data-derechos={derechosDe(v).tipo}>
        Derechos: {derechosDe(v).etiqueta}. {derechosDe(v).descargar ? "Se puede guardar en el dispositivo." : "No se descarga ni se guarda en el dispositivo."}
      </p>
      {extra}
      {local ? (
        <>
          <ReproductorLocal video={v} />
          <p className="mt-2 text-sm text-grada-suave" data-atribucion>
            {v.atribucion}
            {v.licenciaUrl ? (
              <>
                {" "}
                <a href={v.licenciaUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-enlace underline underline-offset-4">
                  Licencia<span className="sr-only"> (se abre en otra pestaña)</span>
                </a>
              </>
            ) : null}
            {v.modificacion ? ` ${v.modificacion}` : ""}
          </p>
        </>
      ) : null}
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
      {visible ? (
        <p className="mt-2 text-sm text-grada-suave" data-si-falla>
          Si el reproductor muestra un error (por ejemplo, que su titular lo bloquea), ábrelo en YouTube con el enlace de abajo.
        </p>
      ) : null}
      {v.bloqueoInsercion ? (
        <p className="mt-2 max-w-prose text-sm" data-bloqueo-insercion>
          <span className="font-semibold">No se puede ver aquí:</span> {v.bloqueoInsercion}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {visible ? (
          <Boton variante="secundario" onClick={onCerrar}>
            Cerrar el vídeo
          </Boton>
        ) : src ? (
          <Boton variante="secundario" onClick={onAbrir} disabled={!enLinea}>
            Ver el vídeo
          </Boton>
        ) : null}
        <a href={v.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-enlace underline underline-offset-4">
          {local ? `Original en ${plataforma}` : v.plataforma === "youtube" ? "Abrir en YouTube" : `Ver en ${plataforma}`}
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </a>
      </div>
      {!enLinea && !local ? (
        // Lote 119: texto visible sin `role="status"`: en la videoteca habría un aviso por cada vídeo y un lector de
        // pantalla los leería todos al perder la conexión. Ya lo anuncian el indicador global y el aviso de la pantalla.
        <p className="mt-2 text-sm font-semibold">
          Sin conexión: {v.modalidad === "enlace" ? "esta página" : "este vídeo"} no está disponible. {sinConexion}
        </p>
      ) : null}
    </li>
  );
}
