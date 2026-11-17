"use client";

import { Boton, EstadoVacio, Pagina } from "@/components/ui";

export default function ErrorDePagina({ reset }: { error: Error; reset: () => void }) {
  return (
    <Pagina titulo="Algo ha fallado">
      <EstadoVacio titulo="No se ha podido mostrar esta pantalla" accion={<Boton onClick={reset}>Volver a intentarlo</Boton>}>
        Tus datos guardados no se han tocado. Si vuelve a pasar, descarga una copia desde Ajustes.
      </EstadoVacio>
    </Pagina>
  );
}
