import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/ui";
import { VistaVideoteca } from "@/vistas/Videoteca";

export const metadata: Metadata = { title: "Videoteca" };

export default function Page() {
  // La videoteca lee `?q=` con useSearchParams: en una página prerenderizada necesita un límite de Suspense
  // (ver node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md), como la cancha.
  return (
    <Suspense fallback={<Cargando />}>
      <VistaVideoteca />
    </Suspense>
  );
}
