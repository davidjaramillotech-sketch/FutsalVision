"use client";

import Link from "next/link";
import { useState } from "react";
import { SenalesAlarma } from "@/components/SenalesAlarma";
import { Aviso, Cargando, Grupo, Marca, Pagina, Panel, Seccion } from "@/components/ui";
import { DURACIONES_CALENTAMIENTO, rutinaCalentamiento, type DuracionCalentamiento } from "@/domain/calentamiento";
import { consejoPorSenales } from "@/domain/recuperacion";
import { NOMBRE_ZONA } from "@/domain/sesion";
import type { Material, Nivel, Posicion, Zona } from "@/domain/types";
import { useApp } from "@/lib/almacen";

const ENLACE = "font-semibold text-enlace underline underline-offset-4";

export function VistaCalentamiento() {
  const app = useApp();
  if (!app) return <Cargando />;
  const perfil = app.datos.perfil;
  return (
    <Rutina
      posicion={perfil?.posicion ?? "ala"}
      nivel={perfil?.nivel ?? "iniciacion"}
      molestias={perfil?.molestias ?? []}
      material={perfil?.material ?? ["balon"]}
      conPerfil={Boolean(perfil)}
    />
  );
}

interface Props {
  posicion: Posicion;
  nivel: Nivel;
  molestias: Zona[];
  material: Material[];
  conPerfil: boolean;
}

function Rutina({ posicion, nivel, molestias, material, conPerfil }: Props) {
  const [minutos, setMinutos] = useState<DuracionCalentamiento>(10);
  const [portero, setPortero] = useState(posicion === "portero");
  const [senales, setSenales] = useState<string[]>([]);
  const parar = consejoPorSenales(senales);
  const rutina = rutinaCalentamiento({
    minutos,
    posicion: portero ? "portero" : posicion === "portero" ? "ala" : posicion,
    nivel,
    material,
    molestias,
  });

  return (
    <Pagina titulo="Calentamiento" ancho="amplio" entrada="Rutinas cortas, de menos a más, para antes de entrenar o de jugar.">
      <SenalesAlarma marcadas={senales} onChange={setSenales} />

      <Seccion titulo="Tu calentamiento">
        {parar ? (
          <Aviso tono="error" titulo={parar.titulo}>
            <p>{parar.mensaje}</p>
          </Aviso>
        ) : (
          <>
            <Panel className="space-y-4">
              <Grupo leyenda="Tiempo">
                {DURACIONES_CALENTAMIENTO.map((d) => (
                  <Marca key={d} tipo="radio" name="duracion" checked={minutos === d} onChange={() => setMinutos(d)}>
                    {d} minutos
                  </Marca>
                ))}
              </Grupo>
              <Grupo leyenda="Hoy juegas de">
                <Marca tipo="radio" name="puesto" checked={!portero} onChange={() => setPortero(false)}>
                  Jugador de campo
                </Marca>
                <Marca tipo="radio" name="puesto" checked={portero} onChange={() => setPortero(true)}>
                  Portero
                </Marca>
              </Grupo>
              <p className="max-w-prose text-sm text-grada-suave">
                {conPerfil ? (
                  <>
                    Se adapta a tu nivel, tu material y tus molestias
                    {molestias.length > 0 ? ` (${molestias.map((z) => NOMBRE_ZONA[z].toLowerCase()).join(", ")})` : ""}, según tu{" "}
                  </>
                ) : (
                  <>Sin perfil, la rutina es la de iniciación, con balón y sin molestias. Puedes completar tu </>
                )}
                <Link href="/perfil" className={ENLACE}>
                  perfil
                </Link>
                .
              </p>
            </Panel>

            {rutina.avisos.map((a) => (
              <div key={a} className="mt-4">
                <Aviso tono="atencion">{a}</Aviso>
              </div>
            ))}

            <h3 className="titular mt-6 mb-1 text-3xl">
              {rutina.minutos} minutos · {rutina.pasos.length} {rutina.pasos.length === 1 ? "paso" : "pasos"}
            </h3>
            <p className="mb-3 max-w-prose text-sm text-grada-suave">
              Si un paso dura menos que su ficha, haz todas sus partes acortando cada una.
            </p>
            <ol className="space-y-3">
              {rutina.pasos.map((p, i) => (
                <li key={p.ejercicio.id} className="flex gap-3 rounded-(--radius-panel) border-2 border-borde bg-linea p-4">
                  <span aria-hidden="true" className="cifra flex size-10 shrink-0 items-center justify-center rounded-full bg-peto text-xl text-sobre-peto">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <Link href={`/biblioteca/${p.ejercicio.id}`} className={ENLACE}>
                      {p.ejercicio.titulo}
                    </Link>
                    <span className="block text-sm">
                      Unos {p.minutos} {p.minutos === 1 ? "minuto" : "minutos"}
                    </span>
                    <span className="mt-1 block text-sm text-grada-suave">{p.ejercicio.objetivo}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 max-w-prose text-sm text-grada-suave">
              El orden y el reparto de minutos son práctica de campo, sin revisión de un preparador físico, y calentar no garantiza que
              no haya lesiones. Después de entrenar, pasa por{" "}
              <Link href="/recuperacion" className={ENLACE}>
                Recuperación
              </Link>
              .
            </p>
          </>
        )}
      </Seccion>
    </Pagina>
  );
}
