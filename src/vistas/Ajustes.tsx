"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Aviso, Boton, Cargando, Confirmar, Pagina, Panel, Seccion } from "@/components/ui";
import { validarDatos } from "@/domain/almacenamiento";
import type { DatosApp } from "@/domain/types";
import { actualizar, borrarTodo, useApp } from "@/lib/almacen";
import { RUTAS_SECUNDARIAS } from "@/components/Shell";

const MAX_BYTES = 2_000_000;

export function VistaAjustes() {
  const app = useApp();
  const archivo = useRef<HTMLInputElement>(null);
  const [mensaje, setMensaje] = useState<{ tono: "ok" | "error"; texto: string } | null>(null);
  const [porImportar, setPorImportar] = useState<DatosApp | null>(null);
  const [borrando, setBorrando] = useState(false);

  if (!app) return <Cargando />;
  const { datos, hoy } = app;

  const exportar = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `futsal-vision-${hoy}.json`;
    enlace.click();
    URL.revokeObjectURL(url);
    setMensaje({ tono: "ok", texto: "Copia descargada. Guárdala en un lugar seguro." });
  };

  const leer = async (fichero: File | undefined) => {
    if (archivo.current) archivo.current.value = "";
    if (!fichero) return;
    if (fichero.size > MAX_BYTES) {
      setMensaje({ tono: "error", texto: "El archivo es demasiado grande para ser una copia de Futsal Vision." });
      return;
    }
    try {
      const resultado = validarDatos(JSON.parse(await fichero.text()));
      if (resultado.ok) {
        setMensaje(null);
        setPorImportar(resultado.datos);
      } else {
        setMensaje({ tono: "error", texto: `No se ha importado nada. ${resultado.error}` });
      }
    } catch {
      setMensaje({ tono: "error", texto: "No se ha importado nada. El archivo no es una copia válida de Futsal Vision." });
    }
  };

  return (
    <Pagina titulo="Ajustes">
      <Seccion titulo="Movimiento">
        <Panel>
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input
              type="checkbox"
              className="size-5 accent-pista"
              checked={datos.ajustes.reducirMovimiento}
              onChange={(e) => actualizar((d) => ({ ...d, ajustes: { ...d.ajustes, reducirMovimiento: e.target.checked } }))}
            />
            Reducir el movimiento
          </label>
          <p className="mt-1 max-w-prose text-grada-suave">
            Las jugadas de la cancha dejan de animarse y se recorren paso a paso. Si tu dispositivo ya pide menos
            movimiento, la app lo respeta sin tocar nada.
          </p>
        </Panel>
      </Seccion>

      <Seccion titulo="Tus datos">
        <Panel className="space-y-4">
          <p className="max-w-prose text-grada-suave">
            Tu perfil, tu plan y tus sesiones se guardan solo en este navegador. No hay cuenta ni se envían a ningún
            servidor. Descarga una copia de vez en cuando: si borras los datos del navegador, se pierden.
          </p>
          <div className="flex flex-wrap gap-3">
            <Boton variante="secundario" onClick={exportar}>Descargar una copia</Boton>
            <Boton variante="secundario" onClick={() => archivo.current?.click()}>Importar una copia</Boton>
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
          {mensaje ? <Aviso tono={mensaje.tono}>{mensaje.texto}</Aviso> : null}
          <div className="border-t border-borde pt-4">
            <Boton variante="peligro" onClick={() => setBorrando(true)}>Borrar todos mis datos</Boton>
          </div>
        </Panel>
      </Seccion>

      <Seccion titulo="Sobre Futsal Vision">
        <Panel className="space-y-2">
          <p className="max-w-prose">
            Versión 0.1. Los ejercicios son práctica habitual de entrenamiento y sus dosis son orientativas: todavía no
            los ha revisado un entrenador titulado.
          </p>
          <p className="max-w-prose">
            La app no da consejo médico ni diagnostica. Ante dolor agudo, hinchazón, mareo o cualquier duda sobre tu
            salud, deja de entrenar y consulta a un profesional sanitario.
          </p>
          <p>
            <Link href="/conceptos#fuente-S1" className="font-semibold text-pista-oscura underline underline-offset-4">
              Consultar las fuentes
            </Link>
          </p>
        </Panel>
      </Seccion>

      <Confirmar
        abierto={porImportar !== null}
        titulo="¿Sustituir tus datos por los de la copia?"
        confirmar="Sustituir mis datos"
        onCancelar={() => setPorImportar(null)}
        onConfirmar={() => {
          const copia = porImportar;
          if (copia) actualizar(() => copia);
          setPorImportar(null);
          setMensaje({ tono: "ok", texto: "Copia importada." });
        }}
      >
        {porImportar
          ? `La copia tiene ${porImportar.registros.length} sesiones y ${porImportar.evaluaciones.length} evaluaciones. Lo que hay ahora en este navegador se perderá.`
          : ""}
      </Confirmar>

      <Confirmar
        abierto={borrando}
        titulo="¿Borrar todos tus datos?"
        confirmar="Borrar todo"
        onCancelar={() => setBorrando(false)}
        onConfirmar={() => {
          borrarTodo();
          setBorrando(false);
          setMensaje({ tono: "ok", texto: "Datos borrados." });
        }}
      >
        Se eliminarán tu perfil, tu plan, {datos.registros.length} sesiones y {datos.evaluaciones.length} evaluaciones de este
        navegador. No se puede deshacer.
      </Confirmar>
    </Pagina>
  );
}

export function VistaMas() {
  return (
    <Pagina titulo="Más">
      <ul className="divide-y divide-borde rounded-(--radius-panel) border border-borde bg-linea">
        {RUTAS_SECUNDARIAS.map(({ href, texto, Icono }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-14 items-center gap-4 px-4 text-lg font-semibold hover:bg-pista-clara">
              <Icono />
              {texto}
            </Link>
          </li>
        ))}
      </ul>
    </Pagina>
  );
}
