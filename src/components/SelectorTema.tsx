"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { TEMAS_COLOR, aplicarTema, type IdTema } from "@/lib/temas";

/**
 * Selector TEMPORAL de paleta, solo para revisión local (se monta únicamente con NEXT_PUBLIC_REVISION_TEMA=1).
 * Cambia `data-tema` en <html>; no toca ningún dato de la app.
 */

const EVENTO = "fv-tema";
const suscribir = (aviso: () => void) => {
  window.addEventListener(EVENTO, aviso);
  return () => window.removeEventListener(EVENTO, aviso);
};
const actual = (): IdTema => (document.documentElement.dataset.tema as IdTema | undefined) ?? "arena";

export function SelectorTema() {
  const tema = useSyncExternalStore(suscribir, actual, () => "arena" as IdTema);
  const [abierto, setAbierto] = useState(false);
  const id = useId();

  const elegir = (nuevo: IdTema) => {
    aplicarTema(nuevo);
    window.dispatchEvent(new Event(EVENTO));
  };

  return (
    <div data-revision-tema className="fixed right-3 bottom-20 z-40 lg:bottom-4">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((v) => !v)}
        className="flex min-h-11 items-center gap-2 rounded-full border-2 border-trazo bg-barra px-4 font-semibold text-grada shadow-lg"
      >
        Paleta: {TEMAS_COLOR.find((t) => t.id === tema)?.nombre}
      </button>
      <fieldset id={id} hidden={!abierto} className="mt-2 w-64 rounded-(--radius-panel) border-2 border-trazo bg-linea p-3 text-grada shadow-lg">
        <legend className="px-1 text-sm font-semibold">Solo para revisar colores</legend>
        <ul className="space-y-1">
          {TEMAS_COLOR.map((t) => (
            <li key={t.id}>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-(--radius-control) px-2 py-1.5 hover:bg-pista-clara">
                <input type="radio" name={`${id}-tema`} className="mt-1 size-5 accent-pista" checked={tema === t.id} onChange={() => elegir(t.id)} />
                <span>
                  <span className="block font-semibold">{t.nombre}</span>
                  <span className="block text-sm text-grada-suave">{t.resumen}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
    </div>
  );
}
