import { useId, useMemo, useState } from "react";
import { AREAS_SABER, type AreaSaber } from "@/domain/saber-tipos";
import { PREGUNTAS, alAzar, buscarPreguntas, recomendadas, recuentoPorArea, subcategorias, type PreguntaPredeterminada } from "@/domain/preguntas-propia";

/**
 * Biblioteca de preguntas del Entrenador Futsal Vision (expansión 2026-12-17): buscar, filtrar por categoría y
 * subcategoría, recomendadas para tu perfil y una al azar. Al elegir una, se pregunta. Se pinta por páginas para que
 * siga siendo ligera en móviles con las casi 400 preguntas.
 */

const POR_PAGINA = 10;
const RECUENTO = recuentoPorArea();
const BASE = "min-h-11 border-[1.5px] border-borde-control bg-linea px-4 py-2 text-left text-sm hover:border-trazo disabled:opacity-60";
/** Píldora: filtros y acciones cortas. */
const CHIP = `${BASE} rounded-full`;
/** Fila de la lista: esquinas del control, no píldora (con dos o tres líneas, la píldora recortaba el texto). */
const FILA = `${BASE} block w-full rounded-(--radius-control)`;

export function ExploradorPreguntas({
  alPreguntar,
  perfil,
  ocupado,
}: {
  alPreguntar: (texto: string) => void;
  perfil: { posicion?: string | null; nivel?: string | null } | null;
  ocupado: boolean;
}) {
  const id = useId();
  const [busqueda, setBusqueda] = useState("");
  const [area, setArea] = useState<AreaSaber | "">("");
  const [sub, setSub] = useState("");
  const [mostrar, setMostrar] = useState(POR_PAGINA);

  const subs = useMemo(() => (area ? subcategorias(area).map((s) => s.sub) : []), [area]);
  const filtrando = Boolean(busqueda.trim() || area);
  const lista: readonly PreguntaPredeterminada[] = useMemo(
    () => (filtrando ? buscarPreguntas(busqueda, area).filter((p) => !sub || p.sub === sub) : recomendadas(perfil, 8)),
    [busqueda, area, sub, filtrando, perfil],
  );
  const visibles = lista.slice(0, mostrar);
  const elegir = (p: PreguntaPredeterminada) => alPreguntar(p.texto);

  return (
    <details className="rounded-(--radius-panel) border-2 border-borde bg-pared p-4" data-explorador>
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">
        Biblioteca de preguntas ({PREGUNTAS.length}): explora por temas
      </summary>
      <div className="mt-3 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-buscar`} className="block text-sm font-semibold">
              Buscar una pregunta
            </label>
            <input
              id={`${id}-buscar`}
              type="search"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setMostrar(POR_PAGINA);
              }}
              placeholder="Por ejemplo: pívot, 4-0, saque de esquina"
              className="control w-full"
            />
          </div>
          <div>
            <label htmlFor={`${id}-area`} className="block text-sm font-semibold">
              Categoría
            </label>
            <select
              id={`${id}-area`}
              value={area}
              onChange={(e) => {
                setArea(e.target.value as AreaSaber | "");
                setSub("");
                setMostrar(POR_PAGINA);
              }}
              className="control w-full"
            >
              <option value="">Todas</option>
              {AREAS_SABER.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre} ({RECUENTO[a.id]})
                </option>
              ))}
            </select>
          </div>
        </div>
        {area ? (
          <p className="text-sm text-grada-suave">{AREAS_SABER.find((a) => a.id === area)?.descripcion}</p>
        ) : null}
        {subs.length > 1 ? (
          <fieldset>
            <legend className="text-sm font-semibold">Subcategoría</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {["", ...subs].map((s) => (
                <button
                  key={s || "todas"}
                  type="button"
                  aria-pressed={sub === s}
                  onClick={() => {
                    setSub(s);
                    setMostrar(POR_PAGINA);
                  }}
                  className={`${CHIP} ${sub === s ? "border-trazo bg-pista-clara font-semibold" : ""}`}
                >
                  {s || "Todas"}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        <p className="text-sm font-semibold" role="status" data-recuento>
          {filtrando ? `${lista.length} ${lista.length === 1 ? "pregunta" : "preguntas"}` : "Recomendadas para empezar"}
        </p>
        {visibles.length ? (
          <ul className="space-y-2" data-lista-preguntas>
            {visibles.map((p) => (
              <li key={p.id}>
                <button type="button" disabled={ocupado} onClick={() => elegir(p)} className={FILA} data-pregunta={p.id}>
                  <span className="block">{p.texto}</span>
                  <span className="block text-xs text-grada-suave">
                    {AREAS_SABER.find((a) => a.id === p.area)?.nombre} · {p.sub} · {p.objetivo}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p>No hay preguntas con esas palabras. Prueba con otra o escríbela abajo con tus palabras.</p>
        )}
        <div className="flex flex-wrap gap-3">
          {lista.length > mostrar ? (
            <button type="button" className={CHIP} onClick={() => setMostrar((n) => n + POR_PAGINA)}>
              Ver {Math.min(POR_PAGINA, lista.length - mostrar)} más
            </button>
          ) : null}
          <button type="button" className={CHIP} disabled={ocupado} onClick={() => elegir(alAzar(Math.random, area))}>
            Pregunta al azar{area ? " de esta categoría" : ""}
          </button>
        </div>
      </div>
    </details>
  );
}
