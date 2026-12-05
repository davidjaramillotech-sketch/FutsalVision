import type { Metadata } from "next";
import { VistaPruebaInicial } from "@/vistas/PruebaInicial";

export const metadata: Metadata = { title: "Prueba inicial" };

export default function Page() {
  return <VistaPruebaInicial />;
}
