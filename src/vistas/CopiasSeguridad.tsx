"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Aviso, Boton, Campo, Confirmar, Grupo, Marca, Panel } from "@/components/ui";
import { MAX_BYTES_COPIA, combinarDatos, resumirDatos, type CopiaLeida, type LecturaPrevia, type ResumenDatos } from "@/domain/copia";
import { fechaLarga } from "@/domain/fechas";
import { OPCIONES_RECORDATORIO, TEXTO_AVISO_COPIA, cambiarRecordatorio, diasDesde, fechaLocal, type DiasRecordatorio } from "@/domain/respaldo";
import { datosActuales, useApp } from "@/lib/almacen";
import { ErrorCifrado, MIN_CONTRASENA } from "@/lib/cifrado";
import { useEnLinea } from "@/lib/conexion";
import {
  ErrorCopia, abrirCopia, aplicarRestauracion, deshacerUltimaRestauracion, descargarCopia, descargarIlegible, descartarPrevia, leerIlegible,
  prepararCopia, previaDisponible, registrarCopiaHecha, tamanoPrevia,
} from "@/lib/copias";
import { actualizarRespaldo, useRespaldo } from "@/lib/respaldo";

type Mensaje = { tono: "ok" | "error" | "atencion"; texto: string };
type Modo = "combinar" | "reemplazar";

const kb = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
/** El día local de un instante guardado en UTC (con la hora local, una copia de las 00:30 no sale como «ayer»). */
const diaDe = (iso: string) => fechaLarga(fechaLocal(iso));
/** Por encima de este tamaño de datos propios se avisa: el límite habitual de localStorage ronda los 5 MB. */
const AVISO_TAMANO = 4 * 1024 * 1024;

const TEXTO_RECORDATORIO: Record<DiasRecordatorio, string> = { 0: "No recordármelo", 7: "Cada 7 días", 14: "Cada 14 días", 30: "Cada 30 días" };

/** Un mensaje pensado para la persona solo si el error lo es; cualquier otro se resume sin texto técnico ni en inglés. */
const textoError = (e: unknown) => (e instanceof ErrorCopia || e instanceof ErrorCifrado ? e.message : "Ha ocurrido un error inesperado.");

function lineaResumen(r: ResumenDatos): string {
  const partes = [plural(r.sesiones, "sesión", "sesiones"), plural(r.evaluaciones, "evaluación", "evaluaciones")];
  if (r.plan) partes.push(`plan de ${r.plan.semanas} semanas`);
  return partes.join(", ");
}

export function CopiasSeguridad() {
  const app = useApp();
  const respaldo = useRespaldo();
  const enLinea = useEnLinea();
  const archivo = useRef<HTMLInputElement>(null);
  const [mensaje, setMensaje] = useState<Mensaje | null>(null);
  const [exportando, setExportando] = useState(false);
  const [usarClave, setUsarClave] = useState(false);
  const [clave, setClave] = useState("");
  const [claveRepetida, setClaveRepetida] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [errorClave, setErrorClave] = useState<string | null>(null);

  // Restaurar: archivo leído, contraseña pedida, vista previa y modo.
  const [cifrado, setCifrado] = useState<{ texto: string; nombre: string } | null>(null);
  const [claveArchivo, setClaveArchivo] = useState("");
  const [errorArchivo, setErrorArchivo] = useState<string | null>(null);
  const [abriendo, setAbriendo] = useState(false);
  const [porRestaurar, setPorRestaurar] = useState<{ copia: CopiaLeida; nombre: string } | null>(null);
  const [notaVistaPrevia, setNotaVistaPrevia] = useState<string | null>(null);
  const [modo, setModo] = useState<Modo>("combinar");
  const [previa, setPrevia] = useState<LecturaPrevia>(() => previaDisponible());
  const [ilegible, setIlegible] = useState<boolean>(() => leerIlegible() !== null);
  const [deshaciendo, setDeshaciendo] = useState(false);
  const [descartando, setDescartando] = useState(false);

  const [almacenamiento, setAlmacenamiento] = useState<{ persistido: boolean | null; uso: number | null; cuota: number | null }>({ persistido: null, uso: null, cuota: null });
  const [refresco, setRefresco] = useState(0);
  useEffect(() => {
    let vivo = true;
    void (async () => {
      try {
        const persistido = (await navigator.storage?.persisted?.()) ?? null;
        const estimacion = await navigator.storage?.estimate?.();
        if (vivo) setAlmacenamiento({ persistido, uso: estimacion?.usage ?? null, cuota: estimacion?.quota ?? null });
      } catch {
        if (vivo) setAlmacenamiento({ persistido: null, uso: null, cuota: null });
      }
    })();
    return () => { vivo = false; };
  }, [refresco]);

  const tamano = useMemo(() => (app ? new Blob([JSON.stringify(app.datos)]).size : 0), [app]);
  if (!app || !respaldo) return null;
  const { datos, hoy } = app;
  const actualResumen = resumirDatos(datos, null);
  const tamanoDePrevia = previa.estado === "ok" ? tamanoPrevia() : 0;

  const limpiarClaves = () => { setClave(""); setClaveRepetida(""); setVerClave(false); setErrorClave(null); };

  const exportar = async () => {
    setMensaje(null);
    setErrorClave(null);
    if (usarClave) {
      if (clave.length < MIN_CONTRASENA) {
        setErrorClave(`La contraseña debe tener al menos ${MIN_CONTRASENA} caracteres.`);
        return;
      }
      if (clave !== claveRepetida) {
        setErrorClave("Las dos contraseñas no coinciden. Escríbelas de nuevo: si te equivocas aquí, la copia no se podría abrir.");
        return;
      }
    }
    setExportando(true);
    try {
      const copia = await prepararCopia({ hoy, contrasena: usarClave ? clave : undefined });
      descargarCopia(copia);
      const anotada = registrarCopiaHecha(copia.sesiones);
      setMensaje({
        tono: copia.sinIntegridad || !anotada ? "atencion" : "ok",
        texto:
          `Copia descargada${copia.cifrada ? " y protegida con contraseña" : ""}: ${plural(copia.sesiones, "sesión", "sesiones")}` +
          `${copia.conSesionPendiente ? " y tu sesión en curso" : ""}. Guárdala fuera de este dispositivo, en un lugar seguro. ` +
          (copia.cifrada ? "Sin la contraseña no se puede recuperar. " : "") +
          (copia.sinIntegridad ? "Este navegador no pudo añadir la comprobación de integridad ni incluir la sesión en curso. " : "") +
          (anotada ? "" : "No se pudo anotar la fecha de esta copia en el dispositivo."),
      });
      limpiarClaves();
      setUsarClave(false);
    } catch (e) {
      setMensaje({ tono: "error", texto: `No se ha podido crear la copia. ${textoError(e)} Tus datos no se han modificado.` });
    } finally {
      setExportando(false);
    }
  };

  /** Desde la vista previa: guarda una copia de lo de ahora antes de cambiar nada. */
  const descargarAntes = async () => {
    setNotaVistaPrevia(null);
    try {
      const copia = await prepararCopia({ hoy });
      descargarCopia(copia);
      registrarCopiaHecha(copia.sesiones);
      setNotaVistaPrevia(`Copia descargada. ${plural(copia.sesiones, "sesión", "sesiones")}${copia.conSesionPendiente ? " y tu sesión en curso" : ""}.`);
    } catch (e) {
      setNotaVistaPrevia(`No se ha podido crear la copia. ${textoError(e)}`);
    }
  };

  const mostrarCopia = (resultado: Awaited<ReturnType<typeof abrirCopia>>, nombre: string, texto: string) => {
    if (resultado.ok) {
      setCifrado(null);
      setClaveArchivo("");
      setErrorArchivo(null);
      setMensaje(null);
      setNotaVistaPrevia(null);
      setModo("combinar");
      setPorRestaurar({ copia: resultado.copia, nombre });
    } else if (resultado.codigo === "cifrada") {
      setCifrado({ texto, nombre });
    } else if (resultado.codigo === "contrasena") {
      setErrorArchivo(resultado.error);
    } else {
      setCifrado(null);
      setMensaje({ tono: "error", texto: `No se ha importado nada. ${resultado.error} Tus datos no se han modificado.` });
    }
  };

  const leer = async (fichero: File | undefined) => {
    if (archivo.current) archivo.current.value = "";
    if (!fichero) return;
    if (fichero.size > MAX_BYTES_COPIA * 2) {
      setMensaje({ tono: "error", texto: "No se ha importado nada. El archivo es demasiado grande para ser una copia de Futsal Vision." });
      return;
    }
    setAbriendo(true);
    try {
      const texto = await fichero.text();
      mostrarCopia(await abrirCopia(texto), fichero.name, texto);
    } catch {
      setMensaje({ tono: "error", texto: "No se ha importado nada. No se ha podido leer el archivo. Tus datos no se han modificado." });
    } finally {
      setAbriendo(false);
    }
  };

  const abrirConClave = async () => {
    if (!cifrado) return;
    setAbriendo(true);
    setErrorArchivo(null);
    try {
      mostrarCopia(await abrirCopia(cifrado.texto, claveArchivo), cifrado.nombre, cifrado.texto);
    } finally {
      setAbriendo(false);
    }
  };

  const restaurar = () => {
    if (!porRestaurar) return;
    const { copia } = porRestaurar;
    const r = aplicarRestauracion(copia, modo);
    setPorRestaurar(null);
    setPrevia(previaDisponible());
    setIlegible(leerIlegible() !== null);
    setRefresco((n) => n + 1);
    if (r.ok) {
      const pendiente =
        r.borrador === "restaurado" ? " Se ha recuperado una sesión en curso: la verás al entrar en Entrenar."
        : r.borrador === "conservado" || r.borrador === "ilegible-conservado" ? " Tu sesión en curso de este dispositivo no se ha tocado."
        : "";
      setMensaje({ tono: "ok", texto: `Copia restaurada. Se ha releído lo guardado en este navegador y coincide con la copia. Antes se guardó una copia automática de tus datos anteriores, por si quieres deshacerlo.${pendiente}` });
    } else {
      setMensaje({ tono: r.revertido ? "error" : "atencion", texto: `No se ha restaurado la copia. ${r.error}` });
    }
  };

  const deshacer = () => {
    setDeshaciendo(false);
    const r = deshacerUltimaRestauracion();
    setPrevia(previaDisponible());
    setRefresco((n) => n + 1);
    setMensaje(
      r.ok
        ? { tono: "ok", texto: "Se han recuperado tus datos de antes de la restauración. Lo que tenías hasta ahora queda como copia automática, por si quieres volver." }
        : { tono: r.revertido ? "error" : "atencion", texto: `No se ha podido deshacer. ${r.error}` },
    );
  };

  // --- vista previa ---
  const copiaResumen = porRestaurar ? resumirDatos(porRestaurar.copia.datos, porRestaurar.copia.sesionPendiente) : null;
  let efectoCombinar: { nuevos: number; repetidos: number; evaluaciones: number } | null = null;
  if (porRestaurar) {
    try {
      const c = combinarDatos(datosActuales(), porRestaurar.copia.datos);
      efectoCombinar = { nuevos: c.nuevosRegistros, repetidos: porRestaurar.copia.datos.registros.length - c.nuevosRegistros, evaluaciones: c.nuevasEvaluaciones };
    } catch {
      efectoCombinar = null;
    }
  }

  const ultima = respaldo.ultimaCopia;
  const dias = ultima ? diasDesde(ultima, hoy) : null;
  const casiLleno = almacenamiento.uso !== null && almacenamiento.cuota !== null && almacenamiento.cuota > 0 && almacenamiento.uso / almacenamiento.cuota > 0.8;
  const esDeshacer = previa.estado === "ok" && previa.previa.origen === "deshacer";

  return (
    <>
      {/* Región viva siempre presente: los lectores de pantalla anuncian lo que se inserta en ella. */}
      <div aria-live="polite" aria-atomic="true" className="mb-4 empty:hidden">
        {mensaje ? <Aviso tono={mensaje.tono}>{mensaje.texto}</Aviso> : null}
      </div>

      <Panel className="space-y-3">
        <h3 className="titular text-xl">Estado de tus datos</h3>
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
          <dt className="font-semibold">Conexión</dt>
          <dd>{enLinea ? "Con conexión. La app no la necesita para entrenar." : "Sin conexión. Puedes seguir entrenando y guardando."}</dd>
          <dt className="font-semibold">Dónde se guardan</dt>
          <dd>Solo en este dispositivo y este navegador. No hay copia en la nube ni se envían a ningún servidor.</dd>
          <dt className="font-semibold">Espacio que ocupan</dt>
          <dd>
            {kb(tamano)}
            {tamano > AVISO_TAMANO ? <strong className="text-alerta"> Te acercas al límite del navegador: descarga una copia.</strong> : null}
            {tamanoDePrevia > 0 ? ` La copia automática previa ocupa ${kb(tamanoDePrevia)} más (puedes descartarla para liberar espacio).` : ""}
          </dd>
          <dt className="font-semibold">Última copia</dt>
          <dd>
            {ultima
              ? `${diaDe(ultima)} (${dias === 0 ? "hoy" : dias === 1 ? "ayer" : `hace ${dias} días`}), con ${plural(respaldo.sesionesEnUltimaCopia, "sesión", "sesiones")}. Indica cuándo se creó el archivo, no dónde lo guardaste.`
              : "Todavía no has creado ninguna desde este dispositivo."}
          </dd>
          <dt className="font-semibold">Protección del navegador</dt>
          <dd>
            {almacenamiento.persistido === null
              ? "Este navegador no informa de si protege tus datos."
              : almacenamiento.persistido
                ? "Protección concedida: el navegador no los borrará por falta de espacio. No impide que tú o el navegador los borréis a mano."
                : "Sin protección: el navegador podría borrarlos si se queda sin espacio."}{" "}
            {almacenamiento.persistido === false ? (
              <Boton
                variante="secundario"
                onClick={() => {
                  void navigator.storage?.persist?.().finally(() => setRefresco((n) => n + 1));
                }}
              >
                Pedir protección
              </Boton>
            ) : null}
          </dd>
          {almacenamiento.uso !== null && almacenamiento.cuota !== null ? (
            <>
              <dt className="font-semibold">Espacio del navegador</dt>
              <dd>
                {kb(almacenamiento.uso)} de unos {kb(almacenamiento.cuota)} para este sitio.
                {casiLleno ? <strong className="text-alerta"> Queda poco espacio.</strong> : null}
              </dd>
            </>
          ) : null}
        </dl>
        {app.errorGuardado ? <Aviso tono="error">{app.errorGuardado}</Aviso> : null}
        {ilegible ? (
          <Aviso tono="atencion" titulo="Datos que no se pueden leer">
            <p>
              Había datos guardados que esta versión de la app no ha podido leer (por ejemplo, de una versión distinta). No se han borrado:
              no se han podido leer y se han guardado aparte, tal cual. Descárgalos antes de seguir usando la app.
            </p>
            <p className="mt-2">
              <Boton variante="secundario" onClick={() => descargarIlegible(hoy)}>Descargar los datos ilegibles</Boton>
            </p>
          </Aviso>
        ) : null}
      </Panel>

      <Panel className="mt-4 space-y-4">
        <h3 className="titular text-xl">Crear una copia</h3>
        <p className="max-w-prose text-grada-suave">
          {TEXTO_AVISO_COPIA} La copia incluye tu perfil, plan, sesiones, evaluaciones, ajustes y la sesión en curso si la hay. No incluye vídeos ni nada que no sean tus datos. Se crea en este dispositivo y funciona sin conexión.
        </p>
        <div className="flex">
          <Marca tipo="checkbox" name="proteger" checked={usarClave} onChange={(m) => { setUsarClave(m); if (!m) limpiarClaves(); }}>Proteger con contraseña</Marca>
        </div>
        {usarClave ? (
          <div className="space-y-3">
            <Campo
              etiqueta="Contraseña de la copia"
              ayuda={`Mínimo ${MIN_CONTRASENA} caracteres; mejor una frase larga. Si la pierdes, no hay forma de recuperar la copia: esta app tampoco puede abrirla sin ella.`}
              error={errorClave ?? undefined}
            >
              {(attrs) => (
                <input {...attrs} className="control max-w-sm" type={verClave ? "text" : "password"} autoComplete="new-password" value={clave} onChange={(e) => setClave(e.target.value)} />
              )}
            </Campo>
            <Campo etiqueta="Repite la contraseña">
              {(attrs) => (
                <input {...attrs} className="control max-w-sm" type={verClave ? "text" : "password"} autoComplete="new-password" value={claveRepetida} onChange={(e) => setClaveRepetida(e.target.value)} />
              )}
            </Campo>
            <div className="flex">
              <Marca tipo="checkbox" name="ver-clave" checked={verClave} onChange={setVerClave}>Mostrar la contraseña</Marca>
            </div>
          </div>
        ) : null}
        <div>
          <Boton variante="accion" onClick={() => void exportar()} disabled={exportando}>
            {exportando ? "Creando la copia…" : "Descargar una copia"}
          </Boton>
        </div>
      </Panel>

      <Panel className="mt-4 space-y-4">
        <h3 className="titular text-xl">Restaurar una copia</h3>
        <p className="max-w-prose text-grada-suave">
          Elige un archivo de copia. Antes de cambiar nada verás qué contiene, y se guarda automáticamente una copia de tus datos actuales para poder deshacerlo.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Boton variante="secundario" onClick={() => archivo.current?.click()} disabled={abriendo}>
            {abriendo ? "Leyendo el archivo…" : "Importar una copia"}
          </Boton>
          <input
            ref={archivo}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-label="Archivo con una copia de Futsal Vision"
            onChange={(e) => void leer(e.target.files?.[0])}
          />
        </div>
        {previa.estado === "ok" ? (
          <div className="space-y-2 border-t border-borde pt-4">
            <p className="max-w-prose">
              {esDeshacer
                ? `Hay una copia automática de tus datos de justo antes de deshacer (${diaDe(previa.previa.creada)}${previa.resumen ? `: ${lineaResumen(previa.resumen)}` : ""}). Sirve para volver a como estaban.`
                : `Hay una copia automática de tus datos de antes de la última restauración (${diaDe(previa.previa.creada)}${previa.resumen ? `: ${lineaResumen(previa.resumen)}` : ""}).`}
            </p>
            <div className="flex flex-wrap gap-3">
              <Boton variante="secundario" onClick={() => setDeshaciendo(true)}>{esDeshacer ? "Volver atrás (rehacer la restauración)" : "Deshacer la restauración"}</Boton>
              <Boton variante="secundario" onClick={() => setDescartando(true)}>Descartar esa copia automática</Boton>
            </div>
          </div>
        ) : previa.estado === "invalida" ? (
          <Aviso tono="atencion">La copia automática previa está dañada y no se puede usar. Se sustituirá en la próxima restauración.</Aviso>
        ) : null}
      </Panel>

      <Panel className="mt-4 space-y-3">
        <h3 className="titular text-xl">Recordatorios</h3>
        <Campo etiqueta="Recordarme crear una copia" ayuda="Es un aviso discreto en la pantalla de inicio. Nunca aparece durante un entrenamiento.">
          {(attrs) => (
            <select
              {...attrs}
              className="control max-w-xs"
              value={respaldo.recordatorioDias}
              onChange={(e) => actualizarRespaldo((c) => cambiarRecordatorio(c, Number(e.target.value) as DiasRecordatorio))}
            >
              {OPCIONES_RECORDATORIO.map((d) => (
                <option key={d} value={d}>{TEXTO_RECORDATORIO[d]}</option>
              ))}
            </select>
          )}
        </Campo>
      </Panel>

      <Confirmar
        abierto={cifrado !== null}
        titulo="Esta copia tiene contraseña"
        confirmar={abriendo ? "Abriendo…" : "Abrir la copia"}
        variante="accion"
        onCancelar={() => { setCifrado(null); setClaveArchivo(""); setErrorArchivo(null); }}
        onConfirmar={() => void abrirConClave()}
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void abrirConClave();
          }}
        >
          <p>Escribe la contraseña de «{cifrado?.nombre}». No se envía a ningún sitio.</p>
          <Campo etiqueta="Contraseña" error={errorArchivo ?? undefined}>
            {(attrs) => <input {...attrs} className="control w-full" type="password" autoComplete="current-password" value={claveArchivo} onChange={(e) => setClaveArchivo(e.target.value)} />}
          </Campo>
        </form>
      </Confirmar>

      <Confirmar
        abierto={porRestaurar !== null}
        titulo="¿Restaurar esta copia?"
        confirmar={modo === "combinar" ? "Combinar con mis datos" : "Reemplazar mis datos"}
        variante={modo === "combinar" ? "accion" : "peligro"}
        onCancelar={() => setPorRestaurar(null)}
        onConfirmar={restaurar}
      >
        {porRestaurar && copiaResumen ? (
          <div className="space-y-4">
            <div>
              <p className="font-semibold text-grada">La copia «{porRestaurar.nombre}»</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>{porRestaurar.copia.creada ? `Creada el ${diaDe(porRestaurar.copia.creada)}.` : "Copia antigua, sin fecha."}</li>
                <li>
                  {porRestaurar.copia.integridad === "verificada"
                    ? "Integridad comprobada: el archivo no está dañado y coincide con su comprobación. Solo una copia con contraseña garantiza que nadie lo ha modificado."
                    : "Sin comprobación de integridad (formato antiguo)."}
                </li>
                <li>{copiaResumen.perfil ? `Perfil de ${copiaResumen.perfil}.` : "Sin perfil."} {lineaResumen(copiaResumen)}.</li>
                {copiaResumen.desde ? <li>Sesiones del {fechaLarga(copiaResumen.desde)} al {fechaLarga(copiaResumen.hasta ?? copiaResumen.desde)}.</li> : null}
                <li>{copiaResumen.sesionPendiente ? "Incluye una sesión en curso." : "Sin sesión en curso."}</li>
              </ul>
              {porRestaurar.copia.avisos.map((a) => <p key={a} className="mt-2 text-grada">{a}</p>)}
            </div>
            <p>
              <span className="font-semibold text-grada">Ahora tienes</span>: {actualResumen.perfil ? `perfil de ${actualResumen.perfil}, ` : ""}{lineaResumen(actualResumen)}.
            </p>
            <Grupo leyenda="Qué quieres hacer">
              <Marca tipo="radio" name="modo-restauracion" checked={modo === "combinar"} onChange={() => setModo("combinar")}>Combinar</Marca>
              <Marca tipo="radio" name="modo-restauracion" checked={modo === "reemplazar"} onChange={() => setModo("reemplazar")}>Reemplazar</Marca>
            </Grupo>
            {modo === "combinar" ? (
              <p>
                Se conservará todo lo que tienes y se añadirá lo que falte
                {efectoCombinar ? `: ${plural(efectoCombinar.nuevos, "sesión nueva", "sesiones nuevas")} y ${plural(efectoCombinar.evaluaciones, "evaluación nueva", "evaluaciones nuevas")}. ${plural(efectoCombinar.repetidos, "sesión ya la tienes", "sesiones ya las tienes")} y no se duplicarán` : ""}. Tu perfil, tu plan y tus ajustes actuales no cambian.
              </p>
            ) : (
              <p>
                <strong className="text-alerta">Tus {plural(actualResumen.sesiones, "sesión", "sesiones")} de ahora se sustituirán</strong> por las de la copia. Antes se guarda una copia automática de lo que tienes, y podrás deshacerlo.
              </p>
            )}
            <p>Tu sesión en curso de este dispositivo, si la hay, nunca se pisa.</p>
            <div className="space-y-2 border-t border-borde pt-3">
              {previa.estado === "ok" ? (
                <p className="font-semibold text-alerta">
                  Ya hay una copia automática de antes de otra operación ({diaDe(previa.previa.creada)}). Esta restauración la sustituirá.
                </p>
              ) : null}
              <p>Antes de cambiar nada, puedes guardar una copia de lo que tienes ahora:</p>
              <Boton variante="secundario" onClick={() => void descargarAntes()}>Descargar antes una copia de lo que tengo ahora</Boton>
              {notaVistaPrevia ? <p role="status" className="font-semibold text-grada">{notaVistaPrevia}</p> : null}
            </div>
          </div>
        ) : null}
      </Confirmar>

      <Confirmar
        abierto={deshaciendo}
        titulo={esDeshacer ? "¿Volver atrás?" : "¿Deshacer la restauración?"}
        confirmar={esDeshacer ? "Recuperar esos datos" : "Recuperar mis datos de antes"}
        variante="accion"
        onCancelar={() => setDeshaciendo(false)}
        onConfirmar={deshacer}
      >
        Tus datos volverán a como estaban en esa copia automática
        {previa.estado === "ok" && previa.resumen ? ` (${lineaResumen(previa.resumen)})` : ""}. Lo que tienes ahora se guardará en su lugar, así que podrás volver atrás.
      </Confirmar>

      <Confirmar
        abierto={descartando}
        titulo="¿Descartar la copia automática?"
        confirmar="Descartar"
        onCancelar={() => setDescartando(false)}
        onConfirmar={() => { descartarPrevia(); setPrevia(previaDisponible()); setDescartando(false); }}
      >
        Ya no podrás deshacer la última restauración. Tus datos actuales no cambian.
      </Confirmar>
    </>
  );
}
