"use client";

import { useState } from "react";
import { IconoAnterior, IconoSiguiente } from "@/components/Iconos";
import { Boton, Cargando, Confirmar, EnlaceBoton, EstadoVacio, Pagina, Panel, Seccion } from "@/components/ui";
import { NOMBRE_CATEGORIA, ejercicioPorId } from "@/domain/ejercicios";
import { seriesHechas } from "@/domain/estadisticas";
import { DIAS_CORTOS, MESES, aISO, deISO, fechaLarga } from "@/domain/fechas";
import { describirReparto, repartoSeguro } from "@/domain/participantes";
import { NOMBRE_FASE, sesionDelDia } from "@/domain/plan";
import { NOMBRE_MODO } from "@/domain/sesion";
import type { Plan, RegistroSesion } from "@/domain/types";
import { actualizar, useApp } from "@/lib/almacen";

export function VistaCalendario() {
  const app = useApp();
  if (!app) return <Cargando />;
  return <Calendario key={app.hoy} hoy={app.hoy} plan={app.datos.plan} registros={app.datos.registros} />;
}

function Calendario({ hoy, plan, registros }: { hoy: string; plan: Plan | null; registros: RegistroSesion[] }) {
  const [mes, setMes] = useState(() => ({ anio: deISO(hoy).getFullYear(), mes: deISO(hoy).getMonth() }));
  const [elegido, setElegido] = useState(hoy);
  const [porBorrar, setPorBorrar] = useState<RegistroSesion | null>(null);

  const mover = (delta: number) => {
    const d = new Date(mes.anio, mes.mes + delta, 1);
    setMes({ anio: d.getFullYear(), mes: d.getMonth() });
  };

  const diasDelMes = new Date(mes.anio, mes.mes + 1, 0).getDate();
  const hueco = (new Date(mes.anio, mes.mes, 1).getDay() + 6) % 7;
  const celdas: (string | null)[] = [
    ...Array.from({ length: hueco }, () => null),
    ...Array.from({ length: diasDelMes }, (_, i) => aISO(new Date(mes.anio, mes.mes, i + 1))),
  ];
  while (celdas.length % 7 !== 0) celdas.push(null);
  const filas = Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));

  const fechasHechas = new Set(registros.map((r) => r.fecha));
  const delDia = registros.filter((r) => r.fecha === elegido);
  const prevista = sesionDelDia(plan, elegido);
  const historial = [...registros].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 30);

  return (
    <Pagina titulo="Calendario" entrada="Las sesiones de tu plan y las que ya has registrado.">
      <Panel>
        <div className="mb-3 flex items-center justify-between gap-2">
          <Boton variante="secundario" onClick={() => mover(-1)} className="px-3">
            <IconoAnterior />
            <span className="sr-only">Mes anterior</span>
          </Boton>
          <h2 aria-live="polite" className="titular text-2xl first-letter:uppercase">
            {MESES[mes.mes]} de {mes.anio}
          </h2>
          <Boton variante="secundario" onClick={() => mover(1)} className="px-3">
            <IconoSiguiente />
            <span className="sr-only">Mes siguiente</span>
          </Boton>
        </div>

        <table className="w-full table-fixed border-separate border-spacing-1 text-center">
          <caption className="sr-only">
            {MESES[mes.mes]} de {mes.anio}. Elige un día para ver su sesión.
          </caption>
          <thead>
            <tr>
              {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                <th key={d} scope="col" className="pb-1 text-xs font-semibold text-grada-suave">
                  {DIAS_CORTOS[d]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila, i) => (
              <tr key={i}>
                {fila.map((fecha, j) => {
                  if (!fecha) return <td key={j} />;
                  const hecha = fechasHechas.has(fecha);
                  const plan_ = Boolean(sesionDelDia(plan, fecha));
                  const estado = hecha ? "sesión hecha" : plan_ ? (fecha < hoy ? "sesión no registrada" : "sesión prevista") : "sin sesión";
                  const seleccionado = fecha === elegido;
                  return (
                    <td key={j}>
                      <button
                        type="button"
                        aria-pressed={seleccionado}
                        aria-label={`${fechaLarga(fecha)}, ${estado}${fecha === hoy ? ", hoy" : ""}`}
                        onClick={() => setElegido(fecha)}
                        className={`flex min-h-12 w-full flex-col items-center justify-center rounded-(--radius-control) border ${
                          seleccionado ? "border-2 border-grada bg-pista-clara" : "border-transparent hover:bg-pared"
                        } ${fecha === hoy ? "font-extrabold underline decoration-2 underline-offset-4" : ""}`}
                      >
                        <span className="tabular-nums">{deISO(fecha).getDate()}</span>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 size-2.5 rounded-full ${hecha ? "bg-ok" : plan_ ? "border-2 border-pista" : ""}`}
                        />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-grada-suave">Punto relleno: sesión hecha. Círculo vacío: sesión prevista en tu plan.</p>
      </Panel>

      <Seccion titulo={fechaLarga(elegido).replace(/^./, (c) => c.toUpperCase())}>
        {prevista ? (
          <p className="mb-3 max-w-prose">
            Tu plan prevé {prevista.focos.map((f) => NOMBRE_CATEGORIA[f].toLowerCase()).join(" y ")} (semana {prevista.semana},{" "}
            {NOMBRE_FASE[prevista.fase].toLowerCase()}).
          </p>
        ) : null}
        {delDia.length === 0 ? (
          <p className="max-w-prose text-grada-suave">
            {prevista
              ? elegido === hoy
                ? "Todavía no la has registrado."
                : elegido < hoy
                  ? "No registraste ninguna sesión este día."
                  : "Aún no ha llegado este día."
              : "No hay sesión prevista ni registrada este día."}
          </p>
        ) : (
          <ul className="space-y-3">
            {delDia.map((r) => (
              <li key={r.id}>
                <FichaRegistro registro={r} onBorrar={() => setPorBorrar(r)} />
              </li>
            ))}
          </ul>
        )}
        {elegido === hoy && delDia.length === 0 ? (
          <div className="mt-4">
            <EnlaceBoton href="/entrenar" variante="accion">Preparar la sesión de hoy</EnlaceBoton>
          </div>
        ) : null}
      </Seccion>

      <Seccion titulo="Historial">
        {historial.length === 0 ? (
          <EstadoVacio titulo="Aún no hay sesiones" accion={<EnlaceBoton href="/entrenar" variante="secundario">Empezar a entrenar</EnlaceBoton>}>
            Cada sesión que guardes aparecerá aquí con sus series, tu esfuerzo y tus notas.
          </EstadoVacio>
        ) : (
          <ul className="space-y-3">
            {historial.map((r) => (
              <li key={r.id}>
                <FichaRegistro registro={r} conFecha onBorrar={() => setPorBorrar(r)} />
              </li>
            ))}
          </ul>
        )}
      </Seccion>

      <Confirmar
        abierto={porBorrar !== null}
        titulo="¿Eliminar esta sesión?"
        confirmar="Eliminar sesión"
        onCancelar={() => setPorBorrar(null)}
        onConfirmar={() => {
          const id = porBorrar?.id;
          actualizar((d) => ({ ...d, registros: d.registros.filter((x) => x.id !== id) }));
          setPorBorrar(null);
        }}
      >
        {porBorrar ? `Se borrará la sesión del ${fechaLarga(porBorrar.fecha)}. No se puede deshacer.` : ""}
      </Confirmar>
    </Pagina>
  );
}

function FichaRegistro({ registro: r, conFecha = false, onBorrar }: { registro: RegistroSesion; conFecha?: boolean; onBorrar: () => void }) {
  const totales = r.items.reduce((t, i) => t + i.series.length, 0);
  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          {conFecha ? <p className="font-semibold first-letter:uppercase">{fechaLarga(r.fecha)}</p> : null}
          <p className={conFecha ? "text-sm text-grada-suave" : "font-semibold"}>
            Sesión en modo {NOMBRE_MODO[r.modo].toLowerCase()} con {describirReparto(repartoSeguro(r.participantes))}
          </p>
        </div>
        <Boton variante="discreto" onClick={onBorrar}>
          Eliminar<span className="sr-only"> la sesión del {fechaLarga(r.fecha)}</span>
        </Boton>
      </div>
      <p className="mt-1">
        {seriesHechas(r)} de {totales} series, {r.duracionMin} minutos, esfuerzo {r.rpe} sobre 10, cansancio {r.fatiga} sobre 5.
      </p>
      <details className="mt-1">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-enlace">Ejercicios</summary>
        <ul className="list-disc space-y-1 pl-6">
          {r.items.map((item) => (
            <li key={item.ejercicioId}>
              {ejercicioPorId(item.ejercicioId)?.titulo ?? "Ejercicio retirado"}: {item.series.filter((s) => s.hecho).length} de{" "}
              {item.series.length} series
            </li>
          ))}
        </ul>
      </details>
      {r.nota ? <p className="mt-2 max-w-prose border-l-4 border-borde-control pl-3 text-grada-suave">{r.nota}</p> : null}
    </Panel>
  );
}
