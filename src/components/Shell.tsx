"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useApp } from "@/lib/almacen";
import { EstadoConexion } from "./EstadoConexion";
import {
  IconoAjustes, IconoBiblioteca, IconoCalendario, IconoCancha, IconoConceptos,
  IconoEntrenar, IconoEstadisticas, IconoInicio, IconoMas, IconoMente, IconoPerfil,
} from "./Iconos";

const RUTAS = [
  { href: "/", texto: "Inicio", Icono: IconoInicio },
  { href: "/entrenar", texto: "Entrenar", Icono: IconoEntrenar },
  { href: "/biblioteca", texto: "Biblioteca", Icono: IconoBiblioteca },
  { href: "/cancha", texto: "Cancha", Icono: IconoCancha },
  { href: "/calendario", texto: "Calendario", Icono: IconoCalendario },
  { href: "/estadisticas", texto: "Estadísticas", Icono: IconoEstadisticas },
  { href: "/conceptos", texto: "Conceptos", Icono: IconoConceptos },
  { href: "/mente", texto: "Mente y Flow", Icono: IconoMente },
  { href: "/perfil", texto: "Perfil", Icono: IconoPerfil },
  { href: "/ajustes", texto: "Ajustes", Icono: IconoAjustes },
] as const;

/** En móvil solo caben cinco: las cuatro principales y "Más". */
const EN_BARRA = ["/", "/entrenar", "/biblioteca", "/cancha"];

function activa(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const app = useApp();
  const reducir = Boolean(app?.datos.ajustes.reducirMovimiento);
  useEffect(() => {
    document.documentElement.dataset.movimiento = reducir ? "reducido" : "normal";
  }, [reducir]);
  const enMas = pathname === "/mas" || RUTAS.some((r) => !EN_BARRA.includes(r.href) && activa(pathname, r.href));

  return (
    <div className="min-h-dvh lg:pl-60">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-(--radius-control) focus:bg-peto focus:px-4 focus:py-2 focus:font-semibold focus:text-grada"
      >
        Saltar al contenido
      </a>

      <nav
        aria-label="Principal"
        className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-pista-oscura px-3 py-6 text-linea lg:flex"
      >
        <Link href="/" className="titular mb-8 block px-3 text-3xl">
          Futsal Vision
        </Link>
        <ul className="space-y-1">
          {RUTAS.map(({ href, texto, Icono }) => {
            const actual = activa(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={actual ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-(--radius-control) px-3 ${
                    actual ? "bg-linea font-semibold text-grada" : "hover:bg-pista"
                  }`}
                >
                  <Icono />
                  {texto}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <main id="contenido" tabIndex={-1} className="pb-24 outline-none lg:pb-0">
        {app?.errorGuardado ? (
          <div role="alert" className="bg-alerta px-4 py-3 text-center font-semibold text-linea">
            {app.errorGuardado}
          </div>
        ) : null}
        <EstadoConexion />
        {children}
      </main>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-borde bg-linea pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {RUTAS.filter((r) => EN_BARRA.includes(r.href)).map(({ href, texto, Icono }) => (
            <li key={href}>
              <Pestana href={href} texto={texto} actual={activa(pathname, href)}>
                <Icono />
              </Pestana>
            </li>
          ))}
          <li>
            <Pestana href="/mas" texto="Más" actual={enMas}>
              <IconoMas />
            </Pestana>
          </li>
        </ul>
      </nav>
    </div>
  );
}

function Pestana({ href, texto, actual, children }: { href: string; texto: string; actual: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={actual ? "page" : undefined}
      className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs ${
        actual ? "font-bold text-pista-oscura" : "text-grada-suave"
      }`}
    >
      <span className={`rounded-full px-4 py-0.5 ${actual ? "bg-pista-clara" : ""}`}>{children}</span>
      {texto}
    </Link>
  );
}

export const RUTAS_SECUNDARIAS = RUTAS.filter((r) => !EN_BARRA.includes(r.href));
