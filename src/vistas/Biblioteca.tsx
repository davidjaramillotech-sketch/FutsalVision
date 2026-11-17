"use client";

import Link from "next/link";
import { useState } from "react";
import { ReproductorEscena } from "@/components/ReproductorEscena";
import { ReproductorVideo } from "@/components/ReproductorVideo";
import { SelectorParticipantes } from "@/components/SelectorParticipantes";
import { Campo, Cargando, EnlaceBoton, EstadoVacio, Evidencia, Boton, Pagina, Panel, Seccion } from "@/components/ui";
import { EJERCICIOS, NOMBRE_CATEGORIA, ejercicioPorId, minutosEstimados } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { NOMBRE_INTENSIDAD, NOMBRE_MATERIAL, NOMBRE_NIVEL, NOMBRE_POSICION } from "@/domain/etiquetas";
import { describirReparto, describirRequisito, encaja, repartoSeguro } from "@/domain/participantes";
import { NOMBRE_ZONA } from "@/domain/sesion";
import type { Categoria, Participantes, Posicion } from "@/domain/types";
import { useApp } from "@/lib/almacen";

const CATEGORIAS = Object.keys(NOMBRE_CATEGORIA) as Categoria[];
const POSICIONES = Object.keys(NOMBRE_POSICION) as Posicion[];

const sinAcentos = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function VistaBiblioteca() {
  const app = useApp();
  if (!app) return <Cargando />;
  return <Listado habituales={app.datos.perfil?.participantesHabituales ?? { total: 1, porteros: 0 }} />;
}

function Listado({ habituales }: { habituales: Participantes }) {
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState<Categoria | "">("");
  const [posicion, setPosicion] = useState<Posicion | "">("");
  const [soloPosibles, setSoloPosibles] = useState(true);
  const [participantes, setParticipantes] = useState<Participantes>(habituales);

  const reparto = repartoSeguro(participantes);
  const texto = sinAcentos(busqueda.trim());
  const resultados = EJERCICIOS.filter((e) => {
    if (categoria && e.categoria !== categoria) return false;
    if (posicion && e.posiciones.length > 0 && !e.posiciones.includes(posicion)) return false;
    if (soloPosibles && !encaja(e.participantes, reparto)) return false;
    if (texto && !sinAcentos(`${e.titulo} ${e.objetivo}`).includes(texto)) return false;
    return true;
  });
  const hayFiltros = Boolean(busqueda || categoria || posicion);

  return (
    <Pagina titulo="Biblioteca de ejercicios" entrada="Filtra por lo que quieres trabajar y por las personas que sois hoy.">
      <Panel className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo etiqueta="Buscar">
            {(attrs) => (
              <input
                {...attrs}
                className="control"
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Por ejemplo, pared"
              />
            )}
          </Campo>
          <Campo etiqueta="Categoría">
            {(attrs) => (
              <select {...attrs} className="control" value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria | "")}>
                <option value="">Todas</option>
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>
                    {NOMBRE_CATEGORIA[c]}
                  </option>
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

        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input type="checkbox" className="size-5 accent-pista" checked={soloPosibles} onChange={(e) => setSoloPosibles(e.target.checked)} />
          Mostrar solo los que podemos hacer hoy
        </label>
        {soloPosibles ? <SelectorParticipantes valor={participantes} onChange={setParticipantes} /> : null}
      </Panel>

      <p aria-live="polite" className="mt-5 mb-2 font-semibold">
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
                  setCategoria("");
                  setPosicion("");
                }}
              >
                Quitar filtros
              </Boton>
            ) : undefined
          }
        >
          {hayFiltros
            ? "Prueba con otra categoría o borra la búsqueda."
            : "Cambia el número de personas o desmarca la opción de mostrar solo los posibles."}
        </EstadoVacio>
      ) : (
        <ul className="divide-y divide-borde rounded-(--radius-panel) border border-borde bg-linea">
          {resultados.map((e) => (
            <li key={e.id}>
              <Link href={`/biblioteca/${e.id}`} className="block px-4 py-3 hover:bg-pista-clara">
                <span className="block text-lg font-semibold">{e.titulo}</span>
                <span className="block text-sm text-grada-suave">
                  {NOMBRE_CATEGORIA[e.categoria]}, {NOMBRE_NIVEL[e.nivel].toLowerCase()}, {NOMBRE_INTENSIDAD[e.intensidad].toLowerCase()}.{" "}
                  {describirRequisito(e.participantes)}.
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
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
  const dosis = e.dosis.reps ? `${e.dosis.reps} repeticiones` : `${e.dosis.segundos} segundos`;

  return (
    <Pagina titulo={e.titulo} entrada={e.objetivo}>
      <p className="-mt-3 mb-5">
        <Link href="/biblioteca" className="font-semibold text-pista-oscura underline underline-offset-4">
          Volver a la biblioteca
        </Link>
      </p>

      <Panel>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          {[
            ["Categoría", NOMBRE_CATEGORIA[e.categoria]],
            ["Nivel", NOMBRE_NIVEL[e.nivel]],
            ["Intensidad", NOMBRE_INTENSIDAD[e.intensidad].replace("Intensidad ", "")],
            ["Participantes", describirRequisito(e.participantes)],
            ["Dosis", `${e.dosis.series} × ${dosis}, ${e.dosis.descansoSeg} s de descanso`],
            ["Duración", `Unos ${minutosEstimados(e)} minutos`],
            ["Material", e.material.length ? e.material.map((m) => NOMBRE_MATERIAL[m]).join(", ") : "Ninguno"],
            ["Posiciones", e.posiciones.length ? e.posiciones.map((p) => NOMBRE_POSICION[p]).join(", ") : "Todas"],
            ["Zonas que carga", e.zonasCarga.length ? e.zonasCarga.map((z) => NOMBRE_ZONA[z]).join(", ") : "Ninguna en especial"],
          ].map(([clave, valor]) => (
            <div key={clave}>
              <dt className="text-sm text-grada-suave">{clave}</dt>
              <dd className="font-semibold first-letter:uppercase">{valor}</dd>
            </div>
          ))}
        </dl>
        {e.participantes.adaptacion ? <p className="mt-4 max-w-prose">{e.participantes.adaptacion}</p> : null}
      </Panel>

      <Seccion titulo="Cómo se hace">
        <ol className="max-w-prose list-decimal space-y-2 pl-6 text-lg">
          {e.explicacion.map((paso) => (
            <li key={paso}>{paso}</li>
          ))}
        </ol>
      </Seccion>

      {escena ? (
        <Seccion titulo="Sobre la cancha">
          <ReproductorEscena escena={escena} />
        </Seccion>
      ) : null}

      <Seccion titulo="Vídeo">
        <ReproductorVideo src={e.multimedia.video} titulo={e.titulo} hayAnimacion={Boolean(escena)} />
      </Seccion>

      <Seccion titulo="Errores frecuentes">
        <ul className="max-w-prose list-disc space-y-1 pl-6">
          {e.erroresFrecuentes.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Hazlo más fácil o más difícil">
        <dl className="max-w-prose space-y-3">
          <div>
            <dt className="font-semibold">Más difícil</dt>
            <dd>{e.progresion}</dd>
          </div>
          <div>
            <dt className="font-semibold">Más fácil</dt>
            <dd>{e.regresion}</dd>
          </div>
          <div>
            <dt className="font-semibold">Si estás cansado</dt>
            <dd>{e.adaptacionFatiga}</dd>
          </div>
        </dl>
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
