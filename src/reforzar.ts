/** Trazo conectado con tamaño de letra: caja que ocupa y puntos de tinta. */
export interface Trazo { x: number; y: number; ancho: number; alto: number; tinta: number }
export interface Renglon { x: number; y: number; ancho: number; alto: number; trazos: Trazo[] }

/**
 * Aísla los rótulos de un plano para el OCR: deja solo la tinta, en negro, y borra muros, muebles y
 * pavimento por su tamaño. Recibe y devuelve píxeles RGBA.
 */
export function aislarTrazos(data: Uint8ClampedArray, w: number, h: number): { pixeles: Uint8ClampedArray<ArrayBuffer>; trazos: Trazo[] } {
  const luz = new Uint8Array(w * h);
  for (let i = 0; i < luz.length; i++) {
    const r = data[i * 4]!, g = data[i * 4 + 1]!, b = data[i * 4 + 2]!;
    // Las líneas de color suelen ser el pavimento.
    luz[i] = Math.max(r, g, b) - Math.min(r, g, b) > 45 ? 255 : (r * 3 + g * 6 + b) / 10;
  }

  // Tinta: puntos más oscuros que la media de su entorno, para tolerar sombras en las fotos.
  const radio = 20;
  const acumulado = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let fila = 0;
    for (let x = 0; x < w; x++) {
      fila += luz[y * w + x]!;
      acumulado[(y + 1) * (w + 1) + x + 1] = acumulado[y * (w + 1) + x + 1]! + fila;
    }
  }
  const tinta = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const a = Math.max(0, y - radio) * (w + 1), b = Math.min(h, y + radio + 1) * (w + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - radio), x1 = Math.min(w, x + radio + 1);
      const suma = acumulado[b + x1]! - acumulado[a + x1]! - acumulado[b + x0]! + acumulado[a + x0]!;
      const v = luz[y * w + x]!;
      if (v < 100 || v < (suma / ((x1 - x0) * ((b - a) / (w + 1)))) * 0.92) tinta[y * w + x] = 1;
    }
  }

  // Cada trazo conectado se conserva solo si tiene tamaño de letra.
  const maxAncho = w * 0.03, maxAlto = w * 0.018;
  const pila = new Int32Array(w * h);
  const trazos: Trazo[] = [];
  const salida = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let inicio = 0; inicio < tinta.length; inicio++) {
    if (tinta[inicio] !== 1) continue;
    let n = 0, leidos = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    pila[n++] = inicio;
    tinta[inicio] = 2;
    while (leidos < n) {
      const p = pila[leidos++]!;
      const x = p % w, y = (p - x) / w;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) {
        for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) {
          const q = v * w + u;
          if (tinta[q] === 1) { tinta[q] = 2; pila[n++] = q; }
        }
      }
    }
    if (x1 - x0 > maxAncho || y1 - y0 > maxAlto) continue;
    trazos.push({ x: x0, y: y0, ancho: x1 - x0 + 1, alto: y1 - y0 + 1, tinta: n });
    for (let i = 0; i < n; i++) {
      const q = pila[i]! * 4;
      salida[q] = salida[q + 1] = salida[q + 2] = 0;
    }
  }
  return { pixeles: salida, trazos };
}

/** Agrupa los trazos en renglones cortos, que es como se rotulan las estancias. */
export function agruparRenglones(trazos: Trazo[], anchoPagina: number): Renglon[] {
  const minimo = Math.max(8, anchoPagina * 0.0025);
  const letras = trazos.filter((t) => t.alto >= minimo && t.ancho < t.alto * 2.2).sort((a, b) => a.x - b.x);
  const renglones: Renglon[] = [];
  for (const t of letras) {
    const r = renglones.find((r) => {
      const u = r.trazos.at(-1)!;
      const alto = Math.max(r.alto, t.alto);
      return t.x - (u.x + u.ancho) < alto * 0.9 && Math.abs(t.y + t.alto - (u.y + u.alto)) < alto * 0.3 && Math.min(u.alto, t.alto) > alto * 0.5;
    });
    if (!r) { renglones.push({ x: t.x, y: t.y, ancho: t.ancho, alto: t.alto, trazos: [t] }); continue; }
    const y1 = Math.max(r.y + r.alto, t.y + t.alto);
    r.trazos.push(t);
    r.ancho = Math.max(r.x + r.ancho, t.x + t.ancho) - r.x;
    r.y = Math.min(r.y, t.y);
    r.alto = y1 - r.y;
  }
  const varios = renglones.filter((r) => r.trazos.length > 1 && r.ancho < r.alto * 28);
  // Una letra suelta, como la «T» de terraza, solo interesa si tiene un renglón justo debajo.
  const sueltas = renglones.filter((r) => r.trazos.length === 1 && varios.some((v) => {
    const dy = v.y - (r.y + r.alto);
    return dy > 0 && dy < r.alto * 1.5 && Math.abs(v.alto - r.alto) < r.alto * 0.35 &&
      Math.abs(v.x + v.ancho / 2 - (r.x + r.ancho / 2)) < v.ancho * 0.3;
  }));
  return [...varios, ...sueltas];
}

/** Puntos que hay que engrosar un renglón para que su trazo tenga un grosor normal de letra. */
export function engrosar(r: Renglon): number {
  const recorrido = r.trazos.reduce((s, t) => s + (t.ancho + t.alto) * 1.4, 0);
  const grosor = r.trazos.reduce((s, t) => s + t.tinta, 0) / recorrido;
  return Math.max(0, Math.round(r.alto / 7 - grosor));
}
