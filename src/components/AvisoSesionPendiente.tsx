"use client";

import { useState } from "react";
import { fechaLarga } from "@/domain/fechas";
import { leerBorrador } from "@/lib/almacen";
import { EnlaceBoton } from "./ui";

/**
 * Aviso en Inicio de una sesión empezada y sin terminar (en esta pestaña, en otra o traída por una
 * restauración). Lee el borrador una vez al montar; la decisión de continuarla o descartarla se toma
 * en Entrenar, que es donde se protege de sobrescrituras.
 */
export function AvisoSesionPendiente() {
  const [lectura] = useState(() => leerBorrador());
  if (lectura.estado !== "ok") return null;
  const b = lectura.borrador;
  const totales = b.items.reduce((t, i) => t + i.series.length, 0);
  const hechas = b.items.reduce((t, i) => t + i.series.filter((s) => s.hecho).length, 0);
  return (
    <section aria-labelledby="aviso-pendiente" className="mb-5 rounded-(--radius-panel) border-2 border-peto-oscuro bg-aviso-clara p-4">
      <h2 id="aviso-pendiente" className="titular text-2xl">
        Tienes una sesión sin terminar
      </h2>
      <p className="mt-1 max-w-prose">
        Empezada el {fechaLarga(b.fecha)}: <span className="cifra">{hechas}</span> de <span className="cifra">{totales}</span> series hechas.
        {b.etapa === "terminar" ? " Solo falta anotar el esfuerzo y guardarla." : " Al continuar, el cronómetro sigue en pausa hasta que lo reanudes."}
      </p>
      <div className="mt-3">
        <EnlaceBoton href="/entrenar" variante="accion">
          Continuar la sesión
        </EnlaceBoton>
      </div>
    </section>
  );
}
