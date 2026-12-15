"use client";

import Link from "next/link";
import { Fragment, useId, useState, type ReactNode } from "react";
import { FichasPersonas, IconoFundamento, Modalidad as ModalidadEjercicio, TarjetaEjercicio } from "@/components/Deporte";
import { IconoBuscar, IconoFiltros } from "@/components/Iconos";
import { ReproductorDemo } from "@/components/ReproductorDemo";
import { ReproductorEscena } from "@/components/ReproductorEscena";
import { ReproductorVideo } from "@/components/ReproductorVideo";
import { MarcasEjercicio, VolverASesion } from "@/components/MarcasEjercicio";
import { MisVideos } from "@/components/MisVideos";
import { VideosExternos } from "@/components/VideoExterno";
import { guiaDeVideo } from "@/domain/guia-video";
import { videosDeEjercicio } from "@/domain/videos";
import { comparacionesDe } from "@/domain/comparaciones";
import type { BibliotecaPersonal } from "@/domain/biblioteca-personal";
import { SelectorParticipantes } from "@/components/SelectorParticipantes";
import { Campo, Cargando, EnlaceBoton, EstadoVacio, Evidencia, Boton, Pagina, Panel, Seccion } from "@/components/ui";
import { coincideBusqueda } from "@/domain/busqueda";
import { EJERCICIOS, ejercicioPorId, minutosEstimados } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { demoPorId, tipoDeDemo } from "@/domain/catalogo-demos";
import { NOMBRE_INTENSIDAD, NOMBRE_MATERIAL, NOMBRE_NIVEL, NOMBRE_POSICION } from "@/domain/etiquetas";
import { FUNDAMENTOS, ejerciciosDeFundamento, modalidad, requierePortero, type IdFundamento, type Modalidad } from "@/domain/fundamentos";
import { describirReparto, describirRequisito, encaja, repartoSeguro } from "@/domain/participantes";
import { leccionesDeEjercicio } from "@/domain/lecciones";
import { casosDeEjercicio } from "@/domain/casos-tacticos";
import { NOMBRE_ZONA } from "@/domain/sesion";
import { AREAS, TEMAS, areaPrincipal, areasDe, infoArea, temasDeArea, type Area, type Tema } from "@/domain/taxonomia";
import type { Participantes, Posicion } from "@/domain/types";
import { enlaceTema } from "@/vistas/Areas";
import { TarjetaLeccion } from "@/vistas/Lecciones";
import { useApp } from "@/lib/almacen";

const POSICIONES = Object.keys(NOMBRE_POSICION) as Posicion[];

export function VistaBiblioteca() {
  const app = useApp();
  if (!app) return <Cargando />;
  return <Listado habituales={app.datos.perfil?.participantesHabituales ?? { total: 1, porteros: 0 }} personal={app.datos.biblioteca} />;
}

type FiltroModalidad = Modalidad | "";

const POR_PAGINA = 12;

export const CHIP =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-borde-control bg-linea px-4 peer-checked:border-seleccion peer-checked:bg-seleccion peer-checked:font-semibold peer-checked:text-sobre-seleccion peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foco";

/**
 * Filtros recordados mientras la app sigue abierta, para que volver de una ficha no los borre. Solo en
 * memoria: no se guarda nada en el equipo y al recargar se empieza de cero.
 */
const recordados = new Map<string, unknown>();

function useRecordado<T>(clave: string, inicial: T) {
  const [valor, setValor] = useState<T>(() => (recordados.has(clave) ? (recordados.get(clave) as T) : inicial));
  const cambiar = (nuevo: T) => {
    recordados.set(clave, nuevo);
    setValor(nuevo);
  };
  return [valor, cambiar] as const;
}

function Listado({ habituales, personal }: { habituales: Participantes; personal?: BibliotecaPersonal }) {
  const [busqueda, setBusqueda] = useRecordado("busqueda", "");
  const [fundamento, setFundamento] = useRecordado<IdFundamento | "">("fundamento", "");
  const [modo, setModo] = useRecordado<FiltroModalidad>("modo", "");
  const [conPortero, setConPortero] = useRecordado("conPortero", false);
  const [conVideo, setConVideo] = useRecordado("conVideo", false);
  const [soloFavoritos, setSoloFavoritos] = useRecordado("soloFavoritos", false);
  const favoritos = new Set((personal?.favoritos ?? []).map((f) => f.ejercicioId));
  const vistos = (personal?.vistos ?? []).map((v) => ejercicioPorId(v.ejercicioId)).filter((x) => x !== undefined).slice(0, 5);
  const [area, setArea] = useRecordado<Area | "">("area", "");
  const [tema, setTema] = useRecordado<Tema | "">("tema", "");
  const [posicion, setPosicion] = useRecordado<Posicion | "">("posicion", "");
  const [masFiltros, setMasFiltros] = useRecordado("masFiltros", false);
  const [soloPosibles, setSoloPosibles] = useRecordado("soloPosibles", true);
  const [participantes, setParticipantes] = useRecordado<Participantes>("participantes", habituales);
  const idMas = useId();
  const [pagina, setPagina] = useRecordado<{ clave: string; n: number }>("pagina", { clave: "", n: POR_PAGINA });

  const reparto = repartoSeguro(participantes);
  const texto = busqueda.trim();
  const base = fundamento ? ejerciciosDeFundamento(EJERCICIOS, fundamento) : EJERCICIOS;
  const resultados = base.filter((e) => {
    if (modo && modalidad(e) !== modo) return false;
    if (conPortero && !requierePortero(e)) return false;
    if (conVideo && !videosDeEjercicio(e.id).length) return false;
    if (soloFavoritos && !favoritos.has(e.id)) return false;
    if (area && !areasDe(e).includes(area)) return false;
    if (tema && !e.temas.includes(tema)) return false;
    if (posicion && e.posiciones.length > 0 && !e.posiciones.includes(posicion)) return false;
    if (soloPosibles && !encaja(e.participantes, reparto)) return false;
    return coincideBusqueda(e, texto);
  });
  const hayFiltros = Boolean(busqueda || fundamento || modo || conPortero || conVideo || soloFavoritos || area || tema || posicion);
  // De 12 en 12 para que la lista no sea interminable; al cambiar un filtro vuelve a empezar.
  const claveFiltros = JSON.stringify([texto, fundamento, modo, conPortero, conVideo, soloFavoritos, area, tema, posicion, soloPosibles, reparto]);
  const limite = pagina.clave === claveFiltros ? pagina.n : POR_PAGINA;
  const visibles = resultados.slice(0, limite);
  const extras = [area, tema, posicion].filter(Boolean).length;
  const opcionesFundamento = [
    { id: "" as const, texto: "Todos", n: EJERCICIOS.length },
    ...FUNDAMENTOS.map((x) => ({ id: x.id, texto: x.corto, n: ejerciciosDeFundamento(EJERCICIOS, x.id).length })),
  ];

  return (
    <Pagina titulo="Biblioteca de ejercicios" ancho="amplio" entrada="Busca, elige un fundamento y di con quién entrenas.">
      <p className="mb-4">
        <Link href="/biblioteca/videos" className="font-semibold text-enlace underline underline-offset-4">
          Videoteca: todos los vídeos por bloque y nivel
        </Link>
      </p>
      <label className="flex min-h-13 items-center gap-3 rounded-full border-2 border-trazo/80 bg-barra px-5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-foco">
        <IconoBuscar className="shrink-0 text-grada-suave" />
        <span className="sr-only">Buscar</span>
        <input
          className="min-w-0 flex-1 bg-transparent py-3 text-grada placeholder:text-grada-suave focus:outline-none"
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Busca por nombre o tema: pared, suela, rondo…"
        />
      </label>

      <div className="mt-4 space-y-4">
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-semibold text-grada-suave">Fundamento</legend>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible">
            {opcionesFundamento.map((op) => (
              <label key={op.id || "todos"} className="relative shrink-0">
                <input type="radio" name="fundamento" className="peer sr-only" checked={fundamento === op.id} onChange={() => setFundamento(op.id)} />
                <span className={CHIP}>
                  {op.id ? <IconoFundamento id={op.id} className="size-5" /> : null}
                  {op.texto} <span className="cifra text-sm opacity-80">{op.n}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold text-grada-suave">Con quién</legend>
            <div className="flex flex-wrap gap-2">
              {([["", "Cualquiera"], ["solo", "Solo"], ["pareja", "En pareja"], ["grupo", "En grupo"]] as const).map(([v, t]) => (
                <label key={v || "todos"} className="relative">
                  <input type="radio" name="modalidad" className="peer sr-only" checked={modo === v} onChange={() => setModo(v)} />
                  <span className={CHIP}>
                    {v ? <FichasPersonas personas={v === "solo" ? 1 : v === "pareja" ? 2 : 3} portero={false} /> : null}
                    {t}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" className="size-5 accent-pista" checked={conPortero} onChange={(e) => setConPortero(e.target.checked)} />
            <span aria-hidden="true" className="size-3.5 rounded-[3px] bg-portero shadow-[0_0_0_1.5px_var(--color-blanco)]" />
            Solo los que necesitan portero
          </label>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" className="size-5 accent-pista" checked={conVideo} onChange={(e) => setConVideo(e.target.checked)} />
            Con vídeo o enlace a vídeo
          </label>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" className="size-5 accent-pista" checked={soloFavoritos} onChange={(e) => setSoloFavoritos(e.target.checked)} />
            Solo mis favoritos{favoritos.size ? ` (${favoritos.size})` : ""}
          </label>
        </div>

        <Panel className="space-y-3">
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" className="size-5 accent-pista" checked={soloPosibles} onChange={(e) => setSoloPosibles(e.target.checked)} />
            Mostrar solo los que podemos hacer hoy
          </label>
          {soloPosibles ? <SelectorParticipantes valor={participantes} onChange={setParticipantes} /> : null}
        </Panel>

        <div>
          <button
            type="button"
            aria-expanded={masFiltros}
            aria-controls={idMas}
            onClick={() => setMasFiltros(!masFiltros)}
            className="inline-flex min-h-11 items-center gap-2 rounded-(--radius-control) px-2 font-semibold text-enlace underline underline-offset-4"
          >
            <IconoFiltros />
            {masFiltros ? "Ocultar filtros" : "Más filtros"}
            {extras > 0 ? <span className="cifra rounded-full bg-accion px-2 text-sm text-sobre-accion">{extras}</span> : null}
          </button>
          <div id={idMas} hidden={!masFiltros} className="mt-2">
            <Panel>
              <div className="grid gap-4 sm:grid-cols-3">
                <Campo etiqueta="Área">
                  {(attrs) => (
                    <select
                      {...attrs}
                      className="control"
                      value={area}
                      onChange={(e) => {
                        const nueva = e.target.value as Area | "";
                        setArea(nueva);
                        // Un tema de otra área dejaría la lista vacía sin motivo aparente.
                        if (nueva && tema && TEMAS[tema].area !== nueva) setTema("");
                      }}
                    >
                      <option value="">Todas</option>
                      {AREAS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.nombre}
                        </option>
                      ))}
                    </select>
                  )}
                </Campo>
                <Campo etiqueta="Tema">
                  {(attrs) => (
                    <select {...attrs} className="control" value={tema} onChange={(e) => setTema(e.target.value as Tema | "")}>
                      <option value="">Todos</option>
                      {(area ? AREAS.filter((a) => a.id === area) : AREAS).map((a) => (
                        <optgroup key={a.id} label={a.nombre}>
                          {temasDeArea(a.id).map((t) => (
                            <option key={t} value={t}>
                              {TEMAS[t].nombre}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  )}
                </Campo>
                <Campo etiqueta="Posición">
                  {(attrs) => (
                    <select {...attrs} className="control" value={posicion} onChange={(e) => setPosicion(e.target.value as Posicion | "")}>
                      <option value="">Todas</option>
                      {POSICIONES.map((p) => (
                        <option key={p} value={p}>
                          {NOMBRE_POSICION[p]}
                        </option>
                      ))}
                    </select>
                  )}
                </Campo>
              </div>
            </Panel>
          </div>
        </div>
      </div>

      {vistos.length && !hayFiltros ? (
        <nav aria-label="Vistos hace poco" className="mt-6" data-vistos>
          <p className="mb-2 text-sm font-semibold text-grada-suave">Vistos hace poco</p>
          <ul className="flex flex-wrap gap-2">
            {vistos.map((v) => (
              <li key={v.id}>
                <Link href={`/biblioteca/${v.id}`} className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-borde-control bg-linea px-4 text-sm underline-offset-4 hover:underline">
                  {favoritos.has(v.id) ? (
                    <>
                      <span aria-hidden="true" className="mr-1">★</span>
                      <span className="sr-only">Favorito: </span>
                    </>
                  ) : null}
                  {v.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <p aria-live="polite" className="mt-6 mb-3 border-b-2 border-trazo/70 pb-2 font-semibold">
        {resultados.length === 1 ? "1 ejercicio" : `${resultados.length} ejercicios`}
        {soloPosibles ? ` para ${describirReparto(reparto)}` : ""}
      </p>

      {resultados.length === 0 ? (
        <EstadoVacio
          titulo="Ningún ejercicio con esos filtros"
          accion={
            hayFiltros ? (
              <Boton
                variante="secundario"
                onClick={() => {
                  setBusqueda("");
                  setFundamento("");
                  setModo("");
                  setConPortero(false);
                  setConVideo(false);
                  setSoloFavoritos(false);
                  setArea("");
                  setTema("");
                  setPosicion("");
                }}
              >
                Quitar filtros
              </Boton>
            ) : undefined
          }
        >
          {hayFiltros
            ? "Prueba con otro fundamento o con otras personas, o borra la búsqueda. Algunos temas todavía no tienen ejercicios."
            : "Cambia el número de personas o desmarca la opción de mostrar solo los posibles."}
        </EstadoVacio>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibles.map((e) => (
            <li key={e.id}>
              <TarjetaEjercicio ejercicio={e} pie={<span>{TEMAS[e.temas[0]].nombre}</span>} />
            </li>
          ))}
        </ul>
      )}
      {resultados.length > visibles.length ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Boton variante="secundario" onClick={() => setPagina({ clave: claveFiltros, n: limite + POR_PAGINA })}>
            Mostrar {Math.min(POR_PAGINA, resultados.length - visibles.length)} más
          </Boton>
          <span className="text-sm text-grada-suave">
            Ves {visibles.length} de {resultados.length}
          </span>
        </div>
      ) : null}
    </Pagina>
  );
}

export function VistaEjercicio({ id }: { id: string }) {
  const e = ejercicioPorId(id);
  if (!e) {
    return (
      <Pagina titulo="Ejercicio no encontrado">
        <EstadoVacio titulo="Esta ficha no existe" accion={<EnlaceBoton href="/biblioteca">Ir a la biblioteca</EnlaceBoton>}>
          Puede que el enlace esté mal escrito o que el ejercicio se haya retirado.
        </EstadoVacio>
      </Pagina>
    );
  }
  const escena = e.multimedia.escenaId ? escenaPorId(e.multimedia.escenaId) : undefined;
  const demos = (e.multimedia.demos ?? []).map(demoPorId).filter((d) => d !== undefined);
  const lecciones = leccionesDeEjercicio(e.id);
  const dosis = e.dosis.reps ? `${e.dosis.reps} repeticiones` : `${e.dosis.segundos} segundos`;

  return (
    <Pagina titulo={e.titulo} ancho="amplio" entrada={e.objetivo}>
      <p className="-mt-3 mb-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href="/biblioteca" className="font-semibold text-enlace underline underline-offset-4">
          Volver a la biblioteca
        </Link>
        <span className="text-sm">
          <ModalidadEjercicio ejercicio={e} />
        </span>
      </p>
      <VolverASesion ejercicioId={e.id} />
      <MarcasEjercicio ejercicioId={e.id} />

      {/* Marcador de la dosis: lo que se mira en la cancha, en cifras grandes. */}
      <section aria-label="Dosis" className="motivo-cancha mb-6 rounded-(--radius-panel) border-2 border-trazo/80 bg-pista-oscura p-4 text-blanco sm:p-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
          <div>
            <dt className="text-sm text-blanco/85">Series</dt>
            <dd className="cifra text-4xl">{e.dosis.series}</dd>
          </div>
          <div>
            <dt className="text-sm text-blanco/85">{e.dosis.reps ? "Repeticiones" : "Duración de cada serie"}</dt>
            <dd className="cifra text-4xl">
              {e.dosis.reps ?? e.dosis.segundos}
              {e.dosis.reps ? null : <span className="ml-1 text-lg">s</span>}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-blanco/85">Descanso</dt>
            <dd className="cifra text-4xl">
              {e.dosis.descansoSeg}
              <span className="ml-1 text-lg">s</span>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-blanco/85">En total</dt>
            <dd className="cifra text-4xl text-destaque">
              {minutosEstimados(e)}
              <span className="ml-1 text-lg">min</span>
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-sm text-blanco/85">
          {e.dosis.series} × {dosis}, {e.dosis.descansoSeg} s de descanso. Unos {minutosEstimados(e)} minutos.
        </p>
      </section>

      {escena ? (
        <Seccion titulo="Sobre la cancha">
          <ReproductorEscena escena={escena} />
        </Seccion>
      ) : null}

      {demos.length ? (
        <Seccion titulo="Demostración">
          <p className="mb-4 max-w-prose text-grada-suave">
            Animación dibujada a partir de esta ficha para ver la postura, la organización y el orden de los pasos. No es un vídeo ni una
            demostración revisada por un entrenador titulado.
          </p>
          <div className="space-y-8">
            {demos.map((d) => (
              <section key={d.id} aria-labelledby={`demo-${d.id}`}>
                <h3 id={`demo-${d.id}`} className="titular text-2xl">{d.titulo}</h3>
                <p className="mb-3 text-sm font-semibold text-enlace">{tipoDeDemo(d)}</p>
                <ReproductorDemo demo={d} />
              </section>
            ))}
          </div>
        </Seccion>
      ) : null}

      <div className="grid gap-x-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
        <div>
          <Seccion titulo="Cómo se hace">
            <ol className="max-w-prose space-y-3 text-lg">
              {e.explicacion.map((paso, i) => (
                <li key={paso} className="flex gap-3">
                  <span aria-hidden="true" className="cifra grid size-8 shrink-0 place-items-center rounded-full bg-peto text-lg text-sobre-peto">
                    {i + 1}
                  </span>
                  <span>{paso}</span>
                </li>
              ))}
            </ol>
          </Seccion>
        </div>

        <div>
          <Seccion titulo="Errores frecuentes">
            <ul className="max-w-prose space-y-2">
              {e.erroresFrecuentes.map((x) => (
                <li key={x} className="border-l-4 border-alerta pl-3">{x}</li>
              ))}
            </ul>
            {comparacionesDe(e.id).length ? (
              <div className="mt-5 max-w-prose" data-comparaciones>
                <h3 className="text-lg font-semibold">Así sí, así no</h3>
                <p className="text-sm text-grada-suave">Explicación escrita, no un vídeo: compárala con la demostración y con lo que notas al hacerlo.</p>
                {comparacionesDe(e.id).map((x) => (
                  <div key={x.aspecto} className="mt-3 rounded-(--radius-panel) border-2 border-borde bg-linea p-4">
                    <p className="font-semibold">{x.aspecto}</p>
                    <dl className="mt-2 grid gap-3 sm:grid-cols-2">
                      <div className="border-l-4 border-pista pl-3">
                        <dt className="text-sm font-semibold">Así sí</dt>
                        <dd>{x.asi}</dd>
                      </div>
                      <div className="border-l-4 border-alerta pl-3">
                        <dt className="text-sm font-semibold">Así no</dt>
                        <dd>{x.asiNo}</dd>
                      </div>
                    </dl>
                    <p className="mt-3">
                      <span className="font-semibold">Por qué importa:</span> {x.porque}
                    </p>
                    <p className="mt-1">
                      <span className="font-semibold">Cómo corregirlo:</span> {x.corregir}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </Seccion>

          <Seccion titulo="Hazlo más fácil o más difícil">
            <dl className="max-w-prose space-y-3">
              <div>
                <dt className="font-semibold text-enlace">Más difícil</dt>
                <dd>{e.progresion}</dd>
              </div>
              <div>
                <dt className="font-semibold text-enlace">Más fácil</dt>
                <dd>{e.regresion}</dd>
              </div>
              <div>
                <dt className="font-semibold text-enlace">Si estás cansado</dt>
                <dd>{e.adaptacionFatiga}</dd>
              </div>
            </dl>
          </Seccion>

          {e.alternativaIndividual || e.varianteGrupal ? (
            <Seccion titulo="Solo o con compañeros">
              <dl className="max-w-prose space-y-3">
                {e.alternativaIndividual ? (
                  <div>
                    <dt className="font-semibold">Si entrenas solo</dt>
                    <dd>{e.alternativaIndividual}</dd>
                  </div>
                ) : null}
                {e.varianteGrupal ? (
                  <div>
                    <dt className="font-semibold">Con más compañeros</dt>
                    <dd>{e.varianteGrupal}</dd>
                  </div>
                ) : null}
              </dl>
            </Seccion>
          ) : null}
        </div>
      </div>

      {lecciones.length > 0 ? (
        <Seccion titulo="Entiende la idea">
          <ul className="grid gap-3 sm:grid-cols-2">
            {lecciones.map((l) => (
              <li key={l.id}>
                <TarjetaLeccion leccion={l} />
              </li>
            ))}
          </ul>
        </Seccion>
      ) : null}

      {casosDeEjercicio(e.id).length > 0 ? (
        <Seccion titulo="Equipos reales que lo enseñan">
          <p className="mb-2 max-w-prose text-grada-suave">Casos documentados por FIFA o UEFA en los que aparece el principio que entrena este ejercicio.</p>
          <ul className="space-y-1" data-casos-ejercicio>
            {casosDeEjercicio(e.id).map((c) => (
              <li key={c.id}>
                <Link href={`/cancha?caso=${c.id}`} className="inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4">
                  {c.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </Seccion>
      ) : null}

      <Seccion titulo="Ficha técnica">
        <Panel>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {([
              ["Área", <Link key="a" href={`/entrenar/${areaPrincipal(e)}`} className="underline underline-offset-4">{infoArea(areaPrincipal(e)).nombre}</Link>],
              [
                e.temas.length === 1 ? "Tema" : "Temas",
                e.temas.map((t, i) => (
                  <Fragment key={t}>
                    {i > 0 ? ", " : ""}
                    <Link href={enlaceTema(t)} className="underline underline-offset-4">{TEMAS[t].nombre}</Link>
                  </Fragment>
                )),
              ],
              ["Nivel", NOMBRE_NIVEL[e.nivel]],
              ["Intensidad", NOMBRE_INTENSIDAD[e.intensidad].replace("Intensidad ", "")],
              [
                "Participantes",
                `${describirRequisito(e.participantes)}${e.participantes.maxPersonas ? `; hasta ${e.participantes.maxPersonas} a la vez` : ""}`,
              ],
              ...(e.espacio ? [["Espacio", e.espacio] as [string, ReactNode]] : []),
              ["Material", e.material.length ? e.material.map((m) => NOMBRE_MATERIAL[m]).join(", ") : "Ninguno"],
              ["Posiciones", e.posiciones.length ? e.posiciones.map((p) => NOMBRE_POSICION[p]).join(", ") : "Todas"],
              ["Zonas que carga", e.zonasCarga.length ? e.zonasCarga.map((z) => NOMBRE_ZONA[z]).join(", ") : "Ninguna en especial"],
            ] as [string, ReactNode][]).map(([clave, valor]) => (
              <div key={clave}>
                <dt className="text-sm text-grada-suave">{clave}</dt>
                <dd className="font-semibold first-letter:uppercase">{valor}</dd>
              </div>
            ))}
          </dl>
          {e.participantes.adaptacion ? <p className="mt-4 max-w-prose">{e.participantes.adaptacion}</p> : null}
        </Panel>
      </Seccion>

      <Seccion titulo="Vídeo">
        {!e.multimedia.video && videosDeEjercicio(e.id).length ? (
          <VideosExternos videos={videosDeEjercicio(e.id)} tituloEjercicio={e.titulo} guia={guiaDeVideo(e)} />
        ) : (
          <ReproductorVideo src={e.multimedia.video} titulo={e.titulo} alternativa={escena ? "cancha" : demos.length ? "demostracion" : null} />
        )}
        {/* Lote 121: vídeos propios de la persona para este ejercicio (solo en este dispositivo). */}
        <MisVideos destino={{ tipo: "ejercicio", id: e.id }} tituloDestino={e.titulo} />
      </Seccion>

      <Seccion titulo="Riesgos y precauciones">
        <ul className="max-w-prose space-y-2">
          {e.riesgos.map((r) => (
            <li key={r.riesgo} className="border-l-4 border-peto-oscuro pl-3">
              <span className="font-semibold">{r.riesgo}.</span> {r.precaucion}
            </li>
          ))}
        </ul>
      </Seccion>

      <div className="mt-8 border-t border-borde pt-4">
        <Evidencia nivel={e.nivelEvidencia} fuentes={e.fuentes} />
        <p className="mt-1 text-sm text-grada-suave">
          Las series y repeticiones son una referencia prudente, no una prescripción validada. Adáptalas a cómo te encuentres.
        </p>
      </div>
    </Pagina>
  );
}
