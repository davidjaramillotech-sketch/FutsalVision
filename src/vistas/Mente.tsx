"use client";

import Link from "next/link";
import { useState } from "react";
import { ReproductorGuion } from "@/components/ReproductorGuion";
import { Aviso, EnlaceBoton, Grupo, Marca, Pagina, Panel, Seccion } from "@/components/ui";
import {
  MOMENTOS, OBJETIVOS, SESIONES_MENTE, TEMAS_MENTE, duracionEstimadaSeg, prepararmeParaFlow, sesionMentePorId,
  type Momento, type Objetivo, type SesionMente, type TemaMente,
} from "@/domain/mente";

/** Aviso común: herramientas de preparación deportiva, sin promesas y sin sustituir a un profesional. */
export function AvisoMente() {
  return (
    <Aviso titulo="Antes de empezar" fijo>
      Son prácticas de preparación deportiva. Pueden ayudarte a llegar más centrado a la pista, pero ninguna garantiza un estado
      concreto, tampoco el «flow». No sustituyen la ayuda de un profesional: si algo te preocupa o te afecta fuera de la pista,
      habla con alguien de confianza o con un profesional de la salud.
    </Aviso>
  );
}

const minutos = (s: SesionMente) => Math.max(1, Math.round(duracionEstimadaSeg(s) / 60));

/** 45 → «45 s»; 90 → «1 min 30 s»; 120 → «2 min». */
function duracionBloque(seg: number): string {
  const min = Math.floor(seg / 60);
  const s = seg % 60;
  if (min === 0) return `${s} s`;
  return s === 0 ? `${min} min` : `${min} min ${s} s`;
}

function EtiquetaAudio({ sesion }: { sesion: SesionMente }) {
  return (
    <span className="text-sm text-grada-suave">
      {sesion.audio ? "Con audio grabado" : "Solo guion: sin audio grabado (lectura guiada o voz del dispositivo)"}
    </span>
  );
}

function TarjetaSesion({ sesion }: { sesion: SesionMente }) {
  return (
    <li>
      <Link href={`/mente/${sesion.id}`} className="block rounded-(--radius-panel) border border-borde bg-linea p-4 hover:border-pista focus-visible:outline-3 focus-visible:outline-peto">
        <span className="block font-semibold text-pista-oscura underline underline-offset-4">{sesion.titulo}</span>
        <span className="mt-1 block">{sesion.resumen}</span>
        <span className="mt-1 block text-sm">
          {sesion.tipo === "podcast" ? "Podcast" : "Práctica guiada"} · unos {minutos(sesion)} minutos
        </span>
        <EtiquetaAudio sesion={sesion} />
      </Link>
    </li>
  );
}

function PrepararmeParaFlow() {
  const [momento, setMomento] = useState<Momento>("antes-entrenar");
  const [duracion, setDuracion] = useState(5);
  const [objetivo, setObjetivo] = useState<Objetivo>("concentracion");
  const elegido = MOMENTOS.find((m) => m.id === momento)!;
  const disponibles = elegido.objetivos;
  const objetivoValido = disponibles.includes(objetivo) ? objetivo : disponibles[0];
  // El descanso no da para 10 minutos: si no cabe lo elegido, la duración más larga posible.
  const duracionValida = elegido.duraciones.includes(duracion) ? duracion : elegido.duraciones.at(-1)!;
  const rutina = prepararmeParaFlow({ momento, minutos: duracionValida, objetivo: objetivoValido });
  const minutosRutina = Math.round(rutina.totalSeg / 60);

  return (
    <Panel className="space-y-5">
      <Grupo leyenda="Cuándo">
        {MOMENTOS.map((m) => (
          <Marca key={m.id} tipo="radio" name="momento" checked={momento === m.id} onChange={() => setMomento(m.id)}>
            {m.nombre}
          </Marca>
        ))}
      </Grupo>
      <Grupo leyenda="Cuánto tiempo tienes" ayuda={momento === "descanso-partido" ? "El descanso es corto y buena parte es del entrenador: como mucho 5 minutos." : undefined}>
        {elegido.duraciones.map((m) => (
          <Marca key={m} tipo="radio" name="duracion" checked={duracionValida === m} onChange={() => setDuracion(m)}>
            {m} minutos
          </Marca>
        ))}
      </Grupo>
      <Grupo leyenda="Qué quieres trabajar" ayuda={momento === "despues" ? "Después de entrenar o jugar no se busca activarse: se baja de revoluciones y se repasa." : undefined}>
        {OBJETIVOS.filter((o) => disponibles.includes(o.id)).map((o) => (
          <Marca key={o.id} tipo="radio" name="objetivo" checked={objetivoValido === o.id} onChange={() => setObjetivo(o.id)}>
            {o.nombre}
          </Marca>
        ))}
      </Grupo>

      <section aria-labelledby="rutina-flow" className="border-t border-borde pt-4">
        <h3 id="rutina-flow" className="titular text-2xl">
          Tu rutina: unos {minutosRutina} minutos
        </h3>
        <p className="sr-only" aria-live="polite">
          Rutina actualizada: unos {minutosRutina} minutos, {rutina.bloques.length} pasos.
        </p>
        {rutina.aviso ? <p className="mt-1 max-w-prose text-grada-suave">{rutina.aviso}</p> : null}
        <ol className="mt-3 space-y-3">
          {rutina.bloques.map((b, i) => {
            const sesion = b.sesionId ? sesionMentePorId(b.sesionId) : undefined;
            return (
              <li key={b.id} className="rounded-(--radius-control) border border-borde bg-linea p-3">
                <p className="font-semibold">
                  <span className="cifra text-pista-oscura">{i + 1}.</span> {b.titulo}{" "}
                  <span className="text-sm font-normal text-grada-suave">({duracionBloque(b.duracionSeg)})</span>
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {b.pasos.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {sesion ? (
                  <Link href={`/mente/${sesion.id}`} className="mt-1 inline-flex min-h-11 items-center font-semibold text-pista-oscura underline underline-offset-4">
                    Hacerla guiada: {sesion.titulo}
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>
    </Panel>
  );
}

export function VistaMente() {
  const temas = Object.entries(TEMAS_MENTE) as [TemaMente, (typeof TEMAS_MENTE)[TemaMente]][];
  const podcasts = SESIONES_MENTE.filter((s) => s.tipo === "podcast");
  return (
    <Pagina titulo="Mente y Flow" entrada="Preparación mental para fútbol sala: concentración, confianza, respiración y rutinas antes de entrenar o competir.">
      <AvisoMente />

      <Seccion titulo="Prepararme para Flow">
        <p className="mb-4 max-w-prose text-grada-suave">
          Elige cuándo, cuánto tiempo tienes y qué quieres trabajar. La rutina empieza respirando. Antes de entrenar o de un partido
          termina con tu intención para lo que viene; en el descanso, con una cosa a mantener y otra a cambiar.
        </p>
        <PrepararmeParaFlow />
      </Seccion>

      <Seccion titulo="Prácticas por tema">
        <div className="space-y-6">
          {temas.map(([id, t]) => (
            <div key={id}>
              <h3 className="titular text-2xl">{t.nombre}</h3>
              <p className="max-w-prose">{t.descripcion}</p>
              <ul className="mt-2 max-w-prose list-disc space-y-1 pl-5 text-grada-suave">
                {t.claves.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {SESIONES_MENTE.filter((s) => s.tema === id && s.tipo === "guia").map((s) => (
                  <TarjetaSesion key={s.id} sesion={s} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Seccion>

      <Seccion titulo="Podcasts">
        <p className="mb-3 max-w-prose text-grada-suave">
          Episodios originales sobre la parte mental del fútbol sala. Todavía no tienen audio grabado: puedes leerlos con la lectura guiada
          o escucharlos con la voz sintética de tu dispositivo.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {podcasts.map((s) => (
            <TarjetaSesion key={s.id} sesion={s} />
          ))}
        </ul>
      </Seccion>
    </Pagina>
  );
}

export function VistaSesionMente({ id }: { id: string }) {
  const sesion = sesionMentePorId(id)!;
  return (
    <Pagina titulo={sesion.titulo} entrada={sesion.resumen}>
      <p className="-mt-3 mb-4">
        <Link href="/mente" className="inline-flex min-h-11 items-center font-semibold text-pista-oscura underline underline-offset-4">
          Volver a Mente y Flow
        </Link>
        <br />
        {sesion.tipo === "podcast" ? "Podcast" : "Práctica guiada"} · {TEMAS_MENTE[sesion.tema].nombre} · unos {minutos(sesion)} minutos a ritmo pausado
        <br />
        <EtiquetaAudio sesion={sesion} />
      </p>
      <ReproductorGuion segmentos={sesion.segmentos} />
      <div className="mt-8">
        <AvisoMente />
      </div>
      <div className="mt-8">
        <EnlaceBoton href="/mente" variante="secundario">Más prácticas</EnlaceBoton>
      </div>
    </Pagina>
  );
}
