"use client";

import { useState, type SubmitEvent } from "react";
import { SelectorParticipantes } from "@/components/SelectorParticipantes";
import {
  Aviso, Boton, Campo, Cargando, Confirmar, EstadoVacio, Grupo, Marca, Pagina, Panel, Seccion,
} from "@/components/ui";
import {
  NOMBRE_MATERIAL, NOMBRE_NIVEL, NOMBRE_OBJETIVO, NOMBRE_POSICION, ORDEN_DIAS, ZONAS,
} from "@/domain/etiquetas";
import { DIAS_LARGOS, fechaCorta, fechaLarga, sumarDias } from "@/domain/fechas";
import { NOMBRE_FASE, generarPlan, proximaSesion } from "@/domain/plan";
import { NOMBRE_ZONA } from "@/domain/sesion";
import type { Evaluacion, Material, Nivel, Objetivo, Perfil, Plan, Posicion } from "@/domain/types";
import { actualizar, nuevoId, useApp } from "@/lib/almacen";

const PERFIL_INICIAL: Perfil = {
  nombre: "",
  posicion: "ala",
  nivel: "iniciacion",
  experienciaAnios: 0,
  menorDeEdad: false,
  objetivos: [],
  material: ["balon"],
  dias: [1, 3, 5],
  minutosPorSesion: 45,
  molestias: [],
  participantesHabituales: { total: 1, porteros: 0 },
};

const alternar = <T,>(lista: T[], valor: T, marcado: boolean): T[] =>
  marcado ? [...new Set([...lista, valor])] : lista.filter((x) => x !== valor);

export function VistaPerfil() {
  const app = useApp();
  if (!app) return <Cargando />;
  const { perfil, plan, evaluaciones } = app.datos;
  return (
    <Pagina
      titulo="Perfil deportivo"
      entrada="Con estos datos se eligen tus ejercicios. Se guardan solo en este dispositivo y puedes cambiarlos cuando quieras."
    >
      <FormularioPerfil inicial={perfil} />
      {perfil ? <SeccionPlan perfil={perfil} plan={plan} hoy={app.hoy} /> : null}
      {perfil ? <SeccionEvaluaciones evaluaciones={evaluaciones} hoy={app.hoy} /> : null}
    </Pagina>
  );
}

function FormularioPerfil({ inicial }: { inicial: Perfil | null }) {
  const [p, setP] = useState<Perfil>(inicial ?? PERFIL_INICIAL);
  const [errorDias, setErrorDias] = useState("");
  const [guardado, setGuardado] = useState(false);
  const cambiar = (cambios: Partial<Perfil>) => {
    setP({ ...p, ...cambios });
    setGuardado(false);
  };

  const guardar = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (p.dias.length === 0) {
      setErrorDias("Elige al menos un día para entrenar.");
      return;
    }
    setErrorDias("");
    const { posicionesSecundarias, ...resto } = p;
    const perfil: Perfil = {
      ...resto,
      ...((posicionesSecundarias ?? []).length > 0 ? { posicionesSecundarias } : {}),
      nombre: p.nombre.trim(),
      experienciaAnios: Number.isFinite(p.experienciaAnios) ? Math.min(80, Math.max(0, p.experienciaAnios)) : 0,
      participantesHabituales:
        p.posicion === "portero" && p.participantesHabituales.total === 1
          ? { total: 1, porteros: 1 }
          : p.participantesHabituales,
    };
    actualizar((d) => ({ ...d, perfil }));
    setP(perfil);
    setGuardado(true);
  };

  return (
    <form onSubmit={guardar} noValidate>
      <Panel className="space-y-6">
        <Campo etiqueta="Nombre" ayuda="Opcional. Solo se usa para saludarte.">
          {(attrs) => (
            <input
              {...attrs}
              className="control max-w-sm"
              type="text"
              maxLength={60}
              autoComplete="given-name"
              value={p.nombre}
              onChange={(e) => cambiar({ nombre: e.target.value })}
            />
          )}
        </Campo>

        <Grupo leyenda="Posición">
          {(Object.keys(NOMBRE_POSICION) as Posicion[]).map((pos) => (
            <Marca key={pos} tipo="radio" name="posicion" checked={p.posicion === pos} onChange={() => cambiar({ posicion: pos, posicionesSecundarias: (p.posicionesSecundarias ?? []).filter((x) => x !== pos) })}>
              {NOMBRE_POSICION[pos]}
            </Marca>
          ))}
        </Grupo>

        <Grupo
          leyenda="Otras posiciones que juegas"
          ayuda="Opcional. Los ejercicios útiles para ellas ganan algo de prioridad, después de los de tu posición principal."
        >
          {(Object.keys(NOMBRE_POSICION) as Posicion[]).filter((pos) => pos !== p.posicion).map((pos) => (
            <Marca
              key={pos}
              tipo="checkbox"
              name="posiciones-secundarias"
              checked={(p.posicionesSecundarias ?? []).includes(pos)}
              onChange={(marcado) => cambiar({ posicionesSecundarias: alternar(p.posicionesSecundarias ?? [], pos, marcado) })}
            >
              {NOMBRE_POSICION[pos]}
            </Marca>
          ))}
        </Grupo>

        <Grupo leyenda="Nivel" ayuda="Los ejercicios de un nivel superior al tuyo no aparecen en tus sesiones.">
          {(Object.keys(NOMBRE_NIVEL) as Nivel[]).map((n) => (
            <Marca key={n} tipo="radio" name="nivel" checked={p.nivel === n} onChange={() => cambiar({ nivel: n })}>
              {NOMBRE_NIVEL[n]}
            </Marca>
          ))}
        </Grupo>

        <div className="grid gap-6 sm:grid-cols-2">
          <Campo etiqueta="Años jugando a fútbol sala">
            {(attrs) => (
              <input
                {...attrs}
                className="control max-w-32"
                type="number"
                inputMode="numeric"
                min={0}
                max={80}
                value={p.experienciaAnios}
                onChange={(e) => cambiar({ experienciaAnios: e.target.valueAsNumber || 0 })}
              />
            )}
          </Campo>
          <label className="flex min-h-11 items-center gap-3 self-end">
            <input
              type="checkbox"
              className="size-5 accent-pista"
              checked={p.menorDeEdad}
              onChange={(e) => cambiar({ menorDeEdad: e.target.checked })}
            />
            Tengo menos de 18 años
          </label>
        </div>

        <Grupo leyenda="Objetivos" ayuda="Elige lo que más quieres mejorar. El plan los reparte entre tus sesiones.">
          {(Object.keys(NOMBRE_OBJETIVO) as Objetivo[]).map((o) => (
            <Marca
              key={o}
              tipo="checkbox"
              name="objetivos"
              checked={p.objetivos.includes(o)}
              onChange={(m) => cambiar({ objetivos: alternar(p.objetivos, o, m) })}
            >
              {NOMBRE_OBJETIVO[o]}
            </Marca>
          ))}
        </Grupo>

        <Grupo leyenda="Material disponible" ayuda="Solo verás ejercicios que puedas hacer con lo que tienes.">
          {(Object.keys(NOMBRE_MATERIAL) as Material[]).map((m) => (
            <Marca
              key={m}
              tipo="checkbox"
              name="material"
              checked={p.material.includes(m)}
              onChange={(marcado) => cambiar({ material: alternar(p.material, m, marcado) })}
            >
              {NOMBRE_MATERIAL[m]}
            </Marca>
          ))}
        </Grupo>

        <Grupo leyenda="Días de entrenamiento" error={errorDias}>
          {ORDEN_DIAS.map((d) => (
            <Marca
              key={d}
              tipo="checkbox"
              name="dias"
              checked={p.dias.includes(d)}
              onChange={(m) => cambiar({ dias: alternar(p.dias, d, m) })}
            >
              <span className="capitalize">{DIAS_LARGOS[d]}</span>
            </Marca>
          ))}
        </Grupo>

        <Campo etiqueta="Tiempo por sesión">
          {(attrs) => (
            <select
              {...attrs}
              className="control max-w-48"
              value={p.minutosPorSesion}
              onChange={(e) => cambiar({ minutosPorSesion: Number(e.target.value) })}
            >
              {[30, 45, 60, 75, 90].map((m) => (
                <option key={m} value={m}>
                  {m} minutos
                </option>
              ))}
            </select>
          )}
        </Campo>

        <div>
          <p className="mb-1 font-semibold">Con quién sueles entrenar</p>
          <p className="mb-3 text-sm text-grada-suave">Podrás cambiarlo antes de cada sesión.</p>
          <SelectorParticipantes valor={p.participantesHabituales} onChange={(v) => cambiar({ participantesHabituales: v })} />
        </div>

        <Grupo
          leyenda="Molestias actuales"
          ayuda="Quitaremos de tus sesiones los ejercicios que cargan esas zonas. La app no diagnostica ni sustituye a un profesional sanitario."
        >
          {ZONAS.map((z) => (
            <Marca
              key={z}
              tipo="checkbox"
              name="molestias"
              checked={p.molestias.includes(z)}
              onChange={(m) => cambiar({ molestias: alternar(p.molestias, z, m) })}
            >
              <span className="capitalize">{NOMBRE_ZONA[z]}</span>
            </Marca>
          ))}
        </Grupo>

        {p.molestias.length > 0 ? (
          <Aviso tono="atencion">
            Si tienes dolor agudo, hinchazón o notas inestabilidad, no entrenes y consulta a un profesional sanitario.
          </Aviso>
        ) : null}

        <div className="flex flex-wrap items-center gap-4">
          <Boton type="submit">Guardar perfil</Boton>
          {guardado ? <Aviso tono="ok">Perfil guardado.</Aviso> : null}
        </div>
      </Panel>
    </form>
  );
}

/** `accionPrincipal`: en Inicio la acción principal es «Entrenar hoy», así que crear el plan va como botón secundario. */
export function SeccionPlan({ perfil, plan, hoy, accionPrincipal = true }: { perfil: Perfil; plan: Plan | null; hoy: string; accionPrincipal?: boolean }) {
  const [semanas, setSemanas] = useState<4 | 8 | 12>(4);
  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState("");

  const crear = () => {
    try {
      const nuevo = generarPlan(perfil, semanas, hoy);
      actualizar((d) => ({ ...d, plan: nuevo }));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se ha podido crear el plan.");
    }
    setConfirmando(false);
  };

  const selector = (
    <div className="space-y-4">
      <Grupo leyenda="Duración del plan" ayuda="Cada cuarta semana baja la carga para que asimiles el trabajo.">
        {([4, 8, 12] as const).map((n) => (
          <Marca key={n} tipo="radio" name="semanas" checked={semanas === n} onChange={() => setSemanas(n)}>
            {n} semanas
          </Marca>
        ))}
      </Grupo>
      {error ? <Aviso tono="error">{error}</Aviso> : null}
    </div>
  );

  if (!plan) {
    return (
      <Seccion titulo="Tu plan">
        <Panel className="space-y-4" >
          <p className="max-w-prose text-grada-suave">
            Todavía no tienes un plan. Empieza hoy y entrenarás {perfil.dias.length === 1 ? "un día" : `${perfil.dias.length} días`} por
            semana, según tu perfil.
          </p>
          {selector}
          <Boton variante={accionPrincipal ? "accion" : "primario"} onClick={crear}>
            Crear plan de {semanas} semanas
          </Boton>
        </Panel>
      </Seccion>
    );
  }

  const fin = sumarDias(plan.inicio, plan.semanas * 7 - 1);
  const proxima = proximaSesion(plan, hoy);
  const terminado = hoy > fin;
  return (
    <Seccion titulo="Tu plan">
      <Panel className="space-y-4">
        <p className="max-w-prose">
          Plan de <strong>{plan.semanas} semanas</strong> con {plan.sesiones.length} sesiones, del {fechaCorta(plan.inicio)} al{" "}
          {fechaCorta(fin)}.{" "}
          {terminado
            ? "Ya ha terminado: crea uno nuevo para seguir."
            : proxima
              ? `Próxima sesión: ${fechaLarga(proxima.fecha)}, semana ${proxima.semana} (${NOMBRE_FASE[proxima.fase].toLowerCase()}).`
              : ""}
        </p>
        <details>
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-enlace">Cambiar de plan</summary>
          <div className="mt-3 space-y-4">
            {selector}
            <Boton variante="secundario" onClick={() => setConfirmando(true)}>
              Crear plan nuevo de {semanas} semanas
            </Boton>
          </div>
        </details>
      </Panel>
      <Confirmar
        abierto={confirmando}
        titulo="¿Sustituir tu plan actual?"
        confirmar="Sustituir plan"
        onConfirmar={crear}
        onCancelar={() => setConfirmando(false)}
      >
        El plan nuevo empieza hoy. Tus sesiones registradas se conservan.
      </Confirmar>
    </Seccion>
  );
}

const PRUEBAS = [
  { clave: "sprint10m", etiqueta: "Sprint de 10 m", unidad: "s", paso: 0.01 },
  { clave: "zigzagBalon", etiqueta: "Zigzag con balón", unidad: "s", paso: 0.01 },
  { clave: "saltoVertical", etiqueta: "Salto vertical", unidad: "cm", paso: 0.5 },
  { clave: "toques", etiqueta: "Toques seguidos", unidad: "", paso: 1 },
] as const;

type ClavePrueba = (typeof PRUEBAS)[number]["clave"];

function SeccionEvaluaciones({ evaluaciones, hoy }: { evaluaciones: Evaluacion[]; hoy: string }) {
  const [valores, setValores] = useState<Record<ClavePrueba, string>>({ sprint10m: "", zigzagBalon: "", saltoVertical: "", toques: "" });
  const [fecha, setFecha] = useState(hoy);
  const [error, setError] = useState("");
  const ordenadas = [...evaluaciones].sort((a, b) => b.fecha.localeCompare(a.fecha));

  const anadir = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const medidas: Partial<Record<ClavePrueba, number>> = {};
    for (const prueba of PRUEBAS) {
      const n = Number(valores[prueba.clave].replace(",", "."));
      if (valores[prueba.clave].trim() !== "" && Number.isFinite(n) && n > 0) {
        medidas[prueba.clave] = prueba.clave === "toques" ? Math.round(n) : n;
      }
    }
    if (Object.keys(medidas).length === 0) {
      setError("Anota al menos una prueba con un valor mayor que cero.");
      return;
    }
    if (!fecha || fecha > hoy) {
      setError("La fecha no puede ser posterior a hoy.");
      return;
    }
    setError("");
    actualizar((d) => ({ ...d, evaluaciones: [...d.evaluaciones, { id: nuevoId(), fecha, ...medidas }] }));
    setValores({ sprint10m: "", zigzagBalon: "", saltoVertical: "", toques: "" });
  };

  return (
    <Seccion titulo="Evaluaciones">
      <Panel>
        <p className="mb-4 max-w-prose text-grada-suave">
          Repite las mismas pruebas cada pocas semanas, siempre en las mismas condiciones. Una sola medición no demuestra
          progreso: fíjate en la tendencia.
        </p>
        <form onSubmit={anadir} noValidate className="space-y-4">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <Campo etiqueta="Fecha">
              {(attrs) => (
                <input {...attrs} className="control" type="date" max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} />
              )}
            </Campo>
            {PRUEBAS.map((prueba) => (
              <Campo key={prueba.clave} etiqueta={prueba.unidad ? `${prueba.etiqueta} (${prueba.unidad})` : prueba.etiqueta}>
                {(attrs) => (
                  <input
                    {...attrs}
                    className="control"
                    type="text"
                    inputMode="decimal"
                    value={valores[prueba.clave]}
                    onChange={(e) => setValores({ ...valores, [prueba.clave]: e.target.value })}
                  />
                )}
              </Campo>
            ))}
          </div>
          {error ? <Aviso tono="error">{error}</Aviso> : null}
          <Boton type="submit" variante="secundario">
            Añadir evaluación
          </Boton>
        </form>
      </Panel>

      <div className="mt-4">
        {ordenadas.length === 0 ? (
          <EstadoVacio titulo="Sin evaluaciones todavía">
            Haz una primera medición esta semana para tener un punto de partida con el que comparar.
          </EstadoVacio>
        ) : (
          <div className="overflow-x-auto rounded-(--radius-panel) border border-borde bg-linea">
            <table className="w-full min-w-xl text-left">
              <caption className="sr-only">Evaluaciones registradas, de la más reciente a la más antigua</caption>
              <thead className="border-b border-borde text-sm text-grada-suave">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Fecha</th>
                  {PRUEBAS.map((prueba) => (
                    <th key={prueba.clave} scope="col" className="px-4 py-3 font-semibold">
                      {prueba.etiqueta}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-3">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ordenadas.map((ev) => (
                  <tr key={ev.id} className="border-b border-borde last:border-0">
                    <th scope="row" className="px-4 py-3 font-semibold whitespace-nowrap">{fechaCorta(ev.fecha)}</th>
                    {PRUEBAS.map((prueba) => (
                      <td key={prueba.clave} className="px-4 py-3 tabular-nums">
                        {ev[prueba.clave] !== undefined
                          ? `${String(ev[prueba.clave]).replace(".", ",")}${prueba.unidad ? ` ${prueba.unidad}` : ""}`
                          : "Sin dato"}
                      </td>
                    ))}
                    <td className="px-2 py-1 text-right">
                      <Boton
                        variante="discreto"
                        onClick={() => actualizar((d) => ({ ...d, evaluaciones: d.evaluaciones.filter((x) => x.id !== ev.id) }))}
                      >
                        Eliminar<span className="sr-only"> la evaluación del {fechaCorta(ev.fecha)}</span>
                      </Boton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Seccion>
  );
}
