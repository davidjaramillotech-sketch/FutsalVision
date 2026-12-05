"use client";

import Link from "next/link";
import { useState } from "react";
import { EstadoVacio, Grupo, Marca, Pagina, Panel, Seccion } from "@/components/ui";
import { NOMBRE_ESTADO_LECCION, estadoDeLeccion } from "@/domain/aprendizaje";
import {
  LECCIONES, NIVELES_LECCION, NOMBRE_TEMA_LECCION, type Leccion, type NivelLeccion, type TemaLeccion,
} from "@/domain/lecciones";
import { useApp } from "@/lib/almacen";

const TEMAS = Object.keys(NOMBRE_TEMA_LECCION) as TemaLeccion[];

/** Tarjeta de una lección: título, tema y duración. */
export function TarjetaLeccion({ leccion }: { leccion: Leccion }) {
  const app = useApp();
  // El estado sale del progreso guardado y de las sesiones reales; una lección sin empezar no lleva etiqueta.
  const estado = app ? estadoDeLeccion(app.datos.aprendizaje, leccion, app.datos.registros, app.hoy) : "nueva";
  return (
    <Link
      href={`/lecciones/${leccion.id}`}
      className="flex h-full min-h-24 flex-col gap-1 rounded-(--radius-panel) border-2 border-borde bg-linea p-4 hover:border-trazo"
    >
      <span className="text-sm font-semibold text-grada-suave">
        {NOMBRE_TEMA_LECCION[leccion.tema]} · {leccion.minutos} min
      </span>
      <span className="font-semibold text-enlace underline underline-offset-4">{leccion.titulo}</span>
      <span className="text-sm text-grada-suave">{leccion.objetivo}</span>
      {estado !== "nueva" ? (
        <span className="mt-1 text-sm font-semibold" data-estado-leccion={estado}>
          {estado === "al-dia" ? "✓ " : ""}
          {NOMBRE_ESTADO_LECCION[estado]}
        </span>
      ) : null}
    </Link>
  );
}

export function VistaLecciones() {
  const [nivel, setNivel] = useState<NivelLeccion | null>(null);
  const [tema, setTema] = useState<TemaLeccion | null>(null);
  const visibles = LECCIONES.filter((l) => (nivel === null || l.nivel === nivel) && (tema === null || l.tema === tema));

  return (
    <Pagina
      titulo="Lecciones"
      ancho="amplio"
      cabecera="pista"
      entrada={`${LECCIONES.length} lecciones cortas, de 2 a 5 minutos: la idea, un ejemplo de partido, los errores habituales, ejercicios para practicarla y una pregunta.`}
    >
      <p className="mb-4">
        <Link href="/rutas" className="inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4">
          ¿No sabes por dónde empezar? Sigue una ruta
        </Link>
      </p>
      <Panel className="space-y-4">
        <Grupo leyenda="Nivel" ayuda={NIVELES_LECCION.find((n) => n.id === nivel)?.descripcion}>
          <Marca tipo="radio" name="nivel" checked={nivel === null} onChange={() => setNivel(null)}>
            Todos
          </Marca>
          {NIVELES_LECCION.map((n) => (
            <Marca key={n.id} tipo="radio" name="nivel" checked={nivel === n.id} onChange={() => setNivel(n.id)}>
              {n.nombre}
            </Marca>
          ))}
        </Grupo>
        <Grupo leyenda="Tema">
          <Marca tipo="radio" name="tema" checked={tema === null} onChange={() => setTema(null)}>
            Todos
          </Marca>
          {TEMAS.map((t) => (
            <Marca key={t} tipo="radio" name="tema" checked={tema === t} onChange={() => setTema(t)}>
              {NOMBRE_TEMA_LECCION[t]}
            </Marca>
          ))}
        </Grupo>
        <p role="status" className="font-semibold">
          {visibles.length === 1 ? "1 lección" : `${visibles.length} lecciones`}
        </p>
      </Panel>

      <div className="mt-8">
        {visibles.length === 0 ? (
          <EstadoVacio titulo="No hay lecciones con ese filtro">Prueba con otro nivel o con «Todos» los temas.</EstadoVacio>
        ) : (
          NIVELES_LECCION.map((n) => {
            const delNivel = visibles.filter((l) => l.nivel === n.id);
            if (delNivel.length === 0) return null;
            return (
              <Seccion key={n.id} titulo={n.nombre}>
                <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {delNivel.map((l) => (
                    <li key={l.id}>
                      <TarjetaLeccion leccion={l} />
                    </li>
                  ))}
                </ul>
              </Seccion>
            );
          })
        )}
      </div>
    </Pagina>
  );
}
