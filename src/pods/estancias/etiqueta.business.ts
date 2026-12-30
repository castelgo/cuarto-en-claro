/** Caja en píxeles, desde la esquina superior izquierda. */
interface Caja { x: number; y: number; ancho: number; alto: number }

const SEPARACION = 7; // entre etiquetas, con sitio para su canto
const entre = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

/** Etiqueta con los límites laterales de su estancia, si se conocen. */
export interface CajaEtiqueta extends Caja { desde?: number; hasta?: number }

/**
 * Lo que hay que mover cada etiqueta para que quede dentro de su estancia y del plano, y no pise a otra.
 * Sube la que estorba, porque debajo suele tener su rótulo original.
 */
export function separar(cajas: CajaEtiqueta[], ancho: number): { dx: number; dy: number }[] {
  const puestas: Caja[] = [];
  const movidas = cajas.map(() => ({ dx: 0, dy: 0 }));
  const orden = cajas.map((_, i) => i).sort((a, b) => cajas[b]!.y - cajas[a]!.y);
  for (const i of orden) {
    const c = cajas[i]!;
    const { desde = 0, hasta = ancho } = c;
    const enEstancia = hasta - desde >= c.ancho ? entre(c.x, desde, hasta - c.ancho) : c.x;
    const caja = { x: entre(enEstancia, 0, Math.max(0, ancho - c.ancho)), y: c.y, ancho: c.ancho, alto: c.alto };
    const choca = () => puestas.filter((p) => p.x < caja.x + caja.ancho && p.x + p.ancho > caja.x && p.y < caja.y + caja.alto && p.y + p.alto > caja.y);
    for (let otras = choca(); otras.length; otras = choca()) caja.y = Math.min(...otras.map((p) => p.y)) - caja.alto - SEPARACION;
    puestas.push(caja);
    movidas[i] = { dx: caja.x - c.x, dy: caja.y - c.y };
  }
  return movidas;
}
