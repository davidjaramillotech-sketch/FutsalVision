"use client";

import Link from "next/link";
import {
  BLOQUES_COMPETENCIA, DESCRIPCION_ESTADO_COMPETENCIA, NOMBRE_ESTADO_COMPETENCIA, evaluarCompetencias, type EstadoCompetencia, type EvidenciaCompetencia,
} from "@/domain/competencias";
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
                  <FichaCompetencia key={ev.competencia.id} ev={ev} />
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function FichaCompetencia({ ev }: { ev: EvidenciaCompetencia }) {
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
