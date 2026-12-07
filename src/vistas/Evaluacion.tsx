"use client";

import Link from "next/link";
import { useState } from "react";
import { Grupo, Marca, Pagina, Seccion } from "@/components/ui";
import {
  NOMBRE_PERCEPCION, NOMBRE_TIPO_DATO, PROTOCOLOS, informeEvaluacion, protocoloParaPerfil, itemsAutoevaluacion, type ModuloInforme, type Percepcion, type TipoDato,
} from "@/domain/evaluacion-jugador";
import { useApp } from "@/lib/almacen";

/**
 * Evaluación por módulos (piloto): qué sabe la app del juego de la persona, separado por tipo de dato, qué
 * mide cada parte y qué no. La autoevaluación vive solo en esta pantalla: no se guarda.
 */

const PERCEPCIONES: Percepcion[] = ["no-todavia", "a-veces", "con-seguridad"];

export function VistaEvaluacion() {
  const app = useApp();
  const [percepcion, setPercepcion] = useState<Record<string, Percepcion>>({});
  if (!app) {
    return (
      <Pagina titulo="Evaluación por módulos">
        <p role="status">Cargando tus datos…</p>
      </Pagina>
    );
  }
  const { datos, hoy } = app;
  const { modulos, proxima } = informeEvaluacion({ perfil: datos.perfil, aprendizaje: datos.aprendizaje, registros: datos.registros, evaluaciones: datos.evaluaciones, hoy, percepcion });
  const items = itemsAutoevaluacion(datos.perfil?.posicion);

  return (
    <Pagina
      titulo="Evaluación por módulos"
      ancho="amplio"
      entrada="Qué sabe la app de tu juego, separado por tipo de dato, y qué no puede saber. Esta página no guarda nada nuevo."
    >
      <p className="-mt-3 mb-5">
        <Link href="/academia" className="font-semibold text-enlace underline underline-offset-4">
          Volver a la Academia
        </Link>
      </p>
      <p className="mb-6 max-w-prose rounded-(--radius-control) border-l-4 border-pista bg-linea px-4 py-3">{proxima}</p>

      <Seccion titulo="Tus módulos">
        <ul className="grid gap-4 lg:grid-cols-2">
          {modulos.map((m) => (
            <li key={m.id} data-modulo={m.id} data-tipo={m.tipo} className="rounded-(--radius-panel) border-2 border-borde bg-linea p-4">
              <Modulo modulo={m} />
              {m.id === "autopercepcion" ? (
                <div className="mt-3 space-y-3">
                  {items.map((i) => (
                    <Grupo key={i.id} leyenda={i.texto}>
                      {PERCEPCIONES.map((p) => (
                        <Marca key={p} tipo="radio" name={`percepcion-${i.id}`} checked={percepcion[i.id] === p} onChange={() => setPercepcion((x) => ({ ...x, [i.id]: p }))}>
                          {NOMBRE_PERCEPCION[p]}
                        </Marca>
                      ))}
                    </Grupo>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Cómo hacer las pruebas físicas">
        <p className="mb-3 max-w-prose text-sm text-grada-suave">
          Son pruebas sencillas de campo. Hazlas siempre igual (mismo sitio, calzado y hora) y regístralas en{" "}
          <Link href="/estadisticas" className="font-semibold text-enlace underline underline-offset-4">
            Progreso
          </Link>
          . No sustituyen a una valoración profesional.
        </p>
        <div className="space-y-3">
          {Object.values(PROTOCOLOS).map((p) => {
            const paraTi = protocoloParaPerfil(p, datos.perfil);
            return (
            <details key={p.campo} className="rounded-(--radius-panel) border-2 border-borde bg-linea" data-prueba={p.campo} data-recomendada={paraTi.recomendada}>
              <summary className="min-h-12 cursor-pointer px-4 py-3 font-semibold">
                {p.nombre}
                {paraTi.recomendada ? null : <span className="ml-2 font-normal text-alerta">· No recomendada hoy</span>}
              </summary>
              <div className="space-y-2 border-t-2 border-borde px-4 py-3 text-sm">
                {paraTi.avisos.length ? (
                  <div className={`rounded-(--radius-control) border-l-4 px-3 py-2 ${paraTi.recomendada ? "border-peto bg-aviso-clara" : "border-alerta bg-alerta-clara"}`}>
                    <p className="font-semibold">Para ti, según tu perfil</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5">
                      {paraTi.avisos.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <p>
                  <span className="font-semibold">Mide:</span> {p.mide}
                </p>
                <p>
                  <span className="font-semibold">No mide:</span> {p.noMide}
                </p>
                <p>
                  <span className="font-semibold">Material:</span> {p.material}
                </p>
                <ol className="list-decimal space-y-1 pl-5">
                  {p.pasos.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ol>
                <p className="font-semibold">Seguridad</p>
                <ul className="list-disc space-y-1 pl-5">
                  {p.seguridad.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <p className="text-grada-suave">{p.ruido.texto}</p>
              </div>
            </details>
            );
          })}
        </div>
      </Seccion>
    </Pagina>
  );
}

const MARCA_TIPO: Record<TipoDato, string> = {
  objetivo: "border-ok",
  declarado: "border-pista",
  autopercepcion: "border-peto",
  medido: "border-ok",
  incompleto: "border-borde-control",
};

function Modulo({ modulo: m }: { modulo: ModuloInforme }) {
  return (
    <>
      <h3 className="titular text-2xl leading-none">{m.nombre}</h3>
      <p className={`mt-2 inline-block rounded-full border-2 px-3 py-0.5 text-sm font-semibold ${MARCA_TIPO[m.tipo]}`}>{NOMBRE_TIPO_DATO[m.tipo]}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {m.lineas.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <dl className="mt-2 space-y-1 text-sm">
        <div>
          <dt className="inline font-semibold">Mide:</dt> <dd className="inline">{m.mide}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">No mide:</dt> <dd className="inline">{m.noMide}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">Incertidumbre:</dt> <dd className="inline">{m.incertidumbre}</dd>
        </div>
      </dl>
      {m.accion ? (
        <p className="mt-2">
          <Link href={m.accion.href} className="font-semibold text-enlace underline underline-offset-4">
            {m.accion.texto}
          </Link>
        </p>
      ) : null}
    </>
  );
}
