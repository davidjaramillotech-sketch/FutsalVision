import type { Metadata } from "next";
import { VistaLecciones } from "@/vistas/Lecciones";

export const metadata: Metadata = { title: "Lecciones" };

export default function Page() {
  return <VistaLecciones />;
}
