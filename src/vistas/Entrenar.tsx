"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useMemo, useRef, useState, type SubmitEvent } from "react";
import { FichaGrupo, IconoFundamento } from "@/components/Deporte";
import { SelectorParticipantes } from "@/components/SelectorParticipantes";
import {
  Aviso, Boton, Campo, Cargando, Confirmar, EnlaceBoton, EstadoVacio, Grupo, Marca, Pagina, Panel, Seccion,
} from "@/components/ui";
import { practicaPendiente, type ProgresoAprendizaje } from "@/domain/aprendizaje";
import { VERSION_BORRADOR, type BorradorSesion, type LecturaBorrador } from "@/domain/borrador";
import { cronometroNuevo, formatoReloj, pausar, reanudar, restaurar, transcurridoMs, type Cronometro } from "@/domain/cronometro";
import { ejercicioPorId } from "@/domain/ejercicios";
import { motorDeReglas } from "@/domain/entrenador";
import { leccionPorId, type Leccion } from "@/domain/lecciones";
import { NOMBRE_FUENTE_MOTIVO, explicarEleccion, type Motivo } from "@/domain/motivos";
import { prepararContexto, resumenDeDatos } from "@/domain/personalizacion";
import { NOMBRE_INTENSIDAD, NOMBRE_MATERIAL } from "@/domain/etiquetas";
import { GRUPOS_FUNDAMENTO, ejerciciosDeFundamento, esFundamento, infoFundamento, type IdFundamento } from "@/domain/fundamentos";
import { fechaLarga } from "@/domain/fechas";
import {
  aGuardada, actualTrasCambio, deGuardada, estadoGuia, iniciarGuia, msHastaSiguienteSegundo, pasoDelTic, posicionActual,
  primeraPendiente, sincronizar, trasCompletarSerie, type Guia, type Posicion,
} from "@/domain/guia";
import { describirReparto, repartoSeguro } from "@/domain/participantes";
import { NOMBRE_FASE, cicloDeFocos, sesionDelDia } from "@/domain/plan";
import {
  DESCRIPCION_MODO, NOMBRE_MODO, candidatosPrincipales, construirSesion, ejerciciosDisponibles, minutosDeItem, type EjercicioSesion, type SesionResuelta,
} from "@/domain/sesion";
import { AREAS, TEMAS, esArea, infoArea, type Area } from "@/domain/taxonomia";
import type { Dosis, Evaluacion, ItemRegistro, Modo, Participantes, Perfil, Plan, RegistroSesion } from "@/domain/types";
import { AccesosAreas } from "@/vistas/Areas";
import { PanelGuia } from "@/vistas/Guia";
import { actualizar, descartarBorrador, guardarBorrador, leerBorrador, nuevoId, registroGuardado, useApp } from "@/lib/almacen";
import { pitar, prepararSonido, vibrar } from "@/lib/sonido";
import { CLAVE_BORRADOR } from "@/domain/borrador";

export function VistaEntrenar() {
  const app = useApp();
  if (!app) return <Cargando />;
  const { perfil, plan, registros, aprendizaje, evaluaciones } = app.datos;

  if (!perfil) {
    return (
      <Pagina titulo="Entrenar">
        <EstadoVacio
          titulo="Primero, tu perfil"
          accion={<EnlaceBoton href="/perfil" variante="accion">Crear mi perfil</EnlaceBoton>}
        >
          Para preparar tu sesión necesitamos saber tu posición, tu nivel y el material que tienes.
        </EstadoVacio>
      </Pagina>
    );
  }
  return <Sesiones perfil={perfil} plan={plan} registros={registros} evaluaciones={evaluaciones} aprendizaje={aprendizaje} hoy={app.hoy} />;
}

/** Decide si hay una sesión pendiente de una carga anterior antes de mostrar la sesión de hoy. */
function Sesiones(props: { perfil: Perfil; plan: Plan | null; registros: RegistroSesion[]; evaluaciones: Evaluacion[]; aprendizaje?: ProgresoAprendizaje; hoy: string }) {
  const [lectura, setLectura] = useState<LecturaBorrador>(() => {
    const l = leerBorrador();
    // Si el registro con este id ya está guardado en el navegador (la pestaña se cerró justo después),
    // no queda nada pendiente. Se mira lo escrito en disco, no la memoria: si la escritura falló, el borrador se conserva.
    if (l.estado === "ok" && registroGuardado(l.borrador.id)) {
      descartarBorrador();
      return { estado: "ninguno" };
    }
    return l;
  });
  const [decidido, setDecidido] = useState<BorradorSesion | "nueva" | null>(null);
  const [confirmando, setConfirmando] = useState(false);

  if (decidido === null && lectura.estado === "ok") {
    const b = lectura.borrador;
    const hechas = b.items.reduce((t, i) => t + i.series.filter((s) => s.hecho).length, 0);
    const totales = b.items.reduce((t, i) => t + i.series.length, 0);
    return (
      <Pagina titulo="Entrenar" entrada="Tienes una sesión sin terminar.">
        <Panel className="space-y-4">
          <h2 className="titular text-2xl">Sesión pendiente</h2>
          <p className="max-w-prose">
            Empezaste el {fechaLarga(b.fecha)}. Llevas {hechas} de {totales} series y {formatoReloj(b.acumuladoMs)} de trabajo.{" "}
            {describirReparto(repartoSeguro(b.participantes))}, modo {NOMBRE_MODO[b.modo].toLowerCase()}.
          </p>
          <p className="max-w-prose text-grada-suave">
            Al continuar, el cronómetro vuelve en pausa: el tiempo con la página cerrada no cuenta.
          </p>
          <div className="flex flex-wrap gap-3">
            <Boton variante="accion" onClick={() => setDecidido(b)}>Continuar sesión</Boton>
            <Boton variante="peligro" onClick={() => setConfirmando(true)}>Descartar sesión</Boton>
          </div>
        </Panel>
        <Confirmar
          abierto={confirmando}
          titulo="¿Descartar la sesión en curso?"
          confirmar="Descartar sesión"
          onCancelar={() => setConfirmando(false)}
          onConfirmar={() => {
            descartarBorrador();
            setConfirmando(false);
            setLectura({ estado: "ninguno" });
          }}
        >
          Se perderán las {hechas} series que llevas registradas. Tu historial anterior no se toca.
        </Confirmar>
      </Pagina>
    );
  }

  return (
    <Sesion
      // Sin `key` por día: reiniciar el componente al pasar la medianoche perdería la sesión en curso.
      {...props}
      inicial={decidido !== null && decidido !== "nueva" ? decidido : null}
      avisoLectura={lectura.estado === "invalido" ? lectura.motivo : null}
      // Otra pestaña dejó una sesión pendiente (p. ej. al restaurar una copia) después de abrir esta: se ofrece, no se pisa.
      alHaberPendiente={(l) => { setLectura(l); setDecidido(null); }}
    />
  );
}

function textoDosis(d: Dosis, series: number): string {
  const trabajo = d.reps ? `${d.reps} repeticiones` : `${d.segundos} segundos`;
  if (series === 1 && d.segundos && d.segundos >= 120) return `${Math.round(d.segundos / 60)} minutos`;
  return `${series} ${series === 1 ? "serie" : "series"} de ${trabajo}, ${d.descansoSeg} s de descanso`;
}

function resumenItem({ ejercicio, series, segundos }: EjercicioSesion): string {
  const texto = textoDosis(segundos ? { ...ejercicio.dosis, segundos } : ejercicio.dosis, series);
  return texto.endsWith("minutos") ? texto : `${texto} (unos ${minutosDeItem({ ejercicio, series, segundos })} min)`;
}

/** Lo que cambia mientras se entrena. Se guarda entero como borrador tras cada cambio. */
interface Viva {
  id: string;
  fecha: string;
  planId?: string;
  modo: Modo;
  participantes: Participantes;
  minutosPlan: number;
  items: ItemRegistro[];
  previstos: (number | null)[];
  etapa: "en-curso" | "terminar";
  actual: number;
  crono: Cronometro;
  /** Fase guiada (trabajo o descanso). Su reloj se pausa y reanuda a la vez que `crono` y no se suma al total. */
  guia: Guia;
  rpe: number;
  fatiga: number;
  duracion: number;
  nota: string;
  creado: number;
  recuperada: boolean;
}

const INTERVALO_LATIDO_MS = 10_000;

/** La hora, aislada para usarla solo desde eventos y temporizadores, nunca al pintar. */
const ahoraMs = () => Date.now();

function aBorrador(v: Viva, ahora: number): BorradorSesion {
  return {
    version: VERSION_BORRADOR,
    id: v.id,
    fecha: v.fecha,
    planId: v.planId,
    modo: v.modo,
    participantes: v.participantes,
    items: v.items,
    previstos: v.previstos,
    etapa: v.etapa,
    ejercicioActual: v.actual,
    acumuladoMs: Math.round(transcurridoMs(v.crono, ahora)),
    guia: aGuardada(v.guia, ahora),
    minutosPlan: v.minutosPlan,
    rpe: v.rpe,
    fatiga: v.fatiga,
    duracion: Math.min(600, Math.max(0, Math.round(v.duracion) || 0)),
    nota: v.nota,
    creado: v.creado,
    actualizado: ahora,
  };
}

function deBorrador(b: BorradorSesion): Viva {
  return {
    id: b.id,
    fecha: b.fecha,
    planId: b.planId,
    modo: b.modo,
    participantes: b.participantes,
    minutosPlan: b.minutosPlan,
    items: b.items,
    previstos: b.previstos,
    etapa: b.etapa,
    actual: b.ejercicioActual,
    crono: restaurar(b.acumuladoMs),
    // Un borrador anterior al modo guiado no trae fase: se empieza a trabajar en la serie pendiente.
    guia: b.guia ? deGuardada(b.guia) : iniciarGuia(0, false),
    rpe: b.rpe,
    fatiga: b.fatiga,
    duracion: b.duracion,
    nota: b.nota,
    creado: b.creado,
    recuperada: true,
  };
}

function conSerie(items: ItemRegistro[], i: number, j: number, cambios: Partial<ItemRegistro["series"][number]>): ItemRegistro[] {
  return items.map((item, a) => (a !== i ? item : { ...item, series: item.series.map((s, b) => (b !== j ? s : { ...s, ...cambios })) }));
}

const mismaPosicion = (a: Posicion | null, b: Posicion | null) => a?.ejercicio === b?.ejercicio && a?.serie === b?.serie;

/** El ejercicio al que lleva «Pasar al siguiente»: el siguiente con series pendientes (dando la vuelta), si no es el mismo. */
function siguienteEjercicio(items: ItemRegistro[], p: Posicion | null): Posicion | null {
  if (!p) return null;
  const destino = posicionActual(items, p.ejercicio + 1);
  return destino && destino.ejercicio !== p.ejercicio ? destino : null;
}

/** «Por qué» de un ejercicio: cada motivo con su fuente (tu perfil, tu historial, tus evaluaciones o criterio general) y, aparte, los avisos. */
function MotivosDeEjercicio({ motivos }: { motivos: Motivo[] }) {
  const razones = motivos.filter((m) => !m.aviso);
  const avisos = motivos.filter((m) => m.aviso);
  return (
    <div className="text-sm text-grada-suave">
      <p>
        <span className="font-semibold">Por qué:</span>{" "}
        {razones.map((m) => (
          <span key={m.texto}>
            {m.texto} <span className="text-xs">({NOMBRE_FUENTE_MOTIVO[m.fuente].toLowerCase()})</span>{" "}
          </span>
        ))}
      </p>
      {avisos.length > 0 ? (
        <p>
          <span className="font-semibold">Ojo:</span>{" "}
          {avisos.map((m) => (
            <span key={m.texto}>
              {m.texto} <span className="text-xs">({NOMBRE_FUENTE_MOTIVO[m.fuente].toLowerCase()})</span>{" "}
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}

/** Qué datos de la persona ha usado la app hoy para ordenar los ejercicios, y cuáles faltan para afinar más. */
function DatosUsados({ datos }: { datos: { usados: string[]; faltan: string[] } }) {
  return (
    <details className="mb-4 max-w-prose rounded-(--radius-control) border border-borde bg-linea px-3 py-2">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">Cómo se ha preparado esta sesión</summary>
      <p className="text-sm text-grada-suave">
        Las restricciones (personas, material, nivel, molestias, edad y tiempo) deciden qué ejercicios son posibles. Estos datos solo cambian el orden entre los posibles.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
        {datos.usados.map((t) => (
          <li key={t}>{t}</li>
        ))}
        {datos.faltan.map((t) => (
          <li key={t} className="text-grada-suave">{t}</li>
        ))}
      </ul>
    </details>
  );
}

function Sesion({
  perfil, plan, registros, evaluaciones, aprendizaje, hoy, inicial, avisoLectura, alHaberPendiente,
}: {
  perfil: Perfil;
  plan: Plan | null;
  registros: RegistroSesion[];
  evaluaciones: Evaluacion[];
  aprendizaje?: ProgresoAprendizaje;
  hoy: string;
  inicial: BorradorSesion | null;
  avisoLectura: string | null;
  alHaberPendiente: (lectura: LecturaBorrador) => void;
}) {
  const sesionPlan = sesionDelDia(plan, hoy);
  const sugerencia = motorDeReglas.sugerir({ perfil, plan, registros, hoy }).find((s) => s.modoSugerido);

  const [viva, setViva] = useState<Viva | null>(() => (inicial ? deBorrador(inicial) : null));
  const [guardada, setGuardada] = useState<{ hechas: number; totales: number; duracion: number; rpe: number } | null>(null);
  const [errorAvance, setErrorAvance] = useState<string | null>(null);
  const [cambiando, setCambiando] = useState(false);
  const [conflicto, setConflicto] = useState(false);
  const [participantes, setParticipantes] = useState<Participantes>(perfil.participantesHabituales);
  const [modo, setModo] = useState<Modo>(sugerencia?.modoSugerido ?? "normal");
  // Enfoque por área. Se puede abrir ya elegido desde la página del área (`/entrenar?area=fisico`).
  // `useSearchParams` (y no `window.location`): en una navegación interna de Next la URL del
  // navegador todavía no ha cambiado cuando este componente se pinta por primera vez.
  // También por fundamento (`/entrenar?fundamento=pase`), desde la página del fundamento. El área manda.
  const parametros = useSearchParams();
  const pedida = parametros.get("area");
  const pedidoFundamento = parametros.get("fundamento");
  const [area, setArea] = useState<Area | null>(() => (esArea(pedida) ? pedida : null));
  const [fundamento, setFundamento] = useState<IdFundamento | null>(() =>
    !esArea(pedida) && esFundamento(pedidoFundamento) ? pedidoFundamento : null,
  );
  // También por lección (`/entrenar?leccion=perfil-corporal`), desde «Practícalo ahora». El área y el fundamento mandan.
  const pedidaLeccion = parametros.get("leccion");
  const [leccion, setLeccion] = useState<Leccion | null>(() =>
    !esArea(pedida) && !esFundamento(pedidoFundamento) && pedidaLeccion ? (leccionPorId(pedidaLeccion) ?? null) : null,
  );
  const elegirArea = (a: Area | null) => {
    setArea(a);
    setFundamento(null);
    setLeccion(null);
  };
  const elegirFundamento = (f: IdFundamento) => {
    setFundamento(f);
    setArea(null);
    setLeccion(null);
  };
  // Ejercicios de lecciones ya empezadas que aún no se han practicado: la sesión abre con uno si encaja.
  const practica = useMemo(() => practicaPendiente(aprendizaje, registros, hoy), [aprendizaje, registros, hoy]);
  // Perfil, historial y evaluaciones ordenan los ejercicios posibles de cada foco (no añaden ninguno que no encaje).
  const personal = useMemo(() => prepararContexto({ perfil, registros, evaluaciones, hoy }), [perfil, registros, evaluaciones, hoy]);
  const [ahora, setAhora] = useState(() => ahoraMs());
  // Preferencias del modo guiado durante esta sesión (no se guardan en los datos ni en las copias).
  const [sonido, setSonido] = useState(true);
  const [modoCancha, setModoCancha] = useState(false);
  const [saltando, setSaltando] = useState(false);

  const focos = useMemo(() => sesionPlan?.focos ?? cicloDeFocos(perfil).slice(0, 2), [sesionPlan, perfil]);
  const sesion: SesionResuelta = useMemo(
    () =>
      construirSesion({
        perfil, focos, participantes, modo, fecha: hoy, area: area ?? undefined, fundamento: fundamento ?? undefined,
        leccion: leccion?.id, practicaPendiente: practica, personal, descarga: sesionPlan?.fase === "descarga",
      }),
    [perfil, focos, participantes, modo, hoy, area, fundamento, leccion, practica, personal, sesionPlan?.fase],
  );
  const yaRegistrada = registros.some((r) => r.fecha === hoy);

  // Última sesión viva, para los guardados que no vienen de un evento (latido y cierre de página).
  const ultima = useRef<Viva | null>(viva);
  // Con otra pestaña escribiendo la misma sesión, esta deja de guardar el borrador hasta que se decida.
  const suspendida = useRef(false);
  useEffect(() => {
    ultima.current = viva;
  }, [viva]);

  /** Aplica un cambio y lo guarda en el momento, para que una recarga nunca pierda nada. */
  const aplicar = (nueva: Viva) => {
    const t = ahoraMs();
    ultima.current = nueva;
    setViva(nueva);
    setAhora(t);
    if (!suspendida.current) setErrorAvance(guardarBorrador(aBorrador(nueva, t)));
  };

  const seguirAqui = () => {
    suspendida.current = false;
    setConflicto(false);
    if (ultima.current) setErrorAvance(guardarBorrador(aBorrador(ultima.current, ahoraMs())));
  };

  const corriendo = viva?.crono.desde != null;
  useEffect(() => {
    if (!viva) return;
    const latir = () => {
      const v = ultima.current;
      if (v && !suspendida.current) setErrorAvance(guardarBorrador(aBorrador(v, ahoraMs())));
    };
    const alOcultar = () => {
      if (document.visibilityState === "hidden") latir();
    };
    const latido = corriendo ? setInterval(latir, INTERVALO_LATIDO_MS) : undefined;
    const alCambiarOtraPestana = (e: StorageEvent) => {
      if (e.key === CLAVE_BORRADOR || e.key === null) {
        suspendida.current = true;
        setConflicto(true);
      }
    };
    window.addEventListener("pagehide", latir);
    window.addEventListener("storage", alCambiarOtraPestana);
    document.addEventListener("visibilitychange", alOcultar);
    return () => {
      clearInterval(latido);
      window.removeEventListener("pagehide", latir);
      window.removeEventListener("storage", alCambiarOtraPestana);
      document.removeEventListener("visibilitychange", alOcultar);
    };
  }, [viva !== null, corriendo]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Señales del modo guiado. Sin sonido activado tampoco vibra. */
  const avisar = (tipo: "cuenta" | "fin-serie" | "a-trabajar") => {
    if (!sonido) return;
    pitar(tipo);
    if (tipo !== "cuenta") vibrar(tipo === "fin-serie" ? [200, 100, 200] : 400);
  };

  /** Marca como hecha la serie en curso y pasa a la fase siguiente: descanso si la ficha lo prevé, o trabajo. */
  const completarSerie = (v: Viva, p: Posicion, t: number) => {
    const items = conSerie(v.items, p.ejercicio, p.serie, { hecho: true });
    const actual = items[p.ejercicio].series.every((s) => s.hecho) ? primeraPendiente(items, p.ejercicio) : p.ejercicio;
    const descansoSeg = ejercicioPorId(items[p.ejercicio].ejercicioId)?.dosis.descansoSeg ?? 0;
    const quedaTrabajo = posicionActual(items, actual) !== null;
    aplicar({ ...v, items, actual, guia: trasCompletarSerie(descansoSeg, quedaTrabajo, t, v.crono.desde !== null) });
  };

  // Un solo tic por segundo mueve el reloj de la sesión y la cuenta atrás de la fase. `useEffectEvent`:
  // el intervalo no se rehace en cada pintado y siempre lee el estado más reciente.
  const tic = useEffectEvent(() => {
    const t = ahoraMs();
    setAhora(t);
    const v = ultima.current;
    if (!v || v.etapa !== "en-curso" || v.crono.desde === null) return;
    const e = estadoGuia(v.guia, v.items, v.previstos, v.actual, t);
    const paso = pasoDelTic(e, t);
    if (paso?.tipo === "serie-cumplida" && e.posicion) {
      completarSerie(v, e.posicion, paso.desde);
      avisar("fin-serie");
    } else if (paso?.tipo === "descanso-terminado") {
      aplicar({ ...v, guia: iniciarGuia(paso.desde, true) });
      avisar("a-trabajar");
    } else if (paso?.tipo === "cuenta") {
      avisar("cuenta");
    }
    // «esperando»: la serie venció con la página congelada; no se da por hecha sin que el usuario lo diga.
  });

  // El tic cae justo cuando el reloj de la fase cumple un segundo entero (también tras una pausa con
  // fracciones acumuladas). Si la sesión está en pausa, no hay tic.
  const desdeTramo = viva && corriendo ? (viva.guia.reloj.desde ?? viva.crono.desde) : null;
  useEffect(() => {
    if (desdeTramo === null) return;
    let intervalo: ReturnType<typeof setInterval> | undefined;
    const reloj = ultima.current?.guia.reloj;
    const primero = setTimeout(() => {
      tic();
      intervalo = setInterval(tic, 1000);
    }, reloj ? msHastaSiguienteSegundo(reloj, ahoraMs()) : 1000);
    return () => {
      clearTimeout(primero);
      clearInterval(intervalo);
    };
  }, [desdeTramo]);

  // Al recuperar una sesión, lleva la vista al ejercicio en el que se estaba.
  useEffect(() => {
    if (inicial) document.getElementById(`ejercicio-${inicial.ejercicioActual}`)?.scrollIntoView({ block: "center" });
  }, [inicial]);

  const empezar = () => {
    // Esta pestaña no tiene sesión en marcha: cualquier borrador guardado es de otra pestaña o de una restauración.
    // Empezar de nuevo lo sobrescribiría sin avisar.
    const guardado = leerBorrador();
    if (guardado.estado === "ok") {
      alHaberPendiente(guardado);
      return;
    }
    prepararSonido(); // el navegador solo deja sonar audio tras un gesto: este toque lo habilita
    const t = ahoraMs();
    aplicar({
      id: nuevoId(),
      fecha: hoy,
      // Con un área elegida no es la sesión del plan, aunque hoy haya una prevista.
      planId: sesionPlan && !area && !fundamento && !leccion ? plan?.id : undefined,
      modo,
      participantes: { total: sesion.reparto.total, porteros: sesion.reparto.porteros },
      minutosPlan: Math.max(1, sesion.minutos),
      items: sesion.ejercicios.map(({ ejercicio, series, segundos }) => ({
        ejercicioId: ejercicio.id,
        series: Array.from({ length: series }, () => ({
          hecho: false,
          ...(ejercicio.dosis.reps ? { reps: ejercicio.dosis.reps } : { segundos: segundos ?? ejercicio.dosis.segundos }),
        })),
      })),
      previstos: sesion.ejercicios.map(({ ejercicio, segundos }) => (ejercicio.dosis.reps ? null : (segundos ?? ejercicio.dosis.segundos ?? null))),
      etapa: "en-curso",
      actual: 0,
      crono: cronometroNuevo(t),
      guia: iniciarGuia(t, true),
      rpe: 6,
      fatiga: 2,
      duracion: perfil.minutosPorSesion,
      nota: "",
      creado: t,
      recuperada: false,
    });
    window.scrollTo({ top: 0 });
  };

  const cambiarSerie = (i: number, j: number, cambios: Partial<ItemRegistro["series"][number]>) => {
    if (!viva) return;
    const antes = posicionActual(viva.items, viva.actual);
    // Marcar a mano la serie que tocaba es lo mismo que «Serie hecha».
    if (cambios.hecho === true && antes?.ejercicio === i && antes.serie === j) {
      completarSerie(viva, antes, ahoraMs());
      return;
    }
    const items = conSerie(viva.items, i, j, cambios);
    const actual = actualTrasCambio(items, viva.actual, i, cambios.hecho);
    // Si la serie que toca cambia (se desmarca una o se marca otra), su fase empieza de cero.
    const guia = mismaPosicion(antes, posicionActual(items, actual)) ? viva.guia : iniciarGuia(ahoraMs(), corriendo);
    aplicar({ ...viva, items, actual, guia });
  };

  const alternarCronometro = () => {
    if (!viva) return;
    if (!corriendo) prepararSonido();
    const t = ahoraMs();
    // Sesión y fase se pausan y se reanudan en el mismo instante: nunca se desincronizan.
    aplicar({
      ...viva,
      crono: corriendo ? pausar(viva.crono, t) : reanudar(viva.crono, t),
      guia: sincronizar(viva.guia, !corriendo, t),
    });
  };

  const serieHecha = () => {
    const p = viva ? posicionActual(viva.items, viva.actual) : null;
    if (viva && p) completarSerie(viva, p, ahoraMs());
  };

  const saltarDescanso = () => {
    if (viva) aplicar({ ...viva, guia: iniciarGuia(ahoraMs(), corriendo) });
  };

  /** Deja pendientes las series que faltan (no se marcan como hechas) y pasa al siguiente ejercicio. */
  const pasarAlSiguiente = () => {
    setSaltando(false);
    if (!viva) return;
    const destino = siguienteEjercicio(viva.items, posicionActual(viva.items, viva.actual));
    if (destino) aplicar({ ...viva, actual: destino.ejercicio, guia: iniciarGuia(ahoraMs(), corriendo) });
  };

  const terminar = () => {
    if (!viva) return;
    const t = ahoraMs();
    const minutos = Math.round(transcurridoMs(viva.crono, t) / 60_000);
    aplicar({
      ...viva,
      etapa: "terminar",
      crono: pausar(viva.crono, t),
      guia: sincronizar(viva.guia, false, t),
      duracion: Math.min(600, Math.max(1, minutos >= 5 ? minutos : viva.minutosPlan)),
    });
    window.scrollTo({ top: 0 });
  };

  const abandonar = () => {
    descartarBorrador();
    ultima.current = null;
    suspendida.current = false;
    setConflicto(false);
    setViva(null);
    setErrorAvance(null);
    setCambiando(false);
  };

  const guardar = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!viva) return;
    const registro: RegistroSesion = {
      id: viva.id,
      fecha: viva.fecha,
      planId: viva.planId,
      modo: viva.modo,
      participantes: viva.participantes,
      items: viva.items,
      rpe: viva.rpe,
      fatiga: viva.fatiga,
      duracionMin: Math.min(600, Math.max(1, Math.round(viva.duracion) || 1)),
      nota: viva.nota.trim() ? viva.nota.trim().slice(0, 500) : undefined,
    };
    // El id del borrador es el del registro: guardar dos veces la misma sesión no la duplica.
    const guardado = actualizar((d) => ({ ...d, registros: [...d.registros.filter((r) => r.id !== registro.id), registro] }));
    if (!guardado) {
      // El historial no se pudo escribir: se conserva el borrador para poder reintentarlo.
      setErrorAvance("No se ha podido guardar la sesión en el historial. Tus datos siguen aquí: inténtalo de nuevo.");
      return;
    }
    descartarBorrador();
    ultima.current = null;
    suspendida.current = false;
    setConflicto(false);
    setGuardada({
      hechas: viva.items.reduce((t, i) => t + i.series.filter((s) => s.hecho).length, 0),
      totales: viva.items.reduce((t, i) => t + i.series.length, 0),
      duracion: registro.duracionMin,
      rpe: viva.rpe,
    });
    setViva(null);
    window.scrollTo({ top: 0 });
  };

  if (guardada) {
    return (
      <Pagina titulo="Sesión guardada">
        <Aviso tono="ok">
          Has completado {guardada.hechas} de {guardada.totales} series en {guardada.duracion} minutos, con un esfuerzo de {guardada.rpe} sobre 10.
        </Aviso>
        <div className="mt-5 flex flex-wrap gap-3">
          <EnlaceBoton href="/calendario">Ver el historial</EnlaceBoton>
          <EnlaceBoton href="/" variante="secundario">Volver al inicio</EnlaceBoton>
        </div>
      </Pagina>
    );
  }

  if (viva) {
    const hechas = viva.items.reduce((t, i) => t + i.series.filter((s) => s.hecho).length, 0);
    const totales = viva.items.reduce((t, i) => t + i.series.length, 0);
    const avisoError =
      errorAvance || conflicto ? (
        <div className="mb-4 space-y-3">
          {errorAvance ? <Aviso tono="error">{errorAvance}</Aviso> : null}
          {conflicto ? (
            <Aviso tono="error">
              Esta sesión se ha modificado o terminado en otra pestaña. Para no pisar sus datos, esta pestaña ha dejado de guardar el avance.
              <span className="mt-2 block">
                <Boton variante="secundario" onClick={seguirAqui}>Seguir en esta pestaña</Boton>
              </span>
            </Aviso>
          ) : null}
        </div>
      ) : null;

    if (viva.etapa === "terminar") {
      return (
        <Pagina titulo="¿Cómo ha ido?" entrada={`Has completado ${hechas} de ${totales} series.`}>
          {avisoError}
          <form onSubmit={guardar}>
            <Panel className="space-y-6">
              <Campo
                etiqueta={`Esfuerzo de la sesión: ${viva.rpe} sobre 10`}
                ayuda="1 es muy suave y 10 es lo máximo que puedes dar."
              >
                {(attrs) => (
                  <input
                    {...attrs}
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={viva.rpe}
                    onChange={(e) => aplicar({ ...viva, rpe: Number(e.target.value) })}
                    className="h-11 w-full max-w-md accent-pista"
                  />
                )}
              </Campo>
              <Grupo leyenda="Cómo estás de cansancio">
                {["Fresco", "Algo cansado", "Cansado", "Muy cansado", "Agotado"].map((texto, i) => (
                  <Marca key={texto} tipo="radio" name="fatiga" checked={viva.fatiga === i + 1} onChange={() => aplicar({ ...viva, fatiga: i + 1 })}>
                    {texto}
                  </Marca>
                ))}
              </Grupo>
              <Campo etiqueta="Duración (minutos)">
                {(attrs) => (
                  <input
                    {...attrs}
                    className="control max-w-32"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={600}
                    value={viva.duracion}
                    onChange={(e) => aplicar({ ...viva, duracion: e.target.valueAsNumber || 0 })}
                  />
                )}
              </Campo>
              <Campo etiqueta="Notas" ayuda="Opcional. Por ejemplo, qué te ha costado o alguna molestia.">
                {(attrs) => (
                  <textarea {...attrs} className="control max-w-xl" maxLength={500} value={viva.nota} onChange={(e) => aplicar({ ...viva, nota: e.target.value })} />
                )}
              </Campo>
              {viva.fatiga >= 4 ? (
                <Aviso tono="atencion">
                  Has terminado muy cansado. Mañana prioriza descansar; la próxima vez puedes usar el modo reducido o el de
                  recuperación.
                </Aviso>
              ) : null}
              <div className="flex flex-wrap gap-3">
                <Boton type="submit" variante="accion">Guardar sesión</Boton>
                <Boton variante="secundario" onClick={() => aplicar({ ...viva, etapa: "en-curso" })}>Volver a los ejercicios</Boton>
              </div>
            </Panel>
          </form>
        </Pagina>
      );
    }

    const reparto = repartoSeguro(viva.participantes);
    const estado = estadoGuia(viva.guia, viva.items, viva.previstos, viva.actual, ahora);
    const destino = siguienteEjercicio(viva.items, estado.posicion);
    // En modo cancha solo quedan los controles grandes; con todo hecho vuelve la lista para revisarla.
    const soloPanel = modoCancha && estado.posicion !== null;
    return (
      <Pagina titulo="Sesión en curso" entrada={`${describirReparto(reparto)}, modo ${NOMBRE_MODO[viva.modo].toLowerCase()}.`}>
        {avisoError}
        <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <p aria-live="polite" className="font-semibold">
            {hechas} de {totales} series hechas
          </p>
          <p role="timer" aria-label="Tiempo de trabajo" className="cifra text-2xl">
            {formatoReloj(transcurridoMs(viva.crono, ahora))}
          </p>
          <Boton variante="secundario" onClick={alternarCronometro}>
            {corriendo ? "Pausar cronómetro" : "Reanudar cronómetro"}
          </Boton>
        </div>
        {!corriendo ? (
          <div className="mb-4">
            <Aviso tono="atencion">
              {viva.recuperada
                ? "Sesión recuperada. El cronómetro está en pausa: el tiempo con la página cerrada no cuenta. Reanúdalo cuando sigas entrenando."
                : "Cronómetro en pausa."}
            </Aviso>
          </div>
        ) : null}
        <PanelGuia
          estado={estado}
          items={viva.items}
          enMarcha={corriendo}
          sonido={sonido}
          modoCancha={modoCancha}
          haySiguiente={destino !== null}
          onSerieHecha={serieHecha}
          onSaltarDescanso={saltarDescanso}
          onSiguienteEjercicio={() => setSaltando(true)}
          onAlternar={alternarCronometro}
          onSonido={() => {
            if (!sonido) prepararSonido();
            setSonido(!sonido);
          }}
          onModoCancha={() => setModoCancha(!modoCancha)}
        />
        <ol className="space-y-4" hidden={soloPanel}>
          {viva.items.map((item, i) => {
            const ejercicio = ejercicioPorId(item.ejercicioId);
            if (!ejercicio) return null;
            const completo = item.series.every((s) => s.hecho);
            const esActual = i === viva.actual && !completo;
            const previsto = viva.previstos[i];
            const recortado = previsto !== null && (ejercicio.dosis.segundos ?? 0) > previsto;
            return (
              <li key={item.ejercicioId} id={`ejercicio-${i}`} aria-current={esActual ? "step" : undefined}>
                <Panel className={completo ? "border-ok" : esActual ? "border-pista" : ""}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h2 className="titular text-2xl">
                      {i + 1}. {ejercicio.titulo}
                    </h2>
                    <p className="text-sm text-grada-suave">
                      {esActual ? <span className="font-semibold text-enlace">Ejercicio actual. </span> : null}
                      {TEMAS[ejercicio.temas[0]].nombre},{" "}
                      {textoDosis(previsto ? { ...ejercicio.dosis, segundos: previsto } : ejercicio.dosis, item.series.length)}
                    </p>
                  </div>
                  <p className="mt-1 max-w-prose">{ejercicio.objetivo}</p>

                  <details className="mt-2">
                    <summary className="min-h-11 cursor-pointer py-2 font-semibold text-enlace">Cómo se hace</summary>
                    <ol className="max-w-prose list-decimal space-y-1 pl-5">
                      {ejercicio.explicacion.map((paso) => (
                        <li key={paso}>{paso}</li>
                      ))}
                    </ol>
                    {ejercicio.participantes.adaptacion ? <p className="mt-2 max-w-prose">{ejercicio.participantes.adaptacion}</p> : null}
                    {recortado ? (
                      <p className="mt-2 max-w-prose text-grada-suave">
                        <span className="font-semibold text-grada">Versión corta:</span> en esta sesión dura {Math.round(previsto / 60)} min; la
                        ficha completa dura {Math.round((ejercicio.dosis.segundos ?? 0) / 60)} min. Si tienes tiempo, haz la completa.
                      </p>
                    ) : (
                      <p className="mt-2 max-w-prose text-grada-suave">
                        <span className="font-semibold text-grada">Si estás cansado:</span> {ejercicio.adaptacionFatiga}
                      </p>
                    )}
                    <p className="mt-2 max-w-prose text-grada-suave">
                      <span className="font-semibold text-grada">Precaución:</span> {ejercicio.riesgos.map((r) => r.precaucion).join(" ")}
                    </p>
                    <Link href={`/biblioteca/${ejercicio.id}`} className="mt-2 inline-block font-semibold text-enlace underline underline-offset-4">
                      Abrir la ficha completa
                    </Link>
                  </details>

                  <ul className="mt-3 space-y-2">
                    {item.series.map((serie, j) => {
                      const unidad = serie.reps !== undefined ? "repeticiones" : "segundos";
                      const valor = serie.reps ?? serie.segundos ?? 0;
                      return (
                        <li key={j} className="flex flex-wrap items-center gap-3">
                          <label className="flex min-h-11 min-w-28 items-center gap-3 font-semibold">
                            <input
                              type="checkbox"
                              className="size-6 accent-ok"
                              checked={serie.hecho}
                              onChange={(e) => cambiarSerie(i, j, { hecho: e.target.checked })}
                            />
                            Serie {j + 1}
                            <span className="sr-only"> de {ejercicio.titulo}</span>
                          </label>
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="number"
                              inputMode="numeric"
                              min={0}
                              max={unidad === "segundos" ? 7200 : 999}
                              className="control w-24"
                              value={valor}
                              onChange={(e) => {
                                const n = Math.min(unidad === "segundos" ? 7200 : 999, Math.max(0, Math.round(e.target.valueAsNumber || 0)));
                                cambiarSerie(i, j, unidad === "segundos" ? { segundos: n } : { reps: n });
                              }}
                            />
                            {unidad}
                            <span className="sr-only">
                              {" "}
                              en la serie {j + 1} de {ejercicio.titulo}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </Panel>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <Boton variante="accion" onClick={terminar}>Terminar sesión</Boton>
          <Boton variante="secundario" onClick={() => (hechas > 0 ? setCambiando(true) : abandonar())}>Cambiar la sesión</Boton>
        </div>
        <Confirmar
          abierto={cambiando}
          titulo="¿Cambiar la sesión?"
          confirmar="Descartar y cambiar"
          onCancelar={() => setCambiando(false)}
          onConfirmar={abandonar}
        >
          Se perderán las {hechas} series que llevas registradas en esta sesión. Tu historial anterior no se toca.
        </Confirmar>
        <Confirmar
          abierto={saltando}
          titulo="¿Pasar al siguiente ejercicio?"
          confirmar="Pasar al siguiente"
          variante="accion"
          onCancelar={() => setSaltando(false)}
          onConfirmar={pasarAlSiguiente}
        >
          {estado.posicion
            ? `Quedan ${viva.items[estado.posicion.ejercicio].series.filter((s) => !s.hecho).length} series sin hacer de ${
                ejercicioPorId(viva.items[estado.posicion.ejercicio].ejercicioId)?.titulo ?? "este ejercicio"
              }. No se marcan como hechas: volverán al final y puedes terminar la sesión sin ellas.`
            : null}
        </Confirmar>
      </Pagina>
    );
  }

  // Lo mismo que usará la sesión si se elige un fundamento: así el número de la tarjeta no promete de más.
  const candidatosHoy = candidatosPrincipales(
    ejerciciosDisponibles(perfil, repartoSeguro(participantes), modo).disponibles,
    modo,
    sesionPlan?.fase === "descarga",
    Boolean(personal.carga),
  );

  return (
    <Pagina
      titulo="Entrenar"
      entrada={
        sesionPlan
          ? `Sesión del plan: semana ${sesionPlan.semana}, fase de ${NOMBRE_FASE[sesionPlan.fase].toLowerCase()}.`
          : plan
            ? "Hoy no hay sesión en tu plan. Esta es una sesión libre con tus objetivos."
            : "Sesión libre con tus objetivos. Con un plan, cada día tendrá su propio enfoque."
      }
    >
      {avisoLectura ? (
        <div className="mb-4">
          <Aviso tono="atencion">
            Había una sesión guardada, pero no se ha podido recuperar. {avisoLectura} Si empiezas una nueva, la sustituirá.
          </Aviso>
        </div>
      ) : null}
      {yaRegistrada ? <div className="mb-4"><Aviso>Ya has registrado una sesión hoy. Puedes añadir otra si has vuelto a entrenar.</Aviso></div> : null}

      {/* 1. Qué quieres mejorar: el enfoque decide la sesión (lógica de siempre). */}
      <Seccion titulo="¿Qué quieres mejorar?">
        <Grupo
          leyenda="Enfoque de la sesión"
          ayuda={
            area
              ? infoArea(area).descripcion
              : fundamento
                ? `${infoFundamento(fundamento).nombre}: ${infoFundamento(fundamento).descripcion}`
                : leccion
                  ? `Práctica de la lección «${leccion.titulo}»: ${leccion.objetivo}`
                  : sesionPlan
                  ? "Los focos que tu plan tiene para hoy."
                  : "Una sesión variada con tus objetivos del perfil."
          }
        >
          <Marca tipo="radio" name="enfoque" checked={area === null && fundamento === null && leccion === null} onChange={() => elegirArea(null)}>
            {sesionPlan ? "Lo que toca en tu plan" : "Tus objetivos"}
          </Marca>
          {AREAS.map((a) => (
            <Marca key={a.id} tipo="radio" name="enfoque" checked={area === a.id} onChange={() => elegirArea(a.id)}>
              {a.nombre}
            </Marca>
          ))}
        </Grupo>
        {sugerencia ? (
          <div className="mt-4">
            <Aviso tono="atencion" titulo={sugerencia.titulo}>
              {sugerencia.motivo} Es una sugerencia automática a partir de tus registros, no un consejo médico.
            </Aviso>
          </div>
        ) : null}
      </Seccion>

      {/* 2. Fundamentos: ejercicios posibles hoy con quién entrenas, tu material, nivel y molestias. Elegir
          uno hace una sesión solo de ese fundamento (mismo grupo de opciones que el enfoque de arriba). */}
      <Seccion titulo="O entrena un fundamento" accion={<Link href="/academia" className="font-semibold text-enlace underline underline-offset-4">Ver la Academia</Link>}>
        <p className="mb-3 max-w-prose text-sm text-grada-suave">
          Elige uno para una sesión solo de ese fundamento. Debajo, cuántos ejercicios puedes hacer hoy, con {describirReparto(repartoSeguro(participantes))}.
          {personal.carga ? " Hoy no cuentan los intensos, por la carga de tu última sesión." : ""}
        </p>
        <div role="radiogroup" aria-label="Fundamento de la sesión" className="space-y-3">
          {GRUPOS_FUNDAMENTO.map((g) => (
            <div key={g.id}>
              <p className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-grada-suave">
                <FichaGrupo grupo={g.id} />
                {g.nombre}
              </p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {g.fundamentos.map((id) => {
                  const n = ejerciciosDeFundamento(candidatosHoy, id).length;
                  return (
                    <li key={id}>
                      <label className="relative block h-full cursor-pointer">
                        <input
                          type="radio"
                          name="enfoque"
                          checked={fundamento === id}
                          onChange={() => elegirFundamento(id)}
                          className="peer sr-only"
                        />
                        <span className="flex h-full min-h-14 items-center gap-2.5 rounded-(--radius-control) border-2 border-borde bg-linea px-3 py-2 hover:border-trazo/80 peer-checked:border-pista peer-checked:bg-seleccion peer-checked:text-sobre-seleccion peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foco peer-focus-visible:shadow-[0_0_0_2px_var(--color-foco-gap)]">
                          <IconoFundamento id={id} className="size-6 shrink-0" />
                          <span className="min-w-0 leading-tight">
                            <span className="block font-semibold">{infoFundamento(id).corto}</span>
                            <span className="block text-xs">{n === 0 ? "ninguno hoy" : n === 1 ? "1 posible" : `${n} posibles`}</span>
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </Seccion>

      {/* 3. Con quién entrenas (adapta ejercicios a jugadores de campo y porteros). */}
      <Seccion titulo="¿Con quién entrenas?">
        <Panel>
          <SelectorParticipantes valor={participantes} onChange={setParticipantes} />
        </Panel>
      </Seccion>

      {/* 4. Modo, duración y material: lo necesario, sin formularios largos. */}
      <Seccion titulo="Modo, tiempo y material">
        <Panel className="space-y-4">
          <Grupo leyenda="Modo de la sesión" ayuda={DESCRIPCION_MODO[modo]}>
            {(Object.keys(NOMBRE_MODO) as Modo[]).map((m) => (
              <Marca key={m} tipo="radio" name="modo" checked={modo === m} onChange={() => setModo(m)}>
                {NOMBRE_MODO[m]}
              </Marca>
            ))}
          </Grupo>
          <p className="text-sm text-grada-suave">
            Duración prevista: <span className="cifra text-base text-grada">{perfil.minutosPorSesion}</span> min. Material:{" "}
            {perfil.material.length > 0 ? perfil.material.map((m) => NOMBRE_MATERIAL[m].toLowerCase()).join(", ") : "ninguno"}.{" "}
            <Link href="/perfil" className="font-semibold text-enlace underline underline-offset-4">Cambiarlo en tu perfil</Link>
          </p>
        </Panel>
      </Seccion>

      {sesion.avisos.length > 0 ? (
        <div className="mt-4 space-y-3">
          {sesion.avisos.map((aviso) => (
            <Aviso key={aviso} tono="atencion">{aviso}</Aviso>
          ))}
        </div>
      ) : null}

      {/* 5. Resumen y comienzo. */}
      <Seccion titulo={`Tu sesión: unos ${sesion.minutos} minutos`}>
        <DatosUsados datos={resumenDeDatos(personal, evaluaciones)} />
        <ol className="space-y-2">
          {sesion.ejercicios.map((item, i) => (
            <li key={item.ejercicio.id} className="flex items-start gap-3 rounded-(--radius-control) border border-borde bg-linea px-3 py-3">
              <span aria-hidden="true" className="cifra grid size-9 shrink-0 place-items-center rounded-full bg-peto text-xl text-sobre-peto shadow-[0_0_0_2px_var(--color-noche),0_0_0_3.5px_var(--color-blanco)]">
                {i + 1}
              </span>
              <div className="min-w-0">
                <Link href={`/biblioteca/${item.ejercicio.id}`} className="font-semibold underline-offset-4 hover:underline">
                  {item.ejercicio.titulo}
                </Link>
                <p className="text-sm text-grada-suave">
                  {TEMAS[item.ejercicio.temas[0]].nombre}, {NOMBRE_INTENSIDAD[item.ejercicio.intensidad].toLowerCase()}.{" "}
                  {resumenItem(item)}.
                </p>
                <MotivosDeEjercicio motivos={explicarEleccion(item.ejercicio, { area, fundamento, leccion: area || fundamento ? null : leccion, practica, personal, focos: sesion.focos, posicion: perfil.posicion, reparto: sesion.reparto })} />
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-5">
          <Boton variante="accion" onClick={empezar} disabled={sesion.ejercicios.length === 0} className="min-h-14 px-8 text-lg">
            Empezar sesión
          </Boton>
        </div>
      </Seccion>

      <Seccion titulo="Ejercicios por área">
        <AccesosAreas />
      </Seccion>
    </Pagina>
  );
}
