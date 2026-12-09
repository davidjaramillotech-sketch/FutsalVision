import Link from "next/link";
import { Evidencia } from "@/components/ui";
import { casosDeJugadas } from "@/domain/casos-tacticos";
import { NOMBRE_CLASE_DEFENSA, type FichaDefensiva } from "@/domain/defensas";
import { ejercicioPorId } from "@/domain/ejercicios";
import { escenaPorId } from "@/domain/escenas";
import { enlaceJugada } from "@/domain/recorrido-competencia";

const ENLACE = "inline-flex min-h-11 items-center font-semibold text-enlace underline underline-offset-4";
const PLEGABLE = "mt-2 rounded-lg border border-pista p-3";
const RESUMEN = "min-h-11 cursor-pointer py-2 font-semibold";

function Lista({ xs }: { xs: readonly string[] }) {
  return (
    <ul className="max-w-prose list-disc space-y-1 pl-5">
      {xs.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

/**
 * Ficha de una organización defensiva (lote 78): organización y qué busca impedir a la vista; el resto, plegado,
 * para que Conceptos siga siendo ligero. Enseña los dos lados: cómo defender y cómo atacar esa defensa.
 */
export function FichaDefensa({ f }: { f: FichaDefensiva }) {
  const jugadas = f.jugadas.map((j) => escenaPorId(j)).filter((e) => e !== undefined);
  const ejercicios = f.ejercicios.map((e) => ejercicioPorId(e)).filter((e) => e !== undefined);
  return (
    <article id={`defensa-${f.id}`} className="scroll-mt-4 rounded-xl border border-pista p-4" data-defensa={f.id}>
      <p className="text-sm font-semibold text-enlace">{NOMBRE_CLASE_DEFENSA[f.clase]}</p>
      <h3 className="titular text-2xl">{f.nombre}</h3>
      <p className="max-w-prose">{f.resumen}</p>
      <p className="mt-2 max-w-prose">
        <span className="font-semibold">Organización: </span>
        {f.organizacion}
      </p>
      <p className="mt-2 max-w-prose">
        <span className="font-semibold">Qué busca impedir: </span>
        {f.impedir}
      </p>
      <details className={PLEGABLE}>
        <summary className={RESUMEN}>Qué hace cada uno y qué hacer bien</summary>
        <Lista xs={f.responsabilidades} />
        <h4 className="mt-3 font-semibold">Claves</h4>
        <Lista xs={f.claves} />
        <h4 className="mt-3 font-semibold">Señales que hay que reconocer</h4>
        <Lista xs={f.senales} />
      </details>
      <details className={PLEGABLE}>
        <summary className={RESUMEN}>Errores y cómo corregirlos</summary>
        <ul className="max-w-prose space-y-2">
          {f.errores.map((e) => (
            <li key={e.error}>
              <span className="font-semibold">{e.error}</span>
              <span className="block">Corrección: {e.correccion}</span>
            </li>
          ))}
        </ul>
      </details>
      <details className={PLEGABLE}>
        <summary className={RESUMEN}>Desde el otro lado: cómo atacarla, y cómo se adapta la defensa</summary>
        <Lista xs={f.comoAtacarla} />
        <h4 className="mt-3 font-semibold">Si el rival cambia</h4>
        <Lista xs={f.adaptacion} />
      </details>
      <details className={PLEGABLE}>
        <summary className={RESUMEN}>Ventajas, riesgos y práctica</summary>
        <h4 className="font-semibold">Ventajas</h4>
        <Lista xs={f.ventajas} />
        <h4 className="mt-3 font-semibold">Riesgos</h4>
        <Lista xs={f.riesgos} />
        <h4 className="mt-3 font-semibold">Verlo y practicarlo</h4>
        <ul>
          {jugadas.map((j) => (
            <li key={j.id}>
              <Link href={enlaceJugada(j.id)} className={ENLACE}>
                En la cancha: {j.titulo}
              </Link>
            </li>
          ))}
          {casosDeJugadas(f.jugadas).slice(0, 3).map((c) => (
            <li key={c.id}>
              <Link href={`/cancha?caso=${c.id}`} className={ENLACE}>
                Equipo real: {c.titulo}
              </Link>
            </li>
          ))}
          {ejercicios.map((e) => (
            <li key={e.id}>
              <Link href={`/biblioteca/${e.id}`} className={ENLACE}>
                Practicar: {e.titulo}
              </Link>
            </li>
          ))}
        </ul>
      </details>
      <div className="mt-3">
        <Evidencia nivel="P" fuentes={f.fuentes} />
      </div>
    </article>
  );
}
