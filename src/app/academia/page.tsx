import type { Metadata } from "next";
import { VistaAcademia } from "@/vistas/Academia";

export const metadata: Metadata = { title: "Academia" };

export default function Page() {
  return <VistaAcademia />;
}
