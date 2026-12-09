"use client";

import Link from "next/link";
import { EnlaceBoton, Pagina, Panel, Seccion } from "@/components/ui";
import { NOMBRE_ESTADO_LECCION, estadoDeLeccion } from "@/domain/aprendizaje";
import { leccionPorId } from "@/domain/lecciones";
import { RUTAS_APRENDIZAJE, progresoDeRuta, type RutaAprendizaje } from "@/domain/rutas";
import { casosDeRuta, practicaDeRuta } from "@/domain/rutas-practica";
import { useApp } from "@/lib/almacen";

const ENLACE = "inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4";

export function VistaRutas() {
  const app = useApp();
  const posicion = app?.datos.perfil?.posicion;
  // La ruta de tu posición, primero (lote 56). Las demás siguen en su orden.
  const rutas = posicion ? [...RUTAS_APRENDIZAJE.filter((r) => r.posicion === posicion), ...RUTAS_APRENDIZAJE.filter((r) => r.posicion !== posicion)] : RUTAS_APRENDIZAJE;
  return (
    <Pagina
      titulo="Rutas de aprendizaje"
      cabecera="pista"
      entrada="Lecciones en orden según lo que quieres mejorar. Es una propuesta: puedes saltarte pasos o cambiar de ruta cuando quieras."
    >
      <Panel>
        <p className="font-semibold">¿No sabes por dónde empezar?</p>
        <p className="mb-3 max-w-prose text-grada-suave">Responde 10 preguntas cortas y te proponemos una ruta. No se guarda nada.</p>
        <div className="flex flex-wrap gap-3">
          <EnlaceBoton href="/prueba-inicial" variante="accion">
            Hacer la prueba inicial
          </EnlaceBoton>
          <EnlaceBoton href="/repaso" variante="secundario">
            Repasar con tarjetas
          </EnlaceBoton>
        </div>
      </Panel>
      {rutas.map((r) => (
        <Ruta key={r.id} ruta={r} tuya={Boolean(posicion && r.posicion === posicion)} />
      ))}
      <p className="mt-8">
        <Link href="/lecciones" className={ENLACE}>
          Ver todas las lecciones por nivel y tema
        </Link>
      </p>
    </Pagina>
  );
}

function Ruta({ ruta, tuya }: { ruta: RutaAprendizaje; tuya: boolean }) {
  const app = useApp();
  const progreso = app ? progresoDeRuta(ruta, app.datos.aprendizaje, app.datos.registros, app.hoy) : null;
  const siguiente = progreso?.siguiente;
  return (
    <Seccion titulo={ruta.titulo} ancla={`ruta-${ruta.id}`} className="mt-8">
      {tuya ? <p className="mb-1 text-sm font-semibold text-enlace">Para tu posición</p> : null}
      <p className="max-w-prose text-grada-suave">{ruta.descripcion}</p>
      {progreso ? (
        <div className="mt-2 max-w-prose">
          <p className="font-semibold">
            {progreso.respondidas} de {progreso.total} respondidas · {progreso.practicadas} practicadas
          </p>
          {/* Adorno: el texto de encima ya dice las cifras. */}
          <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-full border border-borde-control">
            <div className="h-full bg-enlace" style={{ width: `${(progreso.respondidas / progreso.total) * 100}%` }} />
          </div>
        </div>
      ) : null}
      {siguiente ? (
        <p className="mt-3">
          <EnlaceBoton
            href={siguiente.estado === "por-practicar" ? `/entrenar?leccion=${siguiente.leccion.id}` : `/lecciones/${siguiente.leccion.id}`}
            variante="secundario"
          >
            {siguiente.estado === "por-practicar" ? "Practicar" : siguiente.estado === "nueva" ? "Seguir con" : "Repasar"}: {siguiente.leccion.titulo}
          </EnlaceBoton>
        </p>
      ) : progreso ? (
        <p className="mt-3 font-semibold">✓ Ruta al día. Te volveremos a preguntar pasado un tiempo.</p>
      ) : null}
      <details className="mt-2">
        <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">Ver las {ruta.lecciones.length} lecciones</summary>
        <ol className="list-decimal pl-6">
          {ruta.lecciones.map((id) => {
            const leccion = leccionPorId(id);
            if (!leccion) return null;
            const estado = app ? estadoDeLeccion(app.datos.aprendizaje, leccion, app.datos.registros, app.hoy) : "nueva";
            return (
              <li key={id}>
                <Link href={`/lecciones/${id}`} className={ENLACE}>
                  {leccion.titulo}
                </Link>
                {estado !== "nueva" ? <span className="ml-2 text-sm text-grada-suave">· {NOMBRE_ESTADO_LECCION[estado]}</span> : null}
              </li>
            );
          })}
        </ol>
      </details>
      <PracticaRuta ruta={ruta} />
      <CasosRuta ruta={ruta} />
    </Seccion>
  );
}

/** De la ruta a la pista: las competencias clave de la posición o del objetivo, con un ejercicio y una situación para cada una. */
function PracticaRuta({ ruta }: { ruta: RutaAprendizaje }) {
  const practica = practicaDeRuta(ruta);
  if (!practica.length) return null;
  return (
    <details className="mt-1" data-practica-ruta={ruta.id}>
      <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">Llevarlo a la pista: lo clave {ruta.posicion ? "de la posición" : "de este objetivo"}</summary>
      <ul className="space-y-2">
        {practica.map((p) => (
          <li key={p.competencia}>
            <span className="font-semibold">{p.competencia}</span>
            <span className="block pl-4">
              {p.practicar ? (
                <Link href={p.practicar.href} className={ENLACE}>
                  Practicar: {p.practicar.texto}
                </Link>
              ) : (
                <span className="text-grada-suave">Sin ejercicio propio todavía.</span>
              )}
            </span>
            {p.decidir ? (
              <span className="block pl-4">
                <Link href={p.decidir.href} className={ENLACE}>
                  Decidir: {p.decidir.texto}
                </Link>
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </details>
  );
}

/** Equipos reales de la ruta (lote 77): cada caso detrás de la lección que explica su principio. */
function CasosRuta({ ruta }: { ruta: RutaAprendizaje }) {
  const casos = casosDeRuta(ruta);
  if (!casos.length) return null;
  return (
    <details className="mt-1" data-casos-ruta={ruta.id}>
      <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">Verlo en equipos reales</summary>
      <ul className="space-y-2">
        {casos.map(({ caso, trasLeccion }) => (
          <li key={caso.id}>
            <span className="block text-sm">Después de «{trasLeccion}»:</span>
            <Link href={`/cancha?caso=${caso.id}`} className={ENLACE}>
              {caso.titulo}
            </Link>
            <span className="block text-sm">
              {caso.equipo}
              {caso.competicion ? ` · ${caso.competicion}` : ""}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
