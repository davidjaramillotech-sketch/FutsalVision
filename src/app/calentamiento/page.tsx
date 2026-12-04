import type { Metadata } from "next";
import { VistaCalentamiento } from "@/vistas/Calentamiento";

export const metadata: Metadata = { title: "Calentamiento" };

export default function Page() {
  return <VistaCalentamiento />;
}
