"use client";

import Link from "next/link";
import { bloquesGemini, type Tramo } from "@/domain/texto-gemini";
import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import { Boton, Pagina, Panel } from "@/components/ui";
import { SUGERENCIAS_INICIALES, type Respuesta } from "@/domain/asistente";
import { memoriaDe, responderPropio } from "@/domain/conversacion-propia";
import { ExploradorPreguntas } from "@/components/ExploradorPreguntas";
import { modelosLocales, proveedorOllama, redactarConModelo, type ProveedorGenerativo, type ResultadoGenerativo } from "@/domain/asistente-generativo";
import {
  decidirRuta,
  disponibilidadGenerativo,
  historialParaServicio,
  nombreGenerativo,
  RESPUESTA_LOCAL_NO_ENVIADA,
  type EleccionEntrenador,
  type EstadoGenerativo,
} from "@/domain/eleccion-entrenador";
import { useApp } from "@/lib/almacen";
import { consultarConFlujo, type MetricasCliente } from "@/lib/entrenador-flujo";
import { guardarEleccionEntrenador, useEleccionEntrenador } from "@/lib/eleccion-entrenador";

/**
 * Pantalla del entrenador. La persona elige con quién habla (lote 89, `eleccion-entrenador.ts`):
 * - «Entrenador Futsal Vision»: el motor propio en el dispositivo, sin conexión y sin peticiones al servidor.
 * - «Gemini»: el servicio generativo del servidor, si está activado y hay conexión.
 * Modos de respuesta:
 * - Generativo (lote 60): si el servidor tiene configurado un modelo, las preguntas van a `/api/entrenador` con la
 *   conversación actual; el servidor recupera contenido de la app y devuelve solo enlaces validados.
 * - Offline (lote 57): sin servicio, sin conexión o si el servicio falla, responde el motor de reglas de
 *   `asistente.ts` en el dispositivo, y se dice.
 * La conversación vive solo en esta pantalla: no se guarda en el dispositivo ni en el servidor.
 * Expansión de la IA propia (2026-12-17): el entrenador propio responde con `responderPropio` (conocimiento
 * estructurado, repreguntas con el tema anterior y aclaraciones), conversaciones de hasta 200 turnos, biblioteca de
 * preguntas y campo que crece con el texto. El selector y el camino de Gemini no cambian.
 */

const ENLACE = "inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4";
/** Conversaciones largas: el contexto del entrenador propio usa solo los temas recientes, así que no se encarece. */
const MAX_TURNOS = 200;

interface EnlaceServicio {
  n: number;
  texto: string;
  href: string;
  tipo: string;
}

interface RespuestaServicioOk {
  estado: "ok";
  modo: "generativo" | "reglas";
  texto: string;
  enlaces: EnlaceServicio[];
  relacionados: EnlaceServicio[];
  modelo?: string;
  simulado?: boolean;
  truncado?: boolean;
  /** Lote 116: tiempos medidos y, si quedó a medias, por qué (texto parcial). */
  metricas?: MetricasCliente;
  incompleta?: "detenida" | "tiempo" | "error";
  motivo?: string;
}

interface Turno {
  id: number;
  pregunta: string;
  /** Respuesta del servicio generativo, si respondió. */
  servicio?: RespuestaServicioOk;
  /** Respuesta del motor offline (también cuando el servicio falla). */
  respuesta?: Respuesta;
  /** Por qué respondió el offline en vez del generativo. */
  aviso?: string;
  /**
   * Reparación de Gemini (2026-12-17): Gemini estaba elegido y no pudo responder. Se dice tal cual, sin sustituirlo
   * por una respuesta del entrenador propio; la persona decide si reintentar o preguntar al entrenador propio.
   */
  fallo?: string;
}

type EstadoServicio = EstadoGenerativo;

const API = "/api/entrenador";
const ESPERA_MS = 50_000;

/** Pregunta al servidor si hay entrenador generativo. Solo POST: el service worker no guarda estas respuestas. */
async function comprobarServicio(): Promise<EstadoServicio> {
  if (!navigator.onLine) return { tipo: "sin-conexion" };
  try {
    const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tipo: "estado" }), signal: AbortSignal.timeout(6000) });
    if (!r.ok) return { tipo: "no-disponible" };
    const j = (await r.json()) as { disponible?: boolean; simulado?: boolean; modelo?: string | null; usaLosDatos?: boolean };
    return j.disponible ? { tipo: "conectado", simulado: Boolean(j.simulado), modelo: j.modelo ?? null, usaLosDatos: Boolean(j.usaLosDatos) } : { tipo: "no-configurado" };
  } catch {
    return { tipo: navigator.onLine ? "no-disponible" : "sin-conexion" };
  }
}

export function VistaEntrenadorIA() {
  const app = useApp();
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [texto, setTexto] = useState("");
  const [conexion, setConexion] = useState<boolean | null>(null);
  /** Modelo local configurado en esta visita (no se guarda). Opción avanzada de desarrollo. */
  const [proveedor, setProveedor] = useState<ProveedorGenerativo | null>(null);
  const [servicio, setServicio] = useState<EstadoServicio>({ tipo: "comprobando" });
  const [esperando, setEsperando] = useState(false);
  /** Lote 116: pregunta en curso y texto que va llegando de Gemini; control para detenerla. */
  const [enCurso, setEnCurso] = useState<{ pregunta: string; texto: string } | null>(null);
  const control = useRef<AbortController | null>(null);
  /** Lote 117: cada «Nueva conversación» cambia el número; una respuesta de la anterior ya no se añade. */
  const conversacion = useRef(0);
  const montado = useRef(true);
  const [anuncio, setAnuncio] = useState("");
  /** Compartir posición y nivel con el servicio generativo: solo en esta visita y solo si se marca. */
  const [compartir, setCompartir] = useState(false);
  const eleccion = useEleccionEntrenador();
  const campo = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  // Al salir de la pantalla, la petición en curso se cancela (no se sigue gastando cuota) y no se toca el estado.
  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
      control.current?.abort();
    };
  }, []);

  useEffect(() => {
    let vivo = true;
    const actualizar = () => {
      setConexion(navigator.onLine);
      void comprobarServicio().then((e) => vivo && setServicio(e));
    };
    actualizar();
    window.addEventListener("online", actualizar);
    window.addEventListener("offline", actualizar);
    return () => {
      vivo = false;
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

  const offline = (pregunta: string) => {
    const { perfil, plan, registros, evaluaciones, aprendizaje } = app.datos;
    // El contexto (temas recientes) sale de las respuestas del entrenador propio de esta conversación.
    return responderPropio(pregunta, { perfil, plan, registros, evaluaciones, aprendizaje, hoy: app.hoy }, { memoria: memoriaDe(turnos.map((t) => t.respuesta)) });
  };
  const anadir = (t: Omit<Turno, "id">) => setTurnos((ts) => [...ts, { ...t, id: (ts.at(-1)?.id ?? 0) + 1 }].slice(-MAX_TURNOS));

  const preguntar = async (pregunta: string) => {
    const limpia = pregunta.trim().slice(0, 1000);
    if (!limpia || esperando) return;
    setTexto("");
    campo.current?.focus();
    // El entrenador propio responde siempre aquí, sin tocar la red; Gemini solo si está elegido y disponible.
    // Reparación de Gemini: si aún se está comprobando el servicio, se espera a saberlo en vez de desviar la pregunta.
    let estado = servicio;
    if (eleccion === "gemini" && estado.tipo === "comprobando") {
      setEsperando(true);
      estado = await comprobarServicio();
      if (!montado.current) return;
      setServicio(estado);
      setEsperando(false);
    }
    const ruta = decidirRuta(eleccion, estado, navigator.onLine);
    if (ruta.via === "local") {
      // Con Gemini elegido, su ausencia se dice: no se cuela una respuesta del entrenador propio como si fuera suya.
      if (eleccion === "gemini") anadir({ pregunta: limpia, fallo: ruta.aviso ?? "Gemini no está disponible ahora." });
      else anadir({ pregunta: limpia, respuesta: offline(limpia), aviso: ruta.aviso });
      return;
    }
    // La conversación actual (solo la de esta pantalla) da el hilo. De lo que respondió el entrenador propio solo
    // viaja la pregunta: su respuesta puede usar el perfil y el historial, que nunca se envían.
    const hilo = turnos.map((t) => ({
      pregunta: t.pregunta,
      respuesta: t.servicio?.modo === "generativo" ? t.servicio.texto : RESPUESTA_LOCAL_NO_ENVIADA,
    }));
    const perfil = compartir && app.datos.perfil ? { posicion: app.datos.perfil.posicion, nivel: app.datos.perfil.nivel } : undefined;
    setEsperando(true);
    // Lote 116: respuesta progresiva (`/api/entrenador/flujo`), con cancelación y plazo; si no hay ruta nueva, la clásica.
    const c = new AbortController();
    control.current = c;
    const esta = conversacion.current;
    const vigente = () => montado.current && esta === conversacion.current;
    let porTiempo = false;
    const plazo = setTimeout(() => ((porTiempo = true), c.abort()), ESPERA_MS);
    setEnCurso({ pregunta: limpia, texto: "" });
    setAnuncio("Esperando a Gemini…");
    try {
      const j = await consultarConFlujo(
        { turnos: historialParaServicio(hilo, limpia), perfil },
        { senal: c.signal, alTexto: (acumulado) => vigente() && setEnCurso({ pregunta: limpia, texto: acumulado }) },
      );
      if (!vigente()) return;
      if (j.estado === "ok") {
        anadir({ pregunta: limpia, servicio: porTiempo && j.incompleta === "detenida" ? { ...j, incompleta: "tiempo" } : j });
        setAnuncio(j.incompleta ? "La respuesta de Gemini se ha quedado a medias." : "Respuesta de Gemini lista.");
      } else if (!j.cancelada || porTiempo) {
        // Reparación de Gemini: el fallo es de Gemini y así se muestra (antes se sustituía por el entrenador propio).
        anadir({ pregunta: limpia, fallo: porTiempo ? "Gemini no ha respondido a tiempo." : j.mensaje });
        setAnuncio("Gemini no ha podido responder.");
      } else setAnuncio("Has detenido la respuesta.");
    } finally {
      clearTimeout(plazo);
      if (control.current === c) control.current = null;
      if (montado.current) {
        setEnCurso(null);
        setEsperando(false);
      }
    }
  };
  const nuevaConversacion = () => {
    conversacion.current++;
    control.current?.abort();
    setTurnos([]);
    setAnuncio("");
  };
  const enviar = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    void preguntar(texto);
  };

  return (
    <Pagina
      titulo="Pregunta al entrenador"
      cabecera="pista"
      entrada="Pregunta por ejercicios, táctica, lecciones o qué estudiar después. Te responde con el contenido de Futsal Vision y tus datos, con enlaces a cada cosa."
    >
      <Panel className="space-y-3 text-sm">
        <SelectorEntrenador eleccion={eleccion} servicio={servicio} conexion={conexion} />
        <EstadoModo eleccion={eleccion} servicio={servicio} conexion={conexion} />
        <p>
          <span className="font-semibold">Privacidad:</span> la conversación no se guarda: al salir de esta pantalla se borra.{" "}
          {eleccion === "gemini" && servicio.tipo === "conectado"
            ? `Al servidor solo se envían tus preguntas de esta conversación, nunca tu perfil ni tu historial (salvo tu posición y nivel si lo marcas abajo).${servicio.usaLosDatos ? " El modelo es de Google, en su nivel gratuito: Google puede usar las preguntas para mejorar sus productos, así que no escribas datos personales." : ""}`
            : "El Entrenador Futsal Vision lee tu perfil y tu historial en tu dispositivo, solo para filtrar y explicar, y no envía nada."}
        </p>
        {eleccion === "gemini" && servicio.tipo === "conectado" && app.datos.perfil ? (
          <label className="flex min-h-11 items-start gap-2">
            <input type="checkbox" className="mt-1 size-5" checked={compartir} onChange={(e) => setCompartir(e.target.checked)} />
            <span>Usar mi posición y mi nivel para adaptar las respuestas (no se envía nada más del perfil)</span>
          </label>
        ) : null}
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
        {turnos.length === 0 && !enCurso ? (
          <div>
            <p className="font-semibold">Prueba con una de estas preguntas</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {SUGERENCIAS_INICIALES.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => void preguntar(s)}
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
                {t.servicio ? (
                  <RespuestaServicio r={t.servicio} ultima={i === turnos.length - 1} />
                ) : t.fallo && !t.respuesta ? (
                  <FalloGemini
                    motivo={t.fallo}
                    ultima={i === turnos.length - 1}
                    ocupado={esperando}
                    reintentar={() => void preguntar(t.pregunta)}
                    alEntrenadorPropio={() => setTurnos((ts) => ts.map((x) => (x.id === t.id ? { ...x, respuesta: offline(x.pregunta), aviso: `Gemini no pudo responder (${x.fallo})` } : x)))}
                  />
                ) : (
                  <>
                    {t.aviso ? <p className="mt-3 max-w-prose text-sm font-semibold">{t.aviso} Te responde el Entrenador Futsal Vision:</p> : null}
                    <RespuestaEntrenador
                      pregunta={t.pregunta}
                      respuesta={t.respuesta!}
                      ultima={i === turnos.length - 1}
                      proveedor={proveedor}
                      alPreguntar={esperando ? undefined : (q) => void preguntar(q)}
                    />
                  </>
                )}
              </li>
            ))}
          </ol>
        )}
        {enCurso ? <RespuestaEnCurso pregunta={enCurso.pregunta} texto={enCurso.texto} /> : null}
      </section>

      <div className="mt-6">
        <ExploradorPreguntas alPreguntar={(q) => void preguntar(q)} perfil={app.datos.perfil} ocupado={esperando} />
      </div>

      <form onSubmit={enviar} className="mt-6 space-y-2">
        <label htmlFor={`${id}-pregunta`} className="block font-semibold">
          Tu pregunta
        </label>
        <textarea
          id={`${id}-pregunta`}
          ref={campo}
          value={texto}
          maxLength={500}
          rows={3}
          aria-describedby={`${id}-ayuda`}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void preguntar(texto);
            }
          }}
          placeholder="Por ejemplo: ¿qué puedo entrenar solo durante 30 minutos?"
          className="control block max-h-[45vh] min-h-24 w-full resize-y [field-sizing:content]"
        />
        <p id={`${id}-ayuda`} className="text-sm text-grada-suave">
          Intro envía; Mayús + Intro, nueva línea. {texto.length}/500
        </p>
        {esperando && !enCurso ? (
          <p className="font-semibold" aria-hidden="true">
            El entrenador está escribiendo…
          </p>
        ) : null}
        {/* Lote 117: una sola región de estado, siempre presente, para que los lectores de pantalla oigan cada cambio
            (esperando, lista, a medias) sin leer el texto trozo a trozo mientras llega. */}
        <p role="status" className="sr-only" data-anuncio>
          {esperando && !enCurso ? "El entrenador está escribiendo…" : anuncio}
        </p>
        <div className="flex flex-wrap gap-3">
          <Boton type="submit" variante="accion" disabled={!texto.trim() || esperando}>
            Preguntar
          </Boton>
          {esperando && enCurso ? (
            <Boton variante="secundario" onClick={() => control.current?.abort()}>
              Detener respuesta
            </Boton>
          ) : null}
          {turnos.length ? (
            <Boton variante="secundario" onClick={nuevaConversacion}>
              Nueva conversación
            </Boton>
          ) : null}
        </div>
      </form>
      <PanelModeloLocal alCambiar={setProveedor} />
    </Pagina>
  );
}

/**
 * Modelo de lenguaje local opcional (Ollama en este mismo equipo). La app no lo instala ni descarga modelos:
 * solo se conecta si la persona lo tiene, elige un modelo instalado y acepta qué se envía. Nada se guarda.
 */
function PanelModeloLocal({ alCambiar }: { alCambiar: (p: ProveedorGenerativo | null) => void }) {
  const id = useId();
  const [direccion, setDireccion] = useState("http://localhost:11434");
  const [estado, setEstado] = useState<{ tipo: "nada" } | { tipo: "probando" } | { tipo: "ok"; modelos: string[] } | { tipo: "error"; motivo: string }>({ tipo: "nada" });
  const [modelo, setModelo] = useState("");
  const [acepto, setAcepto] = useState(false);
  const activo = estado.tipo === "ok" && modelo && acepto;
  const probar = async () => {
    setEstado({ tipo: "probando" });
    alCambiar(null);
    const r = await modelosLocales(direccion, (u, i) => fetch(u, i));
    setEstado(r.ok ? { tipo: "ok", modelos: r.modelos } : { tipo: "error", motivo: r.motivo });
    setModelo(r.ok ? (r.modelos[0] ?? "") : "");
  };
  const aplicar = (m: string, a: boolean) => {
    setModelo(m);
    setAcepto(a);
    alCambiar(estado.tipo === "ok" && m && a ? proveedorOllama({ direccion, modelo: m, fetch: (u, i) => fetch(u, i) }) : null);
  };
  return (
    <details className="mt-8 rounded-(--radius-panel) border-2 border-borde bg-linea p-4 text-sm" data-modelo-local>
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">Modelo de lenguaje local (opcional, avanzado)</summary>
      <div className="mt-2 space-y-3">
        <p className="max-w-prose">
          Si tienes Ollama instalado en este equipo con algún modelo, puede redactar las respuestas de forma más natural. La app no lo instala ni
          descarga modelos. Lo que decide qué se te recomienda sigue siendo el motor de la app: el modelo solo redacta y puede equivocarse.
        </p>
        <p className="max-w-prose">
          <span className="font-semibold">Qué se envía:</span> tu pregunta y la respuesta ya verificada, solo a este equipo (localhost). Nunca tu
          perfil, tu historial ni la conversación. Esta configuración no se guarda.
        </p>
        <div>
          <label htmlFor={`${id}-dir`} className="block font-semibold">
            Dirección del servidor local
          </label>
          <input id={`${id}-dir`} className="control w-full" value={direccion} onChange={(e) => setDireccion(e.target.value)} />
        </div>
        <Boton variante="secundario" onClick={probar} disabled={estado.tipo === "probando"}>
          {estado.tipo === "probando" ? "Probando…" : "Probar conexión"}
        </Boton>
        <p role="status">
          {estado.tipo === "error" ? estado.motivo : estado.tipo === "ok" ? (estado.modelos.length ? `Conectado: ${estado.modelos.length} ${estado.modelos.length === 1 ? "modelo instalado" : "modelos instalados"}.` : "Conectado, pero no hay ningún modelo instalado.") : ""}
        </p>
        {estado.tipo === "ok" && estado.modelos.length ? (
          <>
            <div>
              <label htmlFor={`${id}-mod`} className="block font-semibold">
                Modelo
              </label>
              <select id={`${id}-mod`} className="control" value={modelo} onChange={(e) => aplicar(e.target.value, acepto)}>
                {estado.modelos.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex min-h-11 items-start gap-2">
              <input type="checkbox" className="mt-1 size-5" checked={acepto} onChange={(e) => aplicar(modelo, e.target.checked)} />
              <span>Acepto enviar mi pregunta y la respuesta verificada a este servidor local.</span>
            </label>
            <p className="font-semibold">{activo ? "Activo: cada respuesta tendrá el botón «Redactarlo con el modelo local»." : "Inactivo."}</p>
          </>
        ) : null}
      </div>
    </details>
  );
}

/**
 * Elegir con quién hablar. Dos opciones nativas (radio) con aspecto de interruptor: accesibles con teclado y lector
 * de pantalla, y cómodas en el móvil. Gemini se puede elegir aunque no esté disponible: entonces responde el
 * entrenador propio y se dice por qué.
 */
function SelectorEntrenador({ eleccion, servicio, conexion }: { eleccion: EleccionEntrenador; servicio: EstadoServicio; conexion: boolean | null }) {
  const id = useId();
  const opciones: { valor: EleccionEntrenador; nombre: string; detalle: string }[] = [
    { valor: "futsal-vision", nombre: "Entrenador Futsal Vision", detalle: "Funciona sin conexión" },
    {
      valor: "gemini",
      nombre: servicio.tipo === "conectado" ? nombreGenerativo(servicio.modelo, servicio.simulado) : "Gemini",
      detalle: disponibilidadGenerativo(servicio, conexion),
    },
  ];
  return (
    <fieldset data-selector-entrenador>
      <legend className="mb-2 font-semibold">¿Con quién quieres hablar?</legend>
      <div className="grid grid-cols-2 gap-2">
        {opciones.map((o) => (
          <label
            key={o.valor}
            className="flex min-h-11 cursor-pointer items-start gap-2 rounded-(--radius-control) border-2 border-borde-control px-3 py-2 has-checked:border-pista has-checked:bg-pista-clara has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              name={`${id}-entrenador`}
              value={o.valor}
              checked={eleccion === o.valor}
              onChange={() => guardarEleccionEntrenador(o.valor)}
              className="mt-1 size-5 shrink-0 accent-pista"
            />
            <span>
              <span className="block font-semibold">{o.nombre}</span>
              <span className="block text-grada-suave" data-disponibilidad={o.valor}>
                {o.detalle}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Quién está respondiendo ahora: lo distingue siempre, para no confundir reglas con un modelo. */
function EstadoModo({ eleccion, servicio, conexion }: { eleccion: EleccionEntrenador; servicio: EstadoServicio; conexion: boolean | null }) {
  const sinRed = conexion === false || servicio.tipo === "sin-conexion";
  const [titulo, texto] =
    eleccion === "futsal-vision"
      ? [
          "Entrenador Futsal Vision",
          `${sinRed ? "Sin conexión. " : ""}Responde en tu dispositivo con reglas fijas y el contenido de la app (ejercicios, lecciones, conceptos, jugadas y casos): no es un modelo de lenguaje y funciona sin conexión.`,
        ]
      : sinRed
        ? ["Gemini necesita conexión", "Sin conexión. Mientras tanto responde el Entrenador Futsal Vision: reglas fijas y el contenido de la app, en tu dispositivo. No es un modelo de lenguaje."]
        : servicio.tipo === "comprobando"
          ? ["Comprobando Gemini…", "Mientras tanto puedes preguntar: responde el Entrenador Futsal Vision."]
          : servicio.tipo === "conectado"
            ? servicio.simulado
              ? ["Modo de pruebas", "El servidor usa un proveedor SIMULADO: las respuestas no son de un modelo real."]
              : [
                  `${nombreGenerativo(servicio.modelo)}: IA generativa conectada`,
                  `Responde un modelo de lenguaje (${servicio.modelo}) con el contenido de la app. Puede equivocarse: contrasta con las fichas enlazadas.`,
                ]
            : servicio.tipo === "no-configurado"
              ? ["Gemini no está activado", "Este servidor no tiene el entrenador generativo. Responde el Entrenador Futsal Vision, con reglas fijas: no es un modelo de lenguaje."]
              : ["Gemini no disponible", "El servicio no responde ahora. Responde el Entrenador Futsal Vision, con reglas fijas: no es un modelo de lenguaje."];
  return (
    <p data-modo={servicio.tipo} data-proveedor={eleccion} role="status">
      <span className="font-semibold">{titulo}.</span> {texto}
    </p>
  );
}

/** Respuesta del servicio: texto del modelo (o regla fija) y solo enlaces validados por el servidor. */
function RespuestaServicio({ r, ultima }: { r: RespuestaServicioOk; ultima: boolean }) {
  return (
    <div className={`mt-3 max-w-prose rounded-(--radius-panel) border-2 p-4 ${r.modo === "reglas" ? "border-alerta" : "border-borde"} bg-linea`} aria-live={ultima ? "polite" : undefined} data-respuesta={r.modo === "generativo" ? "generativo" : "seguridad"}>
      <p className="sr-only">Respuesta del entrenador:</p>
      <p className="text-sm font-semibold text-grada-suave">
        {r.modo === "reglas" ? "Primero, tu salud (respuesta fija, sin modelo)" : r.simulado ? "Respuesta simulada (modo de pruebas)" : r.modelo ? `${nombreGenerativo(r.modelo)} · ${r.modelo}` : "Gemini"}
      </p>
      {/* Reparación de Gemini: su Markdown (negritas, listas, títulos) con formato, sin asteriscos y sin HTML. */}
      {r.modo === "generativo" ? <TextoGemini texto={r.texto} /> : <p className="mt-2 whitespace-pre-line">{r.texto}</p>}
      {r.truncado ? <p className="mt-2 text-sm text-grada-suave">La respuesta se ha cortado por su longitud: pregunta por la parte que te falte.</p> : null}
      {r.incompleta ? (
        <p className="mt-2 text-sm font-semibold" data-incompleta={r.incompleta}>
          {r.incompleta === "detenida"
            ? "Has detenido la respuesta: el texto está incompleto y sin enlaces."
            : `${r.incompleta === "tiempo" ? "Gemini tardó demasiado." : (r.motivo ?? "Algo falló.")} La respuesta se ha quedado a medias: vuelve a preguntar por lo que falta.`}
        </p>
      ) : null}
      {r.enlaces.length ? (
        <div className="mt-3">
          <p className="text-sm font-semibold text-grada-suave">En la app</p>
          <ul>
            {r.enlaces.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className={ENLACE}>
                  [{e.n}] {e.texto}
                </Link>
                {e.tipo ? <span className="block text-sm text-grada-suave">{e.tipo}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {r.relacionados.length ? (
        <div className="mt-3">
          <p className="text-sm font-semibold text-grada-suave">{r.modo === "reglas" ? "Te puede servir" : "También relacionado"}</p>
          <ul>
            {r.relacionados.map((e) => (
              <li key={e.href}>
                <Link href={e.href} className={ENLACE}>
                  {e.texto}
                </Link>
                {e.tipo ? <span className="block text-sm text-grada-suave">{e.tipo}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {r.modo === "generativo" ? (
        <p className="mt-3 text-sm text-grada-suave">
          {r.simulado ? "Texto simulado para probar el servicio: no lo ha escrito un modelo." : "Redactado por un modelo de lenguaje: puede equivocarse."} Los enlaces son de la app y están comprobados.
        </p>
      ) : null}
      {r.metricas ? <TiemposRespuesta m={r.metricas} simulado={r.modo === "generativo" && r.simulado === true} /> : null}
    </div>
  );
}

const TITULO_TIPO: Partial<Record<Respuesta["tipo"], string>> = {
  seguridad: "Primero, tu salud",
  "sin-resultados": "No lo he encontrado",
};

function RespuestaEntrenador({
  pregunta,
  respuesta: r,
  ultima,
  proveedor,
  alPreguntar,
}: {
  pregunta: string;
  respuesta: Respuesta;
  ultima: boolean;
  proveedor: ProveedorGenerativo | null;
  alPreguntar?: (q: string) => void;
}) {
  const [redaccion, setRedaccion] = useState<ResultadoGenerativo | "cargando" | null>(null);
  const redactar = async () => {
    if (!proveedor) return;
    setRedaccion("cargando");
    setRedaccion(await redactarConModelo(proveedor, { pregunta, respuesta: r }));
  };
  return (
    // La última respuesta se anuncia al lector de pantalla; las anteriores ya se leyeron.
    <div
      className={`mt-3 max-w-prose rounded-(--radius-panel) border-2 p-4 ${r.tipo === "seguridad" ? "border-alerta" : "border-borde"} bg-linea`}
      aria-live={ultima ? "polite" : undefined}
      data-respuesta={r.tipo}
    >
      <p className="sr-only">Respuesta del entrenador:</p>
      <p className="text-sm font-semibold text-grada-suave" data-autor="futsal-vision">
        Entrenador Futsal Vision · reglas y contenido de la app
      </p>
      {TITULO_TIPO[r.tipo] ? <p className="font-semibold">{TITULO_TIPO[r.tipo]}</p> : null}
      <div className="space-y-2">
        {r.texto.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {r.secciones?.map((sec) => (
        <div key={sec.titulo} className="mt-3" data-seccion>
          <h3 className="font-semibold">{sec.titulo}</h3>
          {sec.parrafos?.map((p) => (
            <p key={p} className="mt-1">
              {p}
            </p>
          ))}
          {sec.lista?.length ? (
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {sec.lista.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ))}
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
      {proveedor && r.tipo !== "seguridad" ? (
        <div className="mt-3">
          {redaccion === null ? (
            <Boton variante="secundario" onClick={redactar}>
              Redactarlo con el modelo local
            </Boton>
          ) : redaccion === "cargando" ? (
            <p role="status">El modelo local está redactando…</p>
          ) : redaccion.estado === "ok" ? (
            <div className="rounded-(--radius-control) border-l-4 border-peto bg-pared/40 px-3 py-2">
              <p className="text-sm font-semibold">Redactado por {redaccion.proveedor}. Puede equivocarse: los enlaces y datos de arriba son los verificados.</p>
              <p className="mt-1 whitespace-pre-line">{redaccion.texto}</p>
            </div>
          ) : (
            <p role="status">{redaccion.motivo}</p>
          )}
        </div>
      ) : null}
      {r.sugerencias?.length && ultima && alPreguntar ? (
        <div className="mt-3" data-sugerencias>
          <p className="text-sm font-semibold text-grada-suave">Para profundizar</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {r.sugerencias.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => alPreguntar(s)}
                  className="min-h-11 rounded-full border-[1.5px] border-borde-control bg-pared px-4 py-2 text-left text-sm hover:border-trazo"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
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

const segundos = (ms: number) => `${(ms / 1000).toFixed(1).replace(".", ",")} s`;

/** Lote 116: la respuesta de Gemini mientras llega. Texto en bruto (las citas se comprueban al terminar). */
function RespuestaEnCurso({ pregunta, texto }: { pregunta: string; texto: string }) {
  return (
    <div className="mt-6" data-respuesta-en-curso aria-busy="true">
      <p className="ml-auto w-fit max-w-prose rounded-(--radius-panel) bg-pista-clara px-4 py-2 font-semibold">
        <span className="sr-only">Tu pregunta: </span>
        {pregunta}
      </p>
      <div className="mt-3 max-w-prose rounded-(--radius-panel) border-2 border-borde bg-linea p-4">
        <p className="text-sm font-semibold text-grada-suave">{texto ? "Gemini está escribiendo…" : "Esperando a Gemini…"}</p>
        {texto ? <TextoGemini texto={texto} /> : null}
      </div>
    </div>
  );
}

/** Lote 116: tiempos reales de esta respuesta (medidos en tu navegador) y, si los hay, los tokens que contó el servicio. */
function TiemposRespuesta({ m, simulado }: { m: MetricasCliente; simulado: boolean }) {
  const s = m.servidor;
  const partes = [
    m.msPrimerTexto !== null ? `primer texto en ${segundos(m.msPrimerTexto)}` : null,
    `completa en ${segundos(m.msTotal)}`,
    s?.desdeCache ? "respuesta reutilizada (no gasta cuota)" : null,
    s && !s.desdeCache && s.tokens ? `${s.tokens} tokens` : null,
    s?.reintentos ? "con un reintento" : null,
  ].filter(Boolean);
  return (
    <p className="mt-2 text-sm text-grada-suave" data-tiempos>
      {simulado ? "Tiempos del modo de pruebas (no son de Gemini): " : m.streaming ? "" : "Sin respuesta progresiva: "}
      {partes.join(" · ")}.
    </p>
  );
}

/**
 * Reparación de Gemini (2026-12-17): Gemini estaba elegido y no respondió. Se dice claramente, con el motivo, y la
 * persona elige: volver a preguntar a Gemini o que responda el Entrenador Futsal Vision (sin hacerse pasar por Gemini).
 */
function FalloGemini({ motivo, ultima, ocupado, reintentar, alEntrenadorPropio }: { motivo: string; ultima: boolean; ocupado: boolean; reintentar: () => void; alEntrenadorPropio: () => void }) {
  return (
    <div className="mt-3 max-w-prose rounded-(--radius-panel) border-2 border-alerta bg-linea p-4" role={ultima ? "alert" : undefined} data-fallo-gemini>
      <p className="font-semibold">Gemini no ha podido responder</p>
      <p className="mt-1">{motivo}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Boton variante="secundario" onClick={reintentar} disabled={ocupado}>
          Volver a preguntar a Gemini
        </Boton>
        <Boton variante="secundario" onClick={alEntrenadorPropio}>
          Que responda el Entrenador Futsal Vision
        </Boton>
      </div>
    </div>
  );
}

/** Reparación de Gemini: pinta los bloques de `bloquesGemini` con elementos de React (nunca HTML del modelo). */
function TextoGemini({ texto }: { texto: string }) {
  const linea = (ts: Tramo[]) => ts.map((t, i) => (t.negrita ? <strong key={i}>{t.texto}</strong> : <span key={i}>{t.texto}</span>));
  return (
    <div className="mt-2 space-y-2" data-texto-gemini>
      {bloquesGemini(texto).map((b, i) =>
        b.tipo === "lista" ? (
          b.ordenada ? (
            <ol key={i} className="list-decimal space-y-1 pl-5">
              {b.elementos.map((e, j) => (
                <li key={j}>{linea(e)}</li>
              ))}
            </ol>
          ) : (
            <ul key={i} className="list-disc space-y-1 pl-5">
              {b.elementos.map((e, j) => (
                <li key={j}>{linea(e)}</li>
              ))}
            </ul>
          )
        ) : b.tipo === "titulo" ? (
          <p key={i} className="font-semibold">
            {linea(b.tramos)}
          </p>
        ) : (
          <p key={i} className="whitespace-pre-line">
            {linea(b.tramos)}
          </p>
        ),
      )}
    </div>
  );
}
