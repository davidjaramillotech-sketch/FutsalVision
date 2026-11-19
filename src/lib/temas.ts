/**
 * Paletas de color de Futsal Vision (fase de color, 2026-11). Cada tema es un bloque `[data-tema="…"]` en
 * `src/app/globals.css`; «arena» es el valor por defecto (sin atributo).
 *
 * Elegir tema es SOLO para revisión local: el selector y el script que lo aplica solo existen si la app se
 * compila con `NEXT_PUBLIC_REVISION_TEMA=1` (ver `npm run revisar:paleta`). Sin esa variable, la app usa «arena»
 * y no guarda nada. La preferencia se guarda en su propia clave, aparte de los datos de la persona, de modo que
 * nunca viaja en las copias de seguridad ni se borra con «Borrar todos mis datos».
 */

export const TEMAS_COLOR = [
  { id: "arena", nombre: "Arena", resumen: "Azul noche y lima (la actual)" },
  { id: "elite", nombre: "Elite", resumen: "Verde cancha, blanco cálido y plata" },
  { id: "pro", nombre: "Pro", resumen: "Grafito, acero y naranja" },
  { id: "academy", nombre: "Academy", resumen: "Claro hueso y verde cancha" },
  { id: "premium", nombre: "Premium", resumen: "Azul pizarra y arena" },
] as const;

export type IdTema = (typeof TEMAS_COLOR)[number]["id"];

export const CLAVE_TEMA_REVISION = "fv-revision-tema";

/** `true` solo en las compilaciones de revisión de paletas. */
export const REVISION_TEMA = process.env.NEXT_PUBLIC_REVISION_TEMA === "1";

/**
 * Se ejecuta antes de pintar: aplica `?tema=…` (y lo recuerda) o el tema guardado. Texto fijo, sin datos de la
 * persona; los ids salen de la lista de arriba.
 */
export const SCRIPT_TEMA = `(function(){try{var ids=${JSON.stringify(TEMAS_COLOR.map((t) => t.id))};var k=${JSON.stringify(CLAVE_TEMA_REVISION)};var p=new URLSearchParams(location.search).get("tema");if(p&&ids.indexOf(p)>=0)localStorage.setItem(k,p);var t=localStorage.getItem(k);if(t&&t!=="arena"&&ids.indexOf(t)>=0)document.documentElement.setAttribute("data-tema",t)}catch(e){}})();`;

/** Aplica un tema en <html> y lo recuerda (solo revisión local). */
export function aplicarTema(id: IdTema): void {
  const raiz = document.documentElement;
  if (id === "arena") delete raiz.dataset.tema;
  else raiz.dataset.tema = id;
  try {
    window.localStorage.setItem(CLAVE_TEMA_REVISION, id);
  } catch {
    // Sin almacenamiento, el tema sigue aplicado hasta recargar.
  }
}
