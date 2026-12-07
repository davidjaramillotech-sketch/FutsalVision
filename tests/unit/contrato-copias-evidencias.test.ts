import { expect, it } from "vitest";
import { CLAVE, DATOS_VACIOS, crearRepositorioLocal } from "@/domain/almacenamiento";
import { APRENDIZAJE_VACIO, registrarRespuesta } from "@/domain/aprendizaje";
import { evaluarCompetencias } from "@/domain/competencias";
import { crearCopia, deshacerRestauracion, leerCopia, restaurarCopia } from "@/domain/copia";
import { LECCIONES } from "@/domain/lecciones";
import type { DatosApp } from "@/domain/types";
import { sha256Hex } from "@/lib/cifrado";

const hoy = "2026-12-07";
const ahora = hoy + "T12:00:00Z";
const evidencias = ({ aprendizaje, registros, evaluaciones }: DatosApp) =>
  evaluarCompetencias({ aprendizaje, registros, evaluaciones, hoy });

it.each(["actual", "antigua"] as const)("restaurar una copia %s reconstruye las evidencias y deshacer recupera el estado local", async formato => {
  const origen: DatosApp = {
    ...DATOS_VACIOS,
    registros: [{ id: "sesion", fecha: hoy, modo: "normal", participantes: { total: 1, porteros: 0 },
      items: [{ ejercicioId: "reg-zigzag", series: [{ hecho: true }, { hecho: false }] }],
      rpe: 6, fatiga: 2, duracionMin: 20 }],
    evaluaciones: [{ id: "medida", fecha: hoy, toques: 14 }],
  };
  if (formato === "actual") origen.aprendizaje = registrarRespuesta(APRENDIZAJE_VACIO, LECCIONES[0].id, true, hoy);
  const texto = JSON.stringify(formato === "antigua" ? origen : await crearCopia({ datos: origen, sesionPendiente: null, ahora }, sha256Hex));
  const abierta = await leerCopia(texto, sha256Hex);
  if (!abierta.ok) throw new Error(abierta.error);

  const local = JSON.stringify({ ...DATOS_VACIOS, evaluaciones: [{ id: "anterior", fecha: hoy, toques: 8 }] });
  const mapa = new Map([[CLAVE, local]]);
  const almacen = {
    getItem: (k: string) => mapa.get(k) ?? null,
    setItem: (k: string, v: string) => { mapa.set(k, v); },
    removeItem: (k: string) => { mapa.delete(k); },
  };
  expect(restaurarCopia(almacen, { copia: abierta.copia, modo: "reemplazar", ahora }).ok).toBe(true);
  const recuperado = crearRepositorioLocal(almacen).cargar();
  expect(recuperado.registros[0].items).toEqual(origen.registros[0].items);
  expect(recuperado.evaluaciones).toEqual(origen.evaluaciones);
  expect(recuperado.aprendizaje).toEqual(origen.aprendizaje);
  expect(evidencias(recuperado)).toEqual(evidencias(origen));
  expect(evidencias(recuperado).some(e => e.estado !== "sin-datos")).toBe(true);
  expect(deshacerRestauracion(almacen, ahora).ok).toBe(true);
  expect(mapa.get(CLAVE)).toBe(local);
});
