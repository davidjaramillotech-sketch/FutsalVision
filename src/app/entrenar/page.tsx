import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/ui";
import { VistaEntrenar } from "@/vistas/Entrenar";

export const metadata: Metadata = { title: "Entrenar" };

export default function Page() {
  // Entrenar lee `?area=` con useSearchParams: en una página prerenderizada necesita un límite de
  // Suspense (ver node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md).
  // El contenido depende de los datos locales del navegador, así que antes también mostraba «Cargando».
  return (
    <Suspense fallback={<Cargando />}>
      <VistaEntrenar />
    </Suspense>
  );
}
