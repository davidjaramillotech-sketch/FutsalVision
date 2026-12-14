"use client";

import Link from "next/link";
import { FichaAprendizaje } from "@/components/Aprendizaje";
import { ReproductorEscena } from "@/components/ReproductorEscena";
import { Evidencia, Pagina, Seccion } from "@/components/ui";
import { CONCEPTOS, NOMBRE_TIPO, type TipoConcepto } from "@/domain/conceptos";
import { FICHAS_DEFENSIVAS } from "@/domain/defensas";
import { casosDeJugada } from "@/domain/casos-tacticos";
import { FichaDefensa } from "@/components/FichaDefensa";
import { GuiaTactica } from "@/components/GuiaTactica";
import { ejercicioPorId } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { leccionPorId } from "@/domain/lecciones";
import { FUENTES } from "@/domain/fuentes";
import { fundamentosDeConcepto, infoFundamento } from "@/domain/fundamentos";
import { GUIA_TACTICA } from "@/domain/guia-tactica";

const LECTURA = {
  completa: "Documento leído completo.",
  consulta: "Documento consultado por secciones.",
  resumen: "Solo se ha leído el resumen publicado.",
} as const;

const TIPOS = Object.keys(NOMBRE_TIPO) as TipoConcepto[];

export function VistaConceptos() {
  return (
    <Pagina titulo="Conceptos de fútbol sala" ancho="amplio" cabecera="pista" entrada="Reglas, posiciones y táctica explicadas en corto, con su fuente y con ejercicios para practicarlas.">
      <p className="mb-4 max-w-prose">
        ¿Prefieres aprender paso a paso?{" "}
        <Link href="/lecciones" className="font-semibold text-enlace underline underline-offset-4">
          Haz una lección de 2 a 5 minutos
        </Link>
        , con ejemplo, ejercicio y pregunta.
      </p>
      <nav aria-label="Tipos de concepto" className="mb-6">
        <ul className="flex flex-wrap gap-2">
          <li>
            <a href="#guia" className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-borde-control bg-linea px-4 font-semibold hover:border-trazo">
              Guía táctica <span className="cifra text-enlace">{GUIA_TACTICA.length}</span>
            </a>
          </li>
          {TIPOS.map((tipo) => (
            <li key={tipo}>
              <a href={`#tipo-${tipo}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-borde-control bg-linea px-4 font-semibold hover:border-trazo">
                {NOMBRE_TIPO[tipo]} <span className="cifra text-enlace">{CONCEPTOS.filter((c) => c.tipo === tipo).length}</span>
              </a>
            </li>
          ))}
          <li>
            <a href="#defensas" className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-borde-control bg-linea px-4 font-semibold hover:border-trazo">
              Organizaciones defensivas <span className="cifra text-enlace">{FICHAS_DEFENSIVAS.length}</span>
            </a>
          </li>
        </ul>
      </nav>
      <Seccion titulo="Guía táctica" ancla="guia">
        <p className="mb-4 max-w-prose text-grada-suave">
          Posiciones, sistemas, ataque, defensa, transiciones, balón parado, porteros, lectura del juego y preparación: cada tema con su objetivo, cómo funciona,
          un ejemplo, los errores y cómo corregirlos, y enlaces para verlo en la cancha, decidirlo y practicarlo. Práctica de campo sin revisión de un entrenador titulado.
        </p>
        <GuiaTactica />
      </Seccion>

      {TIPOS.map((tipo) => (
        <Seccion key={tipo} titulo={NOMBRE_TIPO[tipo]} ancla={`tipo-${tipo}`}>
          <div className="grid gap-4 sm:grid-cols-2">
            {CONCEPTOS.filter((c) => c.tipo === tipo).map((c) => {
              const escena = c.escenaId ? escenaPorId(c.escenaId) : undefined;
              // Lote 111: además del fundamento de Academia, los ejercicios que lo practican y las lecciones que lo enseñan.
              const relacionados = [
                ...fundamentosDeConcepto(c.id).map((f) => ({ href: `/academia/${f}`, texto: infoFundamento(f).nombre })),
                ...(c.ejercicios ?? []).flatMap((id) => {
                  const e = ejercicioPorId(id);
                  return e ? [{ href: `/biblioteca/${e.id}`, texto: e.titulo }] : [];
                }),
              ];
              const aprender = (c.lecciones ?? []).flatMap((id) => {
                const l = leccionPorId(id);
                return l ? [{ href: `/lecciones/${l.id}`, texto: l.titulo }] : [];
              });
              return (
                <FichaAprendizaje
                  key={c.id}
                  id={c.id}
                  etiqueta={NOMBRE_TIPO[c.tipo]}
                  titulo={c.titulo}
                  resumen={c.resumen}
                  ancha={Boolean(escena)}
                  relacionados={relacionados}
                  aprender={aprender}
                  demostracion={
                    escena ? (
                      <details>
                        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-enlace">Verlo sobre la cancha</summary>
                        <div className="mt-2">
                          <ReproductorEscena escena={escena} />
                        </div>
                      </details>
                    ) : undefined
                  }
                  pie={escena ? undefined : <Evidencia nivel={c.nivelEvidencia} fuentes={c.fuentes} />}
                >
                  <p>{c.detalle}</p>
                  <CasosDelConcepto escenaId={c.escenaId} />
                </FichaAprendizaje>
              );
            })}
          </div>
        </Seccion>
      ))}

      <Seccion titulo="Organizaciones defensivas" ancla="defensas">
        <p className="mb-3 max-w-prose text-grada-suave">
          Individual, zonal y mixta son sistemas; la presión alta, la media y el bloque bajo son la altura a la que se aplican; el portero-jugador y la inferioridad, situaciones especiales.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          {FICHAS_DEFENSIVAS.map((f) => (
            <FichaDefensa key={f.id} f={f} />
          ))}
        </div>
      </Seccion>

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
                <a href={f.url} rel="noopener noreferrer" className="text-sm font-semibold break-all text-enlace underline underline-offset-4">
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

/** Equipos reales que muestran el concepto en su jugada (lote 84): como mucho dos, para no cargar la ficha. */
function CasosDelConcepto({ escenaId }: { escenaId?: string }) {
  const casos = escenaId ? casosDeJugada(escenaId).slice(0, 2) : [];
  if (!casos.length) return null;
  return (
    <p className="mt-2 text-sm" data-casos-concepto>
      <span className="font-semibold">En equipos reales: </span>
      {casos.map((c, i) => (
        <span key={c.id}>
          {i > 0 ? " · " : ""}
          <Link href={`/cancha?caso=${c.id}`} className="font-semibold underline underline-offset-2">
            {c.titulo}
          </Link>
        </span>
      ))}
    </p>
  );
}
