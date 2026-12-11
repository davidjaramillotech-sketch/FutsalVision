import type { Metadata } from "next";
import { VistaVideoteca } from "@/vistas/Videoteca";

export const metadata: Metadata = { title: "Videoteca" };

export default function Page() {
  return <VistaVideoteca />;
}
