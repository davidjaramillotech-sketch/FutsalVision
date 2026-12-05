"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Boton, EnlaceBoton, Pagina, Panel, Seccion } from "@/components/ui";
import { leccionPorId, opcionesEnOrden } from "@/domain/lecciones";
import { PREGUNTAS_INICIALES, evaluarPrueba } from "@/domain/prueba-inicial";
import { useApp } from "@/lib/almacen";

/**
 * Prueba inicial: una pregunta por pantalla, sin corregir hasta el final. Las respuestas viven solo en memoria
 * (se conservan al volver de una lección y se pierden al recargar): no cambia ningún dato guardado.
 */
let enMemoria: { respuestas: Record<string, boolean>; terminada: boolean } = { respuestas: {}, terminada: false };

/** Fuera del componente: solo se llama desde los botones, nunca al pintar. */
function recordar(respuestas: Record<string, boolean>, terminada: boolean) {
  enMemoria = { respuestas, terminada };
}

const ENLACE = "inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4";

export function VistaPruebaInicial() {
  const [respuestas, setRespuestas] = useState(enMemoria.respuestas);
  const [fin, setFin] = useState(enMemoria.terminada);
  const [indice, setIndice] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [falta, setFalta] = useState(false);
  const foco = useRef<HTMLHeadingElement>(null);
  const avanzado = useRef(false);

  useEffect(() => {
    // Solo tras responder: al entrar, el foco se queda donde lo deja la navegación.
    if (avanzado.current) foco.current?.focus();
  }, [indice, fin]);

  const responder = (acierto: boolean) => {
    const nuevas = { ...respuestas, [PREGUNTAS_INICIALES[indice].leccionId]: acierto };
    avanzado.current = true;
    const ultima = indice + 1 === PREGUNTAS_INICIALES.length;
    recordar(nuevas, ultima);
    setRespuestas(nuevas);
    setElegida(null);
    setFalta(false);
    if (ultima) setFin(true);
    else setIndice(indice + 1);
  };

  const repetir = () => {
    recordar({}, false);
    avanzado.current = true;
    setRespuestas({});
    setIndice(0);
    setElegida(null);
    setFin(false);
  };

  const leccion = leccionPorId(PREGUNTAS_INICIALES[indice].leccionId)!;
  const opciones = opcionesEnOrden(leccion);

  return (
    <Pagina titulo="Prueba inicial" entrada="10 preguntas de situaciones de juego. Mide lo que respondes, no tu técnica ni tu forma física, y no se guarda.">
      {fin ? (
        <Resultado respuestas={respuestas} foco={foco} repetir={repetir} />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (elegida === null) setFalta(true);
            else responder(opciones[elegida].correcta);
          }}
        >
          <h2 ref={foco} tabIndex={-1} className="titular text-2xl">
            Pregunta {indice + 1} de {PREGUNTAS_INICIALES.length}
          </h2>
          <fieldset className="mt-3" aria-describedby={falta ? "prueba-falta" : undefined}>
            <legend className="mb-3 max-w-prose text-lg font-semibold">{leccion.pregunta.enunciado}</legend>
            <div className="space-y-2">
              {opciones.map((o, i) => (
                <label key={`${leccion.id}-${o.texto}`} className="relative block cursor-pointer">
                  <input
                    type="radio"
                    name={`prueba-${leccion.id}`}
                    className="peer sr-only"
                    checked={elegida === i}
                    onChange={() => {
                      setElegida(i);
                      setFalta(false);
                    }}
                  />
                  <span className="flex min-h-12 items-center rounded-(--radius-control) border-2 border-borde-control bg-linea px-4 py-2 peer-checked:border-pista peer-checked:bg-seleccion peer-checked:font-semibold peer-checked:text-sobre-seleccion peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foco">
                    {o.texto}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {falta ? (
            <p id="prueba-falta" role="alert" className="mt-2 font-semibold text-alerta">
              Elige una respuesta o pulsa «No lo sé».
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-3">
            <Boton type="submit">{indice + 1 === PREGUNTAS_INICIALES.length ? "Ver mi resultado" : "Siguiente"}</Boton>
            <Boton variante="secundario" onClick={() => responder(false)}>
              No lo sé
            </Boton>
          </div>
        </form>
      )}
    </Pagina>
  );
}

function Resultado({ respuestas, foco, repetir }: { respuestas: Record<string, boolean>; foco: React.RefObject<HTMLHeadingElement | null>; repetir: () => void }) {
  const app = useApp();
  const r = evaluarPrueba(respuestas, app?.datos.perfil?.posicion);
  return (
    <>
      <Panel>
        <h2 ref={foco} tabIndex={-1} className="titular text-2xl">
          Tu punto de partida
        </h2>
        <p className="font-semibold">
          {r.aciertos} de {r.total} respuestas correctas
        </p>
        <p className="mt-3 text-lg font-semibold">Ruta propuesta: {r.ruta.titulo}</p>
        <p className="max-w-prose text-grada-suave">{r.motivo}</p>
        <p className="mt-3 flex flex-wrap gap-3">
          <EnlaceBoton href={`/rutas#ruta-${r.ruta.id}`} variante="accion">
            Ver esta ruta
          </EnlaceBoton>
          <Boton variante="secundario" onClick={repetir}>
            Repetir la prueba
          </Boton>
        </p>
        {r.ademas ? (
          <p className="mt-2">
            <Link href={`/rutas#ruta-${r.ademas.id}`} className={ENLACE}>
              Como juegas de portero, mira también la ruta «{r.ademas.titulo}»
            </Link>
          </p>
        ) : null}
      </Panel>
      {r.repasar.length > 0 ? (
        <Seccion titulo="Lo que conviene mirar" className="mt-8">
          <ul className="space-y-3">
            {r.repasar.map((l) => {
              const buena = l.pregunta.opciones.find((o) => o.correcta)!;
              return (
                <li key={l.id} className="max-w-prose rounded-(--radius-control) border-l-4 border-peto-oscuro bg-aviso-clara px-4 py-3">
                  <p className="font-semibold">{l.pregunta.enunciado}</p>
                  <p>
                    {buena.texto} {buena.explicacion}
                  </p>
                  <Link href={`/lecciones/${l.id}`} className={ENLACE}>
                    Lección: {l.titulo}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Seccion>
      ) : null}
    </>
  );
}
