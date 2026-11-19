import type { Metadata } from "next";
import { SESIONES_MENTE, sesionMentePorId } from "@/domain/mente";
import { VistaSesionMente } from "@/vistas/Mente";

type Props = { params: Promise<{ id: string }> };

// Solo existen las sesiones del catálogo: cualquier otra dirección es un 404 de verdad.
export const dynamicParams = false;

export function generateStaticParams() {
  return SESIONES_MENTE.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: sesionMentePorId(id)?.titulo ?? "Sesión no encontrada" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <VistaSesionMente id={id} />;
}
