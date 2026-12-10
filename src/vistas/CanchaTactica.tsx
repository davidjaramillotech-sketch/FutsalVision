"use client";

import { VideosExternos } from "@/components/VideoExterno";
import { videosDeJugada } from "@/domain/videos";
import { useSearchParams } from "next/navigation";
import { CasosReales } from "@/components/CasosReales";
import { defensasDeJugada, enlaceDefensa } from "@/domain/defensas";
import { CASOS_TACTICOS, NOMBRE_FASE_CASO, casoPorId, casosDeJugada, type FaseCaso } from "@/domain/casos-tacticos";
import { useEffect, useState } from "react";
import { DecideTu } from "@/components/DecideTu";
import { TarjetaEjercicio } from "@/components/Deporte";
import { ReproductorEscena } from "@/components/ReproductorEscena";
import { SelectorParticipantes } from "@/components/SelectorParticipantes";
import { Aviso, Campo, Cargando, EstadoVacio, Grupo, Marca, Pagina, Panel, Seccion } from "@/components/ui";
import { FASES_DECISION, SITUACIONES } from "@/domain/decisiones";
import { EJERCICIOS, ejercicioPorId } from "@/domain/ejercicios";
import { ESCENAS, escenasPara, type Escena } from "@/domain/escenas";
import {
  agruparPorTipo,
  FICHAS_TACTICAS,
  type FichaSistema,
  NOMBRE_GRUPO_JUGADA,
  NOMBRE_TIPO_JUGADA,
  ORDEN_TIPOS_JUGADA,
  type TipoJugada,
} from "@/domain/fichas-tacticas";
import { describirReparto, repartoSeguro } from "@/domain/participantes";
import type { Participantes } from "@/domain/types";
import { useApp } from "@/lib/almacen";

const ENLACE = "inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4";

export function VistaCancha() {
  const app = useApp();
  if (!app) return <Cargando />;
  return <Pizarra habituales={app.datos.perfil?.participantesHabituales ?? { total: 4, porteros: 1 }} />;
}

/**
 * Enlaces directos desde la Academia (lote 55): `?jugada=<id>` abre esa jugada y `?situacion=<id>`, esa situación
 * de «Decide tú». Con `useSearchParams` y no `window.location`: en una navegación interna de Next la dirección
 * del navegador todavía no ha cambiado cuando se dibuja la vista (lo detectó el e2e). Un id que no existe se ignora.
 */
function deLaDireccion(q: URLSearchParams): { jugada?: string; situacion?: string; caso?: string } {
  const [jugada, situacion, caso] = [q.get("jugada"), q.get("situacion"), q.get("caso")];
  // `?caso=<id>` (lote T3) abre la jugada del caso con el caso desplegado.
  const delCaso = caso ? casoPorId(caso) : undefined;
  return {
    jugada: jugada && ESCENAS.some((e) => e.id === jugada) ? jugada : delCaso?.jugadas[0],
    situacion: situacion && SITUACIONES.some((x) => x.id === situacion) ? situacion : undefined,
    caso: delCaso?.id,
  };
}

function Pizarra({ habituales }: { habituales: Participantes }) {
  const parametros = useSearchParams();
  const [inicial] = useState(() => deLaDireccion(new URLSearchParams(parametros.toString())));
  const [participantes, setParticipantes] = useState<Participantes>(habituales);
  const [elegida, setElegida] = useState<string | null>(inicial.jugada ?? null);
  const [tipo, setTipo] = useState<TipoJugada | null>(null);
  // Si la jugada enlazada necesita más gente de la habitual, se muestran todas para poder estudiarla.
  const [todas, setTodas] = useState(() => Boolean(inicial.jugada && !escenasPara(repartoSeguro(habituales)).some((e) => e.id === inicial.jugada)));
  // Ninguna situación abierta al entrar (salvo si llega enlazada): así la página tiene un solo reproductor hasta que se elige.
  const [situacionId, setSituacionId] = useState<string | null>(inicial.situacion ?? null);
  useEffect(() => {
    const ancla = inicial.situacion ? "decide-tu" : inicial.caso ? `caso-${inicial.caso}` : inicial.jugada ? "jugada" : null;
    if (ancla) document.getElementById(ancla)?.scrollIntoView();
  }, [inicial]);
  /** Si se llegó a la situación desde su gemela, el foco va al dato que cambia. */
  const [desdeGemela, setDesdeGemela] = useState(false);

  const reparto = repartoSeguro(participantes);
  const posibles = escenasPara(reparto);
  // Para aprender se pueden ver todas; las que se pueden hacer hoy van primero.
  const catalogo = todas ? [...posibles, ...ESCENAS.filter((e) => !posibles.includes(e))] : posibles;
  const escenas = catalogo.filter((e) => tipo === null || FICHAS_TACTICAS[e.id].tipo === tipo);
  // Si la jugada elegida deja de ser posible al cambiar de gente o de filtro, se pasa a la primera.
  const escena = escenas.find((e) => e.id === elegida) ?? escenas[0];
  const situacion = SITUACIONES.find((s) => s.id === situacionId);

  return (
    <Pagina
      titulo="Cancha táctica"
      ancho="amplio"
      cabecera="pista"
      entrada="Elige cuántos sois para ver las jugadas que podéis hacer, o pide verlas todas para aprender. Cada ficha de la cancha es una persona real."
    >
      <Panel className="space-y-5">
        <SelectorParticipantes valor={participantes} onChange={setParticipantes} />
        <Grupo leyenda="Qué quieres ver">
          <Marca tipo="radio" name="tipo-jugada" checked={tipo === null} onChange={() => setTipo(null)}>
            Todo
          </Marca>
          {ORDEN_TIPOS_JUGADA.map((t) => (
            <Marca key={t} tipo="radio" name="tipo-jugada" checked={tipo === t} onChange={() => setTipo(t)}>
              {NOMBRE_GRUPO_JUGADA[t]}
            </Marca>
          ))}
        </Grupo>
        <Marca tipo="checkbox" name="todas-las-jugadas" checked={todas} onChange={setTodas}>
          Ver también las que necesitan más gente
        </Marca>
        <div id="lista-jugadas" className="scroll-mt-4">
          <Grupo leyenda="Jugada">
            {agruparPorTipo(escenas).map((grupo) => (
              <div key={grupo.tipo} role="group" aria-labelledby={`grupo-${grupo.tipo}`} className="w-full">
                <p id={`grupo-${grupo.tipo}`} className="mt-2 mb-2 text-sm font-semibold text-grada-suave">
                  {NOMBRE_GRUPO_JUGADA[grupo.tipo]} ({grupo.escenas.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {grupo.escenas.map((e) => (
                    <Marca key={e.id} tipo="radio" name="escena" checked={escena?.id === e.id} onChange={() => setElegida(e.id)}>
                      {e.titulo}
                    </Marca>
                  ))}
                </div>
                {grupo.escenas.some((e) => e.id === escena?.id) ? (
                  <a href="#jugada" className={ENLACE}>
                    Ver la jugada elegida
                  </a>
                ) : null}
              </div>
            ))}
          </Grupo>
        </div>
      </Panel>

      {escena ? (
        <Jugada escena={escena} posible={posibles.includes(escena)} casoAbierto={inicial.caso} />
      ) : (
        <div className="mt-8">
          <EstadoVacio titulo="Ninguna jugada con esta combinación">
            Con {describirReparto(reparto)} no hay jugadas de este tipo. Marca «Ver también las que necesitan más gente» o elige «Todo».
          </EstadoVacio>
        </div>
      )}

      <CasosDeEquipos />

      <Seccion titulo="Decide tú" ancla="decide-tu">
        <p className="mb-4 max-w-prose text-grada-suave">La jugada se para en el momento clave: elige y mira la consecuencia.</p>
        <Panel className="mb-4">
          <Campo etiqueta="Situación" ayuda={`${SITUACIONES.length} situaciones, agrupadas por momento del juego.`}>
            {(attrs) => (
              <select {...attrs} className="control" value={situacionId ?? ""} onChange={(e) => {
                setDesdeGemela(false);
                setSituacionId(e.target.value || null);
              }}>
                <option value="">Elige una situación</option>
                {FASES_DECISION.map((f) => (
                  <optgroup key={f.id} label={f.nombre}>
                    {SITUACIONES.filter((s) => s.fase === f.id).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.titulo}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            )}
          </Campo>
        </Panel>
        {situacion ? <DecideTu
            key={situacion.id}
            situacion={situacion}
            enfocar={desdeGemela}
            alCambiar={(id) => {
              setDesdeGemela(true);
              setSituacionId(id);
            }}
          /> : null}
      </Seccion>
    </Pagina>
  );
}

function Jugada({ escena, posible, casoAbierto }: { escena: Escena; posible: boolean; casoAbierto?: string }) {
  const ficha = FICHAS_TACTICAS[escena.id];
  // Los de la ficha táctica y los que usan esta jugada como demostración (lote 55): la conexión va en los dos sentidos.
  const ids = [...new Set([...ficha.ejercicios, ...EJERCICIOS.filter((e) => e.multimedia.escenaId === escena.id).map((e) => e.id)])];
  const ejercicios = ids.map(ejercicioPorId).filter((e) => e !== undefined);
  const { campo, porteros } = escena.requisito;
  return (
    <Seccion titulo={escena.titulo} ancla="jugada">
      <p className="mb-1 text-sm font-semibold text-enlace">
        {NOMBRE_TIPO_JUGADA[ficha.tipo]} · {describirReparto({ total: campo + porteros, campo, porteros })}
      </p>
      <p className="mb-4 max-w-prose text-grada-suave">{escena.descripcion}</p>
      {posible ? null : (
        <div className="mb-4">
          <Aviso>Hoy no sois suficientes para practicarla, pero puedes estudiarla.</Aviso>
        </div>
      )}
      <ReproductorEscena key={escena.id} escena={escena} />
      <a href="#lista-jugadas" className={ENLACE}>
        Volver a la lista de jugadas
      </a>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div>
          <h3 className="titular text-2xl">Objetivo</h3>
          <p className="max-w-prose">{ficha.objetivo}</p>
        </div>
        <div>
          <h3 className="titular text-2xl">Claves para decidir</h3>
          <ul className="max-w-prose list-disc space-y-1 pl-5">
            {ficha.claves.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="titular text-2xl">Errores habituales</h3>
          <ul className="max-w-prose list-disc space-y-1 pl-5">
            {ficha.errores.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      {ficha.sistema ? <SistemaCompleto s={ficha.sistema} /> : null}

      {defensasDeJugada(escena.id).length ? (
        <p className="mt-4 max-w-prose" data-defensas-jugada>
          <span className="font-semibold">Organización defensiva que se ve aquí: </span>
          {defensasDeJugada(escena.id).map((f, i) => (
            <span key={f.id}>
              {i > 0 ? ", " : ""}
              <a href={enlaceDefensa(f.id)} className="font-semibold text-enlace underline underline-offset-4">
                {f.nombre}
              </a>
            </span>
          ))}
          .
        </p>
      ) : null}

      <CasosReales casos={casosDeJugada(escena.id)} abierto={casoAbierto} />

      {videosDeJugada(escena.id).length ? (
        <div className="mt-6">
          <h3 className="titular mb-2 text-2xl">Vídeo de otro autor</h3>
          <VideosExternos videos={videosDeJugada(escena.id)} tituloEjercicio={escena.titulo} />
        </div>
      ) : null}

      <h3 className="titular mt-6 mb-2 text-2xl">Practícala</h3>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ejercicios.map((e) => (
          <li key={e.id}>
            <TarjetaEjercicio ejercicio={e} />
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

/** El sistema entero (lote 69): organización, papeles, rotaciones, ventajas y desventajas, y cómo atacar con él y defenderlo. */
function SistemaCompleto({ s }: { s: FichaSistema }) {
  const lista = (titulo: string, xs: readonly string[]) => (
    <div>
      <h4 className="text-lg font-semibold">{titulo}</h4>
      <ul className="max-w-prose list-disc space-y-1 pl-5">
        {xs.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="mt-6" data-sistema>
      <h3 className="titular text-2xl">El sistema, entero</h3>
      <p className="max-w-prose">
        <span className="font-semibold">Organización: </span>
        {s.organizacion}
      </p>
      <p className="mt-2 max-w-prose">
        <span className="font-semibold">Rotaciones: </span>
        {s.rotaciones}
      </p>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {lista("Qué hace cada uno", s.responsabilidades)}
        {lista("Ventajas", s.ventajas)}
        {lista("Desventajas", s.desventajas)}
        {lista("Cómo atacar con él", s.comoAtacar)}
        {lista("Cómo defenderlo si lo usa el rival", s.comoDefenderlo)}
      </div>
      <MasDelSistema s={s} />
      <p className="mt-3 text-sm">Práctica de campo: depende del rival, del marcador y de tus jugadores; no hay un sistema mejor para todo.</p>
    </div>
  );
}

/** Lote 73: variantes, cambios de sistema, adaptación y uso, plegados para no cargar la ficha. */
function MasDelSistema({ s }: { s: FichaSistema }) {
  const plegable = "mt-3 rounded-lg border border-pista p-3";
  const resumen = "min-h-11 cursor-pointer py-2 font-semibold";
  return (
    <div data-sistema-ampliado>
      {s.variantes?.length ? (
        <details className={plegable}>
          <summary className={resumen}>Variantes y dibujos</summary>
          <ul className="max-w-prose space-y-2">
            {s.variantes.map((v) => (
              <li key={v.nombre}>
                <span className="font-semibold">{v.nombre}</span>{" "}
                <span className="rounded border border-current px-1 text-xs font-semibold">{v.tipo === "variante" ? "Variante" : "Disposición momentánea"}</span>
                <span className="block">{v.texto}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
      {s.transiciones?.length ? (
        <details className={plegable}>
          <summary className={resumen}>Cambiar a otro sistema durante la jugada</summary>
          {s.transiciones.map((t) => (
            <dl key={t.hacia} className="max-w-prose space-y-1">
              <dt className="mt-2 font-semibold">Hacia {t.hacia}</dt>
              {t.jugada ? (
                <dd>
                  <a href={`/cancha?jugada=${t.jugada}`} className="inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4">
                    Verlo animado
                  </a>
                </dd>
              ) : null}
              {(
                [
                  ["Señal", t.senal],
                  ["Quién empieza", t.quien],
                  ["Los compañeros", t.companeros],
                  ["Equilibrio", t.equilibrio],
                  ["Espacios que aparecen", t.espacios],
                  ["Riesgos", t.riesgos],
                  ["Cómo responde el rival", t.rival],
                ] as const
              ).map(([k, v]) => (
                <dd key={k}>
                  <span className="font-semibold">{k}: </span>
                  {v}
                </dd>
              ))}
            </dl>
          ))}
          <p className="mt-2 text-sm">Ningún cambio es automático: depende de lo que haga el rival.</p>
        </details>
      ) : null}
      {s.adaptacion?.length ? (
        <details className={plegable}>
          <summary className={resumen}>Si el rival cambia</summary>
          <ul className="max-w-prose list-disc space-y-1 pl-5">
            {s.adaptacion.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </details>
      ) : null}
      {s.cuandoUsar || s.cuandoEvitar || s.gruposPequenos ? (
        <details className={plegable}>
          <summary className={resumen}>Cuándo usarlo y cómo practicarlo</summary>
          {s.cuandoUsar ? (
            <p className="max-w-prose">
              <span className="font-semibold">Conviene: </span>
              {s.cuandoUsar}
            </p>
          ) : null}
          {s.cuandoEvitar ? (
            <p className="mt-2 max-w-prose">
              <span className="font-semibold">Mejor evitarlo: </span>
              {s.cuandoEvitar}
            </p>
          ) : null}
          {s.gruposPequenos ? (
            <p className="mt-2 max-w-prose">
              <span className="font-semibold">Con pocos jugadores: </span>
              {s.gruposPequenos}
            </p>
          ) : null}
        </details>
      ) : null}
    </div>
  );
}

/**
 * Aprender de equipos reales (lote T3): todos los casos, filtrables por equipo o por fase, sin pantalla nueva.
 * Cada uno abre su jugada con el caso desplegado.
 */
function CasosDeEquipos() {
  const [filtro, setFiltro] = useState("todos");
  const equipos = [...new Set(CASOS_TACTICOS.map((c) => c.equipo))].sort((a, b) => a.localeCompare(b, "es"));
  const fases = [...new Set(CASOS_TACTICOS.map((c) => c.fase))];
  const casos = CASOS_TACTICOS.filter((c) =>
    filtro === "todos" ? true : filtro.startsWith("fase:") ? c.fase === filtro.slice(5) : filtro.startsWith("valor:") ? c.valoracion === filtro.slice(6) : c.equipo === filtro.slice(7),
  );
  return (
    <Seccion titulo="Aprende de equipos reales" ancla="equipos-reales">
      <p className="mb-3 max-w-prose text-grada-suave">
        Casos documentados por FIFA y UEFA: qué hicieron, por qué funcionó o falló, y cómo practicarlo. Cada frase dice si es un hecho, un análisis o una propuesta.
      </p>
      <label className="block max-w-sm font-semibold" htmlFor="filtro-casos">
        Ver
      </label>
      <select id="filtro-casos" value={filtro} onChange={(e) => setFiltro(e.target.value)} className="mb-3 min-h-11 w-full max-w-sm rounded-lg border border-pista bg-transparent px-2">
        <option value="todos">Todos los casos ({CASOS_TACTICOS.length})</option>
        <option value="valor:error">Solo errores y su corrección</option>
        <option value="valor:acierto">Solo buenas decisiones</option>
        {fases.map((f) => (
          <option key={f} value={`fase:${f}`}>
            {NOMBRE_FASE_CASO[f as FaseCaso]}
          </option>
        ))}
        {equipos.map((e) => (
          <option key={e} value={`equipo:${e}`}>
            {e}
          </option>
        ))}
      </select>
      <ul className="space-y-1" data-lista-casos>
        {casos.map((c) => (
          <li key={c.id}>
            <a href={`/cancha?caso=${c.id}`} className={ENLACE}>
              {c.titulo}
            </a>
            <span className="block text-sm">{[c.equipo, c.competicion].filter(Boolean).join(" · ")}</span>
          </li>
        ))}
      </ul>
    </Seccion>
  );
}
