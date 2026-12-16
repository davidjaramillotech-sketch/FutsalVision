"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { IconoBuscar } from "@/components/Iconos";
import { TodosMisVideos } from "@/components/MisVideos";
import { TarjetaVideo } from "@/components/VideoExterno";
import { Boton, EstadoVacio, Pagina } from "@/components/ui";
import { ejercicioPorId } from "@/domain/ejercicios";
import {
  BLOQUES_VIDEO,
  NOMBRE_NIVEL_VIDEO,
  clasificacionDe,
  filtrarVideos,
  leccionesDeVideo,
  ordenarVideos,
  recuentoPorBloque,
  videosIntegrados,
  type BloqueVideo,
  type NivelVideo,
  TRAMOS_DURACION,
  type TramoDuracion,
} from "@/domain/videoteca";
import type { ModalidadVideo, RecursoVideo } from "@/domain/videos";
import { useEnLinea } from "@/lib/conexion";
import { tamanoLegible, useVideosGuardados } from "@/lib/videos-guardados";
import { useVideosPropios } from "@/lib/videos-propios";
import { CHIP } from "@/vistas/Biblioteca";

const POR_PAGINA = 10;

/**
 * Videoteca (lote 107): todos los vídeos de la biblioteca en un sitio, con su bloque, su nivel y lo que enlazan
 * (lecciones y ejercicios). Los datos son los mismos que muestran las fichas; aquí solo se filtran y ordenan.
 * La pantalla funciona sin conexión (es parte de la app); los vídeos, no.
 */
export function VistaVideoteca() {
  const todos = ordenarVideos(videosIntegrados());
  // Lote 110: `?q=` abre la videoteca ya buscando (el entrenador enlaza así «vídeos de porteros»). Con
  // `useSearchParams`, como la cancha: en una navegación interna la dirección aún no ha cambiado al dibujar.
  const parametros = useSearchParams();
  const [texto, setTexto] = useState(() => (parametros.get("q") ?? "").slice(0, 80));
  const [bloque, setBloque] = useState<BloqueVideo | "">("");
  const [nivel, setNivel] = useState<NivelVideo | "">("");
  // Lote 123: «guardados» = los que se ven ahora mismo sin Internet en este dispositivo.
  const [modalidad, setModalidad] = useState<ModalidadVideo | "guardados" | "">("");
  const [duracion, setDuracion] = useState<TramoDuracion | "">("");
  const [limite, setLimite] = useState(POR_PAGINA);
  const [abierto, setAbierto] = useState<string | null>(null);
  const enLinea = useEnLinea();
  const guardados = useVideosGuardados();
  const propios = useVideosPropios();
  const descargables = todos.filter((v) => v.modalidad === "local");
  const listosSinRed = descargables.filter((v) => v.archivo && guardados?.has(v.archivo.ruta));
  const bytesGuardados = [...(guardados?.values() ?? [])].reduce((a, b) => a + b, 0);
  const bytesPropios = (propios ?? []).reduce((a, v) => a + v.bytes, 0);

  const base = modalidad === "guardados" ? listosSinRed : todos;
  const resultados = filtrarVideos(base, { texto, bloque, nivel, modalidad: modalidad === "guardados" ? "" : modalidad, duracion });
  const visibles = resultados.slice(0, limite);
  const recuento = recuentoPorBloque(todos);
  const hayFiltros = Boolean(texto.trim() || bloque || nivel || modalidad || duracion);
  // Cambiar un filtro vuelve a la primera página.
  const cambiar =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setLimite(POR_PAGINA);
    };

  return (
    <Pagina
      titulo="Videoteca"
      ancho="amplio"
      entrada={`${descargables.length} vídeos se pueden guardar para verlos sin conexión; los otros ${todos.length - descargables.length} son de otras plataformas que no permiten descargarlos y necesitan Internet. Todos están unidos a las lecciones y ejercicios que tratan.`}
    >
      <p className="mb-4">
        <Link href="/biblioteca" className="font-semibold text-enlace underline underline-offset-4">
          Volver a la biblioteca de ejercicios
        </Link>
      </p>

      {!enLinea ? (
        <p className="mb-4 max-w-prose rounded-(--radius-panel) border-l-4 border-pista bg-linea px-4 py-3" role="status" data-videoteca-sin-red>
          Sin conexión: solo se ven los vídeos guardados en este dispositivo ({listosSinRed.length}) y los tuyos ({propios?.length ?? 0}). De los demás puedes leer qué
          enseñan; las lecciones y ejercicios enlazados sí funcionan.
        </p>
      ) : null}

      <section className="mb-6 rounded-(--radius-panel) border-2 border-borde bg-linea p-4" aria-labelledby="en-este-dispositivo" data-en-este-dispositivo>
        <h2 id="en-este-dispositivo" className="text-lg font-semibold">
          En este dispositivo
        </h2>
        <p className="mt-1 max-w-prose" data-resumen-sin-red>
          {guardados === null
            ? "Comprobando qué hay guardado…"
            : `Para ver sin conexión: ${listosSinRed.length} de ${descargables.length} vídeos de la app guardados (${tamanoLegible(bytesGuardados)}) y ${propios?.length ?? 0} vídeos tuyos (${tamanoLegible(bytesPropios)}).`}
        </p>
        <p className="mt-1 max-w-prose text-sm text-grada-suave">
          Nada se descarga solo: guarda cada vídeo con su botón y quítalo cuando ya no lo necesites. Tus vídeos se añaden desde la ficha de un ejercicio o
          una lección y no salen de este dispositivo.
        </p>
        <TodosMisVideos />
      </section>

      <label className="flex min-h-13 items-center gap-3 rounded-full border-2 border-trazo/80 bg-barra px-5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-foco">
        <IconoBuscar className="shrink-0 text-grada-suave" />
        <span className="sr-only">Buscar vídeos</span>
        <input
          className="min-w-0 flex-1 bg-transparent py-3 text-grada placeholder:text-grada-suave focus:outline-none"
          type="search"
          value={texto}
          onChange={(e) => cambiar(setTexto)(e.target.value)}
          placeholder="Busca: pívot, bloqueo, la cruz…"
        />
      </label>

      <div className="mt-4 space-y-4">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-semibold text-grada-suave">Bloque</legend>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
            {[{ id: "" as const, nombre: "Todos", n: todos.length }, ...BLOQUES_VIDEO.map((b) => ({ ...b, n: recuento[b.id] }))].map((op) => (
              <label key={op.id || "todos"} className="relative shrink-0">
                <input type="radio" name="bloque-video" className="peer sr-only" checked={bloque === op.id} onChange={() => cambiar(setBloque)(op.id)} />
                <span className={CHIP}>
                  {op.nombre} <span className="cifra text-sm opacity-80">{op.n}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold text-grada-suave">Nivel</legend>
            <div className="flex flex-wrap gap-2">
              {([["", "Cualquiera"], ...Object.entries(NOMBRE_NIVEL_VIDEO)] as [NivelVideo | "", string][]).map(([id, nombre]) => (
                <label key={id || "todos"} className="relative">
                  <input type="radio" name="nivel-video" className="peer sr-only" checked={nivel === id} onChange={() => cambiar(setNivel)(id)} />
                  <span className={CHIP}>{nombre}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold text-grada-suave">Dónde se ve</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["", "Cualquiera"],
                  ["guardados", `Guardados, sin conexión (${listosSinRed.length})`],
                  ["local", "Se pueden descargar"],
                  ["insercion", "Necesitan Internet"],
                  ["enlace", "Enlace a su plataforma"],
                ] as [ModalidadVideo | "guardados" | "", string][]
              ).map(([id, nombre]) => (
                <label key={id || "todos"} className="relative">
                  <input type="radio" name="modalidad-video" className="peer sr-only" checked={modalidad === id} onChange={() => cambiar(setModalidad)(id)} />
                  <span className={CHIP}>{nombre}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold text-grada-suave">Duración</legend>
            <div className="flex flex-wrap gap-2">
              {([["", "Cualquiera"], ...TRAMOS_DURACION.map((t) => [t.id, t.nombre])] as [TramoDuracion | "", string][]).map(([id, nombre]) => (
                <label key={id || "todas"} className="relative">
                  <input type="radio" name="duracion-video" className="peer sr-only" checked={duracion === id} onChange={() => cambiar(setDuracion)(id)} />
                  <span className={CHIP}>{nombre}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <p className="mt-6 font-semibold" role="status" aria-live="polite">
        {resultados.length === 1 ? "1 vídeo" : `${resultados.length} vídeos`}
      </p>

      {resultados.length ? (
        <>
          <ul className="mt-3 grid gap-4 lg:grid-cols-2" data-videoteca>
            {visibles.map((v) => (
              <TarjetaVideo
                key={v.id}
                video={v}
                abierto={abierto === v.id}
                onAbrir={() => setAbierto(v.id)}
                onCerrar={() => setAbierto(null)}
                enLinea={enLinea}
                sinConexion="Lo que enseña y sus lecciones y ejercicios sí."
                extra={<Relaciones video={v} />}
              />
            ))}
          </ul>
          {resultados.length > visibles.length ? (
            <div className="mt-4 flex justify-center">
              <Boton variante="secundario" onClick={() => setLimite(limite + POR_PAGINA)}>
                Ver más vídeos ({resultados.length - visibles.length})
              </Boton>
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-3">
          <EstadoVacio
            titulo="Ningún vídeo con esos filtros"
            accion={
              hayFiltros ? (
                <Boton
                  variante="secundario"
                  onClick={() => {
                    setTexto("");
                    setBloque("");
                    setNivel("");
                    setModalidad("");
                    setDuracion("");
                    setLimite(POR_PAGINA);
                  }}
                >
                  Quitar filtros
                </Boton>
              ) : undefined
            }
          >
            Prueba con otra palabra o quita algún filtro. Las fichas de ejercicios tienen además animaciones y esquemas propios.
          </EstadoVacio>
        </div>
      )}
    </Pagina>
  );
}

/** Nivel, bloque y lo que enlaza el vídeo: hasta dos lecciones y tres ejercicios, para no llenar la tarjeta. */
function Relaciones({ video }: { video: RecursoVideo }) {
  const c = clasificacionDe(video);
  const lecciones = leccionesDeVideo(video).slice(0, 2);
  const ejercicios = video.ejercicios
    .map(ejercicioPorId)
    .filter((e) => e !== undefined)
    .slice(0, 3);
  return (
    <div className="mt-2 space-y-1 text-sm" data-relaciones>
      {c ? (
        <p>
          <span className="rounded-full border border-borde-control px-2 py-0.5 font-semibold">{NOMBRE_NIVEL_VIDEO[c.nivel]}</span>{" "}
          <span className="text-grada-suave">{BLOQUES_VIDEO.find((b) => b.id === c.bloque)?.nombre}</span>
        </p>
      ) : null}
      {lecciones.length ? (
        <p>
          <span className="font-semibold">Lección: </span>
          {lecciones.map((l, i) => (
            <span key={l.id}>
              {i ? " · " : ""}
              <Link href={`/lecciones/${l.id}`} className="text-enlace underline underline-offset-4">
                {l.titulo}
              </Link>
            </span>
          ))}
        </p>
      ) : null}
      {ejercicios.length ? (
        <p>
          <span className="font-semibold">Practícalo: </span>
          {ejercicios.map((e, i) => (
            <span key={e.id}>
              {i ? " · " : ""}
              <Link href={`/biblioteca/${e.id}`} className="text-enlace underline underline-offset-4">
                {e.titulo}
              </Link>
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}
