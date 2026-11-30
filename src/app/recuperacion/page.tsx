import type { Metadata } from "next";
import { VistaRecuperacion } from "@/vistas/Recuperacion";

export const metadata: Metadata = { title: "Recuperación" };

export default function Page() {
  return <VistaRecuperacion />;
}
