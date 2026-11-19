import { useId } from "react";
import { estadoEsquema, radioPersona, recorridoEsquema, tramoDelPaso, type Esquema, type Pieza } from "@/domain/demostraciones";
import type { Punto } from "@/domain/escenas";

/**
 * Esquema de un ejercicio visto desde arriba (SVG), a escala de la zona real. Mismos colores y formas
 * que la cancha táctica: jugador redondo (equipo en peto, rival en blanco), portero cuadrado y cono
 * triangular. El triángulo blanco macizo junto a cada persona señala hacia dónde mira; los recorridos
 * acaban en un chevrón abierto, distinto, para no confundirlos. Solo se dibuja el recorrido del paso
 * que se está explicando.
 *
 * Capas, de abajo arriba: suelo y marcas → recorridos de personas → fichas → recorrido del balón →
 * orientación → balón. Así el balón en los pies no tapa la orientación ni la letra queda debajo del
 * recorrido del balón.
 */

const MARGEN = 1;
const BLANCO = "#ffffff";
const TINTA = "#0f2540";

export function VistaEsquema({ esquema, t, vertical = false }: { esquema: Esquema; t: number; vertical?: boolean }) {
  const id = useId();
  const { largo, ancho } = esquema.zona;
  const girar = vertical && largo >= ancho * 1.6;
  const [mx, my] = [largo / 2, ancho / 2];
  const anchoVista = (girar ? ancho : largo) + MARGEN * 2;
  const altoVista = (girar ? largo : ancho) + MARGEN * 2;
  const r = radioPersona(esquema.zona);
  const fuente = Math.max(0.32, Math.max(anchoVista, altoVista) * 0.04);
  const grosorLinea = Math.max(0.07, anchoVista * 0.006);

  /** De la zona (origen en el centro, +y a la izquierda de quien mira a +x) al SVG; en vertical, +x hacia arriba. */
  const p = ([x, y]: Punto): Punto => (girar ? [MARGEN + my - y, MARGEN + mx - x] : [MARGEN + mx + x, MARGEN + my - y]);
  const estado = estadoEsquema(esquema, t);
  const [desde, hasta] = tramoDelPaso(esquema, t);
  const personas = esquema.piezas.filter((x) => x.tipo === "campo" || x.tipo === "portero");
  const balon = esquema.piezas.find((x) => x.tipo === "balon");

  const recorrido = (x: Pieza) => {
    const puntos = recorridoEsquema(esquema, x.id, desde, hasta);
    if (puntos.length < 2) return null;
    const d = puntos.map((q, i) => `${i === 0 ? "M" : "L"}${p(q).map((v) => v.toFixed(3)).join(" ")}`).join(" ");
    const esBalon = x.tipo === "balon";
    return (
      <path
        key={`${x.id}-recorrido`}
        d={d}
        fill="none"
        stroke={BLANCO}
        strokeOpacity={esBalon ? 0.85 : 0.6}
        strokeWidth={esBalon ? 0.06 : 0.09}
        strokeDasharray={esBalon ? "0.22 0.22" : undefined}
        strokeLinejoin="round"
        markerEnd={`url(#${id}-flecha)`}
      />
    );
  };

  return (
    <svg
      role="img"
      aria-labelledby={`${id}-titulo`}
      aria-describedby={`${id}-desc`}
      viewBox={`0 0 ${anchoVista} ${altoVista}`}
      className={`block h-auto w-full ${girar ? "max-h-[68dvh]" : ""}`}
    >
      <title id={`${id}-titulo`}>{`Esquema del ejercicio, visto desde arriba: ${esquema.titulo}`}</title>
      <desc id={`${id}-desc`}>{`${esquema.descripcion} Los pasos están explicados en la lista que acompaña al esquema.`}</desc>
      <defs>
        {/* Chevrón abierto, con tamaño ligado a la ficha: no se confunde con la orientación. */}
        <marker
          id={`${id}-flecha`}
          viewBox="0 0 6 6"
          refX="5"
          refY="3"
          markerUnits="userSpaceOnUse"
          markerWidth={r * 0.9}
          markerHeight={r * 0.9}
          orient="auto"
        >
          <path d="M0.5 0.5 5.5 3 0.5 5.5" fill="none" stroke={BLANCO} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
        </marker>
      </defs>

      <rect width={anchoVista} height={altoVista} fill="var(--color-cancha-marco)" />
      {(() => {
        const [x0, y0] = p([-mx, my]);
        const [x1, y1] = p([mx, -my]);
        return <rect x={Math.min(x0, x1)} y={Math.min(y0, y1)} width={Math.abs(x1 - x0)} height={Math.abs(y1 - y0)} fill="var(--color-cancha)" />;
      })()}

      {esquema.marcas
        .filter((m) => m.tipo === "porteria")
        .map((m, i) => {
          // Red hacia fuera de la zona (alejándose del centro), 0,8 m de fondo.
          const [dx, dy] = [m.hasta[0] - m.desde[0], m.hasta[1] - m.desde[1]];
          const largo = Math.hypot(dx, dy);
          let n: Punto = [dy / largo, -dx / largo];
          const medio: Punto = [(m.desde[0] + m.hasta[0]) / 2, (m.desde[1] + m.hasta[1]) / 2];
          if (n[0] * medio[0] + n[1] * medio[1] < 0) n = [-n[0], -n[1]];
          const fondo = (q: Punto): Punto => [q[0] + n[0] * 0.8, q[1] + n[1] * 0.8];
          const red = [m.desde, m.hasta, fondo(m.hasta), fondo(m.desde)].map(p);
          return (
            <path
              key={`porteria-${i}`}
              d={`M${red.map((q) => q.join(" ")).join(" L")}z`}
              fill="rgb(255 255 255 / 0.22)"
              stroke={BLANCO}
              strokeWidth={0.12}
              strokeLinejoin="round"
            />
          );
        })}

      {esquema.marcas.filter((m) => m.tipo !== "porteria").map((m, i) => {
        const [a, b] = [p(m.desde), p(m.hasta)];
        const color = m.tipo === "linea" ? BLANCO : m.tipo === "diana" ? "#ffc61a" : "#d7dde5";
        // La diana es más ancha que la pared para que su borde toque la pista y contraste (3:1).
        const grosor = m.tipo === "pared" ? 0.3 : m.tipo === "diana" ? 0.42 : grosorLinea;
        const [cx, cy] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const enVertical = Math.abs(a[0] - b[0]) < 1e-6;
        // El rótulo de la diana va al otro lado de la línea que el de la pared, para que no se monten.
        const dy = m.tipo === "diana" ? 0.35 + fuente * 0.6 : -0.35 - fuente / 2;
        return (
          <g key={i}>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={grosor} strokeLinecap={m.tipo === "pared" ? "round" : "butt"} />
            {m.texto ? (
              <text
                x={cx}
                y={cy}
                dy={dy}
                textAnchor="middle"
                fontSize={fuente * 0.85}
                fontWeight="700"
                fill={BLANCO}
                transform={enVertical ? `rotate(-90 ${cx} ${cy})` : undefined}
              >
                {m.texto}
              </text>
            ) : null}
          </g>
        );
      })}

      {esquema.piezas.filter((x) => x.tipo === "cono").map((x) => {
        const [cx, cy] = p(estado[x.id].pos);
        const k = r * 0.75;
        return <path key={x.id} d={`M${cx} ${cy - k} L${cx + k * 0.9} ${cy + k * 0.7} L${cx - k * 0.9} ${cy + k * 0.7}z`} fill="#ffc61a" stroke={TINTA} strokeWidth={0.05} />;
      })}

      {personas.map(recorrido)}

      {personas.map((x) => {
        const [cx, cy] = p(estado[x.id].pos);
        const portero = x.tipo === "portero";
        const rival = x.equipo === "B" && !portero;
        return (
          <g key={x.id}>
            {portero ? (
              <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} rx={r * 0.3} fill="#c63f14" stroke={BLANCO} strokeWidth={0.07} />
            ) : (
              <circle cx={cx} cy={cy} r={r} fill={rival ? BLANCO : "#ffc61a"} stroke={TINTA} strokeWidth={0.07} />
            )}
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={r * (portero ? 0.95 : 1.05)} fontWeight="800" fill={portero ? BLANCO : TINTA}>
              {x.etiqueta}
            </text>
          </g>
        );
      })}

      {balon ? recorrido(balon) : null}

      {/* Hacia dónde mira cada persona: triángulo blanco macizo por fuera de la ficha. */}
      {personas.map((x) => {
        const s = estado[x.id];
        const g = ((s.mira ?? 0) * Math.PI) / 180;
        const en = (d: number, giro: number): Punto => [s.pos[0] + d * Math.cos(g + giro), s.pos[1] + d * Math.sin(g + giro)];
        const nariz = [en(r * 1.9, 0), en(r * 1.02, 0.62), en(r * 1.02, -0.62)].map(p);
        return (
          <path
            key={`${x.id}-mira`}
            d={`M${nariz.map((q) => q.map((v) => v.toFixed(3)).join(" ")).join(" L")}z`}
            fill={BLANCO}
            stroke={TINTA}
            strokeWidth={0.07}
            strokeLinejoin="round"
          />
        );
      })}

      {balon
        ? (() => {
            const [cx, cy] = p(estado[balon.id].pos);
            return <circle cx={cx} cy={cy} r={Math.max(0.16, r * 0.42)} fill={BLANCO} stroke={TINTA} strokeWidth={0.06} />;
          })()
        : null}
    </svg>
  );
}
