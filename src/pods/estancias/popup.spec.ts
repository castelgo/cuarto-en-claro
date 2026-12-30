import { describe, expect, it } from "vitest";
import { separar, situar, type Caja } from "./popup.business";

const c = (x: number, y: number, ancho = 100, alto = 30): Caja => ({ x, y, ancho, alto });
const popup = { ancho: 280, alto: 200 };
const ventana = { ancho: 1000, alto: 800 };

describe("situar", () => {
  it("lo pone debajo y centrado, y encima si abajo no cabe", () => {
    expect(situar(c(400, 100), popup, ventana)).toEqual({ x: 310, y: 136 });
    expect(situar(c(400, 700), popup, ventana)).toEqual({ x: 310, y: 494 });
  });

  it("en el móvil queda centrado", () => {
    expect(situar(c(200, 100), { ancho: 350, alto: 200 }, { ancho: 390, alto: 800 }).x).toBe(20);
  });

  it("no se sale por los lados ni en una ventana baja", () => {
    expect(situar(c(0, 100), popup, ventana).x).toBe(8);
    expect(situar(c(950, 100), popup, ventana).x).toBe(712);
    expect(situar(c(400, 100), popup, { ancho: 1000, alto: 260 }).y).toBe(52);
  });
});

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
