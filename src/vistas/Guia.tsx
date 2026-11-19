// Sin "use client": solo lo importa Entrenar.tsx, que ya es un componente de cliente.
import { Boton } from "@/components/ui";
import { formatoReloj } from "@/domain/cronometro";
import { ejercicioPorId } from "@/domain/ejercicios";
import { posicionActual, type EstadoGuia, type Posicion } from "@/domain/guia";
import type { ItemRegistro } from "@/domain/types";

/** Lo que viene después de terminar la serie actual (sin contar el descanso). */
function despues(items: ItemRegistro[], p: Posicion): Posicion | null {
  const marcados = items.map((it, i) =>
    i !== p.ejercicio ? it : { ...it, series: it.series.map((s, j) => (j === p.serie ? { ...s, hecho: true } : s)) },
  );
  return posicionActual(marcados, p.ejercicio);
}

const titulo = (items: ItemRegistro[], i: number) => ejercicioPorId(items[i].ejercicioId)?.titulo ?? "Ejercicio";

function describir(items: ItemRegistro[], p: Posicion): string {
  return `serie ${p.serie + 1} de ${items[p.ejercicio].series.length} de ${titulo(items, p.ejercicio)}`;
}

/** Cuenta atrás en segundos enteros hacia arriba: 0,4 s restantes se muestran como 00:01. */
const reloj = (ms: number) => formatoReloj(Math.ceil(ms / 1000) * 1000);

export function PanelGuia({
  estado, items, enMarcha, sonido, modoCancha, haySiguiente,
  onSerieHecha, onSaltarDescanso, onSiguienteEjercicio, onAlternar, onSonido, onModoCancha,
}: {
  estado: EstadoGuia;
  items: ItemRegistro[];
  enMarcha: boolean;
  sonido: boolean;
  modoCancha: boolean;
  /** Hay otro ejercicio con series pendientes al que pasar. */
  haySiguiente: boolean;
  onSerieHecha: () => void;
  onSaltarDescanso: () => void;
  onSiguienteEjercicio: () => void;
  onAlternar: () => void;
  onSonido: () => void;
  onModoCancha: () => void;
}) {
  const p = estado.posicion;
  // Controles grandes para usarlos en la pista (más aún en modo cancha).
  const grande = modoCancha ? "min-h-16 px-6 text-xl" : "min-h-14 px-6 text-lg";

  if (!p) {
    return (
      <section aria-labelledby="guia-titulo" className="mb-6 rounded-(--radius-panel) border-2 border-ok bg-ok-clara p-4 sm:p-5">
        <h2 id="guia-titulo" className="titular text-2xl">Todas las series hechas</h2>
        <p className="mt-1">Cuando quieras, pulsa «Terminar sesión» para anotar el esfuerzo y guardarla.</p>
        <p aria-live="polite" className="sr-only">Todas las series hechas.</p>
      </section>
    );
  }

  const descanso = estado.fase === "descanso";
  const conLimite = estado.restanteMs !== null && estado.duracionMs !== null;
  const final = conLimite && enMarcha && estado.restanteMs! > 0 && estado.restanteMs! <= 3000;
  const progreso = conLimite && estado.duracionMs! > 0 ? Math.min(1, estado.transcurridoMs / estado.duracionMs!) : 0;
  const ejercicio = ejercicioPorId(items[p.ejercicio].ejercicioId);
  const siguiente = despues(items, p);
  const cambiaDeEjercicio = siguiente !== null && siguiente.ejercicio !== p.ejercicio;
  const reps = items[p.ejercicio].series[p.serie].reps;

  // Solo cambia en las transiciones: el lector de pantalla no anuncia cada segundo.
  const anuncio = descanso
    ? `Descanso. Después: ${describir(items, p)}.`
    : `A trabajar: ${describir(items, p)}.`;

  return (
    <section
      aria-labelledby="guia-titulo"
      className={`mb-6 overflow-hidden rounded-(--radius-panel) border-2 ${descanso ? "border-pista" : "border-accion"} bg-linea`}
    >
      <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2 ${descanso ? "bg-pista text-blanco" : "bg-accion text-sobre-accion"}`}>
        <h2 id="guia-titulo" className={`titular ${modoCancha ? "text-4xl" : "text-3xl"}`}>
          {descanso ? "Descanso" : "Trabajo"}
        </h2>
        <p className="font-semibold">
          Ejercicio <span className="cifra">{p.ejercicio + 1}</span> de <span className="cifra">{items.length}</span>
          {" · "}
          Serie <span className="cifra">{p.serie + 1}</span> de <span className="cifra">{items[p.ejercicio].series.length}</span>
        </p>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <p className={`font-semibold ${modoCancha ? "text-2xl" : "text-xl"}`}>
          {descanso ? <span className="text-grada-suave">Ahora viene: </span> : null}
          {ejercicio?.titulo}
        </p>

        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
          <p
            role="timer"
            aria-label={conLimite ? (descanso ? "Descanso restante" : "Tiempo restante de la serie") : "Tiempo de esta serie"}
            className={`cifra leading-none ${modoCancha ? "text-9xl" : "text-7xl"} ${final ? "text-alerta motion-safe:animate-pulse" : ""}`}
          >
            {conLimite ? reloj(estado.restanteMs!) : formatoReloj(estado.transcurridoMs)}
          </p>
          <p className="max-w-prose text-grada-suave">
            {descanso
              ? "Recupera. Al terminar el descanso suena una señal."
              : conLimite && estado.restanteMs === 0
                ? "Tiempo cumplido mientras la pantalla estaba bloqueada o la app en segundo plano. Si hiciste la serie, pulsa «Serie hecha»."
                : conLimite
                ? "Al llegar a cero la serie se marca como hecha."
                : `Sin límite de tiempo: haz ${reps ? `tus ${reps} repeticiones` : "la serie"} y pulsa «Serie hecha».`}
          </p>
        </div>

        {conLimite ? (
          <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-pista-clara">
            <div
              className={`h-full ${descanso ? "bg-seleccion" : "bg-accion"} motion-safe:transition-[width] motion-safe:duration-1000 motion-safe:ease-linear`}
              style={{ width: `${Math.round(progreso * 100)}%` }}
            />
          </div>
        ) : null}

        {!enMarcha ? (
          <p className="w-fit rounded-(--radius-control) border-2 border-alerta px-3 py-1 font-semibold text-alerta">En pausa: el tiempo de la fase no avanza.</p>
        ) : null}

        <p className="text-grada-suave">
          {descanso ? null : siguiente === null ? (
            "Es la última serie de la sesión."
          ) : cambiaDeEjercicio ? (
            <>
              <span className="font-semibold text-grada">Siguiente ejercicio:</span> {titulo(items, siguiente.ejercicio)}
            </>
          ) : (
            <>Después: descanso y {describir(items, siguiente)}.</>
          )}
        </p>

        <div className="flex flex-wrap gap-3">
          {descanso ? (
            <Boton variante="accion" className={grande} onClick={onSaltarDescanso}>
              Saltar descanso
            </Boton>
          ) : (
            <Boton variante="accion" className={grande} onClick={onSerieHecha}>
              Serie hecha
            </Boton>
          )}
          <Boton variante="secundario" className={grande} onClick={onAlternar}>
            {enMarcha ? "Pausar" : "Reanudar"}
          </Boton>
          {haySiguiente ? (
            <Boton variante="secundario" className={grande} onClick={onSiguienteEjercicio}>
              Pasar al siguiente ejercicio
            </Boton>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-3 border-t border-borde pt-3">
          <Boton variante="discreto" aria-pressed={sonido} onClick={onSonido}>
            Sonido: {sonido ? "activado" : "desactivado"}
          </Boton>
          <Boton variante="discreto" aria-pressed={modoCancha} onClick={onModoCancha}>
            Modo cancha: {modoCancha ? "activado" : "desactivado"}
          </Boton>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>
    </section>
  );
}
