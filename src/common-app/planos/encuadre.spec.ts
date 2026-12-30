import { describe, expect, it } from "vitest";
import type { Estancia } from "@/common-app/estancias";
import type { Rect } from "@/common-app/medidas";
import { encuadrar } from "./encuadre.business";
import type { Plano } from "./plano.model";

const r = (x: number, y: number, ancho: number, alto: number): Rect => ({ x, y, ancho, alto });
const estancia = (id: number, superficie: number, x: number, y: number): Estancia => ({ id, nombre: `E${id}`, rotulo: "", superficie, exterior: false, posicion: { x, y } });
// Vivienda de 8 × 6 m a 50 puntos por metro, en el centro de una hoja de 1200 × 900.
const plano: Plano = {
  imagen: "", ancho: 1200, alto: 900, ocr: false, utilDeclarada: null, escalaCotas: 0.02, acotadas: {},
  estancias: [estancia(1, 16, 500, 400), estancia(2, 16, 700, 400)],
  muros: [r(400, 300, 400, 10), r(400, 590, 400, 10), r(400, 300, 10, 300), r(790, 300, 10, 300)],
};
const contiene = (a: Rect, b: Rect) => a.x <= b.x && a.y <= b.y && a.x + a.ancho >= b.x + b.ancho && a.y + a.alto >= b.y + b.alto;
const hoja = r(0, 0, 1200, 900);

describe("encuadrar", () => {
  it("recorta los márgenes de la hoja", () => {
    const e = encuadrar(plano);
    expect(contiene(e, r(400, 300, 400, 300))).toBe(true);
    expect(e.ancho).toBeLessThan(450);
  });

  it("incluye entera una terraza que queda fuera de los muros", () => {
    const terraza = { ...estancia(3, 10, 600, 270), exterior: true };
    expect(encuadrar({ ...plano, estancias: [...plano.estancias, terraza], acotadas: { 3: { rect: r(400, 240, 400, 60), tamano: { ancho: 8, largo: 1.2 } } } }).y).toBeLessThanOrEqual(240);
    expect(encuadrar({ ...plano, estancias: [...plano.estancias, terraza] }).y).toBeLessThan(200);
  });

  it("no cuenta el marco, el cajetín ni un logotipo cercano", () => {
    expect(encuadrar({ ...plano, muros: [...plano.muros!, r(10, 10, 1180, 8), r(10, 800, 200, 60), r(600, 200, 150, 30)] })).toEqual(encuadrar(plano));
  });

  it("muestra la hoja completa sin muros, sin estancias situadas o si la vivienda la llena", () => {
    expect(encuadrar({ ...plano, muros: [] })).toEqual(hoja);
    expect(encuadrar({ ...plano, muros: undefined })).toEqual(hoja);
    expect(encuadrar({ ...plano, estancias: [{ ...plano.estancias[0]!, posicion: null }] })).toEqual(hoja);
    expect(encuadrar({ ...plano, estancias: [estancia(1, 16, 90, 90), estancia(2, 16, 1110, 810)] })).toEqual(hoja);
  });
});
