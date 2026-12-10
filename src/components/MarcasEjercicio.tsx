"use client";

import { useEffect } from "react";
import { Boton } from "@/components/ui";
import { alternarFavorito, anotarVisto, esFavorito, ultimaRealizacion } from "@/domain/biblioteca-personal";
import { fechaLarga } from "@/domain/fechas";
import { actualizar, useApp } from "@/lib/almacen";

/**
 * Favorito, última vez que se hizo y anotación de «visto» en la ficha (lote 101). «Hecho» sale de las sesiones
 * registradas; abrir la ficha solo cuenta como visto. Anotar el visto no escribe si ya era el más reciente de hoy.
 */
export function MarcasEjercicio({ ejercicioId }: { ejercicioId: string }) {
  const app = useApp();
  const hoy = app?.hoy;
  const datos = app?.datos;
  useEffect(() => {
    // `anotarVisto` devuelve el mismo objeto si no hay nada que anotar: entonces no se escribe nada (recargas,
    // volver a la ficha u otra pestaña que ya lo anotó).
    if (!hoy || !datos || anotarVisto(datos, ejercicioId, hoy) === datos) return;
    actualizar((d) => anotarVisto(d, ejercicioId, hoy));
  }, [ejercicioId, hoy, datos]);
  if (!app) return null;
  const favorito = esFavorito(app.datos, ejercicioId);
  const hecho = ultimaRealizacion(app.datos.registros, ejercicioId);
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2" data-marcas-ejercicio>
      <Boton variante="secundario" aria-pressed={favorito} onClick={() => actualizar((d) => alternarFavorito(d, ejercicioId, app.hoy))}>
        <span aria-hidden="true">{favorito ? "★" : "☆"}</span> {favorito ? "En favoritos" : "Añadir a favoritos"}
      </Boton>
      <p className="text-sm" data-ultima-vez>
        {hecho
          ? `Lo has hecho en ${hecho.veces === 1 ? "1 sesión" : `${hecho.veces} sesiones`}; la última, el ${fechaLarga(hecho.fecha)}.`
          : "Todavía no lo has hecho en ninguna sesión registrada."}
      </p>
    </div>
  );
}
