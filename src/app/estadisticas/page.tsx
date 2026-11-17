import type { Metadata } from "next";
import { VistaEstadisticas } from "@/vistas/Estadisticas";

export const metadata: Metadata = { title: "Estadísticas" };

export default function Page() {
  return <VistaEstadisticas />;
}
