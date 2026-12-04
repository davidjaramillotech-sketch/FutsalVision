import { Panel, Seccion } from "@/components/ui";
import { SENALES_DE_ALARMA } from "@/domain/recuperacion";

/** Las señales con las que no se hace la rutina. Las comparten Calentamiento y Recuperación. */
export function SenalesAlarma({ marcadas, onChange }: { marcadas: string[]; onChange: (marcadas: string[]) => void }) {
  return (
    <Seccion titulo="Antes de empezar">
      <Panel>
        <fieldset>
          <legend className="mb-2 font-semibold">¿Notas ahora alguna de estas señales? Márcala si es así.</legend>
          <ul className="space-y-1">
            {SENALES_DE_ALARMA.map((s) => (
              <li key={s}>
                <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-6 shrink-0 accent-accion"
                    checked={marcadas.includes(s)}
                    onChange={(e) => onChange(e.target.checked ? [...marcadas, s] : marcadas.filter((x) => x !== s))}
                  />
                  <span>{s}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      </Panel>
    </Seccion>
  );
}
