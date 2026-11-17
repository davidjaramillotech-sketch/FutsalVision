"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Boton } from "./ui";

/**
 * Registra el service worker (solo en producción) y avisa de tres cosas:
 *  - Sin conexión: la app sigue funcionando y los datos se guardan en este dispositivo.
 *  - Lista para usar sin conexión (la primera vez, al instalarse el service worker).
 *  - Versión nueva disponible, que solo se activa cuando la persona pulsa «Actualizar», para no
 *    cambiar de versión en mitad de un entrenamiento.
 * No hay datos de servidor ni sincronización: lo único que "se recupera" al volver la conexión
 * es la comprobación de versiones nuevas. Los registros nunca pasan por la red.
 */

function suscribir(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

const MS_MENSAJE_RECUPERADA = 6000;
const sePuedeRegistrar = () => typeof navigator !== "undefined" && "serviceWorker" in navigator && process.env.NODE_ENV === "production";

export function EstadoConexion() {
  const enLinea = useSyncExternalStore(suscribir, () => navigator.onLine, () => true);
  const [recuperada, setRecuperada] = useState(false);
  const [lista, setLista] = useState(false);
  const [esperando, setEsperando] = useState<ServiceWorker | null>(null);
  const pidioActualizar = useRef(false);

  // «Conexión recuperada» se anuncia unos segundos al volver; no depende de un temporizador al ir sin red.
  useEffect(() => {
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const alVolver = () => {
      setRecuperada(true);
      clearTimeout(temporizador);
      temporizador = setTimeout(() => setRecuperada(false), MS_MENSAJE_RECUPERADA);
    };
    const alIrse = () => {
      clearTimeout(temporizador);
      setRecuperada(false);
    };
    window.addEventListener("online", alVolver);
    window.addEventListener("offline", alIrse);
    return () => {
      clearTimeout(temporizador);
      window.removeEventListener("online", alVolver);
      window.removeEventListener("offline", alIrse);
    };
  }, []);

  useEffect(() => {
    if (!sePuedeRegistrar()) return;
    const contenedor = navigator.serviceWorker;
    const teniaControl = Boolean(contenedor.controller);
    let registro: ServiceWorkerRegistration | undefined;
    let cancelado = false;

    const vigilar = (reg: ServiceWorkerRegistration) => {
      // Una versión nueva ya instalada y a la espera (la página se abrió después de descargarla).
      if (reg.waiting && contenedor.controller) setEsperando(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const nuevo = reg.installing;
        nuevo?.addEventListener("statechange", () => {
          if (nuevo.state === "installed" && contenedor.controller) setEsperando(nuevo);
        });
      });
    };

    const alCambiarControl = () => {
      if (pidioActualizar.current) window.location.reload();
      else if (!teniaControl) setLista(true);
    };
    contenedor.addEventListener("controllerchange", alCambiarControl);

    const comprobar = () => {
      if (document.visibilityState === "visible") registro?.update().catch(() => undefined);
    };

    contenedor
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => {
        if (cancelado) return;
        registro = reg;
        vigilar(reg);
        // Pide que el navegador no borre los datos locales con poco espacio. Es una petición: puede denegarse.
        navigator.storage?.persist?.().catch(() => undefined);
      })
      .catch(() => undefined); // sin service worker la app funciona igual, solo que sin modo sin conexión

    document.addEventListener("visibilitychange", comprobar);
    window.addEventListener("online", comprobar);
    return () => {
      cancelado = true;
      contenedor.removeEventListener("controllerchange", alCambiarControl);
      document.removeEventListener("visibilitychange", comprobar);
      window.removeEventListener("online", comprobar);
    };
  }, []);

  const actualizar = () => {
    pidioActualizar.current = true;
    esperando?.postMessage({ tipo: "SALTAR_ESPERA" });
  };

  const clases = "border-b border-borde px-4 py-2 text-center text-sm text-grada";
  return (
    <div className="empty:hidden">
      {!enLinea ? (
        <p role="status" className={`${clases} bg-aviso-clara font-semibold`}>
          Sin conexión. Puedes seguir entrenando: tus datos se guardan en este dispositivo.
        </p>
      ) : null}
      {enLinea && recuperada ? (
        <p role="status" className={`${clases} bg-ok-clara font-semibold`}>
          Conexión recuperada.
        </p>
      ) : null}
      {lista ? (
        <p role="status" className={`${clases} bg-pista-clara`}>
          Lista para usar sin conexión: las pantallas principales ya están en este dispositivo.{" "}
          <button type="button" onClick={() => setLista(false)} className="ml-2 min-h-11 px-3 font-semibold underline underline-offset-4">
            Entendido
          </button>
        </p>
      ) : null}
      {esperando ? (
        <div role="status" className={`${clases} flex flex-wrap items-center justify-center gap-3 bg-pista-clara`}>
          <span>Hay una versión nueva de Futsal Vision. Tus datos y tu sesión en curso se conservan.</span>
          <Boton variante="secundario" onClick={actualizar}>Actualizar</Boton>
        </div>
      ) : null}
    </div>
  );
}
