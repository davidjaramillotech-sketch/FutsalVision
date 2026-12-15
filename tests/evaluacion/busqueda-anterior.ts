import { GUIA_TACTICA, normalizar, textoGuia, type EntradaGuia } from "@/domain/guia-tactica";

/**
 * La búsqueda de la guía tal como estaba en el lote 117 (`058359e`), copiada para compararla con la actual sobre el
 * MISMO contenido (incluidas las fichas nuevas). Solo para la evaluación: la app no la usa.
 */
const VACIAS = new Set("que como cual cuando donde para por con sin una uno unos unas los las del el la de en es y o a al se mi tu su lo le me te hay hace hacer quiero puedo debo".split(" "));
const raiz = (w: string) => w.replace(/^defien[a-z]*/, "defen").replace(/^salg/, "sali").replace(/^juego$/, "jueg").replace(/^juega/, "jueg");
const DEFENSIVA = /\b(defien|defend|defensa|frenar|parar)/;
export function entradasRelevantesAnterior(pregunta: string, max = 2): EntradaGuia[] {
  const q = normalizar(pregunta);
  const palabras = q.split(/[^a-z0-9-]+/).filter((p) => p.length > 2 && !VACIAS.has(p)).map(raiz);
  if (!palabras.length) return [];
  const defensiva = DEFENSIVA.test(q);
  const puntos = GUIA_TACTICA.map((e) => {
    const titulo = normalizar(e.titulo);
    const texto = textoGuia(e);
    let p = palabras.reduce((s, w) => s + (titulo.includes(w) ? 3 : 0) + (texto.includes(w) ? 1 : 0), 0);
    if (defensiva && p >= 4 && (e.bloque === "defensa" || /defen/.test(titulo))) p += 3;
    return { e, p };
  }).filter((x) => x.p >= 4);
  return puntos.sort((a, b) => b.p - a.p).slice(0, max).map((x) => x.e);
}
