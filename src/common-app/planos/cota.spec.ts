import { describe, expect, it } from "vitest";
import { asignarCotas, escalarCotas, leerCotas, type Segmento } from "./cota.business";
import type { Estancia, Texto } from "@/common-app/estancias";

// Cotas de un plano real a escala 1:50, en puntos: [horizontal, valor, inicio, fin, línea].
const REALES: [boolean, string, number, number, number][] = [
  [true, "3.20", 432.7, 602.8, 436.6], [false, "3.25", 282.3, 455, 462.9], [true, "1.60", 432.7, 512.1, 536.7], [false, "1.90", 472, 568.4, 437.6],
  [true, "2.00", 619.8, 721.8, 437.4], [true, "2.00", 738.8, 840.9, 437.4], [false, "4.00", 282.3, 497.7, 648.1], [false, "4.00", 282.3, 497.7, 831.5],
  [true, "3.34", 857.9, 1035.9, 436.3], [false, "6.20", 282.3, 622.3, 907.5], [true, "4.39", 798.4, 1035.9, 580.9], [true, "3.35", 602.8, 781.4, 583.8],
  [false, "1.50", 579.9, 653.5, 741.1], [true, "6.90", 658.9, 1038.8, 246.4], [false, "1.45", 183.1, 253.9, 867.2],
];
const ANCHO = 12.2, ALTO = 6.3;
/** Un número centrado que interrumpe su línea. */
function dibujar(cotas: typeof REALES) {
  const textos: Texto[] = [], segmentos: Segmento[] = [];
  for (const [horizontal, texto, a, b, linea] of cotas) {
    const c = (a + b) / 2, hueco = horizontal ? ANCHO * 0.7 : ALTO;
    segmentos.push({ horizontal, a, b: c - hueco, linea }, { horizontal, a: c + hueco, b, linea });
    const [x, y] = horizontal ? [c, linea] : [linea, c];
    textos.push({ texto, x: x - ANCHO / 2, y: y - ALTO * 0.64, ancho: ANCHO, alto: ALTO });
  }
  return { textos, segmentos };
}
const leer = (cotas: typeof REALES) => { const d = dibujar(cotas); return leerCotas(d.textos, d.segmentos); };
const e = (id: number, superficie: number, x: number, y: number): Estancia => ({ id, nombre: `E${id}`, rotulo: "", superficie, exterior: false, posicion: { x, y } });

describe("leerCotas", () => {
  it("lee todas las cotas y obtiene la escala 1:50", () => {
    const { escala, cotas } = leer(REALES)!;
    expect(cotas).toHaveLength(15);
    expect((escala / 0.0254) * 72).toBeCloseTo(50, 0);
    for (const c of cotas) expect(Math.abs((c.b - c.a) * escala - c.valor)).toBeLessThan(0.01);
  });

  it("descarta números sin línea o que no concuerdan", () => {
    const d = dibujar([...REALES, [true, "9.99", 100, 200, 50]]);
    d.textos.push({ texto: "7.77", x: 10, y: 10, ancho: ANCHO, alto: ALTO });
    const valores = leerCotas(d.textos, d.segmentos)!.cotas.map((c) => c.valor);
    expect(valores).toHaveLength(15);
    expect(valores).not.toContain(9.99);
  });

  it("no usa menos de tres cotas", () => {
    expect(leer(REALES.slice(0, 2))).toBeNull();
    expect(leerCotas([], [])).toBeNull();
  });
});

describe("cotas de línea continua", () => {
  // Plano a 1:50 con el número sobre la línea, a un lado de su centro: [horizontal, valor, inicio, línea].
  const METRO = 56.693;
  const PLANO: [boolean, string, number, number][] = [
    [true, "5,20", 100, 514], [false, "3,70", 330, 150], [true, "3,10", 401, 520], [false, "3,70", 330, 560], [true, "3,00", 100, 287], [false, "3,00", 153, 170],
  ];
  const continuas = (cotas: typeof PLANO) => {
    const textos: Texto[] = [], segmentos: Segmento[] = [];
    for (const [horizontal, texto, a, linea] of cotas) {
      const b = a + Number(texto.replace(",", ".")) * METRO, c = a + (b - a) * 0.7;
      segmentos.push({ horizontal, a, b, linea });
      textos.push(horizontal ? { texto, x: c - 9, y: linea - 12, ancho: 18, alto: 9 } : { texto, x: linea - 12, y: c - 9, ancho: 9, alto: 18, girado: true });
    }
    return { textos, segmentos };
  };

  it("lee las horizontales y las giradas", () => {
    const d = continuas(PLANO);
    const { escala, cotas } = leerCotas(d.textos, d.segmentos)!;
    expect(cotas.map((c) => [c.horizontal, c.valor, c.a])).toEqual(PLANO.map(([h, v, a]) => [h, Number(v.replace(",", ".")), a]));
    expect(escala * METRO).toBeCloseTo(1, 3);
    const l = asignarCotas({ escala, cotas }, [e(1, 19.24, 220, 405), e(2, 11.47, 480, 410)]);
    expect([l[1]!.tamano, l[2]!.tamano]).toEqual([{ ancho: 5.2, largo: 3.7 }, { ancho: 3.1, largo: 3.7 }]);
  });

  it("descarta anchos de puerta, espesores de muro y cotas generales que sobresalen", () => {
    const d = continuas(PLANO);
    const n = (texto: string, x: number, y: number): Texto => ({ texto, x, y, ancho: 18, alto: 9 });
    d.textos.push(n("0,82", 250, 400), n("8,90", 340, 78), n("0,10", 395, 78));
    d.segmentos.push({ horizontal: true, a: 80, b: 610, linea: 90 });
    const { escala, cotas } = leerCotas(d.textos, d.segmentos)!;
    expect(cotas.map((c) => c.valor).filter((v) => v < 3)).toEqual([]);
    expect(escala * METRO).toBeCloseTo(1, 3);
  });

  it("no deduce una escala de unos pocos números junto a líneas", () => {
    const d = continuas(PLANO.slice(0, 3));
    expect(leerCotas(d.textos, d.segmentos)).toBeNull();
  });
});

describe("asignarCotas", () => {
  const cotas = leer(REALES)!;
  const estancias = [
    e(1, 23, 911, 515), e(2, 11.5, 479, 443), e(3, 8, 701, 443), e(4, 7.9, 780, 443), e(5, 6.85, 703, 545), e(6, 4.45, 701, 617), e(7, 3, 477, 515), e(8, 10, 789, 223),
  ];
  const medidas = (l: Estancia[]) => Object.fromEntries(Object.entries(asignarCotas(cotas, l)).map(([id, a]) => [id, [a.tamano.ancho, a.tamano.largo]]));

  it("da a cada estancia sus cotas mayores y deja sin medir la que no tiene", () => {
    expect(medidas(estancias)).toEqual({ 1: [4.39, 6.2], 2: [3.2, 3.25], 3: [2, 4], 4: [2, 4], 6: [3.35, 1.5], 7: [1.6, 1.9], 8: [6.9, 1.45] });
  });

  it("deduce el entrante del salón y de ninguna más", () => {
    const l = asignarCotas(cotas, estancias);
    const { esquina, ancho, alto } = l[1]!.recorte!;
    expect([esquina, (ancho * 4.39).toFixed(2), (alto * 6.2).toFixed(2)]).toEqual(["arriba-izquierda", "1.05", "4.02"]);
    expect(Object.keys(l).filter((id) => l[Number(id)]!.recorte)).toEqual(["1"]);
    // Sin la cota corta, o con unos m² que no cuadran con ella, no se propone nada.
    expect(asignarCotas({ ...cotas, cotas: cotas.cotas.filter((c) => c.valor !== 3.34) }, estancias)[1]!.recorte).toBeUndefined();
    expect(asignarCotas(cotas, [e(1, 17, 911, 515)])[1]!.recorte).toBeUndefined();
  });

  it("no reparte el mismo cruce entre dos estancias ni usa cotas generales", () => {
    expect(medidas([e(1, 8, 672, 390), e(2, 8, 701, 443)])).toEqual({ 1: [2, 4] });
    expect(medidas([e(1, 3, 911, 515)])).toEqual({});
  });

  it("se adapta a la imagen", () => {
    const dobles = estancias.map((x) => ({ ...x, posicion: { x: x.posicion!.x * 2, y: x.posicion!.y * 2 } }));
    expect(Object.keys(asignarCotas(escalarCotas(cotas, 2), dobles))).toHaveLength(7);
  });
});
