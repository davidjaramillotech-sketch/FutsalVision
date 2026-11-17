import type { Participantes, Reparto, RequisitoParticipantes } from "./types";

export const MAX_PARTICIPANTES = 10;
export const MAX_PORTEROS = 2;

export type ResultadoReparto =
  | { ok: true; reparto: Reparto }
  | { ok: false; error: string };

/**
 * Regla única de reparto: campo = total − porteros.
 *
 *  4 personas, 0 porteros → 4 de campo
 *  4 personas, 1 portero  → 3 de campo + 1 portero
 *  4 personas, 2 porteros → 2 de campo + 2 porteros
 *  2 personas, 0 porteros → 2 de campo
 *  2 personas, 1 portero  → 1 de campo + 1 portero
 *  1 persona,  1 portero  → 0 de campo + 1 portero
 */
export function resolverReparto(p: Participantes): ResultadoReparto {
  const { total, porteros } = p;
  if (!Number.isInteger(total) || !Number.isInteger(porteros)) {
    return { ok: false, error: "El número de personas y de porteros debe ser entero." };
  }
  if (total < 1) return { ok: false, error: "Tiene que entrenar al menos una persona." };
  if (total > MAX_PARTICIPANTES) {
    return { ok: false, error: `El máximo es ${MAX_PARTICIPANTES} personas.` };
  }
  if (porteros < 0) return { ok: false, error: "El número de porteros no puede ser negativo." };
  if (porteros > MAX_PORTEROS) {
    return { ok: false, error: `Como máximo ${MAX_PORTEROS} porteros.` };
  }
  if (porteros > total) {
    return { ok: false, error: "No puede haber más porteros que personas." };
  }
  return { ok: true, reparto: { total, campo: total - porteros, porteros } };
}

/** Igual que `resolverReparto`, pero corrige la entrada al valor válido más cercano. */
export function repartoSeguro(p: Participantes): Reparto {
  const total = Math.min(MAX_PARTICIPANTES, Math.max(1, Math.trunc(p.total) || 1));
  const porteros = Math.min(total, MAX_PORTEROS, Math.max(0, Math.trunc(p.porteros) || 0));
  return { total, campo: total - porteros, porteros };
}

/** Un ejercicio es posible si hay suficientes jugadores de campo y porteros. */
export function encaja(req: RequisitoParticipantes, r: Reparto): boolean {
  return r.campo >= req.minCampo && r.porteros >= req.minPorteros && r.total >= (req.minPersonas ?? 0);
}

/** "3 de campo y 1 portero", en lenguaje natural. */
export function describirReparto(r: Reparto): string {
  const campo =
    r.campo === 0 ? "" : r.campo === 1 ? "1 jugador de campo" : `${r.campo} jugadores de campo`;
  const porteros = r.porteros === 0 ? "" : r.porteros === 1 ? "1 portero" : `${r.porteros} porteros`;
  if (campo && porteros) return `${campo} y ${porteros}`;
  return campo || porteros;
}

/** "Desde 2 de campo y 1 portero" para la ficha del ejercicio. */
export function describirRequisito(req: RequisitoParticipantes): string {
  const porteros = req.minPorteros === 1 ? "1 portero" : `${req.minPorteros} porteros`;
  const personas = Math.max(req.minPersonas ?? 0, 1);
  if (req.minCampo === 0 && personas > req.minPorteros) {
    const base = personas === 1 ? "1 persona" : `${personas} personas`;
    return req.minPorteros > 0 ? `Desde ${base}, con ${porteros}` : `Desde ${base}`;
  }
  const partes: string[] = [];
  if (req.minCampo > 0) partes.push(`${req.minCampo} de campo`);
  if (req.minPorteros > 0) partes.push(porteros);
  return `Desde ${partes.join(" y ")}`;
}
