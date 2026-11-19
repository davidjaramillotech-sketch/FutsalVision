import Link from "next/link";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { demoPorId } from "@/domain/catalogo-demos";
import { minutosEstimados } from "@/domain/ejercicios";
import {
  GRUPOS_FUNDAMENTO, NOMBRE_MODALIDAD, infoFundamento, minimoPersonas, modalidad, requierePortero,
  type GrupoFundamento, type IdFundamento,
} from "@/domain/fundamentos";
import type { Ejercicio, Nivel } from "@/domain/types";
import {
  IconoControl, IconoDefensa, IconoFisico, IconoJuego, IconoPase, IconoPortero, IconoRegate, IconoTactica, IconoTiro,
} from "./Iconos";

/**
 * Piezas visuales deportivas compartidas (rediseño Arena + Performance Pro). Solo presentación: leen los
 * datos existentes y nunca los cambian.
 */

const ICONO_FUNDAMENTO: Record<IdFundamento, ComponentType<SVGProps<SVGSVGElement>>> = {
  control: IconoControl, pase: IconoPase, regate: IconoRegate, tiro: IconoTiro, defensa: IconoDefensa,
  tactica: IconoTactica, juego: IconoJuego, portero: IconoPortero, fisico: IconoFisico,
};

export function IconoFundamento({ id, className = "" }: { id: IdFundamento; className?: string }) {
  const Icono = ICONO_FUNDAMENTO[id];
  return <Icono className={className} />;
}

const NOMBRE_GRUPO: Record<GrupoFundamento, string> = Object.fromEntries(GRUPOS_FUNDAMENTO.map((g) => [g.id, g.nombre])) as Record<GrupoFundamento, string>;

/** Ficha del grupo: círculo amarillo (con balón), blanco (sin balón y en equipo) o cuadrado naranja (específico). Decorativa. */
export function FichaGrupo({ grupo }: { grupo: GrupoFundamento }) {
  return <span aria-hidden="true" className="ficha-grupo" data-grupo={grupo} />;
}

export function EtiquetaGrupo({ grupo }: { grupo: GrupoFundamento }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold text-grada-suave">
      <FichaGrupo grupo={grupo} />
      {NOMBRE_GRUPO[grupo]}
    </span>
  );
}

/** Tarjeta de fundamento para Academia, Inicio y Entrenar. `posibles`: cuántos se pueden hacer hoy (si se sabe). */
export function TarjetaFundamento({
  id,
  total,
  posibles,
  href,
  actual = false,
}: {
  id: IdFundamento;
  total: number;
  posibles?: number;
  href: string;
  actual?: boolean;
}) {
  const f = infoFundamento(id);
  return (
    <Link
      href={href}
      aria-current={actual ? "true" : undefined}
      className={`group flex min-h-28 flex-col justify-between gap-3 rounded-(--radius-panel) border-2 p-4 ${
        actual ? "border-accion bg-pista-clara" : "border-borde bg-linea hover:border-blanco/80"
      }`}
    >
      <span className="flex items-start justify-between gap-3">
        <IconoFundamento id={id} className="size-9 text-enlace" />
        <FichaGrupo grupo={f.grupo} />
      </span>
      <span>
        <span className="titular block text-2xl leading-none">{f.nombre}</span>
        <span className="mt-1 block text-sm text-grada-suave">
          {posibles === undefined ? (
            <>
              <span className="cifra text-base text-grada">{total}</span> {total === 1 ? "ejercicio" : "ejercicios"}
            </>
          ) : posibles === 0 ? (
            <>Ninguno con quién entrenas hoy · {total} en total</>
          ) : (
            <>
              <span className="cifra text-base text-grada">{posibles}</span> posibles hoy · {total} en total
            </>
          )}
          {id === "defensa" ? <span className="mt-1 block font-semibold text-peto">Pocos ejercicios todavía</span> : null}
        </span>
      </span>
    </Link>
  );
}

const NIVEL: Record<Nivel, string> = { iniciacion: "Iniciación", intermedio: "Intermedio", avanzado: "Avanzado" };

/** Qué ayuda visual tiene un ejercicio, sin presentarla nunca como vídeo. */
export function ayudaVisual(e: Pick<Ejercicio, "multimedia">): string | null {
  if (e.multimedia.escenaId) return "Jugada animada";
  const d = e.multimedia.demos?.[0] ? demoPorId(e.multimedia.demos[0]) : undefined;
  if (!d) return null;
  return d.tipo === "esquema" ? "Esquema animado" : "Ilustración del gesto";
}

/** Fichas de la pizarra que dicen con quién se hace (decorativas: el texto va al lado). */
export function FichasPersonas({ personas, portero }: { personas: number; portero: boolean }) {
  const campo = Math.max(0, portero ? personas - 1 : personas);
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-0.5">
      {Array.from({ length: Math.min(campo, 4) }, (_, i) => (
        <span key={i} className="size-3 rounded-full bg-peto shadow-[0_0_0_1.5px_var(--color-noche)]" />
      ))}
      {portero ? <span className="size-3 rounded-[2px] bg-portero shadow-[0_0_0_1.5px_var(--color-blanco)]" /> : null}
    </span>
  );
}

export function Modalidad({ ejercicio }: { ejercicio: Pick<Ejercicio, "participantes"> }) {
  const n = minimoPersonas(ejercicio);
  const portero = requierePortero(ejercicio);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <FichasPersonas personas={n} portero={portero} />
      <span className="font-semibold">{NOMBRE_MODALIDAD[modalidad(ejercicio)]}</span>
      <span className="text-grada-suave">
        {n === 1 ? "desde 1 persona" : `desde ${n} personas`}
      </span>
      {portero ? <span className="rounded-full border border-portero px-2 text-sm font-semibold text-grada">Con portero</span> : null}
    </span>
  );
}

/** Tarjeta de ejercicio: nombre, con quién, nivel, duración y ayuda visual. Una sola por ejercicio en cada lista. */
export function TarjetaEjercicio({ ejercicio, pie }: { ejercicio: Ejercicio; pie?: ReactNode }) {
  const ayuda = ayudaVisual(ejercicio);
  return (
    <Link
      href={`/biblioteca/${ejercicio.id}`}
      className="flex h-full flex-col gap-1.5 rounded-(--radius-panel) border-2 border-borde bg-linea p-3 hover:border-blanco/80 sm:gap-2 sm:p-4"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="titular text-xl leading-tight sm:text-2xl">{ejercicio.titulo}</span>
        <span className="shrink-0 rounded-(--radius-control) bg-pared px-2 py-0.5 text-center">
          <span className="cifra block text-xl text-enlace sm:text-2xl">{minutosEstimados(ejercicio)}</span>
          <span className="block text-xs text-grada-suave">min</span>
        </span>
      </span>
      <span className="text-sm">
        <Modalidad ejercicio={ejercicio} />
      </span>
      <span className="mt-auto flex flex-wrap gap-x-3 gap-y-1 text-sm text-grada-suave">
        <span>{NIVEL[ejercicio.nivel]}</span>
        {ayuda ? <span>{ayuda}</span> : null}
        {pie}
      </span>
    </Link>
  );
}
