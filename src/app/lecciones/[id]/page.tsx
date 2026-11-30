import type { Metadata } from "next";
import { LECCIONES, leccionPorId } from "@/domain/lecciones";
import { VistaLeccion } from "@/vistas/Leccion";

type Props = { params: Promise<{ id: string }> };

// Solo existen las lecciones escritas: cualquier otra dirección es un 404 de verdad.
export const dynamicParams = false;

export function generateStaticParams() {
  return LECCIONES.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: leccionPorId(id)?.titulo ?? "Lección no encontrada" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <VistaLeccion id={id} />;
}
