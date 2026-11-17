import { EnlaceBoton, EstadoVacio, Pagina } from "@/components/ui";

export default function NotFound() {
  return (
    <Pagina titulo="Página no encontrada">
      <EstadoVacio titulo="Aquí no hay nada" accion={<EnlaceBoton href="/">Ir al inicio</EnlaceBoton>}>
        La dirección no corresponde a ninguna pantalla de Futsal Vision.
      </EstadoVacio>
    </Pagina>
  );
}
