/** Caja en píxeles, desde la esquina superior izquierda. */
export interface Caja { x: number; y: number; ancho: number; alto: number }

const HUECO = 6; // entre la etiqueta y su popup
const BORDE = 8; // hasta el borde de la ventana
const SEPARACION = 3; // entre etiquetas
const entre = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));

/** Etiqueta con los límites laterales de su estancia, si se conocen. */
export interface CajaEtiqueta extends Caja { desde?: number; hasta?: number }

/** Esquina del popup: debajo de su etiqueta o, si no cabe, encima. Nunca se sale de la ventana. */
export function situar(etiqueta: Caja, popup: { ancho: number; alto: number }, ventana: { ancho: number; alto: number }) {
  const libre = ventana.ancho - popup.ancho;
  // En el móvil ocupa casi todo el ancho: centrado, para que quede alineado con la página.
  const x = libre < popup.ancho / 4 ? libre / 2 : entre(etiqueta.x + etiqueta.ancho / 2 - popup.ancho / 2, BORDE, libre - BORDE);
  const debajo = etiqueta.y + etiqueta.alto + HUECO;
  const encima = etiqueta.y - HUECO - popup.alto;
  if (debajo + popup.alto <= ventana.alto - BORDE) return { x, y: debajo };
  if (encima >= BORDE) return { x, y: encima };
  return { x, y: entre(debajo, BORDE, Math.max(BORDE, ventana.alto - popup.alto - BORDE)) };
}

/**
 * Lo que hay que mover cada etiqueta para que quede dentro de su estancia y del plano, y no pise a otra.
 * Sube la que estorba, porque debajo tiene su rótulo original.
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
