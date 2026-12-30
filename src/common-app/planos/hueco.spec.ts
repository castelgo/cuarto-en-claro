import { describe, expect, it } from "vitest";
import { SIN_MEDIDAS, type Rect } from "@/common-app/medidas";
import { conservarCorregidos, detectarHuecos, detectarHuecosSinCotas, huecosDe, trazoDeHoja, type Dibujo } from "./hueco.business";
import { ABATIBLES, type Hueco } from "./hueco.model";

// Dibujos a 100 puntos por metro.
const [W, H, ESCALA] = [600, 400, 0.01];
const r = (x: number, y: number, ancho: number, alto: number): Rect => ({ x, y, ancho, alto });
const girar = (m: Rect) => r(m.y, m.x, m.alto, m.ancho);
/** Lienzo en blanco con los muros y las líneas indicadas. */
function dibujar(muros: Rect[], lineas: Rect[] = [], w = W, h = H): Dibujo {
  const gris = new Uint8Array(w * h).fill(255);
  for (const m of [...muros, ...lineas]) for (let y = m.y; y < m.y + m.alto; y++) for (let x = m.x; x < m.x + m.ancho; x++) gris[y * w + x] = 30;
  return { gris, w, h };
}
function arco({ gris, w }: Dibujo, x: number, y: number, radio: number, sx: number, sy: number) {
  for (let a = 0; a <= 90; a += 0.2) gris[Math.round(y + sy * radio * Math.sin((a * Math.PI) / 180)) * w + Math.round(x + sx * radio * Math.cos((a * Math.PI) / 180))] = 30;
}
/** Tabique horizontal de 12 cm con un vano de 80 cm, de x = 200 a 280. */
const tabique = [r(50, 200, 150, 12), r(280, 200, 200, 12)];

describe("detectarHuecos", () => {
  it("reconoce una ventana por las líneas que cruzan el vano, en las dos direcciones", () => {
    const muros = [r(50, 100, 100, 30), r(300, 100, 100, 30)];
    const lineas = [r(150, 100, 150, 1), r(150, 118, 150, 1), r(150, 124, 150, 1)];
    expect(detectarHuecos(dibujar(muros, lineas), muros, ESCALA)).toEqual([{ tipo: "ventana", horizontal: true, apertura: null, rect: r(150, 100, 150, 30) }]);
    const [v] = detectarHuecos(dibujar(muros.map(girar), lineas.map(girar), H, W), muros.map(girar), ESCALA);
    expect([v!.tipo, v!.horizontal, v!.rect]).toEqual(["ventana", false, r(100, 150, 30, 150)]);
  });

  it("lee hacia dónde abre una puerta en sus cuatro sentidos", () => {
    const sentidos = ABATIBLES.map((a) => {
      const d = dibujar(tabique);
      arco(d, a.startsWith("fin") ? 279 : 200, a.endsWith("antes") ? 200 : 211, 78, a.startsWith("fin") ? -1 : 1, a.endsWith("antes") ? -1 : 1);
      return detectarHuecos(d, tabique, ESCALA).map((h) => h.apertura);
    });
    expect(sentidos).toEqual(ABATIBLES.map((a) => [a]));
  });

  it("no inventa el sentido si no hay hoja, y reconoce la corredera", () => {
    const [sin] = detectarHuecos(dibujar(tabique), tabique, ESCALA);
    expect([sin!.tipo, sin!.apertura, sin!.rect]).toEqual(["puerta", null, r(200, 200, 80, 12)]);
    // Vano de 1,40 m: 60 cm de cajón, con el muro más fino, y la hoja asomando 20 cm.
    const muros = [r(50, 200, 150, 12), r(340, 200, 150, 12)];
    const [c] = detectarHuecos(dibujar(muros, [r(200, 200, 60, 7), r(200, 208, 80, 1), r(200, 211, 80, 1)]), muros, ESCALA);
    expect([c!.apertura, c!.rect]).toEqual(["corredera", r(260, 200, 80, 12)]);
  });

  it("descarta el espacio entre paredes, las manchas y los vanos demasiado anchos", () => {
    const pasillo = [r(100, 50, 12, 300), r(200, 50, 12, 300)];
    expect(detectarHuecos(dibujar(pasillo), pasillo, ESCALA)).toEqual([]);
    const lejos = [r(50, 200, 100, 12), r(400, 200, 100, 12)];
    expect(detectarHuecos(dibujar(lejos), lejos, ESCALA)).toEqual([]);
    const [mancha] = detectarHuecos(dibujar(tabique, [r(190, 90, 100, 100)]), tabique, ESCALA);
    expect(mancha!.apertura).toBeNull();
    expect(detectarHuecos(dibujar([]), [], ESCALA)).toEqual([]);
  });

  it("corrige una escala mal estimada con los arcos", () => {
    const d = dibujar(tabique);
    arco(d, 200, 200, 78, 1, -1);
    expect(detectarHuecos(d, tabique, 0.018)).toEqual([]);
    expect(detectarHuecosSinCotas(d, tabique, 0.018).map((h) => h.apertura)).toEqual(["inicio-antes"]);
  });
});

const puerta: Hueco = { id: 1, tipo: "puerta", horizontal: true, apertura: "inicio-antes", rect: r(200, 200, 80, 12) };

describe("conservarCorregidos", () => {
  it("mantiene lo cambiado y lo quitado aunque el análisis varíe", () => {
    const { id: _, ...nueva } = { ...puerta, rect: r(202, 200, 80, 12) };
    const quitada = { ...puerta, id: 7, quitado: true, corregido: true };
    expect(conservarCorregidos([nueva], [quitada])).toEqual([{ ...quitada, id: 1, rect: nueva.rect }]);
    expect(conservarCorregidos([nueva], [{ ...puerta, tipo: "ventana" }])).toEqual([{ ...nueva, id: 1 }]);
    expect(conservarCorregidos([], [quitada])).toEqual([{ ...quitada, id: 1 }]);
  });
});

describe("huecosDe", () => {
  const de = (rect: Rect, mas = {}) => huecosDe({ ...SIN_MEDIDAS, rect, ...mas }, [puerta]).length;

  it("da la misma puerta a las dos estancias que une", () => {
    expect([de(r(100, 0, 300, 200)), de(r(100, 212, 300, 150))]).toEqual([1, 1]);
    expect([de(r(100, 0, 300, 120)), de(r(300, 0, 200, 200)), huecosDe(SIN_MEDIDAS, [puerta]).length]).toEqual([0, 0, 0]);
  });

  it("incluye las paredes de las esquinas que faltan", () => {
    expect(de(r(100, 0, 400, 400), { recortes: [{ esquina: "abajo-izquierda", ancho: 0.6, alto: 0.5 }] })).toBe(1);
  });
});

describe("trazoDeHoja", () => {
  it("coloca bisagras y hoja en su lado", () => {
    expect(trazoDeHoja(puerta, "fin-despues")).toEqual({ bisagra: [280, 212], abierta: [280, 292], cerrada: [200, 212] });
    expect(trazoDeHoja({ ...puerta, horizontal: false, rect: r(200, 200, 12, 80) }, "inicio-antes")).toEqual({ bisagra: [200, 200], abierta: [120, 200], cerrada: [200, 280] });
  });
});
