import type { Metadata } from "next";
import { VistaEntrenar } from "@/vistas/Entrenar";

export const metadata: Metadata = { title: "Entrenar" };

export default function Page() {
  return <VistaEntrenar />;
}
