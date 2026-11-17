import type { Metadata } from "next";
import { VistaPerfil } from "@/vistas/Perfil";

export const metadata: Metadata = { title: "Perfil deportivo" };

export default function Page() {
  return <VistaPerfil />;
}
