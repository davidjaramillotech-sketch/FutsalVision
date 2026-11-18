"use client";

import Link from "next/link";
import { AvisoCopia } from "@/components/AvisoCopia";
import { AvisoSesionPendiente } from "@/components/AvisoSesionPendiente";
import { Cancha } from "@/components/Cancha";
import { IconoHecho } from "@/components/Iconos";
import { Aviso, Cargando, Dato, EnlaceBoton, Seccion } from "@/components/ui";
import { NOMBRE_CATEGORIA } from "@/domain/ejercicios";
import { motorDeReglas } from "@/domain/entrenador";
import { escenaPorId, posicionesEn } from "@/domain/escenas";
import { resumir } from "@/domain/estadisticas";
import { DIAS_CORTOS, deISO, fechaLarga, lunesDe, sumarDias } from "@/domain/fechas";
import { NOMBRE_FASE, proximaSesion, sesionDelDia } from "@/domain/plan";
import { NOMBRE_MODO } from "@/domain/sesion";
import { useApp } from "@/lib/almacen";
import { SeccionPlan } from "./Perfil";

export function VistaInicio() {
  const app = useApp();
  if (!app) return <Cargando />;
  const { datos, hoy } = app;
  const { perfil, plan, registros } = datos;

  if (!perfil) return <Bienvenida />;

  const sesionHoy = sesionDelDia(plan, hoy);
  const hechaHoy = registros.some((r) => r.fecha === hoy);
  const proxima = proximaSesion(plan, sumarDias(hoy, 1));
  const sugerencias = motorDeReglas.sugerir({ perfil, plan, registros, hoy });
  const resumen = resumir(registros, plan, hoy);
  const lunes = lunesDe(hoy);
  const semana = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-10">
      <header className="mb-5">
        <p className="text-grada-suave first-letter:uppercase">{fechaLarga(hoy)}</p>
        <h1 className="titular text-4xl sm:text-5xl">{perfil.nombre ? `Hola, ${perfil.nombre}` : "Tu entrenamiento"}</h1>
      </header>

      <AvisoSesionPendiente />

      <section aria-labelledby="hoy" className="panel-pista">
        {hechaHoy ? (
          <>
            <h2 id="hoy" className="titular text-3xl sm:text-4xl">Sesión de hoy registrada</h2>
            <p className="mt-2 max-w-prose">
              Buen trabajo. {proxima ? `Tu próxima sesión es el ${fechaLarga(proxima.fecha)}.` : "Descansa y recupera."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <EnlaceBoton href="/calendario" variante="secundario">Ver el historial</EnlaceBoton>
            </div>
          </>
        ) : sesionHoy ? (
          <>
            <h2 id="hoy" className="titular text-3xl sm:text-4xl">
              Hoy: {sesionHoy.focos.map((f) => NOMBRE_CATEGORIA[f].toLowerCase()).join(" y ")}
            </h2>
            <p className="mt-2 max-w-prose">
              Semana {sesionHoy.semana} de {plan?.semanas}, fase de {NOMBRE_FASE[sesionHoy.fase].toLowerCase()}. Unos{" "}
              {perfil.minutosPorSesion} minutos.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <EnlaceBoton href="/entrenar" variante="accion">Preparar la sesión de hoy</EnlaceBoton>
            </div>
          </>
        ) : plan ? (
          <>
            <h2 id="hoy" className="titular text-3xl sm:text-4xl">Hoy toca descanso</h2>
            <p className="mt-2 max-w-prose">
              {proxima ? `Tu próxima sesión es el ${fechaLarga(proxima.fecha)}.` : "Tu plan ha terminado. Crea uno nuevo desde tu perfil."}{" "}
              Si te apetece moverte, puedes hacer una sesión libre.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <EnlaceBoton href="/entrenar" variante="secundario">Hacer una sesión libre</EnlaceBoton>
            </div>
          </>
        ) : (
          <>
            <h2 id="hoy" className="titular text-3xl sm:text-4xl">Te falta elegir un plan</h2>
            <p className="mt-2 max-w-prose">
              Crea un plan de 4, 8 o 12 semanas justo aquí debajo, o entrena hoy con una sesión libre.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <EnlaceBoton href="/entrenar" variante="accion">Hacer una sesión libre</EnlaceBoton>
            </div>
          </>
        )}
      </section>

      {sugerencias.length > 0 && !hechaHoy ? (
        <div className="mt-4 space-y-3">
          {sugerencias.map((s) => (
            <Aviso key={s.id} tono="atencion" titulo={s.titulo}>
              {s.motivo}
              {s.modoSugerido ? ` Prueba el modo ${NOMBRE_MODO[s.modoSugerido].toLowerCase()}.` : ""} Es una sugerencia automática
              a partir de lo que has registrado, no un consejo médico.
            </Aviso>
          ))}
        </div>
      ) : null}

      {!plan ? <SeccionPlan perfil={perfil} plan={null} hoy={hoy} /> : null}

      <Seccion titulo="Esta semana" accion={<Link href="/calendario" className="font-semibold text-pista-oscura underline underline-offset-4">Abrir el calendario</Link>}>
        <ol className="grid grid-cols-7 gap-1 sm:gap-2">
          {semana.map((fecha) => {
            const prevista = Boolean(sesionDelDia(plan, fecha));
            const hecha = registros.some((r) => r.fecha === fecha);
            const esHoy = fecha === hoy;
            const estado = hecha ? "sesión hecha" : prevista ? (fecha < hoy ? "sesión no registrada" : "sesión prevista") : "descanso";
            return (
              <li
                key={fecha}
                aria-current={esHoy ? "date" : undefined}
                className={`flex flex-col items-center rounded-(--radius-control) border bg-linea py-2 ${
                  esHoy ? "border-2 border-grada" : "border-borde"
                }`}
              >
                <span className="text-xs text-grada-suave">{DIAS_CORTOS[deISO(fecha).getDay()]}</span>
                <span className="cifra text-xl">{deISO(fecha).getDate()}</span>
                <span
                  aria-hidden="true"
                  className={`mt-1 flex size-6 items-center justify-center rounded-full ${
                    hecha ? "bg-ok text-linea" : prevista ? "border-2 border-pista" : ""
                  }`}
                >
                  {hecha ? <IconoHecho width={16} height={16} strokeWidth={3} /> : null}
                </span>
                <span className="sr-only">{estado}</span>
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-sm text-grada-suave">
          El círculo azul marca una sesión prevista y el verde, una sesión hecha.
        </p>
      </Seccion>

      <Seccion titulo="Tu progreso" accion={<Link href="/estadisticas" className="font-semibold text-pista-oscura underline underline-offset-4">Ver estadísticas</Link>}>
        {resumen.sesiones === 0 ? (
          <p className="max-w-prose text-grada-suave">
            Cuando registres tu primera sesión verás aquí cuántas llevas, el tiempo entrenado y tu racha de semanas.
          </p>
        ) : (
          <dl className="grid grid-cols-3 gap-4">
            <Dato valor={resumen.sesiones} etiqueta={resumen.sesiones === 1 ? "sesión registrada" : "sesiones registradas"} />
            <Dato valor={resumen.minutos} etiqueta="minutos entrenados" />
            <Dato valor={resumen.rachaSemanas} etiqueta={resumen.rachaSemanas === 1 ? "semana seguida" : "semanas seguidas"} />
          </dl>
        )}
      </Seccion>

      <AvisoCopia />
    </div>
  );
}

function Bienvenida() {
  const escena = escenaPorId("paralela-diagonal")!;
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-10">
      <div className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <h1 className="titular text-5xl sm:text-6xl">Entrena fútbol sala con quien tengas hoy</h1>
          <p className="mt-4 max-w-prose text-lg text-grada-suave">
            Futsal Vision arma tu sesión según cuántos sois y si hay portero: solo, en pareja o con el equipo. Con plan de
            4, 8 o 12 semanas y cada jugada explicada sobre la cancha.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <EnlaceBoton href="/perfil" variante="accion">Crear mi perfil</EnlaceBoton>
            <EnlaceBoton href="/biblioteca" variante="secundario">Ver los ejercicios</EnlaceBoton>
          </div>
        </div>
        <figure>
          <div className="overflow-hidden rounded-(--radius-panel)">
            <Cancha escena={escena} posiciones={posicionesEn(escena, 0)} />
          </div>
          <figcaption className="mt-2 text-sm text-grada-suave">
            Paralela y diagonal con tres jugadores de campo y portero.{" "}
            <Link href="/cancha" className="font-semibold text-pista-oscura underline underline-offset-4">
              Verla en movimiento
            </Link>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
