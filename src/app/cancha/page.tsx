import type { Metadata } from "next";
import { VistaCancha } from "@/vistas/CanchaTactica";

export const metadata: Metadata = { title: "Cancha táctica" };

export default function Page() {
  return <VistaCancha />;
}
