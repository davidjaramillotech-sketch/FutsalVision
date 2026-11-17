import type { Metadata } from "next";
import { VistaMas } from "@/vistas/Ajustes";

export const metadata: Metadata = { title: "Más" };

export default function Page() {
  return <VistaMas />;
}
