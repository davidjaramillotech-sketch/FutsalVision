"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { TarjetaEjercicio } from "@/components/Deporte";
import { ReproductorDemo } from "@/components/ReproductorDemo";
import { ReproductorEscena } from "@/components/ReproductorEscena";
import { Boton, EnlaceBoton, EstadoVacio, Evidencia, Pagina, Panel, Seccion } from "@/components/ui";
import { demoPorId, tipoDeDemo } from "@/domain/catalogo-demos";
import { ejercicioPorId } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import {
  NIVELES_LECCION, NOMBRE_TEMA_LECCION, leccionPorId, opcionesEnOrden, siguienteLeccion, type Leccion,
} from "@/domain/lecciones";
import { TarjetaLeccion } from "./Lecciones";

export function VistaLeccion({ id }: { id: string }) {
  const leccion = leccionPorId(id);
  if (!leccion) {
    return (
      <Pagina titulo="Lección">
        <EstadoVacio titulo="Esa lección no existe" accion={<EnlaceBoton href="/lecciones">Ver las lecciones</EnlaceBoton>}>
          Puede que la dirección esté mal escrita.
        </EstadoVacio>
      </Pagina>
    );
  }
  return <Contenido leccion={leccion} />;
}

function Contenido({ leccion }: { leccion: Leccion }) {
  const nivel = NIVELES_LECCION.find((n) => n.id === leccion.nivel)!;
  const escena = leccion.escenaId ? escenaPorId(leccion.escenaId) : undefined;
  const demo = leccion.demoId ? demoPorId(leccion.demoId) : undefined;
  const ejercicios = leccion.ejercicios.map(ejercicioPorId).filter((e) => e !== undefined);
  const relacionadas = leccion.relacionadas.map(leccionPorId).filter((l) => l !== undefined);
  const siguiente = siguienteLeccion(leccion.id);

  return (
    <Pagina titulo={leccion.titulo} entrada={`${nivel.nombre} · ${NOMBRE_TEMA_LECCION[leccion.tema]} · unos ${leccion.minutos} minutos`}>
      <p className="mb-6">
        <Link href="/lecciones" className="inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4">
          Todas las lecciones
        </Link>
      </p>

      <Panel>
        <p className="text-sm font-semibold text-grada-suave">Al terminar sabrás</p>
        <p className="max-w-prose text-lg font-semibold">{leccion.objetivo}</p>
      </Panel>

      <Seccion titulo="La idea" className="mt-8">
        <div className="max-w-prose space-y-3">
          {leccion.explicacion.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-4 max-w-prose rounded-(--radius-control) border-l-4 border-pista bg-pista-clara px-4 py-3">
          <p className="font-semibold">En un partido</p>
          <p>{leccion.ejemplo}</p>
        </div>
      </Seccion>

      {escena ? (
        <Seccion titulo="Velo en la pista">
          <p className="mb-3 max-w-prose text-grada-suave">{escena.descripcion}</p>
          <ReproductorEscena escena={escena} />
        </Seccion>
      ) : demo ? (
        <Seccion titulo="Velo en la pista">
          <h3 className="font-semibold">
            {demo.titulo} <span className="font-normal text-grada-suave">({tipoDeDemo(demo)})</span>
          </h3>
          <p className="mb-3 max-w-prose text-grada-suave">{demo.descripcion}</p>
          <ReproductorDemo demo={demo} />
        </Seccion>
      ) : null}

      <Seccion titulo="Errores habituales">
        <ul className="max-w-prose list-disc space-y-1 pl-5">
          {leccion.errores.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Compruébalo">
        <Pregunta leccion={leccion} />
      </Seccion>

      <Seccion titulo="Practícalo">
        <ul className="grid gap-3 sm:grid-cols-2">
          {ejercicios.map((e) => (
            <li key={e.id}>
              <TarjetaEjercicio ejercicio={e} />
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Sigue aprendiendo">
        <ul className="grid gap-3 sm:grid-cols-2">
          {relacionadas.map((l) => (
            <li key={l.id}>
              <TarjetaLeccion leccion={l} />
            </li>
          ))}
        </ul>
        {siguiente ? (
          <p className="mt-4">
            <EnlaceBoton href={`/lecciones/${siguiente.id}`} variante="accion">
              Siguiente lección: {siguiente.titulo}
            </EnlaceBoton>
          </p>
        ) : null}
        <div className="mt-6">
          <Evidencia
            nivel={leccion.nivelEvidencia}
            fuentes={leccion.fuentes}
            sinFuente="Explicación propia a partir de la práctica habitual, sin una fuente publicada concreta."
          />
        </div>
      </Seccion>
    </Pagina>
  );
}

/** Pregunta de comprobación: elegir, comprobar y ver por qué. No guarda nada. */
function Pregunta({ leccion }: { leccion: Leccion }) {
  const opciones = opcionesEnOrden(leccion);
  const [elegida, setElegida] = useState<number | null>(null);
  const [comprobada, setComprobada] = useState(false);
  const [falta, setFalta] = useState(false);
  const id = useId();
  const respuesta = comprobada && elegida !== null ? opciones[elegida] : null;

  const comprobar = () => {
    if (elegida === null) setFalta(true);
    else setComprobada(true);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        comprobar();
      }}
    >
      <fieldset aria-describedby={falta ? `${id}-falta` : undefined}>
        <legend className="mb-3 max-w-prose text-lg font-semibold">{leccion.pregunta.enunciado}</legend>
        <div className="space-y-2">
          {opciones.map((o, i) => (
            <label key={o.texto} className="relative block cursor-pointer">
              <input
                type="radio"
                name={`${id}-respuesta`}
                className="peer sr-only"
                checked={elegida === i}
                onChange={() => {
                  setElegida(i);
                  setComprobada(false);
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
        <p id={`${id}-falta`} role="alert" className="mt-2 font-semibold text-alerta">
          Elige una respuesta antes de comprobar.
        </p>
      ) : null}
      <Boton type="submit" variante="primario" className="mt-3">
        Comprobar
      </Boton>
      {/* La zona de estado existe siempre para que el lector de pantalla anuncie la corrección. */}
      <div role="status" className="mt-3">
        {respuesta ? (
          <div className={`max-w-prose rounded-(--radius-control) border-l-4 px-4 py-3 ${respuesta.correcta ? "border-ok bg-ok-clara" : "border-peto-oscuro bg-aviso-clara"}`}>
            <p className="font-semibold">{respuesta.correcta ? "Correcto" : "No es esa. Prueba otra."}</p>
            <p>{respuesta.explicacion}</p>
          </div>
        ) : null}
      </div>
    </form>
  );
}
