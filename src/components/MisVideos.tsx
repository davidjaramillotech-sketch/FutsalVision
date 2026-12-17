"use client";

import { useId, useMemo, useRef, useState, type SubmitEvent } from "react";
import { ReproductorLocal } from "@/components/ReproductorLocal";
import { Boton } from "@/components/ui";
import Link from "next/link";
import { ejercicioPorId } from "@/domain/ejercicios";
import { entradaGuia } from "@/domain/guia-tactica";
import { leccionPorId } from "@/domain/lecciones";
import type { RecursoVideo } from "@/domain/videos";
import { tamanoLegible } from "@/lib/videos-guardados";
import {
  FalloImportacion,
  MAX_BYTES,
  NOMBRE_PROCEDENCIA,
  borrarVideoPropio,
  espacioLibre,
  hayDuplicado,
  importarVideo,
  useVideosPropios,
  validarImportacion,
  type DestinoVideo,
  type Procedencia,
  type VideoPropio,
} from "@/lib/videos-propios";

/**
 * Vídeos propios de un ejercicio o una lección (lote 121): la persona añade su vídeo (MP4 o WebM) con título, autor,
 * procedencia y la confirmación de que puede usarlo. Se queda en este dispositivo (no se sube a ningún sitio) y se ve con
 * el mismo reproductor que los vídeos de la app, también sin conexión.
 */
export function MisVideos({ destino, tituloDestino }: { destino: DestinoVideo; tituloDestino: string }) {
  const lista = useVideosPropios(destino);
  return (
    <div className="mt-6 space-y-4" data-mis-videos>
      {lista?.length ? (
        <div>
          <p className="font-semibold">Tus vídeos de «{tituloDestino}»</p>
          <ul className="mt-2 space-y-4">
            {lista.map((v) => (
              <TarjetaPropia key={v.id} video={v} />
            ))}
          </ul>
        </div>
      ) : null}
      <FormularioImportar destino={destino} />
    </div>
  );
}

/**
 * Lote 123: todos los vídeos propios, en la videoteca («En este dispositivo»): se ven y se borran igual que en su ficha,
 * también sin conexión.
 */
export function TodosMisVideos() {
  const lista = useVideosPropios();
  if (!lista?.length) return null;
  return (
    <ul className="mt-3 space-y-4" data-todos-mis-videos>
      {lista.map((v) => (
        <TarjetaPropia key={v.id} video={v} conDestino />
      ))}
    </ul>
  );
}

/** El vídeo propio como recurso local para el reproductor (siempre está en el dispositivo). */
function comoRecurso(v: VideoPropio): RecursoVideo {
  return {
    id: `propio-${v.id}`,
    ejercicios: [],
    titulo: v.titulo,
    tituloOriginal: v.nombreArchivo,
    autor: v.autor,
    canal: v.autor,
    urlCanal: "",
    url: v.ruta,
    plataforma: "propia",
    idioma: "es",
    licencia: NOMBRE_PROCEDENCIA[v.procedencia],
    evidenciaPermiso: "La persona confirmó al añadirlo que tiene derecho a usarlo.",
    verificado: v.creado.slice(0, 10),
    modalidad: "local",
    atribucion: v.autor,
    restricciones: ["Solo en este dispositivo."],
    estado: "integrado",
    correspondencia: "exacta",
    queVer: v.descripcion,
    archivo: { ruta: v.ruta, bytes: v.bytes, sha256: "", tipo: v.tipo === "video/webm" ? "video/webm" : "video/mp4", ancho: 0, alto: 0, audio: true },
  };
}

/** Lote 125: dónde está unido cada vídeo propio (ejercicio, lección o ficha de la guía), con enlace. */
function destinoDe(d: DestinoVideo): { texto: string; href: string } | null {
  if (d.tipo === "ejercicio") {
    const e = ejercicioPorId(d.id);
    return e ? { texto: `Ejercicio: ${e.titulo}`, href: `/biblioteca/${e.id}` } : null;
  }
  if (d.tipo === "leccion") {
    const l = leccionPorId(d.id);
    return l ? { texto: `Lección: ${l.titulo}`, href: `/lecciones/${l.id}` } : null;
  }
  const g = entradaGuia(d.id);
  return g ? { texto: `Guía táctica: ${g.titulo}`, href: `/conceptos#guia-${g.id}` } : null;
}

function TarjetaPropia({ video: v, conDestino = false }: { video: VideoPropio; conDestino?: boolean }) {
  const recurso = useMemo(() => comoRecurso(v), [v]);
  const [borrando, setBorrando] = useState(false);
  return (
    <li className="rounded-(--radius-panel) border-2 border-borde bg-linea p-4" data-video-propio={v.id}>
      <p className="font-semibold">{v.titulo}</p>
      <p className="text-sm text-grada-suave">
        {v.autor} · {NOMBRE_PROCEDENCIA[v.procedencia]} · {tamanoLegible(v.bytes)} · solo en este dispositivo
      </p>
      <p className="my-1 inline-block rounded-full border border-pista px-3 py-0.5 text-sm font-semibold" data-disponibilidad="propio">
        Vídeo propio: disponible sin conexión
      </p>
      {conDestino && destinoDe(v.destino) ? (
        <p className="text-sm" data-destino-propio>
          <Link href={destinoDe(v.destino)!.href} className="font-semibold text-enlace underline underline-offset-4">
            {destinoDe(v.destino)!.texto}
          </Link>
        </p>
      ) : null}
      {v.descripcion ? <p className="mt-2 max-w-prose">{v.descripcion}</p> : null}
      <ReproductorLocal video={recurso} propio />
      <Boton
        variante="peligro"
        className="mt-3"
        disabled={borrando}
        onClick={async () => {
          if (!window.confirm(`¿Eliminar «${v.titulo}» de este dispositivo? No se puede deshacer.`)) return;
          setBorrando(true);
          await borrarVideoPropio(v.id);
        }}
      >
        Eliminar este vídeo
      </Boton>
    </li>
  );
}

function FormularioImportar({ destino }: { destino: DestinoVideo }) {
  const id = useId();
  const [archivo, setArchivo] = useState<File | null>(null);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [autor, setAutor] = useState("");
  const [procedencia, setProcedencia] = useState<Procedencia>("grabado-por-mi");
  const [derechos, setDerechos] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const entrada = useRef<HTMLInputElement>(null);

  const enviar = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAviso(null);
    if (!archivo) {
      setAviso("Elige un vídeo.");
      return;
    }
    const error = validarImportacion(archivo, { titulo, autor, derechos }, await espacioLibre());
    if (error) {
      setAviso(new FalloImportacion(error).message);
      return;
    }
    if ((await hayDuplicado(archivo, destino)) && !window.confirm("Ya has añadido aquí un vídeo con ese nombre y tamaño. ¿Añadirlo otra vez como un vídeo nuevo?")) return;
    // Que el navegador pueda reproducirlo de verdad antes de guardarlo.
    if (!(await sePuedeReproducir(archivo))) {
      setAviso("Este navegador no puede reproducir ese archivo: prueba con un MP4 (H.264).");
      return;
    }
    setGuardando(true);
    try {
      await importarVideo(archivo, { destino, titulo, descripcion, autor, procedencia, derechos });
      setAviso(`Guardado en este dispositivo: «${titulo.trim()}».`);
      setArchivo(null);
      setTitulo("");
      setDescripcion("");
      setDerechos(false);
      if (entrada.current) entrada.current.value = "";
    } catch (err) {
      setAviso(err instanceof FalloImportacion ? err.message : "No se ha podido guardar el vídeo.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <details className="rounded-(--radius-panel) border-2 border-borde-control p-4" data-importar-video>
      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-enlace">Añadir un vídeo tuyo</summary>
      <form onSubmit={enviar} className="mt-3 max-w-prose space-y-3">
        <p className="text-sm text-grada-suave">
          Por ejemplo, tu equipo haciendo este ejercicio. Se guarda solo en este dispositivo (no se sube a ningún sitio ni va en las copias de seguridad) y se ve
          también sin conexión. MP4 o WebM, como mucho {MAX_BYTES / 1024 / 1024} MB.
        </p>
        <div>
          <label htmlFor={`${id}-archivo`} className="block font-semibold">
            Vídeo
          </label>
          <input
            id={`${id}-archivo`}
            ref={entrada}
            type="file"
            accept="video/mp4,video/webm"
            onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
            className="mt-1 block min-h-11 w-full"
          />
          {archivo ? <p className="text-sm text-grada-suave">{tamanoLegible(archivo.size)}</p> : null}
        </div>
        <div>
          <label htmlFor={`${id}-titulo`} className="block font-semibold">
            Título
          </label>
          <input id={`${id}-titulo`} value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} className="control mt-1 w-full" />
        </div>
        <div>
          <label htmlFor={`${id}-desc`} className="block font-semibold">
            Qué se ve (opcional)
          </label>
          <textarea id={`${id}-desc`} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={500} rows={2} className="control mt-1 w-full" />
        </div>
        <div>
          <label htmlFor={`${id}-autor`} className="block font-semibold">
            Autor
          </label>
          <input id={`${id}-autor`} value={autor} onChange={(e) => setAutor(e.target.value)} maxLength={120} className="control mt-1 w-full" />
        </div>
        <div>
          <label htmlFor={`${id}-proc`} className="block font-semibold">
            Procedencia
          </label>
          <select id={`${id}-proc`} value={procedencia} onChange={(e) => setProcedencia(e.target.value as Procedencia)} className="control mt-1 min-h-11 w-full">
            {(Object.keys(NOMBRE_PROCEDENCIA) as Procedencia[]).map((p) => (
              <option key={p} value={p}>
                {NOMBRE_PROCEDENCIA[p]}
              </option>
            ))}
          </select>
        </div>
        <label className="flex min-h-11 items-start gap-3">
          <input type="checkbox" checked={derechos} onChange={(e) => setDerechos(e.target.checked)} className="mt-1 size-5 shrink-0" />
          <span>Confirmo que tengo derecho a usar este vídeo y que las personas que salen en él están de acuerdo.</span>
        </label>
        <Boton type="submit" variante="secundario" disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar el vídeo"}
        </Boton>
        <p role="status" className="text-sm font-semibold">
          {aviso}
        </p>
      </form>
    </details>
  );
}

/** Carga los datos del vídeo en un `<video>` oculto: si el navegador no los entiende, no se guarda. */
function sePuedeReproducir(archivo: File): Promise<boolean> {
  return new Promise((ok) => {
    const url = URL.createObjectURL(archivo);
    const v = document.createElement("video");
    const fin = (r: boolean) => {
      clearTimeout(t);
      URL.revokeObjectURL(url);
      ok(r);
    };
    const t = setTimeout(() => fin(false), 8000);
    v.preload = "metadata";
    v.onloadedmetadata = () => fin(true);
    v.onerror = () => fin(false);
    v.src = url;
  });
}
