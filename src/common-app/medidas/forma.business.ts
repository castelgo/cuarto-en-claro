import { entre, redondear } from "./numero.business";
import type { Estancia } from "@/common-app/estancias";
import { formaDe, medir } from "./medida.business";
import type { Acotada, Escala, Esquina, Forma, Hueco, Lado, Medidas, Pared, Recorte, Rect, Tamano } from "./medida.model";

const LADOS: Lado[] = ["arriba", "derecha", "abajo", "izquierda"];
const MAX_RECORTE = 0.98;

/** Rectángulo de partida: del tamaño de la estancia si se conoce la escala, o del lado indicado. */
export function rectInicial(centro: { x: number; y: number }, superficie: number, referencia: number | null, lado: number, plano: { ancho: number; alto: number }): Rect {
  const l = Math.min(referencia ? Math.sqrt(superficie) / referencia : lado, plano.ancho, plano.alto);
  return { x: entre(centro.x - l / 2, 0, plano.ancho - l), y: entre(centro.y - l / 2, 0, plano.alto - l), ancho: l, alto: l };
}

/** Mueve los lados indicados, o todo el rectángulo si no se indica ninguno, sin salirse del plano. */
export function mover(r: Rect, lados: Lado[], dx: number, dy: number, plano: { ancho: number; alto: number }): Rect {
  if (!lados.length) return { ...r, x: entre(r.x + dx, 0, plano.ancho - r.ancho), y: entre(r.y + dy, 0, plano.alto - r.alto) };
  const minimo = plano.ancho * 0.01;
  let [x1, y1, x2, y2] = [r.x, r.y, r.x + r.ancho, r.y + r.alto];
  if (lados.includes("izquierda")) x1 = entre(x1 + dx, 0, x2 - minimo);
  if (lados.includes("derecha")) x2 = entre(x2 + dx, x1 + minimo, plano.ancho);
  if (lados.includes("arriba")) y1 = entre(y1 + dy, 0, y2 - minimo);
  if (lados.includes("abajo")) y2 = entre(y2 + dy, y1 + minimo, plano.alto);
  return { x: x1, y: y1, ancho: x2 - x1, alto: y2 - y1 };
}

export const horizontal = (p: Pared) => p === "arriba" || p === "abajo" || p === "entrante-h";
export const paredesDe = (r?: Recorte | null): Pared[] => (r ? [...LADOS, "entrante-h", "entrante-v"] : LADOS);

/** Lados del rectángulo que toca el entrante: el horizontal y el vertical. */
const ladosDe = (e: Esquina) => e.split("-") as ["arriba" | "abajo", "izquierda" | "derecha"];

/** Lado del rectángulo al que equivale una pared: el mismo o, en el entrante, el paralelo que recorta. */
export const ladoDe = (p: Pared, r?: Recorte | null): Lado =>
  p === "entrante-h" ? (r ? ladosDe(r.esquina)[0] : "arriba") : p === "entrante-v" ? (r ? ladosDe(r.esquina)[1] : "izquierda") : p;

/** Dónde está una pared, en partes del rectángulo: de dónde a dónde va y a qué distancia queda de su lado. */
export function tramo(p: Pared, r?: Recorte | null): { inicio: number; largo: number; fondo: number } {
  if (!r) return { inicio: 0, largo: 1, fondo: 0 };
  const [v, h] = ladosDe(r.esquina);
  const [quita, alPrincipio] = horizontal(p) ? [r.ancho, h === "izquierda"] : [r.alto, v === "arriba"];
  if (p === "entrante-h" || p === "entrante-v") return { inicio: alPrincipio ? 0 : 1 - quita, largo: quita, fondo: p === "entrante-h" ? r.alto : r.ancho };
  if (p !== v && p !== h) return { inicio: 0, largo: 1, fondo: 0 };
  return { inicio: alPrincipio ? quita : 0, largo: 1 - quita, fondo: 0 };
}

/** Esquinas del contorno, en partes del rectángulo. */
export function contorno(r?: Recorte | null): [number, number][] {
  if (!r) return [[0, 0], [1, 0], [1, 1], [0, 1]];
  const [v, h] = ladosDe(r.esquina);
  const enX = (n: number) => (h === "izquierda" ? n : 1 - n);
  const enY = (n: number) => (v === "arriba" ? n : 1 - n);
  return [[r.ancho, 0], [1, 0], [1, 1], [0, 1], [0, r.alto], [r.ancho, r.alto]].map(([x, y]) => [enX(x!), enY(y!)]);
}

/** Contorno de la estancia en las coordenadas del plano, si se conoce su sitio. */
export function zonaDe({ rect, recorte }: Medidas): [number, number][] | null {
  return rect && contorno(recorte).map(([x, y]) => [rect.x + x * rect.ancho, rect.y + y * rect.alto]);
}

/** Centro de la estancia en el plano. En una L, el de su parte más grande, para que caiga dentro. */
export function centroDe({ rect, recorte }: Medidas): { x: number; y: number } | null {
  if (!rect) return null;
  let [x, y] = [0.5, 0.5];
  if (recorte) {
    const [v, h] = ladosDe(recorte.esquina);
    if (recorte.ancho < recorte.alto) x = h === "izquierda" ? (1 + recorte.ancho) / 2 : (1 - recorte.ancho) / 2;
    else y = v === "arriba" ? (1 + recorte.alto) / 2 : (1 - recorte.alto) / 2;
  }
  return { x: rect.x + x * rect.ancho, y: rect.y + y * rect.alto };
}

/** Cambia el entrante. Puertas y ventanas siguen en su pared; si cambia la forma, pasan a la que ocupe su sitio. */
export function conRecorte(m: Medidas, nuevo: Recorte | null): Medidas {
  const recorte = nuevo && { ...nuevo, ancho: entre(nuevo.ancho, 0, MAX_RECORTE), alto: entre(nuevo.alto, 0, MAX_RECORTE) };
  const misma = m.recorte?.esquina === recorte?.esquina;
  const huecos = m.huecos.map((h): Hueco => {
    const antes = tramo(h.pared, m.recorte);
    const punto = antes.inicio + h.centro * antes.largo;
    let pared = h.pared;
    if (!misma) {
      pared = ladoDe(h.pared, m.recorte);
      const t = tramo(pared, recorte);
      if (punto < t.inicio || punto > t.inicio + t.largo) pared = horizontal(pared) ? "entrante-h" : "entrante-v";
    }
    const t = tramo(pared, recorte);
    return { ...h, pared, centro: t.largo ? entre((punto - t.inicio) / t.largo, 0, 1) : 0.5 };
  });
  return { ...m, recorte, huecos, irregular: m.irregular && !recorte, escritas: m.escritas && { ancho: m.escritas.ancho, largo: m.escritas.largo } };
}

/** Cambia unas cotas recalculadas. Las medidas también, si el usuario no había corregido las anteriores. */
export function conCotasNuevas(m: Medidas, cotas: Acotada | undefined): Medidas {
  if (!cotas) return m;
  if (!m.cotas) return { ...m, cotas };
  const [r, antes] = [m.recorte, m.cotas.recorte];
  const mismo = r && antes ? r.esquina === antes.esquina && r.ancho === antes.ancho && r.alto === antes.alto : !r && !antes;
  if (!cotas.recorte || !m.usaCotas || m.escritas || !m.rect || !mismo) return { ...m, cotas };
  // Si el rectángulo ha crecido, puertas y ventanas siguen en su sitio del plano.
  const [a, b] = [m.rect, cotas.rect];
  const huecos = m.huecos.map((h) => {
    if (r) return h;
    const centro = horizontal(h.pared) ? (a.x + h.centro * a.ancho - b.x) / b.ancho : (a.y + h.centro * a.alto - b.y) / b.alto;
    return { ...h, centro };
  });
  return { ...conRecorte({ ...m, rect: b, huecos }, cotas.recorte), cotas };
}

/** Mueve las paredes del entrante. El desplazamiento va en partes del rectángulo. */
export function moverEntrante(r: Recorte, paredes: Pared[], dx: number, dy: number): Recorte {
  const [v, h] = ladosDe(r.esquina);
  return {
    ...r,
    ancho: paredes.includes("entrante-v") ? entre(r.ancho + (h === "izquierda" ? dx : -dx), 0.02, MAX_RECORTE) : r.ancho,
    alto: paredes.includes("entrante-h") ? entre(r.alto + (v === "arriba" ? dy : -dy), 0.02, MAX_RECORTE) : r.alto,
  };
}

/** Cambia el rectángulo sin que el entrante se desplace en el plano. */
export function conRect(m: Medidas, rect: Rect, desplazado: boolean): Medidas {
  const { rect: antes, recorte } = m;
  let nuevo = recorte;
  if (antes && recorte && !desplazado) {
    const [v, h] = ladosDe(recorte.esquina);
    const x = antes.x + antes.ancho * (h === "izquierda" ? recorte.ancho : 1 - recorte.ancho);
    const y = antes.y + antes.alto * (v === "arriba" ? recorte.alto : 1 - recorte.alto);
    const parte = (n: number) => entre(n, 0.02, MAX_RECORTE);
    nuevo = {
      ...recorte,
      ancho: parte((h === "izquierda" ? x - rect.x : rect.x + rect.ancho - x) / rect.ancho),
      alto: parte((v === "arriba" ? y - rect.y : rect.y + rect.alto - y) / rect.alto),
    };
  }
  return { ...m, rect, recorte: nuevo, escritas: null, usaCotas: false };
}

/** Escribe el ancho o el largo. El entrante conserva sus metros, aunque se pase por valores intermedios. */
export function escribirTamano(m: Medidas, t: Tamano | null, lado: "ancho" | "largo", n: number | null): Medidas {
  const { recorte } = m;
  const entrante = m.escritas?.entrante ?? (t && recorte ? { ancho: recorte.ancho * t.ancho, largo: recorte.alto * t.largo } : undefined);
  const base = m.escritas ?? { ancho: t && redondear(t.ancho), largo: t && redondear(t.largo) };
  const parte = n && entrante ? Math.min(entrante[lado] / n, MAX_RECORTE) : null;
  return {
    ...m, escritas: { ...base, entrante, [lado]: n },
    recorte: recorte && parte !== null ? { ...recorte, [lado === "ancho" ? "ancho" : "alto"]: parte } : recorte,
  };
}

/** Escribe un lado del entrante. Si la escala depende de la superficie, cambia con él: se busca la parte que da esos metros. */
export function escribirEntrante(e: Estancia, m: Medidas, referencia: Escala | null, lado: "ancho" | "largo", metros: number): Medidas {
  if (!m.recorte) return m;
  const eje = lado === "ancho" ? "ancho" : "alto";
  let recorte = m.recorte;
  for (let i = 0; i < 40; i++) {
    const total = medir(e, { ...m, recorte }, referencia)?.[lado];
    if (!total) return m;
    recorte = { ...recorte, [eje]: entre(metros / total, 0, MAX_RECORTE) };
  }
  return conRecorte(m, recorte);
}

/** Entrante de partida: donde haya otra estancia, dentro del rectángulo o pegada a él, o lejos del rótulo propio, y con los m² que sobran si se conocen. */
function recorteInicial(e: Estancia, m: Medidas, estancias: Estancia[], referencia: Escala | null): Recorte {
  if (m.usaCotas && m.cotas?.recorte) return m.cotas.recorte;
  const r = m.rect;
  const lugar = (o: Estancia) => (r && o.posicion ? { x: (o.posicion.x - r.x) / r.ancho, y: (o.posicion.y - r.y) / r.alto } : null);
  const fuera = (n: number) => Math.max(0, -n, n - 1);
  const ajena = estancias
    .flatMap((o) => (o.id === e.id ? [] : (lugar(o) ?? [])))
    .map((p) => ({ ...p, lejos: Math.hypot(fuera(p.x), fuera(p.y)) }))
    .filter((p) => p.lejos < 0.15)
    .sort((p, q) => p.lejos - q.lejos)[0];
  const propia = lugar(e) ?? { x: 1, y: 1 };
  const p = ajena ?? { x: 1 - propia.x, y: 1 - propia.y };
  const t = medir(e, { ...m, irregular: true, recorte: null }, referencia);
  const sobra = t && e.superficie ? 1 - e.superficie / (t.ancho * t.largo) : 0;
  const lado = sobra > 0.02 ? Math.min(Math.sqrt(sobra), 0.9) : 1 / 3;
  return { esquina: `${p.y < 0.5 ? "arriba" : "abajo"}-${p.x < 0.5 ? "izquierda" : "derecha"}`, ancho: lado, alto: lado };
}

export function conForma(e: Estancia, m: Medidas, forma: Forma, estancias: Estancia[], referencia: Escala | null): Medidas {
  if (forma === formaDe(m)) return m;
  return { ...conRecorte(m, forma === "l" ? recorteInicial(e, m, estancias, referencia) : null), irregular: forma === "otra" };
}
