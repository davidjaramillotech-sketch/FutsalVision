import Link from "next/link";
import { EnlaceBoton, EstadoVacio, Pagina, Panel, Seccion } from "@/components/ui";
import { EJERCICIOS } from "@/domain/ejercicios";
import { NOMBRE_INTENSIDAD, NOMBRE_NIVEL } from "@/domain/etiquetas";
import { describirRequisito } from "@/domain/participantes";
import { AREAS, TEMAS, areaPrincipal, ejerciciosDeArea, ejerciciosDeTema, esArea, infoArea, temasDeArea, type Area, type Tema } from "@/domain/taxonomia";
import type { Ejercicio } from "@/domain/types";

/** Ancla de un tema dentro de la página de su área: `/entrenar/fisico#tema-fis-core`. */
export const anclaTema = (t: Tema) => `tema-${t}`;
export const enlaceTema = (t: Tema) => `/entrenar/${TEMAS[t].area}#${anclaTema(t)}`;

/** Los cinco accesos por área, para la pantalla de Entrenar. */
export function AccesosAreas() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {AREAS.map((a) => {
        const total = ejerciciosDeArea(EJERCICIOS, a.id).length;
        const temas = temasDeArea(a.id);
        const conContenido = temas.filter((t) => ejerciciosDeTema(EJERCICIOS, t).length > 0).length;
        return (
          <li key={a.id}>
            <Link
              href={`/entrenar/${a.id}`}
              className="block h-full rounded-(--radius-panel) border border-borde bg-linea px-4 py-3 hover:bg-pista-clara"
            >
              <span className="titular block text-xl">{a.nombre}</span>
              <span className="block text-sm text-grada-suave">
                <span className="cifra">{total}</span> {total === 1 ? "ejercicio" : "ejercicios"} ·{" "}
                <span className="cifra">{conContenido}</span> de <span className="cifra">{temas.length}</span> temas con ejercicios
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function FilaEjercicio({ e, area }: { e: Ejercicio; area: Area }) {
  const deOtraArea = areaPrincipal(e) !== area;
  return (
    <li>
      <Link href={`/biblioteca/${e.id}`} className="block px-4 py-3 hover:bg-pista-clara">
        <span className="block font-semibold">{e.titulo}</span>
        <span className="block text-sm text-grada-suave">
          {NOMBRE_NIVEL[e.nivel]}, {NOMBRE_INTENSIDAD[e.intensidad].toLowerCase()}. {describirRequisito(e.participantes)}.
          {deOtraArea ? ` También en ${infoArea(areaPrincipal(e)).nombre}.` : ""}
        </span>
      </Link>
    </li>
  );
}

export function VistaArea({ area }: { area: string }) {
  if (!esArea(area)) {
    return (
      <Pagina titulo="Área no encontrada">
        <EstadoVacio titulo="Esta sección no existe" accion={<EnlaceBoton href="/entrenar">Ir a Entrenar</EnlaceBoton>}>
          Puede que el enlace esté mal escrito.
        </EstadoVacio>
      </Pagina>
    );
  }
  const info = infoArea(area);
  const temas = temasDeArea(area);
  const total = ejerciciosDeArea(EJERCICIOS, area).length;
  const vacios = temas.filter((t) => ejerciciosDeTema(EJERCICIOS, t).length === 0);

  return (
    <Pagina titulo={info.nombre} entrada={info.descripcion}>
      <p className="-mt-3 mb-5">
        <Link href="/entrenar" className="font-semibold text-pista-oscura underline underline-offset-4">
          Volver a Entrenar
        </Link>
      </p>

      <Panel className="space-y-4">
        <p>
          <span className="cifra font-semibold">{total}</span> {total === 1 ? "ejercicio" : "ejercicios"} en{" "}
          <span className="cifra">{temas.length - vacios.length}</span> de <span className="cifra">{temas.length}</span> temas.
          {vacios.length > 0
            ? ` ${vacios.length === 1 ? "Un tema todavía no tiene" : `${vacios.length} temas todavía no tienen`} ejercicios propios: aparecen marcados abajo.`
            : ""}
        </p>
        <EnlaceBoton href={`/entrenar?area=${area}`} variante="accion">
          Preparar una sesión de {info.nombre}
        </EnlaceBoton>
      </Panel>

      <nav aria-label={`Temas de ${info.nombre}`} className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {temas.map((t) => {
            const n = ejerciciosDeTema(EJERCICIOS, t).length;
            return (
              <li key={t}>
                <a
                  href={`#${anclaTema(t)}`}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm font-semibold ${
                    n === 0 ? "border-dashed border-borde-control text-grada-suave" : "border-borde-control bg-linea"
                  }`}
                >
                  {TEMAS[t].nombre}
                  <span className="cifra" aria-hidden="true">
                    {n}
                  </span>
                  <span className="sr-only">{n === 0 ? ", sin ejercicios todavía" : n === 1 ? ", 1 ejercicio" : `, ${n} ejercicios`}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {temas.map((t) => {
        const lista = ejerciciosDeTema(EJERCICIOS, t);
        return (
          <Seccion key={t} titulo={TEMAS[t].nombre} ancla={anclaTema(t)}>
            <p className="mb-3 max-w-prose text-grada-suave">{TEMAS[t].descripcion}</p>
            {lista.length === 0 ? (
              <p className="rounded-(--radius-panel) border-2 border-dashed border-borde-control bg-linea px-4 py-3">
                Todavía no hay ejercicios dedicados a este tema. Está en la lista de ampliación de la biblioteca.
              </p>
            ) : (
              <ul className="divide-y divide-borde rounded-(--radius-panel) border border-borde bg-linea">
                {lista.map((e) => (
                  <FilaEjercicio key={e.id} e={e} area={area} />
                ))}
              </ul>
            )}
          </Seccion>
        );
      })}
    </Pagina>
  );
}
