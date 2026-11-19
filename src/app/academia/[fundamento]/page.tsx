import type { Metadata } from "next";
import { FUNDAMENTOS, esFundamento, infoFundamento } from "@/domain/fundamentos";
import { VistaFundamento } from "@/vistas/Academia";

type Props = { params: Promise<{ fundamento: string }> };

// Solo existen los nueve fundamentos: cualquier otra dirección es un 404 de verdad.
export const dynamicParams = false;

export function generateStaticParams() {
  return FUNDAMENTOS.map((f) => ({ fundamento: f.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { fundamento } = await params;
  return { title: esFundamento(fundamento) ? infoFundamento(fundamento).nombre : "Fundamento no encontrado" };
}

export default async function Page({ params }: Props) {
  const { fundamento } = await params;
  return <VistaFundamento id={fundamento} />;
}
