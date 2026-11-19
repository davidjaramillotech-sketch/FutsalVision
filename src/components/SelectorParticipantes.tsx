"use client";

import { MAX_PARTICIPANTES, MAX_PORTEROS, describirReparto, repartoSeguro } from "@/domain/participantes";
import type { Participantes } from "@/domain/types";
import { Contador } from "./ui";

/** Cuántas personas entrenan hoy y cuántas de ellas son porteros. */
export function SelectorParticipantes({
  valor,
  onChange,
}: {
  valor: Participantes;
  onChange: (valor: Participantes) => void;
}) {
  const reparto = repartoSeguro(valor);
  return (
    <div>
      <div className="flex flex-wrap gap-x-4 gap-y-4 sm:gap-x-8">
        <Contador
          etiqueta="Personas (contigo)"
          valor={reparto.total}
          min={1}
          max={MAX_PARTICIPANTES}
          singular="persona"
          plural="personas"
          onChange={(total) => onChange({ total, porteros: Math.min(reparto.porteros, total) })}
        />
        <Contador
          etiqueta="De ellas, porteros"
          valor={reparto.porteros}
          min={0}
          max={Math.min(reparto.total, MAX_PORTEROS)}
          singular="portero"
          plural="porteros"
          onChange={(porteros) => onChange({ total: reparto.total, porteros })}
        />
      </div>
      <p aria-live="polite" className="mt-3 font-semibold">
        Hoy entrenáis: {describirReparto(reparto)}.
      </p>
    </div>
  );
}
