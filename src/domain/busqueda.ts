import { NOMBRE_CATEGORIA } from "./ejercicios";
import { TEMAS } from "./taxonomia";
import type { Ejercicio } from "./types";

/** Sin acentos ni mayúsculas, para comparar lo que se escribe con lo que dice la ficha. */
const normalizar = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Texto en el que busca el buscador: título, objetivo, categoría, temas y etiquetas. */
const textoBuscable = (e: Ejercicio) =>
  normalizar([e.titulo, e.objetivo, NOMBRE_CATEGORIA[e.categoria], ...e.temas.map((t) => TEMAS[t].nombre), ...(e.etiquetas ?? [])].join(" "));

/** La palabra y sus posibles singulares («paredes» → «pared», «fintas» → «finta»). */
const formas = (palabra: string) => {
  const r = [palabra];
  if (palabra.length >= 4 && palabra.endsWith("s")) r.push(palabra.slice(0, -1));
  if (palabra.length >= 5 && palabra.endsWith("es")) r.push(palabra.slice(0, -2));
  return r;
};

/** Cada palabra de la consulta tiene que aparecer en la ficha, en cualquier orden. */
export function coincideBusqueda(e: Ejercicio, consulta: string): boolean {
  return coincideEnTextoNormalizado(textoBuscable(e), consulta);
}

/** La misma regla para cualquier texto (lote 107: la videoteca busca en título, canal y «Qué mirar»). */
export function coincideTexto(texto: string, consulta: string): boolean {
  return coincideEnTextoNormalizado(normalizar(texto), consulta);
}

function coincideEnTextoNormalizado(texto: string, consulta: string): boolean {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return true;
  return palabras.every((p) => formas(p).some((f) => texto.includes(f)));
}
