import { describe, expect, it } from "vitest";
import { separar, type CajaEtiqueta } from "./etiqueta.business";

const c = (x: number, y: number, ancho = 100, alto = 30): CajaEtiqueta => ({ x, y, ancho, alto });

describe("separar", () => {
  it("no mueve las que no chocan", () => {
    expect(separar([c(0, 0), c(0, 40), c(110, 0)], 500)).toEqual([{ dx: 0, dy: 0 }, { dx: 0, dy: 0 }, { dx: 0, dy: 0 }]);
  });

  it("sube las que se pisan, también en cadena y sin importar el orden", () => {
    expect(separar([c(0, 20), c(0, 10), c(0, 0)], 500).map((m) => m.dy)).toEqual([0, -23, -46]);
  });

  it("las mete en su estancia si caben", () => {
    expect(separar([{ ...c(180, 0), desde: 100, hasta: 220 }, { ...c(300, 0), desde: 320, hasta: 380 }], 500).map((m) => m.dx)).toEqual([-60, 0]);
  });

  it("las mete en el ancho del plano", () => {
    expect(separar([c(-20, 0), c(450, 0)], 500).map((m) => m.dx)).toEqual([20, -50]);
  });
});
