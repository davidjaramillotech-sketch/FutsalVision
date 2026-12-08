"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BLOQUES_COMPETENCIA, DESCRIPCION_ESTADO_COMPETENCIA, NOMBRE_ESTADO_COMPETENCIA, evaluarCompetencias, type EstadoCompetencia, type EvidenciaCompetencia,
} from "@/domain/competencias";
import { describirReparto, repartoSeguro } from "@/domain/participantes";
import { NOMBRE_DESCARTE, practicaParaCompetencia, type MotivoDescarte } from "@/domain/practica-competencias";
import { NOMBRE_SUGERENCIA, porDondeSeguir } from "@/domain/ruta-competencias";
import { NOMBRE_PASO, recorridoCompetencia } from "@/domain/recorrido-competencia";
import type { DatosApp } from "@/domain/types";
import { useApp } from "@/lib/almacen";

/**
 * Mapa de competencias en la Academia: lee las evidencias que ya hay (respuestas, sesiones y mediciones) y
 * dice, por competencia, qué muestran, qué no puede saber la app y qué conviene hacer después. Solo lee.
 */

const ORDEN: EstadoCompetencia[] = ["repasar", "toca-repaso", "en-estudio", "en-practica", "evidencia-solida", "sin-datos"];
const MARCA: Record<EstadoCompetencia, string> = {
  repasar: "!",
  "toca-repaso": "↻",
  "en-estudio": "·",
  "en-practica": "▸",
  "evidencia-solida": "✓",
  "sin-datos": "–",
};

export function MapaCompetencias() {
  const app = useApp();
  if (!app) return <p role="status">Cargando tu progreso…</p>;
  const evidencias = evaluarCompetencias({ aprendizaje: app.datos.aprendizaje, registros: app.datos.registros, evaluaciones: app.datos.evaluaciones, hoy: app.hoy });

  return (
    <div>
      <p className="max-w-prose text-sm text-grada-suave">
        Se calcula con tus respuestas a las lecciones, las sesiones que terminas y las pruebas que registras. La app no sabe lo que lees ni guarda
        las respuestas de «Decide tú», y ningún estado certifica que domines una destreza.
      </p>
      <PorDondeSeguir evidencias={evidencias} posicion={app.datos.perfil?.posicion} />
      <details className="mt-3 max-w-prose text-sm">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-enlace underline underline-offset-4">Qué significa cada estado</summary>
        <dl className="mt-1 space-y-1">
          {ORDEN.map((e) => (
            <div key={e}>
              <dt className="inline font-semibold">
                {MARCA[e]} {NOMBRE_ESTADO_COMPETENCIA[e]}:
              </dt>{" "}
              <dd className="inline">{DESCRIPCION_ESTADO_COMPETENCIA[e]}</dd>
            </div>
          ))}
          <div>Práctica regular, para la app: 4 sesiones en 3 semanas distintas de las últimas 8 (regla orientativa).</div>
        </dl>
      </details>
      <div className="mt-4 space-y-3">
        {BLOQUES_COMPETENCIA.map((b) => {
          const del = evidencias.filter((x) => x.competencia.bloque === b.id);
          const resumen = ORDEN.map((e) => [e, del.filter((x) => x.estado === e).length] as const).filter(([, n]) => n > 0);
          return (
            <details key={b.id} className="rounded-(--radius-panel) border-2 border-borde bg-linea">
              <summary className="flex min-h-14 cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
                <span className="titular text-2xl leading-none">{b.nombre}</span>
                <span className="text-sm text-grada-suave">{resumen.map(([e, n]) => `${n} ${NOMBRE_ESTADO_COMPETENCIA[e].toLowerCase()}`).join(" · ")}</span>
              </summary>
              <ul className="space-y-3 border-t-2 border-borde px-4 py-3">
                {del.map((ev) => (
                  <FichaCompetencia key={ev.competencia.id} ev={ev} datos={app.datos} hoy={app.hoy} />
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}

/** Como mucho tres sugerencias en orden, cada una con su motivo y su acción. */
function PorDondeSeguir({ evidencias, posicion }: { evidencias: EvidenciaCompetencia[]; posicion: Parameters<typeof porDondeSeguir>[1] }) {
  const sugerencias = porDondeSeguir(evidencias, posicion);
  if (!sugerencias.length) return null;
  return (
    <section aria-labelledby="por-donde-seguir" className="mt-4 rounded-(--radius-panel) border-2 border-trazo/80 bg-linea p-4">
      <h3 id="por-donde-seguir" className="titular text-2xl leading-none">
        Por dónde seguir
      </h3>
      <ol className="mt-3 space-y-3">
        {sugerencias.map((x, i) => (
          <li key={x.competencia.id} className="flex gap-3" data-sugerencia={x.tipo}>
            <span aria-hidden="true" className="cifra text-2xl leading-none text-enlace">
              {i + 1}
            </span>
            <div>
              <p>
                <span className="text-sm font-semibold text-grada-suave">{NOMBRE_SUGERENCIA[x.tipo]}: </span>
                <span className="font-semibold">{x.competencia.nombre}</span>
              </p>
              <p className="text-sm">{x.motivo}</p>
              {x.accion ? (
                <Link href={x.accion.href} className="mt-1 inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4">
                  {x.accion.texto}
                </Link>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 max-w-prose text-sm text-grada-suave">
        {posicion ? "Orden orientativo según tus datos y tu posición" : "Orden orientativo según tus datos; con tu posición en el perfil se ajusta a ella"}. No sustituye a tu entrenador.
      </p>
    </section>
  );
}

function FichaCompetencia({ ev, datos, hoy }: { ev: EvidenciaCompetencia; datos: DatosApp; hoy: string }) {
  return (
    <li className="rounded-(--radius-control) bg-pared/40 p-3" data-competencia={ev.competencia.id} data-estado={ev.estado}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-semibold">{ev.competencia.nombre}</span>
        <span className="text-sm font-semibold">
          {MARCA[ev.estado]} {NOMBRE_ESTADO_COMPETENCIA[ev.estado]}
        </span>
      </p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
        {ev.motivos.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      {ev.siguiente ? (
        <p className="mt-2 text-sm">
          <Link href={ev.siguiente.href} className="font-semibold text-enlace underline underline-offset-4">
            {ev.siguiente.accion}
          </Link>{" "}
          <span className="text-grada-suave">— {ev.siguiente.motivo}</span>
        </p>
      ) : null}
      <Recorrido competenciaId={ev.competencia.id} />
      <QuePracticar competenciaId={ev.competencia.id} datos={datos} hoy={hoy} />
      <details className="mt-1 text-sm">
        <summary className="min-h-11 cursor-pointer py-2 text-grada-suave underline underline-offset-4">Qué no puede saber la app</summary>
        <p>{ev.limite}</p>
        <p className="mt-1">
          <span className="font-semibold">Lo que vería un entrenador:</span> {ev.competencia.observable}
        </p>
      </details>
    </li>
  );
}

/** De entender a evaluar: lección, jugada en la cancha, ejercicios, «Decide tú» y evaluación. Nada se bloquea. */
function Recorrido({ competenciaId }: { competenciaId: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <details className="mt-1 text-sm" onToggle={(e) => setAbierto(e.currentTarget.open)}>
      <summary className="min-h-11 cursor-pointer py-2 text-grada-suave underline underline-offset-4">Recorrido: entender, ver, practicar, decidir y evaluar</summary>
      {abierto ? (
        <ol className="space-y-2" data-recorrido={competenciaId}>
          {recorridoCompetencia(competenciaId).pasos.map((p, i) => (
            <li key={p.paso}>
              <p className="font-semibold">
                {i + 1}. {NOMBRE_PASO[p.paso]}
              </p>
              {p.enlaces.length ? (
                <ul className="pl-4">
                  {p.enlaces.map((e) => (
                    <li key={e.href}>
                      <Link href={e.href} className="inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4">
                        {e.texto}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pl-4 text-grada-suave">{p.vacio}</p>
              )}
            </li>
          ))}
        </ol>
      ) : null}
    </details>
  );
}

/** Ejercicios candidatos para esta competencia con el material, el nivel y los compañeros habituales del perfil. */
function QuePracticar({ competenciaId, datos, hoy }: { competenciaId: string; datos: DatosApp; hoy: string }) {
  const perfil = datos.perfil;
  // Se calcula al abrirlo: con 37 competencias, calcularlo todo de entrada bloqueaba la página en móvil.
  const [abierto, setAbierto] = useState(false);
  return (
    <details className="mt-1 text-sm" onToggle={(e) => setAbierto(e.currentTarget.open)}>
      <summary className="min-h-11 cursor-pointer py-2 text-grada-suave underline underline-offset-4">Qué practicar con tus compañeros habituales</summary>
      {!abierto ? null : perfil ? (
        <Practica competenciaId={competenciaId} datos={datos} hoy={hoy} />
      ) : (
        <p>
          Completa tu{" "}
          <Link href="/perfil" className="font-semibold text-enlace underline underline-offset-4">
            perfil
          </Link>{" "}
          (nivel, material y con quién entrenas) para ver qué ejercicios puedes hacer.
        </p>
      )}
    </details>
  );
}

function Practica({ competenciaId, datos, hoy }: { competenciaId: string; datos: DatosApp; hoy: string }) {
  const perfil = datos.perfil!;
  const r = practicaParaCompetencia({ competenciaId, perfil, participantes: perfil.participantesHabituales, registros: datos.registros, evaluaciones: datos.evaluaciones, hoy });
  const descartes = (Object.entries(r.descartes) as [MotivoDescarte, number][]).filter(([, n]) => n > 0);
  return (
    <div className="space-y-2" data-practica={competenciaId}>
      <p className="text-grada-suave">Con {describirReparto(repartoSeguro(perfil.participantesHabituales))}, tu nivel y tu material. Son propuestas: la sesión la decides tú o el plan.</p>
      {r.notas.map((n) => (
        <p key={n}>{n}</p>
      ))}
      {r.candidatos.length ? (
        <ul className="space-y-2">
          {r.candidatos.map((k) => (
            <li key={k.ejercicio.id}>
              <Link href={`/biblioteca/${k.ejercicio.id}`} className="font-semibold text-enlace underline underline-offset-4">
                {k.ejercicio.titulo}
              </Link>
              <span className="block text-grada-suave">{k.motivos.join(" ")}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p>{r.aviso}</p>
      )}
      {descartes.length ? <p className="text-grada-suave">Descartados hoy: {descartes.map(([m, n]) => `${n} por ${NOMBRE_DESCARTE[m]}`).join(", ")}.</p> : null}
      {r.alternativa || r.decidir ? (
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          {[r.alternativa, r.decidir].filter((x) => x !== undefined).map((x) => (
            <Link key={x.href} href={x.href} className="font-semibold text-enlace underline underline-offset-4">
              {x.texto}
            </Link>
          ))}
        </p>
      ) : null}
    </div>
  );
}
