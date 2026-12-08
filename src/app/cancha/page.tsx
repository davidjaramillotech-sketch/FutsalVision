import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/ui";
import { VistaCancha } from "@/vistas/CanchaTactica";

export const metadata: Metadata = { title: "Cancha táctica" };

export default function Page() {
  // La cancha lee `?jugada=` y `?situacion=` con useSearchParams: en una página prerenderizada necesita un límite
  // de Suspense (ver node_modules/next/dist/docs/01-app/03-api-reference/04-functions/use-search-params.md).
  return (
    <Suspense fallback={<Cargando />}>
      <VistaCancha />
    </Suspense>
  );
}
