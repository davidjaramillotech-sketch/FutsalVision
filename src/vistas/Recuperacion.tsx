"use client";

import Link from "next/link";
import { useState } from "react";
import { TarjetaEjercicio } from "@/components/Deporte";
import { Aviso, Cargando, Grupo, Marca, Pagina, Panel, Seccion } from "@/components/ui";
import {
  DURACIONES_RECUPERACION, MOMENTOS_RECUPERACION, SENALES_DE_ALARMA, bibliotecaPorRegion, consejoPorSenales, rutinaRecuperacion,
  type DuracionRecuperacion, type MomentoRecuperacion,
} from "@/domain/recuperacion";
import { sesionMentePorId } from "@/domain/mente";
import { NOMBRE_ZONA } from "@/domain/sesion";
import type { Material, Posicion, Zona } from "@/domain/types";
import { useApp } from "@/lib/almacen";

const FATIGAS: { valor: number; texto: string }[] = [
  { valor: 1, texto: "1 · Fresco" },
  { valor: 2, texto: "2" },
  { valor: 3, texto: "3 · Normal" },
  { valor: 4, texto: "4" },
  { valor: 5, texto: "5 · Agotado" },
];

/** Recuperación general, no rehabilitación: lo dice siempre, con las señales para parar y consultar. */
export function AvisoRecuperacion() {
  return (
    <Aviso titulo="Recuperación, no rehabilitación" fijo>
      <p>
        Son ejercicios suaves para bajar la intensidad y moverte después de entrenar o jugar. No tratan ninguna lesión ni sustituyen a
        un profesional sanitario. Si notas alguna señal de alarma de la lista de abajo, no hagas la rutina y consulta.
      </p>
    </Aviso>
  );
}

export function VistaRecuperacion() {
  const app = useApp();
  if (!app) return <Cargando />;
  const perfil = app.datos.perfil;
  return (
    <Rutina
      posicion={perfil?.posicion ?? "ala"}
      molestias={perfil?.molestias ?? []}
      material={perfil?.material ?? ["balon"]}
      conPerfil={Boolean(perfil)}
    />
  );
}

function Rutina({ posicion, molestias, material, conPerfil }: { posicion: Posicion; molestias: Zona[]; material: Material[]; conPerfil: boolean }) {
  const [momento, setMomento] = useState<MomentoRecuperacion>("tras-entreno");
  const [minutos, setMinutos] = useState<DuracionRecuperacion>(10);
  const [fatiga, setFatiga] = useState(3);
  const [senales, setSenales] = useState<string[]>([]);
  const parar = consejoPorSenales(senales);
  const rutina = rutinaRecuperacion({ minutos, momento, fatiga, molestias, posicion, material });
  const elegido = MOMENTOS_RECUPERACION.find((m) => m.id === momento)!;

  return (
    <Pagina
      titulo="Recuperación"
      ancho="amplio"
      entrada="Rutinas cortas para bajar la intensidad y moverte suave después de entrenar, de un partido o al día siguiente."
    >
      <div className="mb-6">
        <AvisoRecuperacion />
      </div>

      <Seccion titulo="Antes de empezar">
        <Panel>
          <fieldset>
            <legend className="mb-2 font-semibold">¿Notas ahora alguna de estas señales? Márcala si es así.</legend>
            <ul className="space-y-1">
              {SENALES_DE_ALARMA.map((s) => (
                <li key={s}>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
                    <input
                      type="checkbox"
                      className="mt-0.5 size-6 shrink-0 accent-accion"
                      checked={senales.includes(s)}
                      onChange={(e) => setSenales((antes) => (e.target.checked ? [...antes, s] : antes.filter((x) => x !== s)))}
                    />
                    <span>{s}</span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        </Panel>
      </Seccion>

      <Seccion titulo="Tu rutina">
        {parar ? (
          <Aviso tono="error" titulo={parar.titulo}>
            <p>{parar.mensaje}</p>
          </Aviso>
        ) : (
        <>
          <Panel className="space-y-4">
            <Grupo leyenda="¿Cuándo?" ayuda={elegido.descripcion}>
              {MOMENTOS_RECUPERACION.map((m) => (
                <Marca key={m.id} tipo="radio" name="momento" checked={momento === m.id} onChange={() => setMomento(m.id)}>
                  {m.nombre}
                </Marca>
              ))}
            </Grupo>
            <Grupo leyenda="Tiempo">
              {DURACIONES_RECUPERACION.map((d) => (
                <Marca key={d} tipo="radio" name="duracion" checked={minutos === d} onChange={() => setMinutos(d)}>
                  {d} minutos
                </Marca>
              ))}
            </Grupo>
            <Grupo leyenda="¿Qué cansancio tienes?" ayuda="De 1 (fresco) a 5 (agotado), como al registrar una sesión.">
              {FATIGAS.map((f) => (
                <Marca key={f.valor} tipo="radio" name="fatiga" checked={fatiga === f.valor} onChange={() => setFatiga(f.valor)}>
                  {f.texto}
                </Marca>
              ))}
            </Grupo>
            <p className="max-w-prose text-sm text-grada-suave">
              {conPerfil ? (
                <>
                  Se adapta a tu posición y a tus molestias
                  {molestias.length > 0 ? ` (${molestias.map((z) => NOMBRE_ZONA[z].toLowerCase()).join(", ")})` : ""}, según tu{" "}
                </>
              ) : (
                <>Sin perfil, la rutina es la de un jugador de campo sin molestias. Puedes completar tu </>
              )}
              <Link href="/perfil" className="font-semibold text-enlace underline underline-offset-4">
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

          <h3 className="titular mt-6 mb-3 text-3xl">
            {rutina.minutos} minutos · {rutina.pasos.length} {rutina.pasos.length === 1 ? "paso" : "pasos"}
          </h3>
          <ol className="space-y-3">
            {rutina.pasos.map((p, i) => {
              const mente = p.tipo === "respiracion" ? sesionMentePorId(p.sesionMenteId) : undefined;
              const titulo = p.tipo === "ejercicio" ? p.ejercicio.titulo : (mente?.titulo ?? "Respiración lenta");
              const href = p.tipo === "ejercicio" ? `/biblioteca/${p.ejercicio.id}` : `/mente/${p.sesionMenteId}`;
              const texto = p.tipo === "ejercicio" ? p.ejercicio.objetivo : "Termina con respiraciones lentas, soltando el aire más despacio de lo que lo tomas. Es la práctica de Mente y Flow.";
              return (
                <li key={`${p.tipo}-${i}`} className="flex gap-3 rounded-(--radius-panel) border-2 border-borde bg-linea p-4">
                  <span aria-hidden="true" className="cifra flex size-10 shrink-0 items-center justify-center rounded-full bg-peto text-xl text-sobre-peto">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <Link href={href} className="font-semibold text-enlace underline underline-offset-4">
                      {titulo}
                    </Link>
                    <span className="block text-sm">Unos {p.minutos} {p.minutos === 1 ? "minuto" : "minutos"}</span>
                    <span className="mt-1 block text-sm text-grada-suave">{texto}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 max-w-prose text-sm text-grada-suave">
            Para una sesión de recuperación completa, guiada y registrada en tu progreso, elige el modo «Recuperación» en{" "}
            <Link href="/entrenar" className="font-semibold text-enlace underline underline-offset-4">
              Entrenar
            </Link>
            .
          </p>
        </>
        )}
      </Seccion>

      <Seccion titulo="Movilidad y recuperación por zonas">
        <p className="mb-4 max-w-prose text-grada-suave">
          Todos los ejercicios de recuperación de la biblioteca. Son práctica de campo, con dosis prudentes y sin revisión de un
          fisioterapeuta.
        </p>
        <div className="space-y-6">
          {bibliotecaPorRegion().map(({ region, ejercicios }) => (
            <div key={region.id}>
              <h3 className="titular mb-2 text-2xl">{region.nombre}</h3>
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {ejercicios.map((e) => (
                  <li key={e.id}>
                    <TarjetaEjercicio ejercicio={e} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Seccion>
    </Pagina>
  );
}
