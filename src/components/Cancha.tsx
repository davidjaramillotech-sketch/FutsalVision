import { useId } from "react";
import { recorrido, type Escena, type Punto } from "@/domain/escenas";

/**
 * Cancha de fútbol sala en vista superior (SVG).
 *
 * Medidas según las Reglas de Juego 2026-27 (fuente S24, comprobadas; iguales en la edición 2025-26): 40 × 20 m, círculo central de
 * 3 m de radio, área con cuartos de círculo de 6 m unidos por una línea de
 * 3,16 m, punto penal a 6 m, segundo punto penal a 10 m y portería de 3 m.
 * Las fichas y el grosor de las líneas se dibujan más grandes que a escala
 * para que se lean en un móvil.
 */

const MARGEN = 2;

interface Props {
  escena: Escena;
  posiciones: Record<string, Punto>;
  /** En pantallas estrechas la cancha se dibuja en vertical, atacando hacia arriba. */
  vertical?: boolean;
  mostrarRecorridos?: boolean;
  className?: string;
}

export function Cancha({ escena, posiciones, vertical = false, mostrarRecorridos = true, className = "" }: Props) {
  const id = useId();
  const { largo, ancho } = escena.cancha;
  const mx = largo / 2;
  const my = ancho / 2;
  const anchoVista = (vertical ? ancho : largo) + MARGEN * 2;
  const altoVista = (vertical ? largo : ancho) + MARGEN * 2;

  /** De coordenadas de cancha (origen en el centro, +x ataque) a coordenadas del SVG. */
  const aPantalla = ([x, y]: Punto): Punto =>
    vertical ? [MARGEN + my - y, MARGEN + mx - x] : [MARGEN + mx + x, MARGEN + my - y];
  // En vertical se gira, no se refleja: +y (la banda izquierda de quien ataca hacia arriba) queda a la izquierda.
  const transformacion = vertical
    ? `matrix(0 -1 -1 0 ${MARGEN + my} ${MARGEN + mx})`
    : `translate(${MARGEN + mx} ${MARGEN + my}) scale(1 -1)`;

  const poste = 1.58; // media portería (1,5 m) más el grosor del poste
  const area = (signo: 1 | -1) => {
    const g = signo * mx;
    const frente = signo * (mx - 6);
    const giro = signo === 1 ? 1 : 0;
    return `M ${g} ${poste + 6} A 6 6 0 0 ${giro} ${frente} ${poste} L ${frente} ${-poste} A 6 6 0 0 ${giro} ${g} ${-poste - 6}`;
  };

  const linea = { fill: "none", stroke: "#ffffff", strokeWidth: 0.14 } as const;
  const moviles = escena.entidades.filter((e) => e.tipo !== "cono");

  return (
    <svg
      role="img"
      aria-labelledby={`${id}-titulo`}
      aria-describedby={`${id}-desc`}
      viewBox={`0 0 ${anchoVista} ${altoVista}`}
      className={`block h-auto w-full ${className}`}
    >
      <title id={`${id}-titulo`}>{`Cancha táctica: ${escena.titulo}`}</title>
      <desc id={`${id}-desc`}>{`${escena.descripcion} Los pasos de la jugada están explicados en la lista que acompaña a la cancha.`}</desc>

      <defs>
        <marker id={`${id}-flecha`} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 6 3 0 6z" fill="#ffffff" />
        </marker>
      </defs>

      <rect width={anchoVista} height={altoVista} fill="var(--color-cancha-marco)" />

      <g transform={transformacion}>
        <rect x={-mx} y={-my} width={largo} height={ancho} {...linea} fill="var(--color-cancha)" />
        <line x1="0" y1={-my} x2="0" y2={my} {...linea} />
        <circle r="3" {...linea} />
        <circle r="0.18" fill="#ffffff" />
        {([1, -1] as const).map((s) => (
          <g key={s}>
            <path d={area(s)} {...linea} />
            <circle cx={s * (mx - 6)} cy="0" r="0.16" fill="#ffffff" />
            <circle cx={s * (mx - 10)} cy="0" r="0.16" fill="#ffffff" />
            <rect x={s === 1 ? mx : -mx - 1} y={-1.5} width="1" height="3" {...linea} fill="rgb(255 255 255 / 0.18)" />
          </g>
        ))}
      </g>

      {mostrarRecorridos
        ? moviles.map((e) => {
            const puntos = recorrido(escena, e.id);
            if (puntos.length < 2) return null;
            const d = puntos.map((p, i) => `${i === 0 ? "M" : "L"}${aPantalla(p.pos).join(" ")}`).join(" ");
            return (
              <path
                key={e.id}
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeOpacity={e.tipo === "balon" ? 0.9 : 0.55}
                strokeWidth={e.tipo === "balon" ? 0.1 : 0.14}
                strokeDasharray={e.tipo === "balon" ? "0.35 0.35" : undefined}
                markerEnd={`url(#${id}-flecha)`}
              />
            );
          })
        : null}

      {escena.entidades.map((e) => {
        const [x, y] = aPantalla(posiciones[e.id] ?? e.inicio);
        if (e.tipo === "cono") {
          return <path key={e.id} d={`M${x} ${y - 0.5} L${x + 0.45} ${y + 0.35} L${x - 0.45} ${y + 0.35}z`} fill="#ffc61a" stroke="#0f2540" strokeWidth="0.08" />;
        }
        if (e.tipo === "balon") {
          return <circle key={e.id} cx={x} cy={y} r="0.38" fill="#ffffff" stroke="#0f2540" strokeWidth="0.12" />;
        }
        const portero = e.tipo === "portero";
        const rival = e.equipo === "B" && !portero;
        return (
          <g key={e.id}>
            {portero ? (
              <rect x={x - 0.95} y={y - 0.95} width="1.9" height="1.9" rx="0.3" fill="#c63f14" stroke="#ffffff" strokeWidth="0.12" />
            ) : (
              <circle cx={x} cy={y} r="0.95" fill={rival ? "#ffffff" : "#ffc61a"} stroke="#0f2540" strokeWidth="0.12" />
            )}
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={portero ? 0.85 : 1}
              fontWeight="800"
              fill={portero ? "#ffffff" : "#0f2540"}
            >
              {e.etiqueta}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
