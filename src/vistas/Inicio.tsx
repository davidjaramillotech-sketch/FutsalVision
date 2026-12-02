"use client";

import Link from "next/link";
import { AvisoCopia } from "@/components/AvisoCopia";
import { AvisoSesionPendiente } from "@/components/AvisoSesionPendiente";
import { Cancha } from "@/components/Cancha";
import { TarjetaFundamento } from "@/components/Deporte";
import { IconoAcademia, IconoCancha, IconoConceptos, IconoEstadisticas, IconoHecho } from "@/components/Iconos";
import { Aviso, Cargando, Dato, EnlaceBoton, Panel, Seccion } from "@/components/ui";
import { siguientePaso } from "@/domain/aprendizaje";
import { EJERCICIOS, NOMBRE_CATEGORIA } from "@/domain/ejercicios";
import { motorDeReglas } from "@/domain/entrenador";
import { escenaPorId, posicionesEn } from "@/domain/escenas";
import { resumir } from "@/domain/estadisticas";
import { DIAS_CORTOS, deISO, fechaLarga, lunesDe, sumarDias } from "@/domain/fechas";
import { GRUPOS_FUNDAMENTO, ejerciciosDeFundamento } from "@/domain/fundamentos";
import { NOMBRE_FASE, proximaSesion, sesionDelDia } from "@/domain/plan";
import { NOMBRE_MODO } from "@/domain/sesion";
import { useApp } from "@/lib/almacen";
import { SeccionPlan } from "./Perfil";

/** Accesos secundarios de Inicio (la acción principal es siempre «Entrenar hoy»). */
const ACCESOS = [
  { href: "/academia", titulo: "Academia", texto: "Fundamentos y ejercicios", Icono: IconoAcademia },
  { href: "/cancha", titulo: "Cancha y táctica", texto: "Jugadas animadas", Icono: IconoCancha },
  { href: "/conceptos", titulo: "Conceptos", texto: "Reglas y táctica en corto", Icono: IconoConceptos },
  { href: "/estadisticas", titulo: "Progreso", texto: "Tus sesiones y tu racha", Icono: IconoEstadisticas },
];

function Accesos() {
  return (
    <nav aria-label="Accesos rápidos">
      <ul className="grid grid-cols-2 gap-3">
        {ACCESOS.map(({ href, titulo, texto, Icono }) => (
          <li key={href}>
            <Link href={href} className="flex h-full min-h-24 flex-col justify-between gap-2 rounded-(--radius-panel) border-2 border-borde bg-linea p-3 hover:border-trazo/80">
              <Icono className="size-7 text-enlace" />
              <span>
                <span className="titular block text-xl leading-none">{titulo}</span>
                <span className="mt-1 block text-sm text-grada-suave">{texto}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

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
  const paso = siguientePaso({ aprendizaje: datos.aprendizaje, registros, hoy, nivel: perfil.nivel });
  const resumen = resumir(registros, plan, hoy);
  const lunes = lunesDe(hoy);
  const semana = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));
  const minutos = (
    <div className="shrink-0 rounded-(--radius-control) border-2 border-trazo/80 bg-noche px-4 py-2 text-center">
      <span className="block text-sm text-blanco/85">Duración</span>
      <span className="cifra block text-5xl text-destaque">{perfil.minutosPorSesion}</span>
      <span className="block text-sm text-blanco/85">minutos</span>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-10">
      <header className="mb-5">
        <p className="text-grada-suave first-letter:uppercase">{fechaLarga(hoy)}</p>
        <h1 className="titular text-5xl sm:text-6xl">{perfil.nombre ? `Hola, ${perfil.nombre}` : "Tu entrenamiento"}</h1>
      </header>

      <AvisoSesionPendiente />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        <section aria-labelledby="hoy" className="panel-pista motivo-cancha">
          {hechaHoy ? (
            <>
              <h2 id="hoy" className="titular text-4xl sm:text-5xl">Sesión de hoy registrada</h2>
              <p className="mt-2 max-w-prose">
                Buen trabajo. {proxima ? `Tu próxima sesión es el ${fechaLarga(proxima.fecha)}.` : "Descansa y recupera."}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <EnlaceBoton href="/calendario" variante="secundario">Ver el historial</EnlaceBoton>
              </div>
            </>
          ) : sesionHoy ? (
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1 basis-64">
                <p className="text-blanco/85">Hoy te toca</p>
                <h2 id="hoy" className="titular text-4xl first-letter:uppercase sm:text-5xl">
                  {sesionHoy.focos.map((f) => NOMBRE_CATEGORIA[f].toLowerCase()).join(" y ")}
                </h2>
                <p className="mt-2 max-w-prose">
                  Semana {sesionHoy.semana} de {plan?.semanas}, fase de {NOMBRE_FASE[sesionHoy.fase].toLowerCase()}.
                </p>
                <div className="mt-5">
                  <EnlaceBoton href="/entrenar" variante="accion">Entrenar hoy</EnlaceBoton>
                </div>
              </div>
              {minutos}
            </div>
          ) : plan ? (
            <>
              <h2 id="hoy" className="titular text-4xl sm:text-5xl">Hoy toca descanso</h2>
              <p className="mt-2 max-w-prose">
                {proxima ? `Tu próxima sesión es el ${fechaLarga(proxima.fecha)}.` : "Tu plan ha terminado. Crea uno nuevo desde tu perfil."}{" "}
                Si te apetece moverte, puedes hacer una sesión libre.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <EnlaceBoton href="/entrenar" variante="secundario">Hacer una sesión libre</EnlaceBoton>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1 basis-64">
                <h2 id="hoy" className="titular text-4xl sm:text-5xl">Entrena hoy con una sesión libre</h2>
                <p className="mt-2 max-w-prose">
                  Te la preparamos con tus objetivos y con quién entrenas. Si quieres un plan de 4, 8 o 12 semanas, lo tienes más abajo.
                </p>
                <div className="mt-5">
                  <EnlaceBoton href="/entrenar" variante="accion">Entrenar hoy</EnlaceBoton>
                </div>
              </div>
              {minutos}
            </div>
          )}
        </section>
        <Accesos />
      </div>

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

      {paso ? (
        <section aria-labelledby="siguiente-paso" className="mt-4">
          <Panel>
            <h2 id="siguiente-paso" className="titular text-2xl">Tu siguiente paso en la Academia</h2>
            <p className="mt-1 font-semibold">{paso.leccion.titulo}</p>
            <p className="max-w-prose text-grada-suave">{paso.motivo}</p>
            <p className="mt-3">
              <EnlaceBoton href={paso.href} variante={paso.tipo === "nueva" ? "secundario" : "primario"}>{paso.accion}</EnlaceBoton>
            </p>
          </Panel>
        </section>
      ) : null}

      {!plan ? (
        <div className="mt-8">
          <SeccionPlan perfil={perfil} plan={null} hoy={hoy} accionPrincipal={false} />
        </div>
      ) : null}

      <div className="mt-8 grid gap-x-8 lg:grid-cols-2">
        <Seccion titulo="Esta semana" accion={<Link href="/calendario" className="font-semibold text-enlace underline underline-offset-4">Abrir el calendario</Link>}>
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
                    esHoy ? "border-2 border-accion" : "border-borde"
                  }`}
                >
                  <span className="text-xs text-grada-suave">{DIAS_CORTOS[deISO(fecha).getDay()]}</span>
                  <span className="cifra text-2xl">{deISO(fecha).getDate()}</span>
                  <span
                    aria-hidden="true"
                    className={`mt-1 flex size-6 items-center justify-center rounded-full ${
                      hecha ? "bg-ok text-blanco" : prevista ? "border-2 border-pista" : ""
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
            Círculo vacío: sesión prevista. Círculo relleno con marca: sesión hecha. Con borde marcado: hoy.
          </p>
        </Seccion>

        <Seccion titulo="Tu progreso" accion={<Link href="/estadisticas" className="font-semibold text-enlace underline underline-offset-4">Ver estadísticas</Link>}>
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
      </div>

      <AvisoCopia />
    </div>
  );
}

function Bienvenida() {
  const escena = escenaPorId("paralela-diagonal")!;
  const conBalon = GRUPOS_FUNDAMENTO[0];
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-10">
      <div className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <p className="titular text-2xl text-marca">Futsal Vision</p>
          <h1 className="titular mt-1 text-5xl sm:text-6xl">Entrena fútbol sala con quien tengas hoy</h1>
          <p className="mt-4 max-w-prose text-lg text-grada-suave">
            Futsal Vision arma tu sesión según cuántos sois y si hay portero: solo, en pareja o con el equipo. Con plan de
            4, 8 o 12 semanas y cada jugada explicada sobre la cancha.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <EnlaceBoton href="/perfil" variante="accion">Crear mi perfil</EnlaceBoton>
            <EnlaceBoton href="/academia" variante="secundario">Explorar la Academia</EnlaceBoton>
          </div>
        </div>
        <figure>
          <div className="overflow-hidden rounded-(--radius-panel) border-2 border-trazo/80">
            <Cancha escena={escena} posiciones={posicionesEn(escena, 0)} />
          </div>
          <figcaption className="mt-2 text-sm text-grada-suave">
            Paralela y diagonal con tres jugadores de campo y portero.{" "}
            <Link href="/cancha" className="font-semibold text-enlace underline underline-offset-4">
              Verla en movimiento
            </Link>
          </figcaption>
        </figure>
      </div>
      <Seccion titulo="Empieza por los fundamentos con balón" className="mt-10">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {conBalon.fundamentos.map((id) => (
            <TarjetaFundamento key={id} id={id} total={ejerciciosDeFundamento(EJERCICIOS, id).length} href={`/academia/${id}`} />
          ))}
        </div>
      </Seccion>
    </div>
  );
}
