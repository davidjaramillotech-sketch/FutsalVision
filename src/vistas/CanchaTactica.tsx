"use client";

import { useState } from "react";
import { ReproductorEscena } from "@/components/ReproductorEscena";
import { SelectorParticipantes } from "@/components/SelectorParticipantes";
import { Cargando, Grupo, Marca, Pagina, Panel, Seccion } from "@/components/ui";
import { escenasPara } from "@/domain/escenas";
import { repartoSeguro } from "@/domain/participantes";
import type { Participantes } from "@/domain/types";
import { useApp } from "@/lib/almacen";

export function VistaCancha() {
  const app = useApp();
  if (!app) return <Cargando />;
  return <Pizarra habituales={app.datos.perfil?.participantesHabituales ?? { total: 4, porteros: 1 }} />;
}

function Pizarra({ habituales }: { habituales: Participantes }) {
  const [participantes, setParticipantes] = useState<Participantes>(habituales);
  const [elegida, setElegida] = useState<string | null>(null);

  const reparto = repartoSeguro(participantes);
  const escenas = escenasPara(reparto);
  // Si la jugada elegida deja de ser posible al cambiar de gente, se pasa a la primera que sí lo es.
  const escena = escenas.find((e) => e.id === elegida) ?? escenas[0];

  return (
    <Pagina
      titulo="Cancha táctica"
      ancho="amplio"
      cabecera="pista"
      entrada="Elige cuántos sois y verás solo las jugadas que podéis hacer. Cada ficha de la cancha es una persona real."
    >
      <Panel className="space-y-5">
        <SelectorParticipantes valor={participantes} onChange={setParticipantes} />
        <Grupo leyenda="Jugada">
          {escenas.map((e) => (
            <Marca key={e.id} tipo="radio" name="escena" checked={escena?.id === e.id} onChange={() => setElegida(e.id)}>
              {e.titulo}
            </Marca>
          ))}
        </Grupo>
      </Panel>

      {escena ? (
        <Seccion titulo={escena.titulo}>
          <p className="mb-4 max-w-prose text-grada-suave">{escena.descripcion}</p>
          <ReproductorEscena key={escena.id} escena={escena} />
        </Seccion>
      ) : null}
    </Pagina>
  );
}
