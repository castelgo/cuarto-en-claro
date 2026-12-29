import { entre } from "./numero.business";
import { horizontal, ladoDe, paredesDe, tramo } from "./forma.business";
import type { Hueco, Pared, Recorte, Rect, Tamano } from "./medida.model";

const ANCHO_INICIAL = { puerta: 0.8, ventana: 1.2 };
const HOLGURA = 0.005;
export const largoDePared = (p: Pared, t: Tamano) => (horizontal(p) ? t.ancho : t.largo) * tramo(p, t.recorte).largo;

/** Distancia de la esquina izquierda o superior al hueco, sin que se salga de la pared. */
export function distancia(h: Hueco, t: Tamano): number {
  const pared = largoDePared(h.pared, t);
  return entre(h.centro * pared - h.ancho / 2, 0, Math.max(0, pared - h.ancho));
}

export function aDistancia(h: Hueco, metros: number, t: Tamano): Hueco {
  const pared = largoDePared(h.pared, t);
  const d = entre(metros, 0, Math.max(0, pared - h.ancho));
  return { ...h, centro: pared ? entre((d + h.ancho / 2) / pared, 0, 1) : 0.5 };
}

/** Pared más cercana a un punto del plano y posición en ella. */
export function enPared(r: Rect, x: number, y: number, recorte?: Recorte | null): { pared: Pared; centro: number } {
  const opciones = paredesDe(recorte).map((pared) => {
    const { inicio, largo, fondo } = tramo(pared, recorte);
    const enX = horizontal(pared);
    const lado = ladoDe(pared, recorte);
    const linea = lado === "arriba" || lado === "izquierda" ? fondo : 1 - fondo;
    const f = enX ? (x - r.x) / r.ancho : (y - r.y) / r.alto;
    const centro = largo ? entre((f - inicio) / largo, 0, 1) : 0.5;
    const punto = inicio + centro * largo;
    const [px, py] = enX ? [punto, linea] : [linea, punto];
    return { pared, centro, lejos: Math.hypot(x - r.x - px * r.ancho, y - r.y - py * r.alto) };
  });
  const { pared, centro } = opciones.sort((a, b) => a.lejos - b.lejos)[0]!;
  return { pared, centro };
}

export const nombreDeHueco = (h: Hueco, huecos: Hueco[]) =>
  `${h.tipo === "puerta" ? "Puerta" : "Ventana"} ${huecos.filter((o) => o.tipo === h.tipo).indexOf(h) + 1}`;

export function problemaDeHueco(h: Hueco, huecos: Hueco[], t: Tamano): string | null {
  if (h.ancho > largoDePared(h.pared, t) + HOLGURA) return "Es más ancha que su pared.";
  const inicio = distancia(h, t);
  const otro = huecos.find((o) => {
    const i = distancia(o, t);
    return o.id !== h.id && o.pared === h.pared && inicio < i + o.ancho - HOLGURA && i < inicio + h.ancho - HOLGURA;
  });
  return otro ? `Se solapa con «${nombreDeHueco(otro, huecos)}».` : null;
}

/** Añade una puerta o ventana en el primer sitio libre; si no hay, en el centro de su pared habitual. */
export function anadirHueco(huecos: Hueco[], tipo: Hueco["tipo"], t: Tamano): Hueco[] {
  const base = { id: Math.max(0, ...huecos.map((h) => h.id)) + 1, tipo, ancho: ANCHO_INICIAL[tipo] };
  const paredes: Pared[] = tipo === "puerta" ? ["abajo", "izquierda", "derecha", "arriba"] : ["arriba", "derecha", "izquierda", "abajo"];
  const sitios = paredes.flatMap((pared) => [0.5, 0, 1].map((centro): Hueco => ({ ...base, pared, centro })));
  return [...huecos, sitios.find((h) => !problemaDeHueco(h, [...huecos, h], t)) ?? sitios[0]!];
}
