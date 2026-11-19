import type { Metadata } from "next";
import { VistaMente } from "@/vistas/Mente";

export const metadata: Metadata = { title: "Mente y Flow" };

export default function Page() {
  return <VistaMente />;
}
