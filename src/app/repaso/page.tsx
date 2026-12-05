import type { Metadata } from "next";
import { VistaRepaso } from "@/vistas/Repaso";

export const metadata: Metadata = { title: "Repaso con tarjetas" };

export default function Page() {
  return <VistaRepaso />;
}
