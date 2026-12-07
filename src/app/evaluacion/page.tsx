import type { Metadata } from "next";
import { VistaEvaluacion } from "@/vistas/Evaluacion";

export const metadata: Metadata = { title: "Evaluación por módulos" };

export default function Page() {
  return <VistaEvaluacion />;
}
