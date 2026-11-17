"use client";

import { ReproductorEscena } from "@/components/ReproductorEscena";
import { Evidencia, Pagina, Seccion } from "@/components/ui";
import { CONCEPTOS, NOMBRE_TIPO, type TipoConcepto } from "@/domain/conceptos";
import { escenaPorId } from "@/domain/escenas";
import { FUENTES } from "@/domain/fuentes";

const LECTURA = {
  completa: "Documento leído completo.",
  consulta: "Documento consultado por secciones.",
  resumen: "Solo se ha leído el resumen publicado.",
} as const;

const TIPOS = Object.keys(NOMBRE_TIPO) as TipoConcepto[];

export function VistaConceptos() {
  return (
    <Pagina titulo="Conceptos de fútbol sala" entrada="Reglas, posiciones y táctica explicadas en corto, con su fuente.">
      {TIPOS.map((tipo) => (
        <Seccion key={tipo} titulo={NOMBRE_TIPO[tipo]}>
          <div className="divide-y divide-borde rounded-(--radius-panel) border border-borde bg-linea">
            {CONCEPTOS.filter((c) => c.tipo === tipo).map((c) => {
              const escena = c.escenaId ? escenaPorId(c.escenaId) : undefined;
              return (
                <article key={c.id} id={c.id} className="px-4 py-4 sm:px-5">
                  <h3 className="text-lg font-bold">{c.titulo}</h3>
                  <p className="max-w-prose font-semibold text-grada-suave">{c.resumen}</p>
                  <p className="mt-1 max-w-prose">{c.detalle}</p>
                  {escena ? (
                    <details className="mt-2">
                      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-pista-oscura">Verlo sobre la cancha</summary>
                      <div className="mt-2">
                        <ReproductorEscena escena={escena} />
                      </div>
                    </details>
                  ) : null}
                  {escena ? null : (
                    <div className="mt-2">
                      <Evidencia nivel={c.nivelEvidencia} fuentes={c.fuentes} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </Seccion>
      ))}

      <Seccion titulo="Fuentes">
        <p className="mb-3 max-w-prose text-grada-suave">
          Los ejercicios y las jugadas se describen como práctica de campo. Cuando una afirmación se apoya en una
          publicación, se cita aquí. No todas las fuentes se han leído completas: se indica en cada una.
        </p>
        <ul className="space-y-3">
          {Object.values(FUENTES).map((f) => (
            <li key={f.id} id={`fuente-${f.id}`} className="max-w-prose scroll-mt-4 border-l-4 border-pista pl-3">
              <p className="font-semibold">{f.titulo}</p>
              <p className="text-sm text-grada-suave">
                {f.organizacion}, {f.anio}. {f.tipo}. {LECTURA[f.lectura]}
              </p>
              {f.url ? (
                <a href={f.url} rel="noopener noreferrer" className="text-sm font-semibold break-all text-pista-oscura underline underline-offset-4">
                  Abrir la fuente original (en inglés)
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </Seccion>
    </Pagina>
  );
}
