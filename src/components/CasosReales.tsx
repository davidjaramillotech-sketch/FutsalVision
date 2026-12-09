import Link from "next/link";
import { NOMBRE_FASE_CASO, NOMBRE_TIPO_AFIRMACION, type Afirmacion, type CasoTactico } from "@/domain/casos-tacticos";
import { ejercicioPorId } from "@/domain/ejercicios";
import { FUENTES } from "@/domain/fuentes";
import { leccionPorId } from "@/domain/lecciones";
import { SITUACIONES } from "@/domain/decisiones";
import { enlaceSituacion } from "@/domain/recorrido-competencia";

const ENLACE = "inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4";

const VALORACION: Record<CasoTactico["valoracion"], string> = {
  acierto: "Buena decisión",
  error: "Error y corrección",
  referencia: "Referencia",
};

/** Una lista de afirmaciones, cada una con su tipo visible: hecho, análisis o propuesta. */
function Afirmaciones({ titulo, xs }: { titulo: string; xs: readonly Afirmacion[] }) {
  if (!xs.length) return null;
  return (
    <div className="mt-3">
      <h4 className="font-semibold">{titulo}</h4>
      <ul className="max-w-prose space-y-2">
        {xs.map((a) => (
          <li key={a.texto} data-tipo-afirmacion={a.tipo}>
            <span className="mr-1 rounded border border-current px-1 text-xs font-semibold">{NOMBRE_TIPO_AFIRMACION[a.tipo]}</span>
            {a.texto}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Casos de equipos reales dentro de una ficha (jugada, lección o ejercicio): observar, entender, ver el error o el
 * acierto, la alternativa y llevarlo a la práctica. No es una pantalla nueva.
 */
export function CasosReales({ casos, titulo = "Así lo hicieron equipos reales", abierto }: { casos: readonly CasoTactico[]; titulo?: string; abierto?: string }) {
  if (!casos.length) return null;
  return (
    <div className="mt-6" data-casos-reales>
      <h3 className="titular text-2xl">{titulo}</h3>
      <p className="max-w-prose text-sm">
        Cada frase dice si es un hecho documentado, un análisis o una propuesta. Las animaciones de la cancha son simplificaciones: no hay seguimiento real de posiciones.
      </p>
      <ul className="mt-3 space-y-3">
        {casos.map((c) => (
          <li key={c.id} id={`caso-${c.id}`} className="scroll-mt-4">
            <details className="rounded-lg border border-pista p-3" open={c.id === abierto || undefined}>
              <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                {c.titulo}
                <span className="block text-sm font-normal">
                  {[c.equipo, c.entrenador ? `entrenador: ${c.entrenador}` : "", c.rival ? `contra ${c.rival}` : "", c.competicion, c.temporada].filter(Boolean).join(" · ")} · {NOMBRE_FASE_CASO[c.fase]} · {VALORACION[c.valoracion]}
                </span>
              </summary>
              <p className="max-w-prose">
                <span className="font-semibold">Principio: </span>
                {c.principio}
              </p>
              <Afirmaciones titulo="Qué sucedió" xs={c.queSucedio} />
              <Afirmaciones titulo="Por qué importa" xs={c.porQue} />
              <Afirmaciones titulo="Qué se puede practicar" xs={c.alternativa} />
              <Afirmaciones titulo="Desde el otro lado: cómo contrarrestarlo" xs={c.comoContrarrestarlo ?? []} />
              <p className="mt-3 max-w-prose">
                <span className="font-semibold">Cómo reconocerlo en tu partido: </span>
                {c.reconocerlo}
              </p>
              <p className="mt-2 max-w-prose text-sm">
                <span className="font-semibold">Lo que no se puede concluir: </span>
                {c.limites} Certeza {c.certeza}.
              </p>
              <EnlacesCaso c={c} />
              <p className="mt-2 text-sm">
                {c.fuentes.length === 1 ? "Fuente" : "Fuentes"}:{" "}
                {c.fuentes.map((f, i) => (
                  <span key={f}>
                    {i > 0 ? ", " : ""}
                    <Link href={`/conceptos#fuente-${f}`} className="underline underline-offset-2">
                      {FUENTES[f]?.titulo ?? f}
                    </Link>
                  </span>
                ))}
                .
              </p>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Del caso a la práctica: lección, ejercicio y situación «Decide tú» que ya existen. */
function EnlacesCaso({ c }: { c: CasoTactico }) {
  const enlaces = [
    ...c.lecciones.flatMap((id) => {
      const l = leccionPorId(id);
      return l ? [{ href: `/lecciones/${id}`, texto: `Lección: ${l.titulo}` }] : [];
    }),
    ...c.ejercicios.flatMap((id) => {
      const e = ejercicioPorId(id);
      return e ? [{ href: `/biblioteca/${id}`, texto: `Practicar: ${e.titulo}` }] : [];
    }),
    ...c.situaciones.flatMap((id) => {
      const s = SITUACIONES.find((x) => x.id === id);
      return s ? [{ href: enlaceSituacion(id), texto: `Decide tú: ${s.titulo}` }] : [];
    }),
  ];
  if (!enlaces.length) return null;
  return (
    <ul className="mt-2">
      {enlaces.map((e) => (
        <li key={e.href}>
          <Link href={e.href} className={ENLACE}>
            {e.texto}
          </Link>
        </li>
      ))}
    </ul>
  );
}
