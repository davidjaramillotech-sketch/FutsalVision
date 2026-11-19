"use client";

import { Cargando, Dato, EnlaceBoton, EstadoVacio, Pagina, Panel, Seccion } from "@/components/ui";
import { NOMBRE_CATEGORIA } from "@/domain/ejercicios";
import { resumir } from "@/domain/estadisticas";
import { fechaCorta } from "@/domain/fechas";
import type { Evaluacion } from "@/domain/types";
import { useApp } from "@/lib/almacen";

const PRUEBAS = [
  { clave: "sprint10m", etiqueta: "Sprint de 10 m", unidad: "s", menosEsMejor: true },
  { clave: "zigzagBalon", etiqueta: "Zigzag con balón", unidad: "s", menosEsMejor: true },
  { clave: "saltoVertical", etiqueta: "Salto vertical", unidad: "cm", menosEsMejor: false },
  { clave: "toques", etiqueta: "Toques seguidos", unidad: "toques", menosEsMejor: false },
] as const;

const numero = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

function Barras({ filas, unidad }: { filas: { etiqueta: string; valor: number }[]; unidad: [string, string] }) {
  const maximo = Math.max(1, ...filas.map((f) => f.valor));
  return (
    <ul className="space-y-2">
      {filas.map((f) => (
        <li key={f.etiqueta} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3">
          <span className="text-sm">{f.etiqueta}</span>
          <span aria-hidden="true" className="h-4 rounded-sm bg-pared">
            <span className="block h-4 rounded-sm bg-pista" style={{ width: `${(f.valor / maximo) * 100}%` }} />
          </span>
          <span className="min-w-20 text-right text-sm font-semibold tabular-nums">
            {f.valor} {f.valor === 1 ? unidad[0] : unidad[1]}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function VistaEstadisticas() {
  const app = useApp();
  if (!app) return <Cargando />;
  const { registros, plan, evaluaciones } = app.datos;
  const r = resumir(registros, plan, app.hoy);

  if (r.sesiones === 0 && evaluaciones.length === 0) {
    return (
      <Pagina titulo="Progreso y estadísticas">
        <EstadoVacio titulo="Todavía no hay datos" accion={<EnlaceBoton href="/entrenar" variante="accion">Registrar mi primera sesión</EnlaceBoton>}>
          Las estadísticas se calculan con las sesiones y evaluaciones que registras. Nada se inventa ni se estima.
        </EstadoVacio>
      </Pagina>
    );
  }

  return (
    <Pagina titulo="Progreso y estadísticas" entrada="Todo sale de lo que has registrado en este dispositivo.">
      <Panel>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
          <Dato valor={r.sesiones} etiqueta={r.sesiones === 1 ? "sesión" : "sesiones"} />
          <Dato valor={r.minutos} etiqueta="minutos entrenados" />
          <Dato valor={r.rpeMedio === null ? "Sin dato" : numero(r.rpeMedio)} etiqueta="esfuerzo medio sobre 10" />
          <Dato valor={r.rachaSemanas} etiqueta={r.rachaSemanas === 1 ? "semana seguida" : "semanas seguidas"} />
        </dl>
        {r.plan && r.plan.previstas > 0 ? (
          <p className="mt-5 max-w-prose">
            De las {r.plan.previstas} sesiones de tu plan que ya han llegado, has registrado <strong>{r.plan.hechas}</strong>.
          </p>
        ) : null}
      </Panel>

      <Seccion titulo="Sesiones por semana">
        <Panel>
          <Barras
            unidad={["sesión", "sesiones"]}
            filas={r.porSemana.map((s) => ({ etiqueta: `Sem. del ${fechaCorta(s.lunes)}`, valor: s.sesiones }))}
          />
        </Panel>
      </Seccion>

      <Seccion titulo="Series por habilidad">
        {r.seriesPorCategoria.length === 0 ? (
          <p className="max-w-prose text-grada-suave">Marca series como hechas durante tus sesiones para ver en qué trabajas más.</p>
        ) : (
          <Panel>
            <Barras
              unidad={["serie", "series"]}
              filas={r.seriesPorCategoria.map((c) => ({ etiqueta: NOMBRE_CATEGORIA[c.categoria], valor: c.series }))}
            />
          </Panel>
        )}
      </Seccion>

      <Seccion titulo="Evaluaciones">
        <Tendencias evaluaciones={evaluaciones} />
      </Seccion>
    </Pagina>
  );
}

function Tendencias({ evaluaciones }: { evaluaciones: Evaluacion[] }) {
  const ordenadas = [...evaluaciones].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const filas = PRUEBAS.map((p) => {
    const medidas = ordenadas.filter((e) => e[p.clave] !== undefined).map((e) => ({ fecha: e.fecha, valor: e[p.clave] as number }));
    return { ...p, medidas };
  }).filter((p) => p.medidas.length > 0);

  if (filas.length === 0) {
    return (
      <EstadoVacio titulo="Sin evaluaciones" accion={<EnlaceBoton href="/perfil" variante="secundario">Añadir una evaluación</EnlaceBoton>}>
        Mide un sprint, un circuito con balón, un salto o tus toques, y repite la prueba pasadas unas semanas.
      </EstadoVacio>
    );
  }

  return (
    <ul className="space-y-3">
      {filas.map((p) => {
        const primera = p.medidas[0];
        const ultima = p.medidas[p.medidas.length - 1];
        const cambio = ultima.valor - primera.valor;
        const mejora = p.menosEsMejor ? cambio < 0 : cambio > 0;
        return (
          <li key={p.clave}>
            <Panel>
              <p className="font-semibold">{p.etiqueta}</p>
              {p.medidas.length === 1 ? (
                <p className="max-w-prose text-grada-suave">
                  Una medición: {numero(primera.valor)} {p.unidad} el {fechaCorta(primera.fecha)}. Repite la prueba para ver tu evolución.
                </p>
              ) : (
                <p className="max-w-prose">
                  De {numero(primera.valor)} a <strong>{numero(ultima.valor)} {p.unidad}</strong> entre el {fechaCorta(primera.fecha)} y el{" "}
                  {fechaCorta(ultima.fecha)} ({p.medidas.length} mediciones).{" "}
                  {cambio === 0 ? "Sin cambios." : mejora ? "Vas mejorando." : "Ha empeorado; puede ser cansancio o un mal día."}
                </p>
              )}
            </Panel>
          </li>
        );
      })}
    </ul>
  );
}
