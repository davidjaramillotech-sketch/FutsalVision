"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ComponentType, type ReactNode, type SVGProps } from "react";
import { useApp } from "@/lib/almacen";
import { EstadoConexion } from "./EstadoConexion";
import {
  IconoAcademia, IconoAjustes, IconoBiblioteca, IconoCalendario, IconoCalentamiento, IconoCancha, IconoConceptos,
  IconoEntrenar, IconoEstadisticas, IconoInicio, IconoLecciones, IconoMas, IconoMente, IconoPerfil, IconoRecuperacion, IconoRutas,
} from "./Iconos";

type Ruta = { href: string; texto: string; Icono: ComponentType<SVGProps<SVGSVGElement>> };

/**
 * Navegación (rediseño Arena). Ninguna ruta se elimina: todas siguen en la barra lateral de escritorio
 * y en «Más». En móvil hay cinco pestañas: Inicio, Academia, Entrenar, Progreso y Más.
 */
const INICIO: Ruta = { href: "/", texto: "Inicio", Icono: IconoInicio };
const ENTRENAR: Ruta = { href: "/entrenar", texto: "Entrenar", Icono: IconoEntrenar };
const ACADEMIA: Ruta = { href: "/academia", texto: "Academia", Icono: IconoAcademia };
const PROGRESO: Ruta = { href: "/estadisticas", texto: "Progreso y estadísticas", Icono: IconoEstadisticas };

const GRUPOS: { titulo: string | null; rutas: Ruta[] }[] = [
  { titulo: null, rutas: [INICIO, ENTRENAR] },
  {
    titulo: "Academia",
    rutas: [
      ACADEMIA,
      { href: "/entrenador", texto: "Pregunta al entrenador", Icono: IconoConceptos },
      { href: "/lecciones", texto: "Lecciones", Icono: IconoLecciones },
      { href: "/rutas", texto: "Rutas de aprendizaje", Icono: IconoRutas },
      { href: "/biblioteca", texto: "Biblioteca", Icono: IconoBiblioteca },
      { href: "/cancha", texto: "Cancha y táctica", Icono: IconoCancha },
      { href: "/conceptos", texto: "Conceptos", Icono: IconoConceptos },
      { href: "/mente", texto: "Mente y Flow", Icono: IconoMente },
      { href: "/calentamiento", texto: "Calentamiento", Icono: IconoCalentamiento },
      { href: "/recuperacion", texto: "Recuperación", Icono: IconoRecuperacion },
    ],
  },
  { titulo: "Tu progreso", rutas: [PROGRESO, { href: "/calendario", texto: "Calendario", Icono: IconoCalendario }] },
  {
    titulo: "Tú",
    rutas: [
      { href: "/perfil", texto: "Perfil", Icono: IconoPerfil },
      { href: "/ajustes", texto: "Ajustes", Icono: IconoAjustes },
    ],
  },
];

/** Pestañas de móvil y las rutas que las dejan marcadas (una sección vive dentro de su pestaña). */
const PESTANAS: { ruta: Ruta & { corto?: string }; incluye: string[] }[] = [
  { ruta: INICIO, incluye: ["/"] },
  { ruta: ACADEMIA, incluye: ["/academia", "/entrenador", "/lecciones", "/rutas", "/prueba-inicial", "/evaluacion", "/repaso", "/biblioteca", "/cancha", "/conceptos", "/mente", "/calentamiento", "/recuperacion"] },
  { ruta: ENTRENAR, incluye: ["/entrenar"] },
  { ruta: { ...PROGRESO, corto: "Progreso" }, incluye: ["/estadisticas"] },
  { ruta: { href: "/mas", texto: "Más", Icono: IconoMas }, incluye: ["/mas", "/calendario", "/perfil", "/ajustes"] },
];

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

  return (
    <div className="min-h-dvh lg:pl-64">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-(--radius-control) focus:bg-accion focus:px-4 focus:py-2 focus:font-semibold focus:text-sobre-accion"
      >
        Saltar al contenido
      </a>

      <nav
        aria-label="Principal"
        className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col overflow-y-auto border-r-2 border-trazo/80 bg-barra px-3 py-6 lg:flex"
      >
        <Link href="/" className="titular mb-6 block px-3 text-4xl leading-none text-grada">
          Futsal <span className="text-marca">Vision</span>
        </Link>
        {GRUPOS.map((g) => (
          <div key={g.titulo ?? "principal"} className="mb-4">
            {g.titulo ? <p className="mb-1 px-3 text-sm font-semibold text-grada-suave">{g.titulo}</p> : null}
            <ul className="space-y-0.5">
              {g.rutas.map(({ href, texto, Icono }) => {
                const actual = activa(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={actual ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-(--radius-control) px-3 ${
                        actual ? "bg-accion font-semibold text-sobre-accion" : "text-grada hover:bg-linea"
                      }`}
                    >
                      <Icono />
                      {texto}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <main id="contenido" tabIndex={-1} className="pb-24 outline-none lg:pb-0">
        {app?.errorGuardado ? (
          <div role="alert" className="bg-alerta-fuerte px-4 py-3 text-center font-semibold text-blanco">
            {app.errorGuardado}
          </div>
        ) : null}
        <EstadoConexion />
        {children}
      </main>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-trazo/80 bg-barra pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {PESTANAS.map(({ ruta, incluye }) => (
            <li key={ruta.href}>
              <Pestana href={ruta.href} texto={ruta.corto ?? ruta.texto} actual={incluye.some((h) => activa(pathname, h))}>
                <ruta.Icono />
              </Pestana>
            </li>
          ))}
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
      className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs ${actual ? "font-bold text-enlace" : "text-grada-suave"}`}
    >
      <span className={`rounded-full px-4 py-0.5 ${actual ? "bg-accion text-sobre-accion" : ""}`}>{children}</span>
      {texto}
    </Link>
  );
}

/** Todas las secciones salvo Inicio y Entrenar, para la pantalla «Más» (nada queda escondido). */
export const RUTAS_SECUNDARIAS: Ruta[] = GRUPOS.slice(1).flatMap((g) => g.rutas);
