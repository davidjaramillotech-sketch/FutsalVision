import { useId } from "react";
import type { Punto } from "@/domain/escenas";
import { ALTO_VISTA, RADIO_BALON, contactosEn, encuadreEn, estadoGesto, visibleEn, type Objeto, type Articulaciones, type Figura, type Gesto } from "@/domain/gestos";
import { tramoDelPaso } from "@/domain/demostraciones";

/**
 * Ilustración del gesto (SVG): figura articulada en vista lateral o frontal. Colores como en la cancha:
 * jugador en peto con contorno oscuro y portero en rojo con contorno blanco (el rojo solo no llega a 3:1
 * sobre el fondo). En la vista lateral el brazo y la pierna cercanos van claros y los del otro lado,
 * más oscuros; en la frontal, el lado derecho de la persona (a la izquierda de la imagen) va oscuro.
 */

const MARGEN = 0.25;
const SUELO = 0.18;
const TINTA = "#0f2540";

export const COLORES_GESTO = {
  jugador: { cerca: "#ffc61a", lejos: "#c99600", contorno: TINTA },
  portero: { cerca: "#c63f14", lejos: "#8a2c0c", contorno: "#ffffff" },
  companero: { cerca: "#ffffff", lejos: "#a9b8cc", contorno: TINTA },
} as const;
const COLORES = COLORES_GESTO;

/**
 * `seguir`: con cámara, la vista es una ventana más estrecha que acompaña la acción (en el móvil la persona
 * se ve casi el doble de grande); la altura no se recorta.
 */
export function VistaGesto({ gesto, t, seguir = false }: { gesto: Gesto; t: number; seguir?: boolean }) {
  const id = useId();
  const ancho = gesto.ancho + MARGEN * 2;
  const alto = ALTO_VISTA + SUELO + 0.1;
  const encuadre = encuadreEn(gesto, t, seguir);
  /** Ventana visible en las coordenadas del dibujo: [x0, x0 + visible]. */
  const x0 = encuadre.x - encuadre.ancho / 2 + gesto.ancho / 2;
  const visible = encuadre.ancho + MARGEN * 2;
  const p = ([x, y]: Punto): Punto => [x + gesto.ancho / 2 + MARGEN, ALTO_VISTA + 0.1 - y];
  const s = estadoGesto(gesto, t);
  const delante = gesto.delante ?? 0;
  const detras = (1 - delante) as 0 | 1;
  const balones = gesto.objetos.filter((o) => o.tipo === "balon");
  const aLaVista = balones.filter((o) => visibleEn(o, t));

  const seg = (a: Punto, b: Punto, grosor: number, color: string, clave: string, contorno: string = TINTA) => {
    const [x1, y1] = p(a);
    const [x2, y2] = p(b);
    const blanco = contorno !== TINTA;
    return (
      <g key={clave}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={contorno} strokeWidth={grosor + (blanco ? 0.06 : 0.045)} strokeLinecap="round" />
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={grosor} strokeLinecap="round" />
      </g>
    );
  };

  /** Color de cada lado: en la frontal, el derecho (0) oscuro; en la lateral, el que va delante, claro. */
  const tono = (f: Figura, i: 0 | 1) => {
    const c = COLORES[f.rol ?? "jugador"];
    if (gesto.vista === "frontal") return i === 0 ? c.lejos : c.cerca;
    return i === delante ? c.cerca : c.lejos;
  };

  const extremidades = (f: Figura, a: Articulaciones, i: 0 | 1) => {
    const color = tono(f, i);
    const contorno = COLORES[f.rol ?? "jugador"].contorno;
    // De frente y de rodillas, la pierna se aleja de la cámara y no se ve: se dibuja la rodilla apoyada.
    const piernaOculta = gesto.vista === "frontal" && Math.hypot(a.rodilla[i][0] - a.tobillo[i][0], a.rodilla[i][1] - a.tobillo[i][1]) < 0.1;
    const [rx, ry] = p(a.rodilla[i]);
    return (
      <g key={`${f.id}-${i}`}>
        {seg(a.caderas[i], a.rodilla[i], 0.125, color, "muslo", contorno)}
        {piernaOculta ? (
          <circle cx={rx} cy={ry} r={0.075} fill={color} stroke={contorno} strokeWidth={contorno === TINTA ? 0.03 : 0.04} />
        ) : (
          <>
            {seg(a.rodilla[i], a.tobillo[i], 0.105, color, "pierna", contorno)}
            {seg(a.talon[i], a.punta[i], 0.065, color, "pie", contorno)}
            {seg(a.tobillo[i], a.talon[i], 0.065, color, "talon", contorno)}
          </>
        )}
        {seg(a.hombros[i], a.codo[i], 0.085, color, "brazo", contorno)}
        {seg(a.codo[i], a.mano[i], 0.075, color, "antebrazo", contorno)}
      </g>
    );
  };

  const cuerpo = (f: Figura, a: Articulaciones) => {
    const c = COLORES[f.rol ?? "jugador"];
    const [hx, hy] = p(a.cabeza);
    return (
      <g key={`${f.id}-cuerpo`}>
        {gesto.vista === "frontal" ? seg(a.caderas[0], a.caderas[1], 0.14, c.cerca, "pelvis", c.contorno) : null}
        {gesto.vista === "frontal" ? seg(a.hombros[0], a.hombros[1], 0.12, c.cerca, "hombros", c.contorno) : null}
        {seg(a.cadera, a.hombro, gesto.vista === "frontal" ? 0.16 : 0.2, c.cerca, "tronco", c.contorno)}
        {seg(a.hombro, a.cabeza, 0.07, c.cerca, "cuello", c.contorno)}
        <circle cx={hx} cy={hy} r={0.11} fill={c.cerca} stroke={c.contorno} strokeWidth={c.contorno === TINTA ? 0.035 : 0.045} />
        {gesto.figuras.length > 1 && f.etiqueta ? (
          <text x={hx} y={hy - 0.2} textAnchor="middle" fontSize={0.16} fontWeight="800" fill="#ffffff" stroke={TINTA} strokeWidth={0.03} paintOrder="stroke">
            {f.etiqueta}
          </text>
        ) : null}
      </g>
    );
  };

  /** Puntos del recorrido de un balón entre dos instantes, solo mientras está a la vista. */
  const recorrido = (o: Objeto, a: number, b: number): Punto[] => {
    const r: Punto[] = [];
    const [de, ha] = [Math.max(a, o.aparece ?? 0), Math.min(b, o.desaparece ?? gesto.duracion)];
    for (let k = de; k < ha; k += 0.02) r.push(estadoGesto(gesto, k).objetos[o.id]);
    if (ha > de) r.push(estadoGesto(gesto, ha).objetos[o.id]);
    return r;
  };
  const largo = (r: Punto[]) => r.reduce((l, q, i) => (i ? l + Math.hypot(q[0] - r[i - 1][0], q[1] - r[i - 1][1]) : 0), 0);
  const trazo = (r: Punto[]) => r.map((q, i) => `${i ? "L" : "M"}${p(q).map((v) => v.toFixed(3)).join(" ")}`).join(" ");
  // Recorrido de cada balón en el paso que se explica.
  const [desde, hasta] = tramoDelPaso(gesto, t);
  const rastros = aLaVista.map((o) => recorrido(o, desde, hasta)).filter((r) => largo(r) > 0.15);
  // Huellas: tras el golpeo, el recorrido de cada tiro se queda dibujado con su nombre para compararlos.
  const huellas = balones.flatMap((o) => {
    if (!o.huella) return [];
    const golpes = (o.fotogramas ?? []).filter((f) => f.contacto && !f.contacto.punto.startsWith("mano"));
    const golpe = golpes[golpes.length - 1]?.t;
    if (golpe === undefined || t <= golpe) return [];
    const fin = o.desaparece ?? gesto.duracion;
    const r = recorrido(o, golpe, Math.min(t, fin));
    return largo(r) > 0.05 ? [{ id: o.id, nombre: o.huella, r, acabado: t >= fin }] : [];
  });

  return (
    <svg role="img" aria-labelledby={`${id}-titulo`} aria-describedby={`${id}-desc`} viewBox={`${x0.toFixed(3)} 0 ${visible.toFixed(3)} ${alto}`} className="block h-auto max-h-[60dvh] w-full">
      <title id={`${id}-titulo`}>{`Ilustración del gesto, vista ${gesto.vista}: ${gesto.titulo}`}</title>
      <desc id={`${id}-desc`}>
        {`${gesto.descripcion}${gesto.balonFisico ? " La altura del balón es real, con líneas de referencia a 1 y 2 metros." : ""}${encuadre.ancho < gesto.ancho ? " La cámara sigue la acción: no siempre se ve a todas las personas." : ""} Los pasos están explicados en la lista que acompaña a la ilustración.`}
      </desc>
      <rect width={ancho} height={alto} fill="var(--color-cancha-marco)" />
      <rect y={ALTO_VISTA + 0.1} width={ancho} height={SUELO} fill="var(--color-cancha)" />
      <line x1={0} y1={ALTO_VISTA + 0.1} x2={ancho} y2={ALTO_VISTA + 0.1} stroke="#ffffff" strokeWidth={0.025} />
      {/* Con balón físico la altura es real: líneas de referencia a 1 y 2 metros. */}
      {gesto.balonFisico
        ? [1, 2].map((h) => {
            const y = p([0, h])[1];
            return (
              <g key={h}>
                <line x1={0} y1={y} x2={ancho} y2={y} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={0.012} strokeDasharray="0.06 0.08" />
                <text x={x0 + 0.03} y={y - 0.03} fontSize={0.11} fontWeight="700" fill="#ffffff" stroke={TINTA} strokeWidth={0.025} paintOrder="stroke">
                  {`${h} m`}
                </text>
              </g>
            );
          })
        : null}

      {gesto.objetos
        .filter((o) => o.tipo === "pared")
        .map((o) => {
          const [x] = p(o.inicio);
          return <rect key={o.id} x={x} y={0.05} width={Math.max(0.14, ancho - x)} height={ALTO_VISTA + 0.05} fill="#d7dde5" stroke={TINTA} strokeWidth={0.02} />;
        })}
      {gesto.objetos
        .filter((o) => o.tipo === "cono")
        .map((o) => {
          const [x, y] = p([o.inicio[0], 0]);
          return <path key={o.id} d={`M${x} ${y - 0.3} L${x + 0.13} ${y} L${x - 0.13} ${y}z`} fill="#ffc61a" stroke={TINTA} strokeWidth={0.02} />;
        })}

      {gesto.vista === "frontal" ? null : gesto.figuras.map((f) => extremidades(f, s.figuras[f.id], detras))}
      {gesto.figuras.map((f) => cuerpo(f, s.figuras[f.id]))}

      {huellas.map((h) => {
        const [ex, ey] = p(h.r[h.r.length - 1]);
        return (
          <g key={`huella-${h.id}`}>
            <path d={trazo(h.r)} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={0.022} />
            {h.acabado ? (
              <text x={Math.min(ex, x0 + visible - 0.06)} y={ey - 0.14} textAnchor="end" fontSize={0.13} fontWeight="800" fill="#ffffff" stroke={TINTA} strokeWidth={0.03} paintOrder="stroke">
                {h.nombre}
              </text>
            ) : null}
          </g>
        );
      })}
      {rastros.map((r, i) => (
        <g key={`rastro-${i}`}>
          <path d={trazo(r)} fill="none" stroke={TINTA} strokeWidth={0.05} />
          <path d={trazo(r)} fill="none" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={0.025} strokeDasharray="0.07 0.07" />
        </g>
      ))}
      {aLaVista.map((o) => {
        const [x, y] = p(s.objetos[o.id]);
        return <circle key={o.id} cx={x} cy={y} r={RADIO_BALON} fill="#ffffff" stroke={TINTA} strokeWidth={0.03} />;
      })}
      {/* Punto del balón que se golpea: una marca en su superficie mientras se ve el contacto. */}
      {contactosEn(gesto, t).map((m) => {
        const [x, y] = p(s.objetos[m.objeto]);
        return <circle key={`zona-${m.objeto}`} cx={x + m.zona[0] * RADIO_BALON * 0.62} cy={y - m.zona[1] * RADIO_BALON * 0.62} r={0.035} fill={TINTA} />;
      })}

      {gesto.vista === "frontal" ? gesto.figuras.map((f) => extremidades(f, s.figuras[f.id], detras)) : null}
      {gesto.figuras.map((f) => extremidades(f, s.figuras[f.id], delante))}

      {/* Superficie que toca el balón: anillo y nombre, al lado contrario del balón para no taparlo. */}
      {contactosEn(gesto, t).map((m) => {
        const [cx, cy] = p(m.pos);
        const b = s.objetos[m.objeto] ?? m.pos;
        const d = Math.hypot(m.pos[0] - b[0], m.pos[1] - b[1]) || 1;
        const lx = Math.min(x0 + visible - 0.3, Math.max(x0 + 0.3, cx + ((m.pos[0] - b[0]) / d) * 0.42));
        const ly = Math.min(alto - 0.08, Math.max(0.15, cy - ((m.pos[1] - b[1]) / d) * 0.42 + 0.05));
        return (
          <g key={`${m.figura}-${m.punto}`}>
            <circle cx={cx} cy={cy} r={0.16} fill="none" stroke={TINTA} strokeWidth={0.06} />
            <circle cx={cx} cy={cy} r={0.16} fill="none" stroke="#ffffff" strokeWidth={0.03} />
            <text x={lx} y={ly} textAnchor="middle" fontSize={0.15} fontWeight="800" fill="#ffffff" stroke={TINTA} strokeWidth={0.035} paintOrder="stroke">
              {m.nombre}
            </text>
          </g>
        );
      })}

      {/* Con la cámara siguiendo la acción, quien queda fuera del encuadre se señala en el borde. */}
      {encuadre.ancho < gesto.ancho
        ? gesto.figuras.map((f) => {
            const a = s.figuras[f.id];
            // Fuera si no se le ve la cabeza ni la cadera (una mano en el borde no deja reconocer a nadie).
            const xs = [a.cabeza, a.cadera].map((q) => p(q)[0]);
            const izquierda = Math.max(...xs) < x0 + 0.05;
            if (!izquierda && Math.min(...xs) <= x0 + visible - 0.05) return null;
            const texto = f.etiqueta ?? f.nombre;
            return (
              <text
                key={`fuera-${f.id}`}
                x={izquierda ? x0 + 0.06 : x0 + visible - 0.06}
                y={p([0, 1.45])[1]}
                textAnchor={izquierda ? "start" : "end"}
                fontSize={0.15}
                fontWeight="800"
                fill="#ffffff"
                stroke={TINTA}
                strokeWidth={0.035}
                paintOrder="stroke"
              >
                {izquierda ? `◀ ${texto}` : `${texto} ▶`}
              </text>
            );
          })
        : null}
    </svg>
  );
}
