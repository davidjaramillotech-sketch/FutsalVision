"use client";

import Link from "next/link";
import { MisVideos } from "@/components/MisVideos";
import { useEffect, useState } from "react";
import { IconoBuscar } from "@/components/Iconos";
import { Boton, EstadoVacio, Evidencia } from "@/components/ui";
import { CASOS_TACTICOS } from "@/domain/casos-tacticos";
import { CONCEPTOS } from "@/domain/conceptos";
import { SITUACIONES } from "@/domain/decisiones";
import { FICHAS_DEFENSIVAS, enlaceDefensa } from "@/domain/defensas";
import { ejercicioPorId } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import type { EscenarioGuia } from "@/domain/guia-escenarios";
import { BLOQUES_GUIA, GUIA_TACTICA, NOMBRE_NIVEL_GUIA, entradaGuia, filtrarGuia, type BloqueGuia, type EntradaGuia, type NivelGuia } from "@/domain/guia-tactica";
import { videosDeEjercicio, videosDeGuia, videosDeJugada } from "@/domain/videos";
import { leccionPorId } from "@/domain/lecciones";
import { enlaceSituacion } from "@/domain/recorrido-competencia";
import { CHIP } from "@/vistas/Biblioteca";

type Enlace = { href: string; texto: string };

/** Enlaces de una entrada, agrupados como en el resto de la app. Solo lo que existe (lo vigila `guia-tactica.test.ts`). */
/** Hasta tres vídeos de la videoteca unidos a los ejercicios o jugadas de la ficha, sin repetir. */
function videosDeFicha(e: EntradaGuia) {
  // Lote 122: primero los unidos a la propia ficha (por ejemplo, el tiro desde 10 metros, que no tiene ejercicio).
  const todos = [...videosDeGuia(e.id), ...e.jugadas.flatMap(videosDeJugada), ...e.ejercicios.flatMap(videosDeEjercicio)];
  return [...new Map(todos.map((v) => [v.id, v])).values()].slice(0, 3);
}

function grupos(e: EntradaGuia): { titulo: string; enlaces: Enlace[] }[] {
  const de = <T,>(ids: readonly string[] | undefined, f: (id: string) => T | undefined, a: (x: T, id: string) => Enlace) =>
    (ids ?? []).flatMap((id) => {
      const x = f(id);
      return x ? [a(x, id)] : [];
    });
  const concepto = (id: string): Enlace | undefined => {
    if (id.startsWith("defensa-")) {
      const f = FICHAS_DEFENSIVAS.find((x) => `defensa-${x.id}` === id);
      return f && { href: enlaceDefensa(f.id), texto: f.nombre };
    }
    const c = CONCEPTOS.find((x) => x.id === id);
    return c && { href: `/conceptos#${c.id}`, texto: c.titulo };
  };
  return [
    { titulo: "Verlo en la cancha", enlaces: de(e.jugadas, escenaPorId, (x, id) => ({ href: `/cancha?jugada=${id}`, texto: x.titulo })) },
    { titulo: "Decide tú", enlaces: de(e.situaciones, (id) => SITUACIONES.find((s) => s.id === id), (x, id) => ({ href: enlaceSituacion(id), texto: x.titulo })) },
    { titulo: "Para aprenderlo", enlaces: de(e.lecciones, leccionPorId, (x, id) => ({ href: `/lecciones/${id}`, texto: x.titulo })) },
    { titulo: "Para practicarlo", enlaces: de(e.ejercicios, ejercicioPorId, (x, id) => ({ href: `/biblioteca/${id}`, texto: x.titulo })) },
    { titulo: "Equipos reales", enlaces: de(e.casos, (id) => CASOS_TACTICOS.find((c) => c.id === id), (x, id) => ({ href: `/cancha?caso=${id}`, texto: x.titulo })) },
    { titulo: "Conceptos", enlaces: de(e.conceptos, concepto, (x) => x) },
    // Lote 119: los vídeos ya relacionados con los ejercicios y jugadas de la ficha (externos: necesitan conexión).
    { titulo: "En vídeo (necesita conexión)", enlaces: videosDeFicha(e).map((v) => ({ href: `/biblioteca/videos?q=${encodeURIComponent(v.titulo)}`, texto: v.titulo })) },
  ].filter((g) => g.enlaces.length);
}

/**
 * Guía táctica (lote 116): las entradas de `guia-tactica.ts` con buscador y filtros. Cada ficha enseña lo esencial a la
 * vista (definición) y el resto al desplegarla, con enlaces a lo que ya existe en la app. Funciona sin conexión: son
 * datos del código.
 */
export function GuiaTactica() {
  const [texto, setTexto] = useState("");
  const [bloque, setBloque] = useState<BloqueGuia | "">("");
  const [nivel, setNivel] = useState<NivelGuia | "">("");
  const [abiertas, setAbiertas] = useState<Set<string>>(new Set());
  const lista = filtrarGuia(GUIA_TACTICA, { texto, bloque, nivel });
  const alternar = (id: string, abierta: boolean) =>
    setAbiertas((s) => {
      const n = new Set(s);
      if (abierta) n.add(id);
      else n.delete(id);
      return n;
    });
  // Ir a una entrada relacionada: se quitan los filtros para que exista y se despliega.
  const limpiar = () => {
    setTexto("");
    setBloque("");
    setNivel("");
  };
  const ir = (id: string) => {
    limpiar();
    alternar(id, true);
  };
  // Lote 116: un enlace `/conceptos#guia-<id>` (por ejemplo, una cita del entrenador con Gemini) abre esa ficha.
  useEffect(() => {
    const abrirDesdeAncla = () => {
      const id = decodeURIComponent(window.location.hash.replace(/^#guia-/, ""));
      if (!window.location.hash.startsWith("#guia-") || !GUIA_TACTICA.some((e) => e.id === id)) return;
      setTexto("");
      setBloque("");
      setNivel("");
      setAbiertas((a) => new Set(a).add(id));
      requestAnimationFrame(() => document.getElementById(`guia-${id}`)?.scrollIntoView());
    };
    abrirDesdeAncla();
    window.addEventListener("hashchange", abrirDesdeAncla);
    return () => window.removeEventListener("hashchange", abrirDesdeAncla);
  }, []);

  return (
    <div data-guia-tactica>
      <label className="flex min-h-13 items-center gap-3 rounded-full border-2 border-trazo/80 bg-barra px-5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-foco">
        <IconoBuscar className="shrink-0 text-grada-suave" />
        <span className="sr-only">Buscar en la guía táctica</span>
        <input
          className="min-w-0 flex-1 bg-transparent py-3 text-grada placeholder:text-grada-suave focus:outline-none"
          type="search"
          value={texto}
          onChange={(ev) => setTexto(ev.target.value)}
          placeholder="Busca: pantalla, repliegue, cierre…"
        />
      </label>
      <fieldset className="mt-4 min-w-0">
        <legend className="mb-2 text-sm font-semibold text-grada-suave">Bloque</legend>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
          {[{ id: "" as const, nombre: "Todos" }, ...BLOQUES_GUIA].map((b) => (
            <label key={b.id || "todos"} className="relative shrink-0">
              <input type="radio" name="bloque-guia" className="peer sr-only" checked={bloque === b.id} onChange={() => setBloque(b.id)} />
              <span className={CHIP}>
                {b.nombre} <span className="cifra text-sm opacity-80">{b.id ? GUIA_TACTICA.filter((e) => e.bloque === b.id).length : GUIA_TACTICA.length}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-3 min-w-0">
        <legend className="mb-2 text-sm font-semibold text-grada-suave">Nivel</legend>
        <div className="flex flex-wrap gap-2">
          {([["", "Cualquiera"], ...Object.entries(NOMBRE_NIVEL_GUIA)] as [NivelGuia | "", string][]).map(([id, nombre]) => (
            <label key={id || "todos"} className="relative">
              <input type="radio" name="nivel-guia" className="peer sr-only" checked={nivel === id} onChange={() => setNivel(id)} />
              <span className={CHIP}>{nombre}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-5 font-semibold" role="status" aria-live="polite">
        {lista.length === 1 ? "1 tema" : `${lista.length} temas`}
      </p>
      {lista.length ? (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">
          {lista.map((e) => (
            <li key={e.id} id={`guia-${e.id}`} className="scroll-mt-4">
              <FichaGuia e={e} abierta={abiertas.has(e.id)} onAlternar={(a) => alternar(e.id, a)} onIr={ir} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3">
          <EstadoVacio
            titulo="Ningún tema con esos filtros"
            accion={
              <Boton variante="secundario" onClick={limpiar}>
                Quitar filtros
              </Boton>
            }
          >
            Prueba con otra palabra o quita algún filtro.
          </EstadoVacio>
        </div>
      )}
    </div>
  );
}

function FichaGuia({ e, abierta, onAlternar, onIr }: { e: EntradaGuia; abierta: boolean; onAlternar: (a: boolean) => void; onIr: (id: string) => void }) {
  const bloque = BLOQUES_GUIA.find((b) => b.id === e.bloque)!.nombre;
  return (
    <article className="rounded-(--radius-panel) border-2 border-borde bg-linea p-4" aria-labelledby={`guia-${e.id}-titulo`} data-guia={e.id}>
      <p className="text-sm text-grada-suave">
        {bloque} · <span className="font-semibold text-grada">{NOMBRE_NIVEL_GUIA[e.nivel]}</span>
      </p>
      <h3 id={`guia-${e.id}-titulo`} className="titular mt-1 text-2xl leading-none">
        {e.titulo}
      </h3>
      <p className="mt-2 max-w-prose">{e.definicion}</p>
      <details className="mt-2" open={abierta} onToggle={(ev) => onAlternar((ev.currentTarget as HTMLDetailsElement).open)}>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-enlace">{abierta ? "Ocultar" : "Ver a fondo"}</summary>
        <div className="mt-2 space-y-3 text-grada-suave">
          <p>
            <span className="font-semibold text-grada">Para qué: </span>
            {e.objetivo}
          </p>
          <div>
            <p className="font-semibold text-grada">Cómo funciona</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {e.comoFunciona.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          {e.porSistema ? (
            <div>
              <p className="font-semibold text-grada">Según el sistema</p>
              <ul className="mt-1 space-y-1">
                {e.porSistema.map((s) => (
                  <li key={s.sistema}>
                    <span className="font-semibold text-grada">{s.sistema}: </span>
                    {s.texto}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {e.perfil ? (
            <p>
              <span className="font-semibold text-grada">Perfil que encaja: </span>
              {e.perfil}
            </p>
          ) : null}
          <p>
            <span className="font-semibold text-grada">Cuándo: </span>
            {e.cuando}
          </p>
          {e.evitar ? (
            <p>
              <span className="font-semibold text-grada">Cuándo no conviene: </span>
              {e.evitar}
            </p>
          ) : null}
          {e.siFalla ? (
            <p>
              <span className="font-semibold text-grada">Si no sale: </span>
              {e.siFalla}
            </p>
          ) : null}
          {e.escenario ? <Escenario e={e.escenario} /> : null}
          <p>
            <span className="font-semibold text-grada">Ejemplo: </span>
            {e.ejemplo}
          </p>
          <div>
            <p className="font-semibold text-grada">Errores y cómo corregirlos</p>
            <ul className="mt-1 space-y-2">
              {e.errores.map((x) => (
                <li key={x.error} className="border-l-4 border-borde-control pl-3">
                  <span className="font-semibold text-grada">{x.error}</span> {x.correccion}
                </li>
              ))}
            </ul>
          </div>
          {grupos(e).map((g) => (
            <div key={g.titulo}>
              <p className="text-sm font-semibold text-grada">{g.titulo}</p>
              <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {g.enlaces.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-enlace underline underline-offset-4">
                      {l.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {e.relacionadas?.length ? (
            <div>
              <p className="text-sm font-semibold text-grada">Relacionado en esta guía</p>
              <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                {e.relacionadas.map((id) => (
                  <li key={id}>
                    <a href={`#guia-${id}`} onClick={() => onIr(id)} className="text-enlace underline underline-offset-4">
                      {entradaGuia(id)?.titulo}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {/* Lote 125: tus vídeos de esta posición, sistema o concepto (solo con la ficha abierta: lee la caché del dispositivo). */}
          {abierta ? <MisVideos destino={{ tipo: "guia", id: e.id }} tituloDestino={e.titulo} /> : null}
          <Evidencia nivel={e.nivelEvidencia} fuentes={e.fuentes} />
        </div>
      </details>
    </article>
  );
}

/** Lote 118: una situación para pensar, con varias opciones válidas y lo que puede responder el rival. */
function Escenario({ e }: { e: EscenarioGuia }) {
  return (
    <section className="rounded-(--radius-control) border-[1.5px] border-borde-control p-3" data-escenario>
      <h4 className="font-semibold text-grada">Piensa la jugada</h4>
      <p className="mt-1">{e.situacion}</p>
      <p className="mt-2 text-sm font-semibold text-grada">Qué mirar</p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {e.observar.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
      <p className="mt-2 text-sm font-semibold text-grada">Opciones (más de una puede valer)</p>
      <ol className="mt-1 space-y-2">
        {e.opciones.map((o, i) => (
          <li key={o.opcion} className="border-l-4 border-borde-control pl-3">
            <span className="font-semibold text-grada">
              {i + 1}. {o.opcion}
            </span>
            <span className="block">
              <span className="font-semibold">A favor: </span>
              {o.ventaja}
            </span>
            <span className="block">
              <span className="font-semibold">Riesgo: </span>
              {o.riesgo}
            </span>
            <span className="block">
              <span className="font-semibold">El rival puede: </span>
              {o.rival}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2">
        <span className="font-semibold text-grada">Si falla: </span>
        {e.siFalla}
      </p>
      <p className="mt-1">
        <span className="font-semibold text-grada">Lo que enseña: </span>
        {e.aprendizaje}
      </p>
    </section>
  );
}
