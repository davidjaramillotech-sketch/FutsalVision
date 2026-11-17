import type { Metadata } from "next";
import { VistaBiblioteca } from "@/vistas/Biblioteca";

export const metadata: Metadata = { title: "Biblioteca de ejercicios" };

export default function Page() {
  return <VistaBiblioteca />;
}
