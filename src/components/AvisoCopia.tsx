"use client";

import { useState } from "react";
import { sumarDias } from "@/domain/fechas";
import { TEXTO_AVISO_COPIA, motivoAviso, posponerAviso } from "@/domain/respaldo";
import { leerBorrador, useApp } from "@/lib/almacen";
import { actualizarRespaldo, useRespaldo } from "@/lib/respaldo";
import { Boton, EnlaceBoton } from "./ui";

/**
 * Recordatorio discreto de copia de seguridad. Solo se muestra en la pantalla de inicio, nunca durante un
 * entrenamiento (si hay una sesión en curso, no aparece) y se puede aplazar o desactivar en Ajustes.
 * No afirma que la copia esté en la nube: los datos están solo en este dispositivo.
 */
export function AvisoCopia() {
  const app = useApp();
  const respaldo = useRespaldo();
  const [hayEntrenamientoEnCurso] = useState(() => leerBorrador().estado === "ok");
  if (!app || !respaldo || hayEntrenamientoEnCurso) return null;
  if (!motivoAviso(respaldo, app.datos, app.hoy)) return null;
  return (
    <aside aria-label="Copia de seguridad" className="mt-8 rounded-(--radius-panel) border border-borde bg-pista-clara px-4 py-3">
      <p className="max-w-prose">{TEXTO_AVISO_COPIA}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <EnlaceBoton href="/ajustes#copias" variante="secundario">Crear una copia</EnlaceBoton>
        <Boton variante="secundario" onClick={() => actualizarRespaldo((c) => posponerAviso(c, sumarDias(app.hoy, 7)))}>
          Recordármelo en 7 días
        </Boton>
      </div>
    </aside>
  );
}
