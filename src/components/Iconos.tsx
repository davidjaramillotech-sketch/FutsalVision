import type { ReactNode, SVGProps } from "react";

/** Iconos propios, de trazo, a 24 px. Son decorativos: el texto va siempre al lado. */
function Icono({ children, ...props }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

type P = SVGProps<SVGSVGElement>;

export const IconoInicio = (p: P) => (
  <Icono {...p}>
    <path d="M3 11.5 12 4l9 7.5" />
    <path d="M5.5 10v9.5h13V10" />
  </Icono>
);
export const IconoMente = (p: P) => (
  <Icono {...p}>
    <path d="M12 20.5c-4.7 0-8.5-3.4-8.5-7.8C3.5 8 7.3 3.5 12 3.5s8.5 4.5 8.5 9.2c0 4.4-3.8 7.8-8.5 7.8z" />
    <path d="M8 13.5c1.3 1.4 2.6 2 4 2s2.7-.6 4-2M9 9.5h.01M15 9.5h.01" />
  </Icono>
);
export const IconoEntrenar = (p: P) => (
  <Icono {...p}>
    <circle cx="12" cy="13" r="7.5" />
    <path d="M12 9v4l2.5 2M9.5 2.5h5" />
  </Icono>
);
export const IconoBiblioteca = (p: P) => (
  <Icono {...p}>
    <path d="M4 5.5h6.5a1.5 1.5 0 0 1 1.5 1.5v12.5a1.5 1.5 0 0 0-1.5-1.5H4z" />
    <path d="M20 5.5h-6.5A1.5 1.5 0 0 0 12 7v12.5a1.5 1.5 0 0 1 1.5-1.5H20z" />
  </Icono>
);
export const IconoCancha = (p: P) => (
  <Icono {...p}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="1" />
    <path d="M12 5.5v13M2.5 9.5h2.5v5H2.5M21.5 9.5H19v5h2.5" />
    <circle cx="12" cy="12" r="2" />
  </Icono>
);
export const IconoCalendario = (p: P) => (
  <Icono {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="1.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </Icono>
);
export const IconoEstadisticas = (p: P) => (
  <Icono {...p}>
    <path d="M4 20.5V11M10 20.5V4.5M16 20.5v-7M21 20.5H3" />
  </Icono>
);
export const IconoConceptos = (p: P) => (
  <Icono {...p}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V15h5v.9c0-.8.4-1.500 1-2A6 6 0 0 0 12 3z" />
  </Icono>
);
export const IconoPerfil = (p: P) => (
  <Icono {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.500a7.500 7.500 0 0 1 15 0" />
  </Icono>
);
export const IconoAjustes = (p: P) => (
  <Icono {...p}>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </Icono>
);
export const IconoMas = (p: P) => (
  <Icono {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icono>
);
export const IconoPlay = (p: P) => (
  <Icono {...p}>
    <path d="M7 4.500v15l12-7.500z" fill="currentColor" />
  </Icono>
);
export const IconoPausa = (p: P) => (
  <Icono {...p}>
    <path d="M8 5v14M16 5v14" strokeWidth="3" />
  </Icono>
);
export const IconoReiniciar = (p: P) => (
  <Icono {...p}>
    <path d="M4 12a8 8 0 1 0 2.600-5.900" />
    <path d="M4 4v4.500h4.500" />
  </Icono>
);
export const IconoMenos = (p: P) => (
  <Icono {...p}>
    <path d="M5 12h14" />
  </Icono>
);
export const IconoSumar = (p: P) => (
  <Icono {...p}>
    <path d="M5 12h14M12 5v14" />
  </Icono>
);
export const IconoHecho = (p: P) => (
  <Icono {...p}>
    <path d="m5 12.500 4.500 4.500L19 7.500" />
  </Icono>
);
export const IconoAnterior = (p: P) => (
  <Icono {...p}>
    <path d="m14.500 5-7 7 7 7" />
  </Icono>
);
export const IconoSiguiente = (p: P) => (
  <Icono {...p}>
    <path d="m9.500 5 7 7-7 7" />
  </Icono>
);
