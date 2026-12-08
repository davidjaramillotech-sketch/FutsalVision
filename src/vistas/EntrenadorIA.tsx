"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import { Boton, Pagina, Panel } from "@/components/ui";
import { SUGERENCIAS_INICIALES, responder, type Respuesta } from "@/domain/asistente";
import { useApp } from "@/lib/almacen";

/**
 * Pantalla del entrenador (lote 57). Responde el motor offline de `asistente.ts`: reglas y búsqueda sobre el
 * catálogo real, sin modelo de lenguaje. La conversación vive solo en esta pantalla: al salir se pierde y no se
 * guarda en ningún sitio (no toca el almacenamiento).
 */

const ENLACE = "inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4";
const MAX_TURNOS = 20;

interface Turno {
  id: number;
  pregunta: string;
  respuesta: Respuesta;
}

export function VistaEntrenadorIA() {
  const app = useApp();
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [texto, setTexto] = useState("");
  const [conexion, setConexion] = useState<boolean | null>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  useEffect(() => {
    const actualizar = () => setConexion(navigator.onLine);
    actualizar();
    window.addEventListener("online", actualizar);
    window.addEventListener("offline", actualizar);
    return () => {
      window.removeEventListener("online", actualizar);
      window.removeEventListener("offline", actualizar);
    };
  }, []);

  if (!app) {
    return (
      <Pagina titulo="Pregunta al entrenador">
        <p role="status">Cargando tus datos…</p>
      </Pagina>
    );
  }

  const preguntar = (pregunta: string) => {
    const limpia = pregunta.trim();
    if (!limpia) return;
    const { perfil, plan, registros, evaluaciones, aprendizaje } = app.datos;
    const respuesta = responder(limpia, { perfil, plan, registros, evaluaciones, aprendizaje, hoy: app.hoy });
    setTurnos((t) => [...t, { id: (t.at(-1)?.id ?? 0) + 1, pregunta: limpia, respuesta }].slice(-MAX_TURNOS));
    setTexto("");
    campo.current?.focus();
  };
  const enviar = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    preguntar(texto);
  };

  return (
    <Pagina
      titulo="Pregunta al entrenador"
      cabecera="pista"
      entrada="Pregunta por ejercicios, táctica, lecciones o qué estudiar después. Te responde con el contenido de Futsal Vision y tus datos, con enlaces a cada cosa."
    >
      <Panel className="space-y-2 text-sm">
        <p>
          <span className="font-semibold">Cómo responde:</span> con reglas fijas y el contenido de la app (ejercicios, lecciones, jugadas,
          competencias y rutas). <strong>No es un modelo de lenguaje</strong>: no redacta respuestas nuevas ni inventa ejercicios.
        </p>
        <p>
          <span className="font-semibold">Sin conexión:</span> funciona igual, todo ocurre en tu dispositivo
          {conexion === false ? " (ahora estás sin conexión)" : ""}. <span className="font-semibold">Modelo generativo:</span> no configurado.
        </p>
        <p>
          <span className="font-semibold">Privacidad:</span> lee tu perfil y tu historial solo para filtrar y explicar. La conversación no se
          guarda: al salir de esta pantalla se borra.
        </p>
        {app.datos.perfil ? null : (
          <p>
            Sin perfil, no puedo tener en cuenta tu nivel, tu material ni tus molestias.{" "}
            <Link href="/perfil" className={ENLACE}>
              Completar el perfil
            </Link>
          </p>
        )}
      </Panel>

      <section aria-labelledby={`${id}-conversacion`} className="mt-6">
        <h2 id={`${id}-conversacion`} className="sr-only">
          Conversación
        </h2>
        {turnos.length === 0 ? (
          <div>
            <p className="font-semibold">Prueba con una de estas preguntas</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {SUGERENCIAS_INICIALES.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => preguntar(s)}
                    className="min-h-11 rounded-full border-[1.5px] border-borde-control bg-linea px-4 py-2 text-left text-sm hover:border-trazo"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="space-y-6">
            {turnos.map((t, i) => (
              <li key={t.id}>
                <p className="ml-auto w-fit max-w-prose rounded-(--radius-panel) bg-pista-clara px-4 py-2 font-semibold">
                  <span className="sr-only">Tu pregunta: </span>
                  {t.pregunta}
                </p>
                <RespuestaEntrenador respuesta={t.respuesta} ultima={i === turnos.length - 1} />
              </li>
            ))}
          </ol>
        )}
      </section>

      <form onSubmit={enviar} className="mt-6 space-y-2">
        <label htmlFor={`${id}-pregunta`} className="block font-semibold">
          Tu pregunta
        </label>
        <textarea
          id={`${id}-pregunta`}
          ref={campo}
          value={texto}
          maxLength={500}
          rows={2}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              preguntar(texto);
            }
          }}
          placeholder="Por ejemplo: ¿qué puedo entrenar solo durante 30 minutos?"
          className="control w-full"
        />
        <div className="flex flex-wrap gap-3">
          <Boton type="submit" variante="accion" disabled={!texto.trim()}>
            Preguntar
          </Boton>
          {turnos.length ? (
            <Boton variante="secundario" onClick={() => setTurnos([])}>
              Borrar la conversación
            </Boton>
          ) : null}
        </div>
      </form>
    </Pagina>
  );
}

const TITULO_TIPO: Partial<Record<Respuesta["tipo"], string>> = {
  seguridad: "Primero, tu salud",
  "sin-resultados": "No lo he encontrado",
};

function RespuestaEntrenador({ respuesta: r, ultima }: { respuesta: Respuesta; ultima: boolean }) {
  return (
    // La última respuesta se anuncia al lector de pantalla; las anteriores ya se leyeron.
    <div
      className={`mt-3 max-w-prose rounded-(--radius-panel) border-2 p-4 ${r.tipo === "seguridad" ? "border-alerta" : "border-borde"} bg-linea`}
      aria-live={ultima ? "polite" : undefined}
      data-respuesta={r.tipo}
    >
      <p className="sr-only">Respuesta del entrenador:</p>
      {TITULO_TIPO[r.tipo] ? <p className="font-semibold">{TITULO_TIPO[r.tipo]}</p> : null}
      <div className="space-y-2">
        {r.texto.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {r.bloques.map((b) => (
        <div key={b.titulo} className="mt-3">
          <p className="text-sm font-semibold text-grada-suave">{b.titulo}</p>
          <ul>
            {b.enlaces.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className={ENLACE}>
                  {e.texto}
                </Link>
                {e.detalle ? <span className="block text-sm text-grada-suave">{e.detalle}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {r.datosUsados.length || r.limites.length ? (
        <details className="mt-3 text-sm">
          <summary className="min-h-11 cursor-pointer py-2 text-grada-suave underline underline-offset-4">Por qué te respondo esto y qué no sé</summary>
          {r.datosUsados.length ? (
            <ul className="list-disc space-y-1 pl-5">
              {r.datosUsados.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          ) : null}
          {r.limites.length ? (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-grada-suave">
              {r.limites.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          ) : null}
        </details>
      ) : null}
    </div>
  );
}
