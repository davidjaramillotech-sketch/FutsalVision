import type { Metadata } from "next";
import { VistaConceptos } from "@/vistas/Conceptos";

export const metadata: Metadata = { title: "Conceptos de fútbol sala" };

export default function Page() {
  return <VistaConceptos />;
}
