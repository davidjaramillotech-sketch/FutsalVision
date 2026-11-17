import type { Metadata } from "next";
import { VistaAjustes } from "@/vistas/Ajustes";

export const metadata: Metadata = { title: "Ajustes" };

export default function Page() {
  return <VistaAjustes />;
}
