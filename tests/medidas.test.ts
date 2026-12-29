import { describe, expect, it } from "vitest";
import type { Estancia } from "../src/estancias";
import {
  aDistancia, anadirHueco, avisoDeMedidas, conCotas, distancia, enPared, escalaDeReferencia, estimarEscala, formatoTamano, medir, mover,
  problemaDeHueco, rectInicial, SIN_MEDIDAS, type Escala, type Hueco, type Medidas, type Rect,
} from "../src/medidas";

const estancia = (id: number, superficie: number): Estancia => ({ id, nombre: `E${id}`, rotulo: "", superficie, exterior: false, posicion: null });
const con = (ancho: number, alto: number, mas: Partial<Medidas> = {}): Medidas => ({ ...SIN_MEDIDAS, rect: { x: 0, y: 0, ancho, alto }, ...mas });
const texto = (e: Estancia, m: Medidas, ref: Escala | null = null) => formatoTamano(medir(e, m, ref)!);

// Píxeles medidos sobre un plano real de promotora.
const d1 = estancia(1, 11.5), d2 = estancia(2, 8), d3 = estancia(3, 7.9), b2 = estancia(4, 3);
const todas = [d1, d2, d3, b2];
const plano = { 1: con(365, 456), 2: con(228, 456), 3: con(228, 456), 4: con(182, 217) };

describe("medir", () => {
  it("calcula ancho y largo con la superficie", () => {
    expect(texto(d2, plano[2])).toBe("2,00 × 4,00 m");
    expect(texto(d3, plano[3])).toBe("1,99 × 3,97 m");
    expect(texto(b2, plano[4])).toBe("1,59 × 1,89 m");
    expect(texto({ ...d2, superficie: 32 }, plano[2])).toBe("4,00 × 8,00 m");
    expect(medir(d2, SIN_MEDIDAS, null)).toBeNull();
  });

  it("mide las estancias en L con la escala de las demás", () => {
    const ref = escalaDeReferencia({ estancias: todas, escalaCotas: null }, plano, 1);
    expect(avisoDeMedidas(d1, plano[1], ref)).toBe("escala");
    const enL = { ...plano[1], irregular: true };
    expect(avisoDeMedidas(d1, enL, ref)).toBeNull();
    const t = medir(d1, enL, ref)!;
    expect(t.ancho).toBeCloseTo(3.18, 1);
    expect(t.largo).toBeCloseTo(3.98, 1);
    expect(avisoDeMedidas(d1, enL, null)).toBe("corta");
  });

  it("no avisa si las estancias encajan o no hay con qué comparar", () => {
    const { 1: _, ...rectas } = plano;
    for (const e of [d2, d3, b2]) expect(avisoDeMedidas(e, plano[e.id as 2], escalaDeReferencia({ estancias: todas, escalaCotas: null }, rectas, e.id))).toBeNull();
    expect(escalaDeReferencia({ estancias: todas, escalaCotas: null }, { 2: plano[2] }, 2)).toBeNull();
    expect(escalaDeReferencia({ estancias: todas, escalaCotas: null }, { 1: { ...plano[1], irregular: true } })).toBeNull();
    expect(avisoDeMedidas(d1, plano[1], null)).toBeNull();
  });

  it("da prioridad a lo escrito y avisa si no da la superficie", () => {
    const escritas = con(228, 456, { escritas: { ancho: 3.2, largo: 4 } });
    expect(texto(d2, escritas)).toBe("3,20 × 4,00 m");
    expect(avisoDeMedidas(d2, escritas, null)).toBe("superficie");
    expect(avisoDeMedidas(d2, { ...escritas, irregular: true }, null)).toBeNull();
    expect(texto(d2, { ...escritas, escritas: null })).toBe("2,00 × 4,00 m");
    expect(medir(d2, { ...SIN_MEDIDAS, escritas: { ancho: 2, largo: null } }, null)).toBeNull();
  });
});

describe("con cotas", () => {
  const ref: Escala = { valor: 0.00875, deCotas: true };
  const acotada = (ancho: number, largo: number) => ({ rect: { x: 0, y: 0, ancho: ancho / 0.00875, alto: largo / 0.00875 }, tamano: { ancho, largo } });

  it("propone las cotas y reconoce la estancia que no es un rectángulo", () => {
    const recta = conCotas(acotada(2, 4), 8);
    expect([recta.irregular, texto(d2, recta, ref), avisoDeMedidas(d2, recta, ref)]).toEqual([false, "2,00 × 4,00 m", null]);
    const salon = conCotas(acotada(4.39, 6.2), 23);
    expect([salon.irregular, avisoDeMedidas(estancia(5, 23), salon, ref)]).toEqual([true, null]);
  });

  it("avisa si no cubren la estancia y mide lo que se marque con su escala", () => {
    const parcial = conCotas(acotada(3.2, 3.25), 11.5);
    expect(avisoDeMedidas(d1, parcial, ref)).toBe("parcial");
    const ampliada = { ...parcial, usaCotas: false, rect: { x: 0, y: 0, ancho: 365, alto: 456 } };
    expect(texto(d1, ampliada, ref)).toBe("3,19 × 3,99 m");
    expect(avisoDeMedidas(d1, ampliada, ref)).toBe("escala");
    expect(texto(d1, { ...parcial, escritas: { ancho: 3, largo: 4 } }, ref)).toBe("3,00 × 4,00 m");
  });

  it("la escala de las cotas vale para todo el plano", () => {
    expect(escalaDeReferencia({ estancias: todas, escalaCotas: 0.00875 }, {}, 1)).toEqual(ref);
    expect(texto({ ...d2, superficie: null }, plano[2], ref)).toBe("2,00 × 3,99 m");
  });
});

describe("estimarEscala", () => {
  it("se acerca a la escala real solo con los rótulos", () => {
    // Posiciones en píxeles del mismo plano real, cuya escala es de unos 0,00875 m por píxel.
    const rotulos: [number, number, number][] = [
      [23, 1831, 1025], [11.5, 962, 880], [8, 1386, 880], [7.9, 1570, 880], [6.85, 1389, 1086], [4.45, 1386, 1230], [3, 960, 1020], [10, 1716, 449],
    ];
    const l = rotulos.map(([m2, x, y], i) => ({ ...estancia(i, m2), posicion: { x, y } }));
    expect(Math.abs(estimarEscala(l)! / 0.00875 - 1)).toBeLessThan(0.1);
    const malLeida = l.map((e) => (e.superficie === 7.9 ? { ...e, superficie: 890 } : e));
    expect(Math.abs(estimarEscala(malLeida)! / 0.00875 - 1)).toBeLessThan(0.15);
    expect(estimarEscala(l.slice(0, 2))).toBeNull();
  });
});

describe("rectángulo", () => {
  const hoja = { ancho: 1000, alto: 700 };
  const r: Rect = { x: 100, y: 100, ancho: 200, alto: 100 };

  it("mueve lados y esquinas sin salirse ni darse la vuelta", () => {
    expect(mover(r, ["izquierda"], -20, 5, hoja)).toEqual({ x: 80, y: 100, ancho: 220, alto: 100 });
    expect(mover(r, ["abajo", "derecha"], 10, 20, hoja)).toEqual({ x: 100, y: 100, ancho: 210, alto: 120 });
    expect(mover(r, [], -500, 9000, hoja)).toEqual({ x: 0, y: 600, ancho: 200, alto: 100 });
    expect(mover(r, ["izquierda"], 900, 0, hoja).ancho).toBe(10);
  });

  it("empieza con el tamaño probable y dentro del plano", () => {
    expect(rectInicial({ x: 500, y: 300 }, 9, 0.01, 50, hoja)).toEqual({ x: 350, y: 150, ancho: 300, alto: 300 });
    expect(rectInicial({ x: 0, y: 0 }, 9, null, 50, hoja)).toEqual({ x: 0, y: 0, ancho: 50, alto: 50 });
  });
});

describe("puertas y ventanas", () => {
  const t = { ancho: 2, largo: 4 };
  const puerta: Hueco = { id: 1, tipo: "puerta", pared: "abajo", centro: 0.5, ancho: 0.8 };

  it("traduce posición y distancia a la esquina sin salirse de la pared", () => {
    expect(distancia(puerta, t)).toBeCloseTo(0.6);
    expect(distancia({ ...puerta, centro: 1 }, t)).toBeCloseTo(1.2);
    expect(distancia(aDistancia(puerta, 0.3, t), t)).toBeCloseTo(0.3);
    expect(distancia(aDistancia({ ...puerta, pared: "derecha" }, 9, t), t)).toBeCloseTo(3.2);
  });

  it("sigue el borde y pasa a otra pared", () => {
    const r = { x: 0, y: 0, ancho: 100, alto: 200 };
    expect(enPared(r, 30, 5)).toEqual({ pared: "arriba", centro: 0.3 });
    expect(enPared(r, 120, 50)).toEqual({ pared: "derecha", centro: 0.25 });
  });

  it("busca un sitio libre y detecta lo que no cabe o se solapa", () => {
    const dos = anadirHueco(anadirHueco([], "puerta", t), "puerta", t);
    expect(dos.map((h) => h.pared)).toEqual(["abajo", "izquierda"]);
    expect(dos.map((h) => problemaDeHueco(h, dos, t))).toEqual([null, null]);
    expect(problemaDeHueco({ ...puerta, ancho: 2.5 }, [puerta], t)).toMatch(/más ancha/);
    const otra = { ...puerta, id: 2, centro: 0.6 };
    expect(problemaDeHueco(otra, [puerta, otra], t)).toBe("Se solapa con «Puerta 1».");
  });
});
