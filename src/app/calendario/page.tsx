import type { Metadata } from "next";
import { VistaCalendario } from "@/vistas/Calendario";

export const metadata: Metadata = { title: "Calendario" };

export default function Page() {
  return <VistaCalendario />;
}
