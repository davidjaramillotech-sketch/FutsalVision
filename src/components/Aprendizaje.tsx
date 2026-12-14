import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Ficha de aprendizaje: patrón reutilizable para conceptos y futuras microlecciones.
 * Huecos: etiqueta (tipo o nivel), resumen, cuerpo, demostración y relaciones (ejercicios, táctica).
 * Las preguntas o ayudas futuras irían en `pie`. No simula ningún tutor: solo muestra contenido existente.
 */
export function FichaAprendizaje({
  id,
  etiqueta,
  titulo,
  resumen,
  children,
  demostracion,
  relacionados = [],
  aprender = [],
  pie,
  ancha = false,
}: {
  id: string;
  etiqueta: string;
  titulo: string;
  resumen: string;
  children?: ReactNode;
  demostracion?: ReactNode;
  relacionados?: { href: string; texto: string }[];
  /** Lote 111: lecciones donde se aprende (se muestran antes de «Para practicarlo»). */
  aprender?: { href: string; texto: string }[];
  pie?: ReactNode;
  /** Ocupa toda la fila (por ejemplo, si lleva una jugada sobre la cancha). */
  ancha?: boolean;
}) {
  const idTitulo = `${id}-titulo`;
  return (
    <article
      id={id}
      aria-labelledby={idTitulo}
      className={`scroll-mt-4 flex flex-col overflow-hidden rounded-(--radius-panel) border-2 border-borde bg-linea ${ancha ? "sm:col-span-2" : ""}`}
    >
      <header className="motivo-cancha bg-pista-oscura px-4 py-3 text-blanco sm:px-5">
        <p className="text-sm font-semibold text-destaque">{etiqueta}</p>
        <h3 id={idTitulo} className="titular text-3xl leading-none">
          {titulo}
        </h3>
      </header>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
      <p className="max-w-prose text-lg font-semibold">{resumen}</p>
      {children ? <div className="max-w-prose text-grada-suave">{children}</div> : null}
      {demostracion}
      {aprender.length > 0 ? <Enlaces titulo="Para aprenderlo" enlaces={aprender} /> : null}
      {relacionados.length > 0 ? <Enlaces titulo="Para practicarlo" enlaces={relacionados} /> : null}
      {pie ? <div className="mt-auto border-t border-borde pt-3">{pie}</div> : null}
      </div>
    </article>
  );
}

function Enlaces({ titulo, enlaces }: { titulo: string; enlaces: { href: string; texto: string }[] }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-grada-suave">{titulo}</p>
      <ul className="flex flex-wrap gap-2">
        {enlaces.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-borde-control px-4 font-semibold hover:border-trazo">
              {r.texto}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
