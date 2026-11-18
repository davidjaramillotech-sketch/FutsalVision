"use client";

import Link from "next/link";
import { useState } from "react";
import { Aviso, Boton, Cargando, Confirmar, Pagina, Panel, Seccion } from "@/components/ui";
import { actualizar, borrarTodo, useApp } from "@/lib/almacen";
import { reiniciarRespaldoEnMemoria } from "@/lib/respaldo";
import { RUTAS_SECUNDARIAS } from "@/components/Shell";
import { CopiasSeguridad } from "./CopiasSeguridad";

export function VistaAjustes() {
  const app = useApp();
  const [mensaje, setMensaje] = useState<{ tono: "ok" | "error"; texto: string } | null>(null);
  const [borrando, setBorrando] = useState(false);

  if (!app) return <Cargando />;
  const { datos } = app;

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

      <Seccion titulo="Tus datos y copias de seguridad" ancla="copias">
        <p className="mb-4 max-w-prose text-grada-suave">
          Tu perfil, tu plan y tus sesiones se guardan solo en este navegador. No hay cuenta, ni se envían a ningún servidor, ni
          se recoge ninguna estadística de uso. Por eso una copia de seguridad es la única forma de no perderlos si borras los
          datos del navegador o cambias de dispositivo.
        </p>
        <CopiasSeguridad />
        <Panel className="mt-4 space-y-3">
          {mensaje ? <Aviso tono={mensaje.tono}>{mensaje.texto}</Aviso> : null}
          <Boton variante="peligro" onClick={() => setBorrando(true)}>Borrar todos mis datos</Boton>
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
        abierto={borrando}
        titulo="¿Borrar todos tus datos?"
        confirmar="Borrar todo"
        onCancelar={() => setBorrando(false)}
        onConfirmar={() => {
          const borrado = borrarTodo();
          reiniciarRespaldoEnMemoria();
          setBorrando(false);
          setMensaje(
            borrado
              ? { tono: "ok", texto: "Datos borrados." }
              : { tono: "error", texto: "No se han podido borrar todos los datos: el navegador no lo ha permitido, así que siguen guardados. Bórralos desde los ajustes del navegador (datos del sitio)." },
          );
        }}
      >
        Se eliminarán tu perfil, tu plan, {datos.registros.length} sesiones y {datos.evaluaciones.length} evaluaciones de este
        navegador, junto con la sesión en curso, la copia automática previa y los ajustes de copias. No se puede deshacer:
        crea antes una copia si quieres conservarlos.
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
