import { describe, expect, it } from "vitest";
import { VERSION_BORRADOR, validarBorrador, type BorradorSesion } from "@/domain/borrador";
import { crearCopia, leerCopia } from "@/domain/copia";
import { cronometroNuevo, pausar, reanudar, transcurridoMs } from "@/domain/cronometro";
import { DATOS_VACIOS } from "@/domain/almacenamiento";
import {
  aGuardada, actualTrasCambio, deGuardada, estadoGuia, iniciarGuia, msHastaSiguienteSegundo, pasoDelTic, posicionActual,
  sincronizar, trasCompletarSerie, validarGuia, vencimiento,
} from "@/domain/guia";
import type { ItemRegistro } from "@/domain/types";
import { sha256Hex } from "@/lib/cifrado";

const T0 = 1_800_000_000_000;
const s = (n: number) => n * 1000;

const items = (): ItemRegistro[] => [
  { ejercicioId: "mov-activacion", series: [{ hecho: false, segundos: 300 }] },
  { ejercicioId: "reg-zigzag", series: [{ hecho: false, reps: 4 }, { hecho: false, reps: 4 }] },
  { ejercicioId: "tec-toques", series: [{ hecho: false, segundos: 60 }, { hecho: false, segundos: 60 }] },
];
const previstos = [300, null, 60];

const marcar = (lista: ItemRegistro[], i: number, j: number): ItemRegistro[] =>
  lista.map((it, a) => (a !== i ? it : { ...it, series: it.series.map((x, b) => (b !== j ? x : { ...x, hecho: true })) }));

describe("guía: posición", () => {
  it("la serie actual es la primera sin hacer del ejercicio actual, luego las siguientes y por último las anteriores", () => {
    let l = items();
    expect(posicionActual(l, 0)).toEqual({ ejercicio: 0, serie: 0 });
    l = marcar(l, 0, 0);
    expect(posicionActual(l, 0)).toEqual({ ejercicio: 1, serie: 0 });
    l = marcar(l, 1, 0);
    expect(posicionActual(l, 1)).toEqual({ ejercicio: 1, serie: 1 });
    // Si se salta al último ejercicio, después de terminarlo vuelve a lo que quedó pendiente.
    l = marcar(marcar(l, 2, 0), 2, 1);
    expect(posicionActual(l, 2)).toEqual({ ejercicio: 1, serie: 1 });
    l = marcar(l, 1, 1);
    expect(posicionActual(l, 2)).toBeNull();
  });
});

describe("guía: temporizadores", () => {
  it("una serie de tiempo tiene cuenta atrás y vence exactamente al cumplir su duración", () => {
    const g = iniciarGuia(T0, true);
    const e1 = estadoGuia(g, items(), previstos, 0, T0 + s(299));
    expect(e1).toMatchObject({ fase: "trabajo", duracionMs: s(300), restanteMs: s(1) });
    expect(vencimiento(e1)).toBeNull();
    expect(vencimiento(estadoGuia(g, items(), previstos, 0, T0 + s(300)))).toBe("serie-cumplida");
  });

  it("una serie por repeticiones no tiene cuenta atrás y nunca vence sola", () => {
    const l = marcar(items(), 0, 0);
    const e = estadoGuia(iniciarGuia(T0, true), l, previstos, 1, T0 + s(3600));
    expect(e).toMatchObject({ fase: "trabajo", posicion: { ejercicio: 1, serie: 0 }, duracionMs: null, restanteMs: null });
    expect(vencimiento(e)).toBeNull();
  });

  it("tras una serie hay descanso con la duración de la ficha y, al vencer, se vuelve a trabajar", () => {
    const g = trasCompletarSerie(45, true, T0, true);
    const e = estadoGuia(g, marcar(items(), 0, 0), previstos, 1, T0 + s(44));
    expect(e).toMatchObject({ fase: "descanso", duracionMs: s(45), restanteMs: s(1), posicion: { ejercicio: 1, serie: 0 } });
    expect(vencimiento(estadoGuia(g, marcar(items(), 0, 0), previstos, 1, T0 + s(45)))).toBe("descanso-terminado");
  });

  it("sin trabajo pendiente o sin descanso en la ficha no hay descanso", () => {
    expect(trasCompletarSerie(45, false, T0, true).fase).toBe("trabajo");
    expect(trasCompletarSerie(0, true, T0, true).fase).toBe("trabajo");
    expect(trasCompletarSerie(99_999, true, T0, true).descansoMs, "un descanso nunca pasa de 10 minutos").toBe(600_000);
  });

  it("la fase se pausa y reanuda con la sesión: nunca avanza con la sesión en pausa ni suma al total", () => {
    let crono = cronometroNuevo(T0);
    let g = iniciarGuia(T0, true);
    // 30 s en marcha, pausa de 10 minutos, 20 s más.
    crono = pausar(crono, T0 + s(30));
    g = sincronizar(g, false, T0 + s(30));
    expect(estadoGuia(g, items(), previstos, 0, T0 + s(630)).transcurridoMs).toBe(s(30));
    crono = reanudar(crono, T0 + s(630));
    g = sincronizar(g, true, T0 + s(630));
    expect(estadoGuia(g, items(), previstos, 0, T0 + s(650)).transcurridoMs).toBe(s(50));
    expect(transcurridoMs(crono, T0 + s(650)), "el total lo mide solo el cronómetro de la sesión").toBe(s(50));
  });

  it("una guía nueva con la sesión en pausa empieza parada", () => {
    expect(estadoGuia(iniciarGuia(T0, false), items(), previstos, 0, T0 + s(100)).transcurridoMs).toBe(0);
  });
});

// Casos de la revisión independiente: cada uno se vio fallar antes de corregirlo.
describe("guía: cambios a mano, retrasos y alineación", () => {
  it("editar valores nunca mueve la posición; marcar otro ejercicio tampoco, salvo completar el actual; desmarcar lleva a esa serie", () => {
    const l = items();
    expect(actualTrasCambio(l, 0, 2, undefined), "teclear repeticiones o segundos").toBe(0);
    expect(actualTrasCambio(marcar(l, 2, 0), 0, 2, true), "marcar una serie suelta de otro ejercicio").toBe(0);
    expect(actualTrasCambio(marcar(marcar(l, 2, 0), 2, 1), 0, 2, true), "completar otro ejercicio").toBe(0);
    expect(actualTrasCambio(marcar(l, 0, 0), 0, 0, true), "completar el actual pasa al siguiente pendiente").toBe(1);
    expect(actualTrasCambio(marcar(l, 0, 0), 2, 0, false), "desmarcar vuelve a esa serie").toBe(0);
  });

  it("la cuenta atrás usa los segundos previstos: corregir a mano el valor anotado no la acorta ni completa la serie", () => {
    const editados = items().map((it, i) => (i === 0 ? { ...it, series: [{ hecho: false, segundos: 6 }] } : it));
    const e = estadoGuia(iniciarGuia(T0, true), editados, previstos, 0, T0 + s(10));
    expect(e).toMatchObject({ duracionMs: s(300), restanteMs: s(290) });
    expect(vencimiento(e)).toBeNull();
  });

  it("un vencimiento a tiempo pasa de fase desde el instante exacto; uno con mucho retraso (pantalla bloqueada) no marca la serie ni encadena fases", () => {
    const g = iniciarGuia(T0, true);
    const en = (t: number, gg = g, l = items(), actual = 0) => pasoDelTic(estadoGuia(gg, l, previstos, actual, t), t);
    expect(en(T0 + s(200))).toBeNull();
    expect(en(T0 + s(298)), "últimos 3 segundos").toEqual({ tipo: "cuenta" });
    expect(en(T0 + s(301))).toEqual({ tipo: "serie-cumplida", desde: T0 + s(300) });
    expect(en(T0 + s(1500)), "20 minutos tarde: no se da por hecha").toEqual({ tipo: "esperando" });

    const d = trasCompletarSerie(45, true, T0, true);
    const l = marcar(items(), 0, 0);
    expect(en(T0 + s(46), d, l, 1)).toEqual({ tipo: "descanso-terminado", desde: T0 + s(45) });
    expect(en(T0 + s(600), d, l, 1), "descanso vencido tarde: se trabaja desde ahora").toEqual({ tipo: "descanso-terminado", desde: T0 + s(600) });
  });

  it("el tic siguiente cae justo cuando la cuenta atrás cambia de segundo, también tras una pausa con medio segundo acumulado", () => {
    expect(msHastaSiguienteSegundo(iniciarGuia(T0, true).reloj, T0)).toBe(1000);
    expect(msHastaSiguienteSegundo(iniciarGuia(T0, true).reloj, T0 + 300)).toBe(700);
    const g = sincronizar(sincronizar(iniciarGuia(T0, true), false, T0 + 1500), true, T0 + s(10));
    expect(msHastaSiguienteSegundo(g.reloj, T0 + s(10))).toBe(500);
  });
});

describe("guía: guardar y recuperar", () => {
  it("se guarda el tiempo de la fase y vuelve en pausa: el tiempo con la página cerrada no cuenta", () => {
    const g = trasCompletarSerie(60, true, T0, true);
    const guardada = aGuardada(g, T0 + s(20));
    expect(guardada).toEqual({ fase: "descanso", faseMs: s(20), descansoMs: s(60) });
    const recuperada = deGuardada(guardada);
    const e = estadoGuia(recuperada, marcar(items(), 0, 0), previstos, 1, T0 + s(5000));
    expect(e).toMatchObject({ fase: "descanso", transcurridoMs: s(20), restanteMs: s(40) });
  });

  it("validarGuia acepta lo correcto y descarta lo dañado o fuera de rango", () => {
    expect(validarGuia({ fase: "trabajo", faseMs: 1000 })).toEqual({ fase: "trabajo", faseMs: 1000 });
    expect(validarGuia({ fase: "descanso", faseMs: 0, descansoMs: 45_000 })).toEqual({ fase: "descanso", faseMs: 0, descansoMs: 45_000 });
    for (const malo of [null, [], "x", { fase: "otra", faseMs: 0 }, { fase: "trabajo", faseMs: -1 }, { fase: "trabajo", faseMs: 1.5 },
      { fase: "descanso", faseMs: 0 }, { fase: "descanso", faseMs: 0, descansoMs: 999_999_999 }]) {
      expect(validarGuia(malo), JSON.stringify(malo)).toBeUndefined();
    }
  });
});

const borrador = (extra: Partial<BorradorSesion> = {}): BorradorSesion => ({
  version: VERSION_BORRADOR,
  id: "sesion-guiada",
  fecha: "2026-11-17",
  modo: "normal",
  participantes: { total: 1, porteros: 0 },
  items: marcar(items(), 0, 0),
  previstos,
  etapa: "en-curso",
  ejercicioActual: 1,
  acumuladoMs: s(400),
  minutosPlan: 30,
  rpe: 6,
  fatiga: 2,
  duracion: 30,
  nota: "",
  creado: T0,
  actualizado: T0 + s(400),
  ...extra,
});

describe("guía en el borrador y en las copias de seguridad", () => {
  it("un borrador sin guía (versiones anteriores) sigue siendo válido y no gana una guía inventada", () => {
    const r = validarBorrador(borrador());
    expect(r.ok).toBe(true);
    if (r.ok) expect("guia" in r.borrador).toBe(false);
  });

  it("un campo que esta versión no conoce se ignora sin invalidar el borrador (por eso una copia con guía se abre en la versión anterior)", () => {
    // La versión anterior a la guía usa este mismo validador sin la línea de `guia`: copia solo los campos conocidos.
    const r = validarBorrador({ ...borrador(), campoFuturo: { lo: "que sea" } });
    expect(r.ok).toBe(true);
    if (r.ok) expect("campoFuturo" in r.borrador).toBe(false);
  });

  it("una guía válida se conserva y una dañada se descarta sin perder las series hechas", () => {
    const ok = validarBorrador(borrador({ guia: { fase: "descanso", faseMs: s(10), descansoMs: s(45) } }));
    expect(ok.ok && ok.borrador.guia).toEqual({ fase: "descanso", faseMs: s(10), descansoMs: s(45) });
    const danada = validarBorrador({ ...borrador(), guia: { fase: "descanso", faseMs: "mucho" } });
    expect(danada.ok).toBe(true);
    if (danada.ok) {
      expect(danada.borrador.guia).toBeUndefined();
      expect(danada.borrador.items[0].series[0].hecho, "la serie hecha se conserva").toBe(true);
    }
  });

  it("una sesión pendiente con guía viaja en la copia y vuelve igual, con la integridad verificada", async () => {
    const pendiente = borrador({ guia: { fase: "trabajo", faseMs: s(12) } });
    const copia = await crearCopia({ datos: DATOS_VACIOS, sesionPendiente: pendiente, ahora: "2026-11-17T10:00:00.000Z" }, sha256Hex);
    const leida = await leerCopia(JSON.stringify(copia), sha256Hex);
    expect(leida.ok).toBe(true);
    if (leida.ok) {
      expect(leida.copia.integridad).toBe("verificada");
      expect(leida.copia.sesionPendiente?.guia).toEqual({ fase: "trabajo", faseMs: s(12) });
    }
  });
});
