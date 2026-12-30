import { describe, expect, it } from "vitest";
import { ajustarAMuros, ampliarConMuros, detectarMuros, formaPorMuros, rinconesMacizos } from "./muro.business";
import { conCotas, conCotasNuevas, type Rect } from "@/common-app/medidas";

const W = 120, H = 100;
/** Plano blanco con rectángulos oscuros. */
function pintar(rects: Rect[], tono = [34, 38, 46]) {
  const data = new Uint8ClampedArray(W * H * 4).fill(255);
  for (const r of rects) for (let y = r.y; y < r.y + r.alto; y++) for (let x = r.x; x < r.x + r.ancho; x++) data.set(tono, (y * W + x) * 4);
  return data;
}
const r = (x: number, y: number, ancho: number, alto: number): Rect => ({ x, y, ancho, alto });

describe("detectarMuros", () => {
  it("encuentra muros y pilares, también en el borde, y descarta líneas y letras", () => {
    const muros = [r(0, 0, 120, 10), r(50, 40, 8, 60), r(90, 60, 12, 12)];
    expect(detectarMuros(pintar([...muros, r(10, 20, 80, 3), r(20, 50, 5, 5)]), W, H, 6)).toEqual(muros);
  });

  it("reconoce muros grises, pero no rellenos claros ni una foto en sombra", () => {
    const muro = [r(0, 0, 120, 10)];
    expect(detectarMuros(pintar(muro, [125, 127, 132]), W, H, 6)).toEqual(muro);
    expect(detectarMuros(pintar(muro, [190, 190, 190]), W, H, 6)).toEqual([]);
    expect(detectarMuros(pintar([r(0, 0, 120, 50)], [125, 127, 132]), W, H, 6)).toEqual([]);
  });

  it("separa en rectángulos una esquina", () => {
    expect(detectarMuros(pintar([r(10, 10, 60, 8), r(62, 18, 8, 40)]), W, H, 6)).toEqual([r(10, 10, 60, 8), r(62, 18, 8, 40)]);
  });
});

describe("ajustarAMuros", () => {
  // Estancia de 4 × 6 m a 100 puntos por metro, con la pared en L hasta 1,00 y 4,10 m.
  const base = { rect: r(1000, 1000, 400, 600), tamano: { ancho: 4, largo: 6 } };
  const pared = [r(960, 1400, 140, 10), r(1090, 900, 10, 500)];

  it("lleva los lados a la cara que da a la estancia", () => {
    const a = ajustarAMuros({ ...base, recorte: { esquina: "arriba-izquierda", ancho: 0.255, alto: 4.02 / 6 } }, pared)!;
    expect([a.ancho * 4, a.alto * 6].map((n) => n.toFixed(2))).toEqual(["1.00", "4.10"]);
    // La misma pared, en la esquina opuesta.
    const girada = pared.map((m) => r(2400 - m.x - m.ancho, 2600 - m.y - m.alto, m.ancho, m.alto));
    const b = ajustarAMuros({ ...base, recorte: { esquina: "abajo-derecha", ancho: 0.255, alto: 4.02 / 6 } }, girada)!;
    expect([b.ancho * 4, b.alto * 6].map((n) => n.toFixed(2))).toEqual(["1.00", "4.10"]);
  });

  it("no se mueve sin un muro cercano que ocupe el lado", () => {
    const recorte = { esquina: "arriba-izquierda", ancho: 0.25, alto: 0.4 } as const;
    expect(ajustarAMuros({ ...base, recorte }, pared)!.alto).toBe(0.4);
    expect(ajustarAMuros({ ...base, recorte }, [r(1000, 1240, 20, 10)])).toEqual(recorte);
    expect(ajustarAMuros(base, pared)).toBeUndefined();
  });
});

describe("ampliarConMuros", () => {
  // Dormitorio real a 100 puntos por metro: 3,20 × 3,25 m acotados y un paso de 1,50 × 0,75 m con puerta, abajo a la derecha.
  const a = { rect: r(1000, 1000, 320, 325), tamano: { ancho: 3.2, largo: 3.25 } };
  const muros = [
    r(985, 985, 350, 15), r(985, 985, 15, 600), r(1320, 985, 10, 425), // arriba, izquierda y derecha
    r(1000, 1325, 75, 10), r(1155, 1325, 15, 10), r(1160, 1335, 10, 75), // baño, con su puerta
    r(1160, 1400, 20, 10), r(1255, 1400, 300, 10), // fondo del paso, con la puerta de entrada
  ];
  const redondo = (l: number[]) => l.map((n) => n.toFixed(2));

  it("añade el paso que faltaba y forma una L", () => {
    const { rect, tamano, recorte, ampliada } = ampliarConMuros(a, 11.5, muros);
    expect([rect, ampliada, recorte!.esquina]).toEqual([r(1000, 1000, 320, 400), true, "abajo-izquierda"]);
    expect(redondo([tamano.ancho, tamano.largo, recorte!.ancho * 3.2, recorte!.alto * 4])).toEqual(["3.20", "4.00", "1.70", "0.75"]);
  });

  it("funciona en cualquier orientación", () => {
    const gira = (m: Rect) => r(m.y, 3000 - m.x - m.ancho, m.alto, m.ancho); // un cuarto de vuelta
    let [g, l] = [a, muros];
    for (const esquina of ["abajo-derecha", "arriba-derecha", "arriba-izquierda"]) {
      g = { rect: gira(g.rect), tamano: { ancho: g.tamano.largo, largo: g.tamano.ancho } };
      l = l.map(gira);
      expect(ampliarConMuros(g, 11.5, l).recorte!.esquina).toBe(esquina);
    }
  });

  it("no inventa nada si no cuadran los m² o no está cerrado", () => {
    expect(ampliarConMuros(a, 14, muros)).toBe(a);
    expect(ampliarConMuros(a, 10.4, muros)).toBe(a);
    expect(ampliarConMuros(a, 11.5, muros.slice(0, 6))).toBe(a);
    expect(ampliarConMuros(a, 11.5, [])).toBe(a);
  });

  it("actualiza lo guardado sin tocar lo que corrigió el usuario", () => {
    const nuevas = ampliarConMuros(a, 11.5, muros);
    const puerta = { id: 1, tipo: "puerta" as const, pared: "abajo" as const, centro: 0.25, ancho: 0.8 };
    const m = conCotasNuevas({ ...conCotas(a, 11.5), huecos: [puerta] }, nuevas);
    expect([m.rect, m.recortes, m.huecos[0]!.pared]).toEqual([nuevas.rect, [nuevas.recorte], "abajo-izquierda-h"]);
    const propias = { ...conCotas(a, 11.5), usaCotas: false, rect: r(0, 0, 50, 50) };
    expect(conCotasNuevas(propias, nuevas)).toEqual({ ...propias, cotas: nuevas });
  });
});

describe("rinconesMacizos", () => {
  // Estancia de 3 × 4 m a 100 puntos por metro, con un pilar de 0,56 × 0,17 m.
  const a = { rect: r(1000, 1000, 300, 400), tamano: { ancho: 3, largo: 4 } };
  const paredes = [r(980, 980, 340, 19), r(980, 980, 21, 440), r(1300, 980, 20, 440)];
  const pilar = r(1001, 999, 55, 18);

  it("quita el pilar de un rincón, en cualquiera de ellos", () => {
    const [uno, ...mas] = rinconesMacizos(a, 11.9, [...paredes, pilar]);
    expect([uno!.esquina, (uno!.ancho * 3).toFixed(2), (uno!.alto * 4).toFixed(2), mas.length]).toEqual(["arriba-izquierda", "0.56", "0.17", 0]);
    const girar = (m: Rect) => r(2300 - m.x - m.ancho, 2400 - m.y - m.alto, m.ancho, m.alto);
    expect(rinconesMacizos(a, 11.9, [...paredes, pilar].map(girar)).map((c) => c.esquina)).toEqual(["abajo-derecha"]);
  });

  it("reconoce un pilar partido en varias piezas", () => {
    const [uno] = rinconesMacizos(a, 11.9, [r(980, 980, 40, 37), r(1020, 980, 36, 37), ...paredes]);
    expect([(uno!.ancho * 3).toFixed(2), (uno!.alto * 4).toFixed(2)]).toEqual(["0.56", "0.17"]);
  });

  it("no inventa esquinas", () => {
    expect(rinconesMacizos(a, 12, paredes)).toEqual([]);
    expect(rinconesMacizos(a, 12, [...paredes, r(1100, 1000, 50, 20), r(1000, 1000, 50, 7)])).toEqual([]); // en mitad de la pared, o muy fino
    expect(rinconesMacizos(a, 12, [...paredes, r(1000, 1000, 100, 100)])).toEqual([]); // no cuadran los m²
    expect(rinconesMacizos({ ...a, recorte: { esquina: "arriba-izquierda", ancho: 0.3, alto: 0.3 } }, 10.9, [...paredes, pilar])).toEqual([]);
  });
});

describe("formaPorMuros", () => {
  // Muros leídos de un plano real alrededor del distribuidor, en puntos: [x1, y1, x2, y2].
  const ESCALA = 0.005836;
  const muros = [
    [1264, 1411, 1291, 1735], [1564, 1410, 1583, 1521], [1838, 837, 1857, 1521], [2198, 884, 2217, 1521], [2558, 837, 2577, 1521], [1564, 1521, 1593, 1539],
    [1729, 1521, 2037, 1539], [2190, 1521, 2226, 1539], [2361, 1521, 2577, 1539], [1564, 1539, 1584, 1735], [2378, 1539, 2398, 1561], [1787, 1718, 1900, 1736],
    [2156, 1718, 2385, 1736], [1264, 1735, 1583, 1762], [1787, 1736, 1806, 1890], [2378, 1753, 2397, 1897], [1556, 1762, 1583, 1818], [1787, 1890, 1968, 1992],
    [2378, 1897, 3201, 1924], [2378, 1924, 2406, 1992], [1556, 1970, 1583, 1992], [1556, 1992, 2405, 2019],
  ].map(([x1, y1, x2, y2]) => r(x1!, y1!, x2! - x1!, y2! - y1!));
  const rotulo = { x: 2119, y: 1644 };

  it("une el pasillo y el recibidor en una L", () => {
    const { tamano, recorte, deMuros } = formaPorMuros(rotulo, 6.85, ESCALA, muros, [{ x: 2100, y: 1850 }])!;
    expect([deMuros, recorte!.esquina]).toEqual([true, "abajo-derecha"]);
    expect([tamano.ancho, tamano.largo, recorte!.ancho * tamano.ancho, recorte!.alto * tamano.largo].map((n) => n.toFixed(2))).toEqual(["4.63", "2.64", "3.45", "1.60"]);
  });

  it("da un rectángulo si basta", () => {
    const forma = formaPorMuros(rotulo, 4.85, ESCALA, muros, [])!;
    expect([forma.tamano.ancho.toFixed(2), forma.tamano.largo.toFixed(2), forma.recorte]).toEqual(["4.63", "1.04", undefined]);
  });

  it("no propone nada si los m² no cuadran, hay otro rótulo dentro o no hay muros", () => {
    expect(formaPorMuros(rotulo, 9, ESCALA, muros, [])).toBeNull();
    expect(formaPorMuros(rotulo, 6.85, ESCALA, muros, [{ x: 1680, y: 1850 }])).toBeNull();
    expect(formaPorMuros(rotulo, 6.85, ESCALA, [], [])).toBeNull();
  });
});
