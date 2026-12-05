"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Boton, EnlaceBoton, Grupo, Marca, Pagina, Panel } from "@/components/ui";
import { leccionPorId } from "@/domain/lecciones";
import { leccionesParaRepasar, tarjetasDeRepaso, type Tarjeta } from "@/domain/repaso";
import { RUTAS_APRENDIZAJE, rutaPorId } from "@/domain/rutas";
import { useApp } from "@/lib/almacen";

/**
 * Repaso con tarjetas: lee la situación, piensa qué harías y destapa la respuesta. No se corrige ni se guarda:
 * es para recordar, y el progreso sigue saliendo de las preguntas de las lecciones y de las sesiones.
 */

const MIO = "lo-mio";

export function VistaRepaso() {
  const app = useApp();
  const [elegido, setElegido] = useState<string | null>(null);
  const mias = app ? leccionesParaRepasar(app.datos.aprendizaje, app.datos.registros, app.hoy) : [];
  const origen = elegido ?? (mias.length > 0 ? MIO : "desde-cero");
  const lecciones = origen === MIO ? mias : (rutaPorId(origen)?.lecciones ?? []).flatMap((id) => leccionPorId(id) ?? []);
  const tarjetas = tarjetasDeRepaso(lecciones);

  return (
    <Pagina titulo="Repaso con tarjetas" entrada="Lee la situación, decide qué harías y destapa la respuesta. No puntúa ni se guarda.">
      {app ? (
        <>
          <Grupo leyenda="Qué repasar">
            {mias.length > 0 ? (
              <Marca tipo="radio" name="origen" checked={origen === MIO} onChange={() => setElegido(MIO)}>
                Lo que he estudiado
              </Marca>
            ) : null}
            {RUTAS_APRENDIZAJE.map((r) => (
              <Marca key={r.id} tipo="radio" name="origen" checked={origen === r.id} onChange={() => setElegido(r.id)}>
                {r.titulo}
              </Marca>
            ))}
          </Grupo>
          {/* La clave reinicia el mazo al cambiar de origen. */}
          <Mazo key={origen} tarjetas={tarjetas} />
        </>
      ) : (
        <p role="status">Cargando tu progreso…</p>
      )}
    </Pagina>
  );
}

function Mazo({ tarjetas }: { tarjetas: Tarjeta[] }) {
  const [indice, setIndice] = useState(0);
  const [vista, setVista] = useState(false);
  const foco = useRef<HTMLHeadingElement>(null);
  const avanzado = useRef(false);
  const respuesta = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!avanzado.current) return;
    if (vista) respuesta.current?.focus();
    else foco.current?.focus();
  }, [indice, vista]);

  const tarjeta = tarjetas[indice];
  const ir = (i: number) => {
    avanzado.current = true;
    setIndice(i);
    setVista(false);
  };

  if (!tarjeta) {
    return (
      <Panel className="mt-6">
        <h2 ref={foco} tabIndex={-1} className="titular text-2xl">
          Repaso terminado
        </h2>
        <p className="max-w-prose text-grada-suave">Lo que se recuerda se fija entrenándolo: prueba una de estas situaciones en tu próxima sesión.</p>
        <p className="mt-3 flex flex-wrap gap-3">
          <Boton onClick={() => ir(0)}>Repetir las tarjetas</Boton>
          <EnlaceBoton href="/rutas" variante="secundario">
            Ver las rutas
          </EnlaceBoton>
        </p>
      </Panel>
    );
  }

  return (
    <Panel className="mt-6">
      <h2 ref={foco} tabIndex={-1} className="titular text-2xl">
        Tarjeta {indice + 1} de {tarjetas.length}
      </h2>
      <p className="mt-3 text-sm font-semibold text-grada-suave">Si ves esto</p>
      <p className="max-w-prose text-xl font-semibold">{tarjeta.si}</p>
      {vista ? (
        <div className="mt-4 max-w-prose rounded-(--radius-control) border-l-4 border-ok bg-ok-clara px-4 py-3">
          <p ref={respuesta} tabIndex={-1} className="text-lg font-semibold">
            {tarjeta.haz}
          </p>
          <Link href={`/lecciones/${tarjeta.leccion.id}`} className="inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4">
            Lección: {tarjeta.leccion.titulo}
          </Link>
        </div>
      ) : (
        <p className="mt-2 text-grada-suave">¿Qué harías? Piénsalo antes de destapar.</p>
      )}
      <p className="mt-4">
        {vista ? (
          <Boton onClick={() => ir(indice + 1)}>{indice + 1 === tarjetas.length ? "Terminar" : "Siguiente tarjeta"}</Boton>
        ) : (
          <Boton
            variante="accion"
            onClick={() => {
              avanzado.current = true;
              setVista(true);
            }}
          >
            Ver qué hacer
          </Boton>
        )}
      </p>
    </Panel>
  );
}
