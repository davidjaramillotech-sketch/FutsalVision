import type { Metadata } from "next";
import { VistaEntrenadorIA } from "@/vistas/EntrenadorIA";

export const metadata: Metadata = { title: "Pregunta al entrenador" };

export default function Page() {
  return <VistaEntrenadorIA />;
}
