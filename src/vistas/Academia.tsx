import Link from "next/link";
import { EtiquetaGrupo, IconoFundamento, TarjetaEjercicio, TarjetaFundamento } from "@/components/Deporte";
import { IconoBiblioteca, IconoCancha, IconoConceptos, IconoLecciones, IconoMente, IconoCalentamiento, IconoPlay, IconoRecuperacion, IconoRutas } from "@/components/Iconos";
import { MapaCompetencias } from "@/components/MapaCompetencias";
import { EnlaceBoton, EstadoVacio, Pagina, Seccion } from "@/components/ui";
import { CONCEPTOS } from "@/domain/conceptos";
import { LECCIONES, leccionesDeFundamento } from "@/domain/lecciones";
import { TarjetaLeccion } from "./Lecciones";
import { EJERCICIOS } from "@/domain/ejercicios";
import { ESCENAS } from "@/domain/escenas";
import {
  CONCEPTOS_RELACIONADOS, GRUPOS_FUNDAMENTO, ejerciciosDeFundamento, esFundamento, infoFundamento, modalidad, requierePortero, type IdFundamento,
} from "@/domain/fundamentos";
import { SESIONES_MENTE } from "@/domain/mente";
import { TEMAS } from "@/domain/taxonomia";
import { videosIntegrados } from "@/domain/videoteca";
import { enlaceTema } from "@/vistas/Areas";

/**
 * Academia: punto de entrada para aprender. Organiza la biblioteca por los nueve fundamentos aprobados y
 * enlaza conceptos, cancha táctica y Mente y Flow. Solo lee el catálogo: no cambia nada guardado.
 */

const TOTAL = (id: IdFundamento) => ejerciciosDeFundamento(EJERCICIOS, id).length;

/** Lo que todavía falta, dicho con honestidad (ver docs/PROPUESTA-FUNDAMENTOS.md). */
const PENDIENTE: Partial<Record<IdFundamento, string>> = {
};

export function VistaAcademia() {
  const aprender = [
    { href: "/entrenador", titulo: "Pregunta al entrenador", texto: "Ejercicios, táctica y qué estudiar después, con enlaces a cada cosa", Icono: IconoConceptos },
    { href: "/rutas", titulo: "Rutas de aprendizaje", texto: "Por dónde empezar: lecciones en orden y una prueba inicial", Icono: IconoRutas },
    { href: "/evaluacion", titulo: "Evaluación por módulos", texto: "Qué sabe la app de tu juego y qué no, con pruebas físicas sencillas", Icono: IconoLecciones },
    { href: "/repaso", titulo: "Repaso con tarjetas", texto: "Situaciones de juego: decide y destapa qué hacer", Icono: IconoConceptos },
    { href: "/lecciones", titulo: "Lecciones", texto: `${LECCIONES.length} lecciones de 2 a 5 minutos, de principiante a experto`, Icono: IconoLecciones },
    { href: "/conceptos", titulo: "Conceptos", texto: `${CONCEPTOS.length} conceptos: reglas, posiciones y táctica`, Icono: IconoConceptos },
    { href: "/cancha", titulo: "Cancha y táctica", texto: `${ESCENAS.length} jugadas animadas sobre la cancha`, Icono: IconoCancha },
    { href: "/biblioteca", titulo: "Biblioteca", texto: `Los ${EJERCICIOS.length} ejercicios, con filtros`, Icono: IconoBiblioteca },
    { href: "/biblioteca/videos", titulo: "Videoteca", texto: `${videosIntegrados().length} vídeos por bloque y nivel, unidos a lecciones y ejercicios`, Icono: IconoPlay },
    { href: "/mente", titulo: "Mente y Flow", texto: `${SESIONES_MENTE.length} prácticas guiadas y podcasts con guion`, Icono: IconoMente },
    { href: "/calentamiento", titulo: "Calentamiento", texto: "Rutinas de 5 a 20 minutos antes de entrenar o jugar", Icono: IconoCalentamiento },
    { href: "/recuperacion", titulo: "Recuperación", texto: "Rutinas de 5 a 20 minutos y movilidad por zonas", Icono: IconoRecuperacion },
  ];
  return (
    <Pagina titulo="Academia" ancho="amplio" cabecera="pista" entrada="Los fundamentos del fútbol sala, de la técnica individual al juego en equipo. Elige uno para ver sus ejercicios.">
      {GRUPOS_FUNDAMENTO.map((g) => (
        <Seccion key={g.id} titulo={g.nombre}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {g.fundamentos.map((id) => (
              <TarjetaFundamento key={id} id={id} total={TOTAL(id)} href={`/academia/${id}`} />
            ))}
          </div>
        </Seccion>
      ))}
      <Seccion titulo="Tus competencias">
        <MapaCompetencias />
      </Seccion>
      <Seccion titulo="Aprende el juego">
        <ul className="grid gap-3 sm:grid-cols-2">
          {aprender.map(({ href, titulo, texto, Icono }) => (
            <li key={href}>
              <Link href={href} className="flex min-h-20 items-center gap-4 rounded-(--radius-panel) border-2 border-borde bg-linea p-4 hover:border-trazo/80">
                <Icono className="size-8 shrink-0 text-enlace" />
                <span>
                  <span className="titular block text-2xl leading-none">{titulo}</span>
                  <span className="mt-1 block text-sm text-grada-suave">{texto}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-prose text-sm text-grada-suave">
          ¿Buscas las secciones de siempre? La técnica individual completa sigue en{" "}
          <Link href="/entrenar/habilidad" className="font-semibold text-enlace underline underline-offset-4">
            Habilidad
          </Link>
          , con todos sus temas.
        </p>
      </Seccion>
    </Pagina>
  );
}

export function VistaFundamento({ id }: { id: string }) {
  if (!esFundamento(id)) {
    return (
      <Pagina titulo="Fundamento no encontrado">
        <EstadoVacio titulo="Este fundamento no existe" accion={<EnlaceBoton href="/academia">Ir a la Academia</EnlaceBoton>}>
          Puede que el enlace esté mal escrito.
        </EstadoVacio>
      </Pagina>
    );
  }
  const f = infoFundamento(id);
  const lista = ejerciciosDeFundamento(EJERCICIOS, id);
  const cuenta = { solo: 0, pareja: 0, grupo: 0, portero: 0 };
  for (const e of lista) {
    cuenta[modalidad(e)]++;
    if (requierePortero(e)) cuenta.portero++;
  }
  const temas = f.temas.map((t) => ({ t, n: lista.filter((e) => e.temas.includes(t)).length })).filter((x) => x.n > 0);
  const conceptos = (CONCEPTOS_RELACIONADOS[id] ?? []).map((c) => CONCEPTOS.find((x) => x.id === c)).filter((c) => c !== undefined);
  const sesion = `Preparar una sesión de ${f.nombre}`;
  const lecciones = leccionesDeFundamento(f.id);

  return (
    <Pagina titulo={f.nombre} ancho="amplio" entrada={f.descripcion}>
      <p className="-mt-3 mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href="/academia" className="font-semibold text-enlace underline underline-offset-4">
          Volver a la Academia
        </Link>
        <EtiquetaGrupo grupo={f.grupo} />
      </p>

      <div className="motivo-cancha mb-6 grid gap-4 rounded-(--radius-panel) border-2 border-trazo/80 bg-pista-oscura p-4 text-blanco sm:grid-cols-[auto_1fr] sm:items-center sm:p-5">
        <IconoFundamento id={id} className="size-14 text-peto" />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-5">
          {[
            ["Ejercicios", lista.length],
            ["Solo", cuenta.solo],
            ["En pareja", cuenta.pareja],
            ["En grupo", cuenta.grupo],
            ["Con portero", cuenta.portero],
          ].map(([t, n]) => (
            <div key={t}>
              <dt className="text-sm text-blanco/85">{t}</dt>
              <dd className="cifra text-3xl">{n}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <EnlaceBoton href={`/entrenar?fundamento=${id}`} variante="accion">
          {sesion}
        </EnlaceBoton>
        <span className="max-w-prose text-sm text-grada-suave">
          Con los ejercicios de {f.nombre.toLowerCase()} que puedas hacer hoy, primero los que lo trabajan como tema principal.
        </span>
      </div>

      {PENDIENTE[id] ? <p className="mb-6 max-w-prose rounded-(--radius-control) border-l-4 border-peto bg-aviso-clara px-4 py-3">{PENDIENTE[id]}</p> : null}

      <Seccion titulo={`Ejercicios de ${f.nombre}`}>
        {lista.length === 0 ? (
          <EstadoVacio titulo="Todavía sin ejercicios">Este fundamento aún no tiene ejercicios en la biblioteca.</EstadoVacio>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {lista.map((e) => (
              <li key={e.id}>
                <TarjetaEjercicio ejercicio={e} />
              </li>
            ))}
          </ul>
        )}
      </Seccion>

      {temas.length > 1 ? (
        <Seccion titulo="Qué trabaja">
          <ul className="flex flex-wrap gap-2">
            {temas.map(({ t, n }) => (
              <li key={t}>
                <Link href={enlaceTema(t)} className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-borde-control bg-linea px-4 hover:border-trazo">
                  {TEMAS[t].nombre} <span className="cifra text-enlace">{n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Seccion>
      ) : null}

      {lecciones.length > 0 ? (
        <Seccion titulo="Lecciones">
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {lecciones.map((l) => (
              <li key={l.id}>
                <TarjetaLeccion leccion={l} />
              </li>
            ))}
          </ul>
        </Seccion>
      ) : null}

      {conceptos.length > 0 ? (
        <Seccion titulo="Conceptos relacionados">
          <ul className="grid gap-3 sm:grid-cols-2">
            {conceptos.map((c) => (
              <li key={c.id}>
                <Link href={`/conceptos#${c.id}`} className="block h-full rounded-(--radius-panel) border-2 border-borde bg-linea p-4 hover:border-trazo/80">
                  <span className="titular block text-2xl leading-none">{c.titulo}</span>
                  <span className="mt-1 block text-sm text-grada-suave">{c.resumen}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Seccion>
      ) : null}
    </Pagina>
  );
}
