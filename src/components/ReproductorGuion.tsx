"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { cronometroNuevo, formatoReloj, pausar, reanudar, restaurar, transcurridoMs, type Cronometro } from "@/domain/cronometro";
import { inicioSegmentoSeg, posicionEnGuion, totalGuionSeg, type Segmento } from "@/domain/mente";
import { IconoPausa, IconoPlay, IconoReiniciar } from "./Iconos";
import { Aviso, clasesBoton } from "./ui";

/**
 * Reproductor de guiones de Mente y Flow, con dos modos:
 * - «Lectura guiada»: el texto avanza solo, frase a frase, con sus silencios. Funciona siempre, sin
 *   voz y sin conexión.
 * - «Voz del dispositivo»: lee el guion con una voz sintética en español que el navegador declara
 *   instalada en el dispositivo (`localService`). Nunca se usa otra voz: si no hay una local, la voz no se
 *   ofrece y no se habla. No es un audio grabado.
 * Al pausar con voz a media frase, esa frase vuelve a empezar al reanudar (pausar a media frase no funciona
 * igual en todos los navegadores); si se pausa en su silencio, se sigue con la siguiente. Al ocultarse la
 * página (pantalla bloqueada u otra aplicación) se pausa todo.
 */

const VELOCIDADES = [
  { valor: 0.85, texto: "Más lenta" },
  { valor: 1, texto: "Normal" },
  { valor: 1.2, texto: "Más rápida" },
] as const;

type Modo = "texto" | "voz";

/** La hora, aislada para usarla solo desde eventos y temporizadores, nunca al pintar. */
const ahoraMs = () => Date.now();

function vocesLocales(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith("es"));
}

/**
 * Voces locales en español. `null` mientras no se sabe: al pintar en el servidor y en el primer segundo y
 * medio, porque los navegadores cargan las voces más tarde.
 */
function useVocesLocales(): SpeechSynthesisVoice[] | null {
  const cache = useRef<SpeechSynthesisVoice[] | null>(null);
  const [comprobado, setComprobado] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setComprobado(true), 1500);
    return () => clearTimeout(t);
  }, []);
  const voces = useSyncExternalStore(
    (avisar) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
      window.speechSynthesis.addEventListener("voiceschanged", avisar);
      return () => window.speechSynthesis.removeEventListener("voiceschanged", avisar);
    },
    () => {
      const v = vocesLocales();
      const previas = cache.current;
      // La misma referencia si son las mismas voces (por `voiceURI`), para no repintar en bucle.
      if (previas && v.length === previas.length && v.every((x, i) => x.voiceURI === previas[i].voiceURI)) return previas;
      cache.current = v;
      return v;
    },
    () => null,
  );
  if (voces === null) return null;
  return voces.length > 0 || comprobado ? voces : null;
}

export function ReproductorGuion({ segmentos }: { segmentos: Segmento[] }) {
  const id = useId();
  const voces = useVocesLocales();
  const hayVoz = (voces?.length ?? 0) > 0;
  const [modoElegido, setModo] = useState<Modo>("texto");
  // Si la voz local desaparece, se vuelve a la lectura guiada.
  const modo: Modo = modoElegido === "voz" && hayVoz ? "voz" : "texto";
  const [velocidad, setVelocidad] = useState<number>(1);
  const [anunciar, setAnunciar] = useState(true);
  const [reloj, setReloj] = useState<Cronometro>(() => restaurar(0));
  const [ahora, setAhora] = useState(0);
  // Modo voz: frase en curso, si está sonando y si está en el silencio que sigue a la frase.
  const [indiceVoz, setIndiceVoz] = useState(0);
  const [sonando, setSonando] = useState(false);
  const [silencioVoz, setSilencioVoz] = useState(false);
  const [errorVoz, setErrorVoz] = useState<string | null>(null);
  const silencio = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const vigilante = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const enCurso = useRef<SpeechSynthesisUtterance | null>(null);
  const vocesRef = useRef(voces);
  const turno = useRef(0);

  useEffect(() => {
    vocesRef.current = voces;
  }, [voces]);

  const total = totalGuionSeg(segmentos, velocidad);
  const enMarchaTexto = reloj.desde !== null;
  const transcurrido = Math.min(total, transcurridoMs(reloj, ahora) / 1000);
  const posTexto = posicionEnGuion(segmentos, transcurrido, velocidad);
  const terminadoTexto = posTexto.indice >= segmentos.length;
  const actual = modo === "texto" ? Math.min(posTexto.indice, segmentos.length - 1) : Math.min(indiceVoz, segmentos.length - 1);
  const enMarcha = modo === "texto" ? enMarchaTexto && !terminadoTexto : sonando;
  const terminado = modo === "texto" ? terminadoTexto : indiceVoz >= segmentos.length;
  const enSilencio = !terminado && (modo === "texto" ? posTexto.enSilencio : sonando && silencioVoz);

  // Lectura guiada: un tic cada 250 ms mientras avanza; al llegar al final se detiene.
  useEffect(() => {
    if (modo !== "texto" || !enMarchaTexto) return;
    const t = setInterval(() => {
      const n = ahoraMs();
      setAhora(n);
      if (transcurridoMs(reloj, n) / 1000 >= total) setReloj((r) => pausar(r, n));
    }, 250);
    return () => clearInterval(t);
  }, [modo, enMarchaTexto, reloj, total]);

  const pararVoz = () => {
    turno.current++;
    clearTimeout(silencio.current);
    clearTimeout(vigilante.current);
    enCurso.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSonando(false);
  };

  const fallarVoz = (mensaje: string) => {
    pararVoz();
    setErrorVoz(mensaje);
  };

  const decir = (i: number, rate: number) => {
    const mio = ++turno.current;
    clearTimeout(silencio.current);
    clearTimeout(vigilante.current);
    setErrorVoz(null);
    setSilencioVoz(false);
    window.speechSynthesis.cancel();
    if (i >= segmentos.length) {
      enCurso.current = null;
      setIndiceVoz(segmentos.length);
      setSonando(false);
      return;
    }
    // Privacidad: solo una voz que el navegador declara instalada en el dispositivo; si no la hay, no se habla.
    const voz = vocesRef.current?.[0];
    if (!voz?.localService) {
      fallarVoz("No hay una voz en español instalada en este dispositivo. Sigue con la lectura guiada.");
      return;
    }
    const u = new SpeechSynthesisUtterance(segmentos[i].texto);
    try {
      u.voice = voz;
    } catch {
      // Si el navegador no acepta la voz local, no se habla: nunca se cae en otra voz que podría no ser local.
      fallarVoz("La voz del dispositivo no se puede usar en este navegador. Sigue con la lectura guiada.");
      return;
    }
    u.lang = voz.lang;
    setIndiceVoz(i);
    setSonando(true);
    u.rate = rate;
    // Se guarda la frase en curso: algunos navegadores la descartan y nunca avisan de que ha terminado.
    enCurso.current = u;
    u.onstart = () => clearTimeout(vigilante.current);
    u.onend = () => {
      if (turno.current !== mio) return;
      enCurso.current = null;
      setSilencioVoz(true);
      silencio.current = setTimeout(() => {
        if (turno.current === mio) decir(i + 1, rate);
      }, (segmentos[i].pausaSeg ?? 0) * 1000);
    };
    u.onerror = (e) => {
      if (turno.current !== mio || e.error === "canceled" || e.error === "interrupted") return;
      fallarVoz("La voz del dispositivo ha fallado. Puedes seguir con la lectura guiada.");
    };
    // Si la voz no llega a empezar en 3 s, se avisa en lugar de quedarse «sonando» sin sonar.
    vigilante.current = setTimeout(() => {
      if (turno.current === mio && enCurso.current === u) fallarVoz("La voz del dispositivo no ha empezado. Puedes seguir con la lectura guiada.");
    }, 3000);
    window.speechSynthesis.speak(u);
  };

  // Al salir de la página, que no siga hablando.
  useEffect(() => () => pararVoz(), []);

  // Al ocultarse la página se pausa todo: ni una voz cortada que parece sonar ni una lectura que avanza sin que nadie la vea.
  const pausarTodo = () => {
    if (sonando) {
      const enSuSilencio = silencioVoz;
      pararVoz();
      if (enSuSilencio) setIndiceVoz((i) => i + 1);
      setSilencioVoz(false);
    }
    if (reloj.desde !== null) setReloj((r) => pausar(r, ahoraMs()));
  };
  const pausarTodoRef = useRef(pausarTodo);
  useEffect(() => {
    pausarTodoRef.current = pausarTodo;
  });
  useEffect(() => {
    const alOcultar = () => {
      if (document.visibilityState === "hidden") pausarTodoRef.current();
    };
    document.addEventListener("visibilitychange", alOcultar);
    window.addEventListener("pagehide", alOcultar);
    return () => {
      document.removeEventListener("visibilitychange", alOcultar);
      window.removeEventListener("pagehide", alOcultar);
    };
  }, []);

  const irA = (i: number) => {
    setErrorVoz(null);
    if (modo === "voz") {
      if (sonando) decir(i, velocidad);
      else {
        setIndiceVoz(i);
        setSilencioVoz(false);
      }
      return;
    }
    const n = ahoraMs();
    const t = inicioSegmentoSeg(segmentos, i, velocidad) * 1000;
    setAhora(n);
    setReloj(enMarchaTexto ? { acumuladoMs: t, desde: n } : restaurar(t));
  };

  const alternar = () => {
    if (modo === "voz") {
      if (sonando) {
        const enSuSilencio = silencioVoz;
        pararVoz();
        setSilencioVoz(false);
        // Pausado en el silencio: al reanudar se sigue con la frase siguiente, sin repetir la que ya se oyó.
        if (enSuSilencio) setIndiceVoz((i) => i + 1);
      } else decir(terminado ? 0 : indiceVoz, velocidad);
      return;
    }
    const n = ahoraMs();
    setAhora(n);
    if (terminadoTexto) setReloj(cronometroNuevo(n));
    else setReloj(enMarchaTexto ? pausar(reloj, n) : reanudar(reloj, n));
  };

  const reiniciar = () => {
    pararVoz();
    setErrorVoz(null);
    setIndiceVoz(0);
    setSilencioVoz(false);
    setReloj(restaurar(0));
    setAhora(ahoraMs());
  };

  const cambiarVelocidad = (v: number) => {
    setVelocidad(v);
    if (modo === "voz") {
      if (sonando) decir(silencioVoz ? indiceVoz + 1 : indiceVoz, v);
      return;
    }
    // La frase en curso vuelve a empezar a la nueva velocidad; si ya había terminado, sigue terminada.
    const n = ahoraMs();
    const t = (terminadoTexto ? totalGuionSeg(segmentos, v) : inicioSegmentoSeg(segmentos, posTexto.indice, v)) * 1000;
    setAhora(n);
    setReloj(enMarchaTexto && !terminadoTexto ? { acumuladoMs: t, desde: n } : restaurar(t));
  };

  const cambiarModo = (m: Modo) => {
    pararVoz();
    setErrorVoz(null);
    setSilencioVoz(false);
    const indice = terminado ? segmentos.length : actual;
    setReloj(restaurar(inicioSegmentoSeg(segmentos, indice, velocidad) * 1000));
    setIndiceVoz(indice);
    setModo(m);
  };

  // Progreso por tiempo en los dos modos (con voz, hasta el comienzo de la frase en curso).
  const hechoSeg = modo === "texto" ? transcurrido : inicioSegmentoSeg(segmentos, Math.min(indiceVoz, segmentos.length), velocidad);
  const restante = Math.max(0, total - hechoSeg);
  const explicacion = `${id}-voz`;
  const empezado = modo === "texto" ? transcurrido > 0 : indiceVoz > 0;
  const anuncio =
    !anunciar || modo !== "texto" || !enMarcha ? "" : enSilencio ? `Silencio de ${segmentos[actual].pausaSeg ?? 0} segundos.` : segmentos[actual].texto;

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-2 font-semibold">Cómo quieres seguirla</legend>
        <div className="flex flex-wrap gap-2">
          {([
            ["texto", "Lectura guiada (sin voz)"],
            ["voz", "Voz del dispositivo"],
          ] as const).map(([m, texto]) => (
            <label key={m} className={`relative ${m === "voz" && !hayVoz ? "opacity-60" : ""}`}>
              <input
                type="radio"
                name={`${id}-modo`}
                className="peer sr-only"
                checked={modo === m}
                disabled={m === "voz" && !hayVoz}
                aria-describedby={m === "voz" ? explicacion : undefined}
                onChange={() => cambiarModo(m)}
              />
              <span className="flex min-h-11 cursor-pointer items-center rounded-(--radius-control) border-[1.5px] border-borde-control bg-linea px-4 peer-checked:border-pista peer-checked:bg-pista peer-checked:font-semibold peer-checked:text-linea peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-peto peer-disabled:cursor-not-allowed">
                {texto}
              </span>
            </label>
          ))}
        </div>
        <p id={explicacion} className="mt-2 max-w-prose text-sm text-grada-suave">
          {voces === null
            ? "Comprobando las voces de tu dispositivo…"
            : hayVoz
              ? `Voz sintética en español instalada en tu dispositivo (${voces[0].name}). Según tu navegador, el texto no sale del dispositivo y funciona sin conexión. No es un audio grabado.`
              : "La voz no está disponible: tu dispositivo no tiene una voz en español instalada que funcione sin conexión. Puedes instalar una en los ajustes de voz o de accesibilidad del sistema. La lectura guiada funciona igual."}
        </p>
      </fieldset>

      {errorVoz ? <Aviso tono="error">{errorVoz}</Aviso> : null}

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={alternar} className={clasesBoton("accion", "min-w-36")}>
          {enMarcha ? <IconoPausa /> : <IconoPlay />}
          {enMarcha ? "Pausar" : terminado ? "Empezar de nuevo" : empezado ? "Continuar" : "Empezar"}
        </button>
        <button type="button" onClick={reiniciar} className={clasesBoton("secundario")}>
          <IconoReiniciar />
          Reiniciar
        </button>
        <button type="button" onClick={() => irA(Math.max(0, actual - 1))} disabled={actual === 0} className={clasesBoton("secundario")}>
          Frase anterior
        </button>
        <button
          type="button"
          onClick={() => irA(Math.min(segmentos.length - 1, actual + 1))}
          disabled={actual >= segmentos.length - 1}
          className={clasesBoton("secundario")}
        >
          Frase siguiente
        </button>
      </div>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <span>
            {terminado ? "Terminada" : `Frase ${actual + 1} de ${segmentos.length}`}
            {enSilencio ? " · silencio para hacerlo" : ""}
          </span>
          <span className="cifra">Quedan unos {formatoReloj(restante * 1000)}</span>
        </div>
        <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-full bg-pista-clara">
          <div className="h-full bg-pista motion-safe:transition-[width]" style={{ width: `${Math.round(Math.min(1, hechoSeg / total) * 100)}%` }} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <legend className="float-left text-sm font-semibold">Velocidad de lectura</legend>
          <div className="flex overflow-hidden rounded-(--radius-control) border-[1.5px] border-borde-control">
            {VELOCIDADES.map((v) => (
              <label key={v.valor} className="relative">
                <input
                  type="radio"
                  name={`${id}-velocidad`}
                  className="peer sr-only"
                  checked={velocidad === v.valor}
                  onChange={() => cambiarVelocidad(v.valor)}
                />
                <span className="flex min-h-11 cursor-pointer items-center bg-linea px-3 text-sm peer-checked:bg-pista peer-checked:font-semibold peer-checked:text-linea peer-focus-visible:outline-3 peer-focus-visible:-outline-offset-3 peer-focus-visible:outline-peto">
                  {v.texto}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-pista" checked={anunciar} onChange={(e) => setAnunciar(e.target.checked)} />
          Anunciar las frases al lector de pantalla (lectura guiada)
        </label>
      </div>

      <section aria-labelledby={`${id}-transcripcion`}>
        <h2 id={`${id}-transcripcion`} className="titular text-2xl">Transcripción</h2>
        <p className="mb-2 text-sm text-grada-suave">Pulsa una frase para ir a ella.</p>
        <ol className="space-y-1">
          {segmentos.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                aria-current={i === actual && !terminado ? "step" : undefined}
                onClick={() => irA(i)}
                className={`flex min-h-11 w-full gap-3 rounded-(--radius-control) px-3 py-2 text-left ${
                  i === actual && !terminado ? "bg-pista-clara font-semibold" : "hover:bg-linea"
                }`}
              >
                <span className="cifra text-pista-oscura">{i + 1}</span>
                <span>
                  {s.texto}
                  {s.pausaSeg ? <span className="mt-1 block text-sm font-normal text-grada-suave">Silencio de {s.pausaSeg} segundos</span> : null}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Lectura guiada: la frase nueva, o el silencio, se anuncia al lector de pantalla (se puede desactivar). Con voz no, para no hablar a la vez. */}
      <p className="sr-only" aria-live="polite">
        {anuncio}
      </p>
    </div>
  );
}
