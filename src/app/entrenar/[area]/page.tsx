import type { Metadata } from "next";
import { AREAS, esArea, infoArea } from "@/domain/taxonomia";
import { VistaArea } from "@/vistas/Areas";

type Props = { params: Promise<{ area: string }> };

// Solo existen las cinco áreas: cualquier otra dirección es un 404 de verdad.
export const dynamicParams = false;

export function generateStaticParams() {
  return AREAS.map((a) => ({ area: a.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  return { title: esArea(area) ? infoArea(area).nombre : "Área no encontrada" };
}

export default async function Page({ params }: Props) {
  const { area } = await params;
  return <VistaArea area={area} />;
}
