import { Seccion } from "@/components/ui";
import type { Leccion } from "@/domain/lecciones";
import { PRACTICA_LECCIONES } from "@/domain/lecciones-practica";

/**
 * Lote 111: cada error de la lección con cómo corregirlo, y cuándo aparece en un partido. Si una lección no tuviera
 * correcciones, se muestran solo los errores, como antes.
 */
export function ErroresDeLeccion({ leccion }: { leccion: Pick<Leccion, "id" | "errores"> }) {
  const practica = PRACTICA_LECCIONES[leccion.id];
  return (
    <>
      <Seccion titulo={practica ? "Errores habituales y cómo corregirlos" : "Errores habituales"}>
        <ul className="max-w-prose space-y-3" data-errores-leccion>
          {leccion.errores.map((e, i) => (
            <li key={e} className="border-l-4 border-borde-control pl-3">
              <p className="font-semibold">{e}</p>
              {practica?.correcciones[i] ? (
                <p className="text-grada-suave">
                  <span className="font-semibold text-grada">Corrígelo: </span>
                  {practica.correcciones[i]}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </Seccion>
      {practica ? (
        <Seccion titulo="En el partido">
          <p className="max-w-prose" data-en-partido>
            {practica.enPartido}
          </p>
        </Seccion>
      ) : null}
    </>
  );
}
