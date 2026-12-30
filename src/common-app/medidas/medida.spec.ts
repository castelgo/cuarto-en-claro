import { describe, expect, it } from "vitest";
import type { Estancia } from "@/common-app/estancias";
import {
  aDistancia, anadirHueco, avisoDeMedidas, conCotas, cambiarEsquina, conCotasNuevas, conRecorte, conRecortes, conRect, contorno, corregidas, distancia, enPared, escalaDeReferencia, escribirRecorte, esquinaProbable, esquinasLibres,
  escribirTamano, estimarEscala, formaDe, formatoTamano, largoDePared, medir, mover, moverRecorte, recortar, sinRecorte, problemaDeHueco, superficieDe, rectInicial, SIN_MEDIDAS, centroDe, zonaDe, type Escala, type Hueco, type Medidas, type Recorte, type Rect,
} from "./index";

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

describe("estancias en L", () => {
  const recorte: Recorte = { esquina: "arriba-izquierda", ancho: 0.25, alto: 0.5 };
  const salon = estancia(9, 14); // 4 × 4 m menos 1 × 2 m
  const enL = con(400, 400, { recortes: [recorte] });
  const ref: Escala = { valor: 0.01, deCotas: true };
  const hueco = (pared: Hueco["pared"], centro: number): Hueco => ({ id: 1, tipo: "puerta", pared, centro, ancho: 0.8 });

  it("calcula con la superficie de la L, con o sin cotas", () => {
    expect(texto(salon, enL)).toBe("4,00 × 4,00 m, en L");
    expect(superficieDe(medir(salon, enL, ref)!)).toBeCloseTo(14);
    expect([avisoDeMedidas(salon, enL, null), avisoDeMedidas(salon, enL, ref)]).toEqual([null, null]);
    expect(avisoDeMedidas(estancia(9, 10), enL, ref)).toBe("escala");
    const escritas = { ...enL, escritas: { ancho: 4, largo: 4 } };
    expect([avisoDeMedidas(salon, escritas, null), avisoDeMedidas(estancia(9, 16), escritas, null)]).toEqual([null, "superficie"]);
  });

  it("da su zona en el plano, sin la esquina que falta", () => {
    const rect = { x: 100, y: 50, ancho: 400, alto: 200 };
    expect(zonaDe({ ...SIN_MEDIDAS, rect })).toEqual([[100, 50], [500, 50], [500, 250], [100, 250]]);
    expect(zonaDe({ ...SIN_MEDIDAS, rect, recortes: [recorte] })).toEqual([[100, 150], [200, 150], [200, 50], [500, 50], [500, 250], [100, 250]]);
    expect(zonaDe(SIN_MEDIDAS)).toBeNull();
  });

  it("tiene el centro en su parte más grande", () => {
    const rect = { x: 100, y: 50, ancho: 400, alto: 200 };
    expect(centroDe({ ...SIN_MEDIDAS, rect })).toEqual({ x: 300, y: 150 });
    expect(centroDe({ ...SIN_MEDIDAS, rect, recortes: [recorte] })).toEqual({ x: 350, y: 150 }); // entrante de 1/4 × 1/2 arriba a la izquierda
    expect(centroDe({ ...SIN_MEDIDAS, rect, recortes: [{ esquina: "abajo-derecha", ancho: 0.5, alto: 0.25 }] })).toEqual({ x: 300, y: 125 });
    expect(centroDe(SIN_MEDIDAS)).toBeNull();
  });

  it("tiene seis paredes en cualquiera de sus esquinas", () => {
    expect(contorno([recorte])).toEqual([[0, 0.5], [0.25, 0.5], [0.25, 0], [1, 0], [1, 1], [0, 1]]);
    expect(contorno([{ ...recorte, esquina: "abajo-derecha" }])).toEqual([[0, 0], [1, 0], [1, 0.5], [0.75, 0.5], [0.75, 1], [0, 1]]);
    const t = { ancho: 4, largo: 4, recortes: [recorte] };
    expect((["arriba", "derecha", "abajo", "izquierda", "arriba-izquierda-h", "arriba-izquierda-v"] as const).map((p) => largoDePared(p, t))).toEqual([3, 4, 4, 2, 1, 2]);
    const r = { x: 0, y: 0, ancho: 400, alto: 400 };
    expect(enPared(r, 50, 190, [recorte])).toEqual({ pared: "arriba-izquierda-h", centro: 0.5 });
    expect(enPared(r, 90, 50, [recorte])).toEqual({ pared: "arriba-izquierda-v", centro: 0.25 });
    expect(problemaDeHueco({ ...hueco("arriba-izquierda-h", 0.5), ancho: 1.2 }, [], t)).toMatch(/más ancha/);
  });

  it("lleva las puertas a la pared que ocupa su sitio al cambiar de forma", () => {
    const con1 = (h: Hueco, r: Recorte | null, nuevo: Recorte | null) => { const { pared, centro } = conRecortes({ ...enL, recortes: r ? [r] : [], huecos: [h] }, nuevo ? [nuevo] : []).huecos[0]!; return [pared, centro]; };
    expect(con1(hueco("arriba", 0.125), null, recorte)).toEqual(["arriba-izquierda-h", 0.5]);
    expect(con1(hueco("arriba", 0.625), null, recorte)).toEqual(["arriba", 0.5]);
    expect(con1(hueco("arriba-izquierda-v", 0.5), recorte, null)).toEqual(["izquierda", 0.25]);
    expect(con1(hueco("arriba-izquierda-h", 0.5), recorte, { ...recorte, alto: 0.6 })).toEqual(["arriba-izquierda-h", 0.5]);
  });

  it("ajusta la esquina sin mover el resto, y el resto sin mover la esquina", () => {
    expect(moverRecorte(recorte, ["arriba-izquierda-v"], 0.1, 0.1)).toEqual({ ...recorte, ancho: 0.35 });
    expect(moverRecorte({ ...recorte, esquina: "abajo-derecha" }, ["abajo-derecha-h", "abajo-derecha-v"], 0.1, 0.1)).toEqual({ esquina: "abajo-derecha", ancho: 0.15, alto: 0.4 });
    const m = conRect(enL, { x: -100, y: 0, ancho: 500, alto: 400 }, false);
    expect(m.recortes).toEqual([{ ...recorte, ancho: 0.4 }]);
    expect(conRect(enL, { x: 50, y: 0, ancho: 400, alto: 400 }, true).recortes).toEqual([recorte]);
  });

  it("conserva los metros escritos", () => {
    let m = escribirTamano(enL, medir(salon, enL, ref), "ancho", null);
    for (const n of [1, 8]) m = escribirTamano(m, medir(salon, m, ref), "ancho", n);
    expect(m.recortes[0]!.ancho * 8).toBeCloseTo(1);
    for (const r of [ref, null]) {
      const e = escribirRecorte(salon, enL, r, "arriba-izquierda", "ancho", 1.5);
      expect(e.recortes[0]!.ancho * medir(salon, e, r)!.ancho).toBeCloseTo(1.5);
    }
  });

  it("recorta el rincón más lejano del rótulo con los m² que sobran", () => {
    const base = con(400, 400);
    expect(esquinaProbable({ ...salon, posicion: { x: 300, y: 350 } }, base)).toBe("arriba-izquierda");
    expect(esquinaProbable({ ...salon, posicion: { x: 300, y: 350 } }, enL)).toBe("arriba-derecha");
    const l = recortar(salon, base, "arriba-derecha", ref);
    expect([formaDe(l), l.recortes[0]!.esquina]).toEqual(["recortada", "arriba-derecha"]);
    expect(superficieDe(medir(salon, l, ref)!)).toBeCloseTo(14);
    expect(recortar(salon, base, "arriba-derecha", null).recortes[0]!.ancho).toBe(0.2);
  });
});

describe("varias esquinas", () => {
  const paso: Recorte = { esquina: "abajo-izquierda", ancho: 0.5, alto: 0.2 };
  const pilar: Recorte = { esquina: "arriba-izquierda", ancho: 0.2, alto: 0.05 };
  const dos = con(400, 400, { recortes: [paso, pilar] });
  const parte = (m: Medidas, esquina: Recorte["esquina"]) => m.recortes.find((r) => r.esquina === esquina);

  it("descuenta todas de la superficie y del contorno", () => {
    expect(superficieDe({ ancho: 4, largo: 4, recortes: dos.recortes })).toBeCloseTo(16 * 0.89);
    expect(contorno(dos.recortes)).toEqual([[0, 0.05], [0.2, 0.05], [0.2, 0], [1, 0], [1, 1], [0.5, 1], [0.5, 0.8], [0, 0.8]]);
    expect(largoDePared("izquierda", { ancho: 4, largo: 4, recortes: dos.recortes })).toBeCloseTo(3);
    expect(contorno((["arriba-izquierda", "arriba-derecha", "abajo-izquierda", "abajo-derecha"] as const).map((esquina) => ({ ...pilar, esquina })))).toHaveLength(12);
  });

  it("nombra la forma solo por las esquinas grandes", () => {
    const nombre = (recortes: Recorte[]) => formatoTamano({ ancho: 2, largo: 4, recortes });
    expect(nombre([pilar])).toBe("2,00 × 4,00 m");
    expect(nombre([paso, pilar])).toBe("2,00 × 4,00 m, en L");
    expect(nombre([paso, { ...paso, esquina: "arriba-derecha" }])).toBe("2,00 × 4,00 m, con 2 esquinas menos");
    expect(centroDe({ ...dos, recortes: [pilar] })).toEqual({ x: 200, y: 200 });
  });

  it("no deja que una pise a otra", () => {
    const m = conRecorte(dos, { ...pilar, alto: 0.95 });
    expect(parte(m, "arriba-izquierda")!.alto + 0.2).toBeLessThan(1);
    expect(parte(m, "abajo-izquierda")).toEqual(paso);
    const opuesta = parte(conRecorte(dos, { esquina: "arriba-derecha", ancho: 0.7, alto: 0.9 }), "arriba-derecha")!;
    expect(opuesta.ancho + 0.5 < 1 || opuesta.alto + 0.2 < 1).toBe(true);
    // Coincidir en un solo eje sí es posible.
    expect(parte(conRecorte(dos, { esquina: "arriba-derecha", ancho: 0.7, alto: 0.3 }), "arriba-derecha")).toEqual({ esquina: "arriba-derecha", ancho: 0.7, alto: 0.3 });
  });

  it("añade, cambia de rincón y quita sin tocar las demás", () => {
    expect(esquinasLibres(dos.recortes)).toEqual(["arriba-derecha", "abajo-derecha"]);
    expect(cambiarEsquina(dos, "arriba-izquierda", "arriba-derecha").recortes).toEqual([paso, { ...pilar, esquina: "arriba-derecha" }]);
    expect(cambiarEsquina(dos, "arriba-izquierda", "abajo-izquierda")).toBe(dos);
    expect(sinRecorte(dos, "arriba-izquierda").recortes).toEqual([paso]);
    let m = con(400, 400);
    for (let i = 0; i < 4; i++) m = recortar(estancia(9, 14), m, esquinaProbable(estancia(9, 14), m)!, null);
    expect([m.recortes.length, esquinaProbable(estancia(9, 14), m)]).toEqual([4, undefined]);
  });

  it("distingue lo corregido de lo propuesto por el plano", () => {
    const cotas = { rect: dos.rect!, tamano: { ancho: 4, largo: 4 }, recorte: paso };
    const antes = conCotas(cotas, 14.4);
    const nuevas = { ...cotas, macizos: [pilar] };
    expect(corregidas(antes)).toBe(false);
    expect(conCotasNuevas(antes, nuevas).recortes).toEqual([paso, pilar]);
    const propia = sinRecorte(antes, "abajo-izquierda");
    expect([corregidas(propia), conCotasNuevas(propia, nuevas).recortes]).toEqual([true, []]);
  });
});
