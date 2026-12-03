"use client";

import Link from "next/link";
import { progresoDe } from "@/domain/aprendizaje";
import { prerrequisitosDe } from "@/domain/lecciones";
import { useApp } from "@/lib/almacen";

/** «Antes conviene ver»: orienta el orden de estudio sin bloquear nada. */
export function Prerrequisitos({ id }: { id: string }) {
  const app = useApp();
  const previas = prerrequisitosDe(id);
  if (previas.length === 0) return null;

  return (
    <nav aria-label="Antes conviene ver" className="mt-4 max-w-prose">
      <p className="font-semibold">Antes conviene ver</p>
      <ul className="list-disc pl-5">
        {previas.map((l) => (
          <li key={l.id}>
            <Link href={`/lecciones/${l.id}`} className="inline-flex min-h-11 items-center text-enlace underline underline-offset-4">
              {l.titulo}
            </Link>
            {app && progresoDe(app.datos.aprendizaje, l.id) ? <span className="ml-2 text-sm text-grada-suave">· ya la has respondido</span> : null}
          </li>
        ))}
      </ul>
    </nav>
  );
}
