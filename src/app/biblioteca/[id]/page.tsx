import type { Metadata } from "next";
import { EJERCICIOS, ejercicioPorId } from "@/domain/ejercicios";
import { VistaEjercicio } from "@/vistas/Biblioteca";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return EJERCICIOS.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: ejercicioPorId(id)?.titulo ?? "Ejercicio no encontrado" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <VistaEjercicio id={id} />;
}
