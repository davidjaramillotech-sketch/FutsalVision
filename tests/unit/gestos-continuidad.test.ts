import { describe, expect, it } from "vitest";
import { GRAVEDAD, HUESOS, RADIO_BALON, construirPose, tramosBalon, validarGesto, type FotogramaObjeto, type Gesto, type Pose } from "@/domain/gestos";
import { GESTOS } from "@/domain/gestos-datos";

/**
 * Lote 50: continuidad física del balón. Sin contacto, el balón no cambia de velocidad de golpe; al botar o
 * tomar tierra sin efecto conserva entre 3/5 y toda su velocidad horizontal (esfera hueca, I = 2/3·m·R²: si
 * el roce lo lleva a rodar, se queda en 3/5); y un balón que rueda frena hasta pararse, no se detiene en seco.
 * Es mecánica de sólido rígido con un balón sin efecto: un modelo, no una medición de un balón de futsal.
 */

const CADERA = HUESOS.muslo + HUESOS.pierna + HUESOS.tobillo;
const dePie: Pose = construirPose({ cadera: [-2, CADERA], tronco: 0, tobillos: [[-2, HUESOS.tobillo], [-2, HUESOS.tobillo]], manos: [[-1.94, 0.88], [-1.94, 0.88]], ancla: "tobillo:0" });
const gesto = (fotogramas: FotogramaObjeto[], inicio: [number, number] = [0, RADIO_BALON]): Gesto => ({
  id: "prueba", tipo: "gesto", vista: "lateral", titulo: "Prueba", descripcion: "Un balón.", ancho: 6, balonFisico: true,
  figuras: [{ id: "j", nombre: "Jugador", fotogramas: [{ t: 0, pose: dePie, apoyos: ["pie:0", "pie:1"] }] }],
  objetos: [{ id: "balon", tipo: "balon", nombre: "Balón", inicio, fotogramas }],
  pasos: [{ t: 0, texto: "Empieza." }], duracion: 3, fuentes: [], nivelEvidencia: "P",
});
const R = RADIO_BALON;

describe("continuidad del balón", () => {
  it("las velocidades de un tramo rodado siguen su curva: «sube» arranca al doble de la media y acaba parado", () => {
    const [tr] = tramosBalon({ id: "b", tipo: "balon", nombre: "B", inicio: [0, R], fotogramas: [{ t: 1, pos: [1, R], curva: "sube" }] });
    expect(tr.salida[0]).toBeCloseTo(2, 9);
    expect(tr.llegada[0]).toBeCloseTo(0, 9);
  });

  it("un balón que rueda y se para de golpe, sin nadie que lo toque, es un error; si frena hasta pararse, no", () => {
    const seco = gesto([{ t: 0.01, pos: [0, R] }, { t: 1, pos: [1.2, R] }]);
    expect(validarGesto(seco).join(" ")).toMatch(/cambia de velocidad de golpe/);
    const frena = gesto([{ t: 0.5, pos: [0.6, R], curva: "lineal" }, { t: 1.5, pos: [1.2, R], curva: "sube" }], [0, R]);
    // Ya rueda al empezar la ilustración; en t=0,5 empieza a frenar a la misma velocidad (1,2 m/s) y se para.
    expect(validarGesto(frena)).toEqual([]);
  });

  it("un bote sin efecto que se queda con menos de 3/5 de la velocidad horizontal es un error", () => {
    const caida = Math.sqrt((2 * (1.5 - R)) / GRAVEDAD);
    const vyBote = 0.5 * GRAVEDAD * caida;
    const sube = vyBote / GRAVEDAD;
    const conBote = (retiene: number) =>
      gesto(
        [
          { t: caida, pos: [1, R], vuelo: true },
          { t: caida + 2 * sube, pos: [1 + (1 / caida) * retiene * 2 * sube, R], vuelo: true },
          { t: caida + 2 * sube + 0.5, pos: [1 + (1 / caida) * retiene * 2 * sube + 0.5 * (1 / caida) * retiene * 0.5, R], curva: "sube" },
        ],
        [0, 1.5],
      );
    expect(validarGesto(conBote(0.3)).join(" ")).toMatch(/se queda con el 30 % de la velocidad horizontal/);
    expect(validarGesto(conBote(0.8)).join(" ")).not.toMatch(/velocidad horizontal/);
  });

  it("todos los gestos con balón físico cumplen la continuidad", () => {
    for (const g of GESTOS.filter((x) => x.balonFisico)) expect(validarGesto(g), g.id).toEqual([]);
  });
});
