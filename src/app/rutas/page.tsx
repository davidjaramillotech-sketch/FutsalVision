import type { Metadata } from "next";
import { VistaRutas } from "@/vistas/Rutas";

export const metadata: Metadata = { title: "Rutas de aprendizaje" };

export default function Page() {
  return <VistaRutas />;
}
