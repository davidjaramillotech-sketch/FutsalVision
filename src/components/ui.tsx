"use client";

import Link from "next/link";
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { ETIQUETA_EVIDENCIA, FUENTES } from "@/domain/fuentes";
import type { NivelEvidencia } from "@/domain/types";
import { IconoMenos, IconoSumar } from "./Iconos";

type Variante = "primario" | "accion" | "secundario" | "peligro" | "discreto";

const BASE_BOTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-(--radius-control) px-4 py-2 text-base font-semibold disabled:cursor-not-allowed";

const VARIANTES: Record<Variante, string> = {
  primario: "bg-pista text-blanco hover:bg-pista-oscura disabled:opacity-50",
  // Desactivado, la acción principal se ve como un contorno con texto legible (antes, verde al 50 % sin texto visible).
  accion:
    "bg-accion text-sobre-accion hover:bg-accion-hover disabled:border-[1.5px] disabled:border-borde-control disabled:bg-transparent disabled:text-grada-suave disabled:hover:bg-transparent",
  secundario: "border-[1.5px] border-borde-control bg-linea text-grada hover:bg-pista-clara disabled:opacity-50",
  peligro: "border-[1.5px] border-alerta bg-linea text-alerta hover:bg-alerta-clara disabled:opacity-50",
  discreto: "text-enlace underline underline-offset-4 hover:bg-pista-clara disabled:opacity-50",
};

export function clasesBoton(variante: Variante = "primario", extra = "") {
  return `${BASE_BOTON} ${VARIANTES[variante]} ${extra}`;
}

export function Boton({
  variante = "primario",
  className = "",
  type = "button",
  ...props
}: ComponentProps<"button"> & { variante?: Variante }) {
  return <button type={type} className={clasesBoton(variante, className)} {...props} />;
}

export function EnlaceBoton({
  variante = "primario",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={clasesBoton(variante, className)} {...props} />;
}

/** Página estándar. `ancho="amplio"` para pantallas con rejillas (Academia, Biblioteca, Inicio). */
export function Pagina({
  titulo,
  entrada,
  ancho = "normal",
  cabecera = "simple",
  children,
}: {
  titulo: string;
  entrada?: ReactNode;
  ancho?: "normal" | "amplio";
  /** `pista`: el mismo título y la misma entrada dentro de un panel de pista (Academia, Cancha y Conceptos). */
  cabecera?: "simple" | "pista";
  children: ReactNode;
}) {
  const pista = cabecera === "pista";
  return (
    <div className={`mx-auto w-full ${ancho === "amplio" ? "max-w-6xl" : "max-w-4xl"} px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-10`}>
      <header className={pista ? "panel-pista motivo-cancha mb-6" : "mb-6"}>
        <h1 className="titular text-4xl sm:text-6xl">{titulo}</h1>
        {entrada ? <p className={`mt-2 max-w-prose ${pista ? "text-blanco/90" : "text-grada-suave"}`}>{entrada}</p> : null}
      </header>
      {children}
    </div>
  );
}

export function Seccion({
  titulo,
  accion,
  children,
  className = "",
  ancla,
}: {
  titulo: string;
  accion?: ReactNode;
  children: ReactNode;
  className?: string;
  /** `id` de la sección, para enlazarla (por ejemplo `/ajustes#copias`). */
  ancla?: string;
}) {
  const id = useId();
  return (
    <section id={ancla} aria-labelledby={id} className={`mt-8 scroll-mt-4 first:mt-0 ${className}`}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b-2 border-trazo/70 pb-2">
        <h2 id={id} className="titular text-3xl">
          {titulo}
        </h2>
        {accion}
      </div>
      {children}
    </section>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-(--radius-panel) border border-borde bg-linea p-4 sm:p-5 ${className}`}>{children}</div>;
}

type TonoAviso = "info" | "atencion" | "error" | "ok";

const TONOS: Record<TonoAviso, string> = {
  info: "border-pista bg-pista-clara",
  atencion: "border-peto-oscuro bg-aviso-clara",
  error: "border-alerta bg-alerta-clara",
  ok: "border-ok bg-ok-clara",
};

/** `fijo`: texto permanente de la página (sin rol de estado, para que no se anuncie como un mensaje nuevo). */
export function Aviso({ tono = "info", titulo, fijo = false, children }: { tono?: TonoAviso; titulo?: string; fijo?: boolean; children: ReactNode }) {
  return (
    <div
      role={fijo ? undefined : tono === "error" ? "alert" : "status"}
      className={`rounded-(--radius-control) border-l-4 px-4 py-3 text-grada ${TONOS[tono]}`}
    >
      {titulo ? <p className="font-semibold">{titulo}</p> : null}
      <div className="max-w-prose">{children}</div>
    </div>
  );
}

export function EstadoVacio({ titulo, children, accion }: { titulo: string; children: ReactNode; accion?: ReactNode }) {
  return (
    <div className="rounded-(--radius-panel) border-2 border-dashed border-borde-control bg-linea px-5 py-8 text-center">
      <p className="titular text-2xl">{titulo}</p>
      <p className="mx-auto mt-2 max-w-prose text-grada-suave">{children}</p>
      {accion ? <div className="mt-5 flex flex-wrap justify-center gap-3">{accion}</div> : null}
    </div>
  );
}

export function Cargando({ texto = "Cargando tus datos" }: { texto?: string }) {
  return (
    <div role="status" aria-live="polite" className="mx-auto w-full max-w-4xl px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10">
      <span className="sr-only">{texto}</span>
      <div aria-hidden="true" className="pulso space-y-4">
        <div className="h-10 w-2/3 rounded bg-borde" />
        <div className="h-5 w-1/2 rounded bg-borde" />
        <div className="h-40 rounded-(--radius-panel) bg-borde" />
        <div className="h-24 rounded-(--radius-panel) bg-borde" />
      </div>
    </div>
  );
}

export function Campo({
  etiqueta,
  ayuda,
  error,
  children,
}: {
  etiqueta: string;
  ayuda?: string;
  error?: string;
  /** Recibe los atributos que enlazan el control con su etiqueta, ayuda y error. */
  children: (attrs: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}) {
  const id = useId();
  const descrito = [ayuda ? `${id}-ayuda` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {etiqueta}
      </label>
      {children({ id, "aria-describedby": descrito, "aria-invalid": error ? true : undefined })}
      {ayuda ? (
        <p id={`${id}-ayuda`} className="mt-1 text-sm text-grada-suave">
          {ayuda}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-alerta">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const CHIP =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] border-borde-control bg-linea px-4 text-base peer-checked:border-pista peer-checked:bg-pista peer-checked:font-semibold peer-checked:text-blanco peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foco peer-focus-visible:shadow-[0_0_0_2px_var(--color-foco-gap)]";

export function Grupo({ leyenda, ayuda, error, children }: { leyenda: string; ayuda?: string; error?: string; children: ReactNode }) {
  const id = useId();
  return (
    <fieldset aria-describedby={error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined}>
      <legend className="mb-1 font-semibold">{leyenda}</legend>
      {ayuda ? (
        <p id={`${id}-ayuda`} className="mb-2 text-sm text-grada-suave">
          {ayuda}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm font-semibold text-alerta">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function Marca({
  tipo,
  name,
  checked,
  onChange,
  children,
}: {
  tipo: "checkbox" | "radio";
  name: string;
  checked: boolean;
  onChange: (marcado: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="relative">
      <input
        type={tipo}
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span className={CHIP}>{children}</span>
    </label>
  );
}

export function Contador({
  etiqueta,
  valor,
  min,
  max,
  onChange,
  singular,
  plural,
}: {
  etiqueta: string;
  valor: number;
  min: number;
  max: number;
  onChange: (valor: number) => void;
  singular: string;
  plural: string;
}) {
  const id = useId();
  const boton =
    "inline-flex size-11 items-center justify-center rounded-(--radius-control) border-[1.5px] border-borde-control bg-linea text-grada hover:bg-pista-clara disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="mb-1 font-semibold">
        {etiqueta}
      </p>
      <div className="flex items-center gap-2">
        <button type="button" className={boton} disabled={valor <= min} onClick={() => onChange(valor - 1)}>
          <IconoMenos />
          <span className="sr-only">Quitar {singular}</span>
        </button>
        <output aria-live="polite" className="cifra min-w-12 text-center text-4xl">
          {valor}
          <span className="sr-only"> {valor === 1 ? singular : plural}</span>
        </output>
        <button type="button" className={boton} disabled={valor >= max} onClick={() => onChange(valor + 1)}>
          <IconoSumar />
          <span className="sr-only">Añadir {singular}</span>
        </button>
      </div>
    </div>
  );
}

export function Evidencia({
  nivel,
  fuentes,
  sinFuente = "Ejercicio habitual de entrenamiento, sin una fuente publicada concreta.",
}: {
  nivel: NivelEvidencia;
  fuentes: string[];
  /** Qué decir cuando no hay fuente (por defecto, el texto de un ejercicio). */
  sinFuente?: string;
}) {
  return (
    <p className="text-sm text-grada-suave">
      <span className="font-semibold text-grada">{ETIQUETA_EVIDENCIA[nivel]}.</span>{" "}
      {fuentes.length > 0 ? (
        <>
          {fuentes.length === 1 ? "Fuente" : "Fuentes"}:{" "}
          {fuentes.map((f, i) => (
            <span key={f}>
              {i > 0 ? ", " : ""}
              <Link href={`/conceptos#fuente-${f}`} className="underline underline-offset-2">
                {FUENTES[f]?.titulo ?? f}
              </Link>
            </span>
          ))}
          .
        </>
      ) : (
        sinFuente
      )}
    </p>
  );
}

export function Dato({ valor, etiqueta }: { valor: ReactNode; etiqueta: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1 text-sm text-grada-suave">{etiqueta}</dt>
      <dd className="cifra text-4xl">{valor}</dd>
    </div>
  );
}

export function Confirmar({
  abierto,
  titulo,
  children,
  confirmar,
  onConfirmar,
  onCancelar,
  variante = "peligro",
}: {
  abierto: boolean;
  titulo: string;
  children: ReactNode;
  confirmar: string;
  onConfirmar: () => void;
  onCancelar: () => void;
  /** «peligro» (rojo) para acciones destructivas; «accion» para las demás. */
  variante?: "peligro" | "accion";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onCancelar}
      className="m-auto max-h-[90dvh] w-[min(92vw,28rem)] overflow-y-auto rounded-(--radius-panel) bg-linea p-5 text-grada"
    >
      <h2 id={id} className="titular text-2xl">
        {titulo}
      </h2>
      <div className="mt-2 text-grada-suave">{children}</div>
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <Boton variante="secundario" onClick={onCancelar}>
          Cancelar
        </Boton>
        <Boton variante={variante} onClick={onConfirmar}>
          {confirmar}
        </Boton>
      </div>
    </dialog>
  );
}
