/**
 * Reparación de Gemini (2026-12-17): Gemini escribe en Markdown («**negrita**», listas con «* » o «1. », títulos con
 * «#»), y la app lo mostraba tal cual, con los asteriscos. Esto lo convierte en bloques sencillos que la vista pinta
 * con elementos de React: NUNCA HTML (no hay inyección posible). TypeScript puro.
 */
export type Tramo = { texto: string; negrita: boolean };
export type Bloque =
  | { tipo: "parrafo"; tramos: Tramo[] }
  | { tipo: "titulo"; tramos: Tramo[] }
  | { tipo: "lista"; ordenada: boolean; elementos: Tramo[][] };

/** «Hola **mundo**» → [{Hola }, {mundo, negrita}]. Un «**» sin cerrar se deja como texto. */
export function tramos(linea: string): Tramo[] {
  const r: Tramo[] = [];
  const partes = linea.split("**");
  // Con número par de «**» sin cerrar el último, el trozo final no es negrita.
  const cerradas = partes.length % 2 === 1;
  partes.forEach((p, i) => {
    if (!p) return;
    const negrita = i % 2 === 1 && (cerradas || i < partes.length - 1);
    r.push({ texto: negrita || i % 2 === 0 ? p : `**${p}`, negrita });
  });
  return r.length ? r : [{ texto: "", negrita: false }];
}

const VINETA = /^\s*[*\-•]\s+(.*)$/;
const NUMERO = /^\s*\d+[.)]\s+(.*)$/;
const TITULO = /^\s*#{1,6}\s+(.*)$/;

export function bloquesGemini(texto: string): Bloque[] {
  const bloques: Bloque[] = [];
  let parrafo: string[] = [];
  const cerrarParrafo = () => {
    if (parrafo.length) bloques.push({ tipo: "parrafo", tramos: tramos(parrafo.join("\n")) });
    parrafo = [];
  };
  for (const linea of texto.replace(/\r\n/g, "\n").split("\n")) {
    const v = VINETA.exec(linea);
    const n = v ? null : NUMERO.exec(linea);
    const t = v || n ? null : TITULO.exec(linea);
    if (v || n) {
      cerrarParrafo();
      const ordenada = Boolean(n);
      const ult = bloques.at(-1);
      const contenido = tramos((v ?? n)![1]);
      if (ult?.tipo === "lista" && ult.ordenada === ordenada) ult.elementos.push(contenido);
      else bloques.push({ tipo: "lista", ordenada, elementos: [contenido] });
    } else if (t) {
      cerrarParrafo();
      bloques.push({ tipo: "titulo", tramos: tramos(t[1].replace(/\*\*/g, "")) });
    } else if (!linea.trim()) cerrarParrafo();
    else parrafo.push(linea);
  }
  cerrarParrafo();
  return bloques;
}
