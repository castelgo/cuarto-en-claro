import { estimarEscala, type Rect } from "@/common-app/medidas";
import type { Plano } from "./plano.model";

/** Aire alrededor de la vivienda, en partes de su lado mayor. */
const AIRE = 0.03;
/** Hueco máximo entre dos muros de la misma vivienda, en partes de su lado mayor. Lo demás son marcos, logotipos o leyendas. */
const HUECO = 0.08;
/** Si la vivienda ya ocupa casi toda la hoja, no merece la pena recortar. */
const CASI_TODA = 0.9;

const unir = (l: Rect[]): Rect => {
  const [x, y] = [Math.min(...l.map((r) => r.x)), Math.min(...l.map((r) => r.y))];
  return { x, y, ancho: Math.max(...l.map((r) => r.x + r.ancho)) - x, alto: Math.max(...l.map((r) => r.y + r.alto)) - y };
};
const ampliar = (r: Rect, n: number): Rect => ({ x: r.x - n, y: r.y - n, ancho: r.ancho + 2 * n, alto: r.alto + 2 * n });
const seTocan = (a: Rect, b: Rect) => a.x < b.x + b.ancho && a.x + a.ancho > b.x && a.y < b.y + b.alto && a.y + a.alto > b.y;

/** Media altura de un rótulo, en partes del ancho de la hoja. */
const ROTULO = 0.017;

/** Estilo que lleva una etiqueta justo encima de un rótulo, en la zona visible del plano. */
export const sobreRotulo = (p: { x: number; y: number }, plano: Plano, vista: Rect) => ({
  left: `${((p.x - vista.x) / vista.ancho) * 100}%`,
  top: `${((p.y - vista.y) / vista.alto) * 100}%`,
  "--rotulo": `${((ROTULO * plano.ancho) / vista.ancho) * 100}cqw`,
});

/** Estilo que lleva una etiqueta centrada en un punto, en la zona visible del plano. */
export const centradaEn = (p: { x: number; y: number }, vista: Rect) => ({
  left: `${((p.x - vista.x) / vista.ancho) * 100}%`,
  top: `${((p.y - vista.y) / vista.alto) * 100}%`,
  "--alza": "-50%",
});

/** Zona de la hoja que ocupa la vivienda: sus estancias y los muros que las rodean. Sin muros, la hoja completa. */
export function encuadrar(plano: Plano): Rect {
  const hoja: Rect = { x: 0, y: 0, ancho: plano.ancho, alto: plano.alto };
  const situadas = plano.estancias.filter((e) => e.posicion);
  if (!plano.muros?.length || !situadas.length) return hoja;

  const escala = plano.escalaCotas ?? estimarEscala(plano.estancias);
  const cajas = situadas.map(({ id, posicion, superficie }) => {
    const medio = escala ? Math.sqrt(superficie ?? 0) / escala / 2 : 0;
    const rotulo = ampliar({ ...posicion!, ancho: 0, alto: 0 }, medio);
    const acotada = plano.acotadas[id]?.rect;
    return acotada ? unir([acotada, { ...posicion!, ancho: 0, alto: 0 }]) : rotulo;
  });
  const estancias = unir(cajas);
  const hueco = HUECO * Math.max(estancias.ancho, estancias.alto);
  // Desde los muros que tocan las estancias se llega a los demás, de uno en uno.
  let resto = plano.muros;
  const muros: Rect[] = [];
  for (let nuevos = cajas; nuevos.length;) {
    const alcance = nuevos === cajas ? cajas : nuevos.map((m) => ampliar(m, hueco));
    nuevos = resto.filter((m) => alcance.some((a) => seTocan(a, m)));
    resto = resto.filter((m) => !nuevos.includes(m));
    muros.push(...nuevos);
  }
  if (!muros.length) return hoja;

  const vivienda = unir([estancias, ...muros]);
  const { x, y, ancho, alto } = ampliar(vivienda, AIRE * Math.max(vivienda.ancho, vivienda.alto));
  const [x1, y1, x2, y2] = [Math.max(0, x), Math.max(0, y), Math.min(hoja.ancho, x + ancho), Math.min(hoja.alto, y + alto)];
  if ((x2 - x1) * (y2 - y1) > CASI_TODA * hoja.ancho * hoja.alto) return hoja;
  return { x: x1, y: y1, ancho: x2 - x1, alto: y2 - y1 };
}
