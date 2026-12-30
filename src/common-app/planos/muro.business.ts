import { ESQUINAS, MARGEN_SUPERFICIE, superficieDe, type Acotada, type Esquina, type Recorte, type Rect } from "@/common-app/medidas";

interface Punto { x: number; y: number }
/** De 0 a 255. Incluye los muros en gris medio de los planos comerciales. */
const OSCURO = 150;
const MAX_MUROS = 4000;
const MAX_OCUPADO = 0.35;
/** En metros: lo más que puede medir un tramo sin muro para tomarlo por una puerta, también corredera, o un paso. */
const MAX_PUERTA = 1.65;
/** Ancho de una puerta de paso, con su holgura. */
const PUERTA = 0.9;
/** Junto a una puerta corredera apenas queda muro a la vista. */
const MIN_MURO = 0.08;
const LADO_MINIMO = 0.7;
/** En metros: lo menos que mide un pilar por cada lado para contar como esquina que falta. */
const PILAR_MINIMO = 0.1;

/**
 * Muros y pilares: manchas oscuras o grises de al menos «grosor» puntos en ambas direcciones, lo que descarta letras,
 * cotas y muebles. Recibe píxeles RGBA y devuelve los rectángulos que las forman.
 */
export function detectarMuros(data: Uint8ClampedArray, w: number, h: number, grosor: number): Rect[] {
  // Un punto vale si el cuadrado que acaba en él es oscuro; luego se recupera el cuadrado entero.
  const lleno = new Uint8Array(w * h);
  const columna = new Uint16Array(w);
  for (let y = 0; y < h; y++) {
    let seguidas = 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const oscuro = data[i]! * 3 + data[i + 1]! * 6 + data[i + 2]! < OSCURO * 10;
      columna[x] = oscuro ? columna[x]! + 1 : 0;
      seguidas = columna[x]! >= grosor ? seguidas + 1 : 0;
      if (seguidas >= grosor) lleno[y * w + x] = 1;
    }
  }
  const muro = new Uint8Array(w);
  const filas: [number, number][][] = [];
  const resta = new Uint16Array(w);
  for (let y = h - 1; y >= 0; y--) {
    let derecha = 0;
    const tramos: [number, number][] = [];
    for (let x = w - 1; x >= 0; x--) {
      if (lleno[y * w + x]) resta[x] = grosor;
      const vale = resta[x]! > 0;
      if (vale) { resta[x]!--; derecha = grosor; }
      muro[x] = derecha > 0 ? 1 : 0;
      if (derecha > 0) derecha--;
    }
    for (let x = 0; x < w; x++) {
      if (muro[x] !== 1) continue;
      const inicio = x;
      while (x < w && muro[x] === 1) x++;
      tramos.push([inicio, x]);
    }
    filas[y] = tramos;
  }

  // Los tramos iguales de filas seguidas forman un rectángulo.
  const muros: Rect[] = [];
  let abiertos: Rect[] = [];
  filas.forEach((tramos, y) => {
    abiertos = tramos.map(([a, b]) => {
      const previo = abiertos.find((r) => Math.abs(r.x - a) <= 1 && Math.abs(r.x + r.ancho - b) <= 1);
      if (previo) { previo.alto++; return previo; }
      const nuevo = { x: a, y, ancho: b - a, alto: 1 };
      muros.push(nuevo);
      return nuevo;
    });
  });
  // Demasiados trozos o demasiada superficie: una foto en sombra o un relleno que no son muros.
  const ocupado = muros.reduce((s, r) => s + r.ancho * r.alto, 0) / (w * h);
  return muros.length > MAX_MUROS || ocupado > MAX_OCUPADO ? [] : muros;
}

/** Parte del rectángulo ocupada por muros; todo si uno lo cruza, aunque sea fino. */
function ocupacion(muros: Rect[], r: Rect, margen: number): number {
  let suma = 0;
  for (const m of muros) {
    const w = Math.min(m.x + m.ancho, r.x + r.ancho) - Math.max(m.x, r.x);
    const h = Math.min(m.y + m.alto, r.y + r.alto) - Math.max(m.y, r.y);
    if (w <= 0 || h <= 0) continue;
    const pegado = m.x + m.ancho < r.x + margen || m.x > r.x + r.ancho - margen || m.y + m.alto < r.y + margen || m.y > r.y + r.alto - margen;
    if (!pegado && (w > r.ancho / 2 || h > r.alto / 2)) return 1;
    suma += w * h;
  }
  return suma / (r.ancho * r.alto);
}

/** Lleva los lados del entrante a la cara del muro más cercano, si lo hay a menos de 25 cm. */
export function ajustarAMuros({ rect: r, tamano, recorte }: Acotada, muros: Rect[]): Recorte | undefined {
  if (!recorte) return undefined;
  const metro = r.ancho / tamano.ancho;
  const [v, h] = recorte.esquina.split("-");
  const ajustar = (enY: boolean): number => {
    // «t» recorre el lado y «n» se aleja de él: del borde del rectángulo hacia dentro.
    const [desde, total, alInicio, parte] = enY ? [r.y, r.alto, v === "arriba", recorte.alto] : [r.x, r.ancho, h === "izquierda", recorte.ancho];
    const [tDesde, tTotal, tInicio, tParte] = enY ? [r.x, r.ancho, h === "izquierda", recorte.ancho] : [r.y, r.alto, v === "arriba", recorte.alto];
    const largo = tTotal * tParte;
    const t0 = tInicio ? tDesde : tDesde + tTotal - largo;
    const piezas = muros.map((m) => {
      const [n1, n2] = enY ? [m.y, m.y + m.alto] : [m.x, m.x + m.ancho];
      const [t1, t2] = enY ? [m.x, m.x + m.ancho] : [m.y, m.y + m.alto];
      const [a, b] = alInicio ? [n1 - desde, n2 - desde] : [desde + total - n2, desde + total - n1];
      return { a, b, tapa: Math.max(0, Math.min(t2, t0 + largo) - Math.max(t1, t0)) / largo };
    }).filter((p) => p.tapa > 0);
    const cubierto = (n: number) => piezas.reduce((s, p) => s + (p.a <= n && n < p.b ? p.tapa : 0), 0);
    const margen = 0.03 * metro;
    const actual = total * parte;
    const caras = piezas
      .map((p) => p.b)
      .filter((n) => n > 0 && n < total && Math.abs(n - actual) < 0.25 * metro && cubierto(n - margen) > 0.6 && cubierto(n + margen) < 0.4)
      .sort((a, b) => Math.abs(a - actual) - Math.abs(b - actual));
    return caras.length ? caras[0]! / total : parte;
  };
  return { ...recorte, ancho: ajustar(false), alto: ajustar(true) };
}

/**
 * Rincones de la estancia que ocupa un pilar o un bloque macizo, aparte de la esquina que ya le falta.
 * No quita los que dejarían la estancia con menos m² de los que tiene.
 */
export function rinconesMacizos({ rect: r, tamano, recorte }: Acotada, superficie: number | null, muros: Rect[]): Recorte[] {
  const metro = r.ancho / tamano.ancho;
  const holgura = 0.05 * metro; // las caras del dibujo no coinciden al milímetro con las cotas
  const encontrados: Recorte[] = [];
  for (const esquina of ESQUINAS) {
    if (recorte?.esquina === esquina) continue;
    const [v, h] = esquina.split("-");
    // Muros vistos desde el rincón: «x» e «y» crecen hacia dentro de la estancia.
    const piezas = muros.map((m) => ({
      x1: h === "izquierda" ? m.x - r.x : r.x + r.ancho - m.x - m.ancho, x2: h === "izquierda" ? m.x + m.ancho - r.x : r.x + r.ancho - m.x,
      y1: v === "arriba" ? m.y - r.y : r.y + r.alto - m.y - m.alto, y2: v === "arriba" ? m.y + m.alto - r.y : r.y + r.alto - m.y,
    })).filter((p) => p.x2 > 0 && p.y2 > 0 && p.x1 < r.ancho && p.y1 < r.alto);
    /** Hasta dónde llega lo macizo desde el rincón, siguiendo de cerca uno de sus lados. */
    const alcance = (tramos: [number, number][]) =>
      tramos.sort((a, b) => a[0] - b[0]).reduce((fin, [a, b]) => (a <= fin + holgura ? Math.max(fin, b) : fin), 0);
    const w = alcance(piezas.filter((p) => p.y1 <= holgura && p.y2 > holgura).map((p) => [p.x1, p.x2]));
    const d = alcance(piezas.filter((p) => p.x1 <= holgura && p.x2 > holgura).map((p) => [p.y1, p.y2]));
    if (Math.min(w, d) < PILAR_MINIMO * metro || w > r.ancho / 2 || d > r.alto / 2) continue;
    const lleno = piezas.reduce((s, p) => s + Math.max(0, Math.min(p.x2, w) - Math.max(p.x1, 0)) * Math.max(0, Math.min(p.y2, d) - Math.max(p.y1, 0)), 0);
    if (lleno < 0.8 * w * d) continue;
    const nuevo = { esquina, ancho: w / r.ancho, alto: d / r.alto };
    const queda = superficieDe({ ...tamano, recortes: [...(recorte ? [recorte] : []), ...encontrados, nuevo] });
    if (superficie && queda < superficie * (1 - MARGEN_SUPERFICIE)) continue;
    encontrados.push(nuevo);
  }
  return encontrados;
}

/**
 * Completa una estancia cuyas cotas dan menos m² de los que tiene: busca, junto a una esquina, un espacio cerrado
 * por muros que aporte los que faltan. El resultado es una L. Si no hay un único espacio posible, no cambia nada.
 */
export function ampliarConMuros(a: Acotada, superficie: number, muros: Rect[]): Acotada {
  const { rect: r, tamano } = a;
  if (a.recorte || (tamano.ancho * tamano.largo) / superficie >= 1 - MARGEN_SUPERFICIE) return a;
  const metro = r.ancho / tamano.ancho;
  const falta = superficie * metro ** 2 - r.ancho * r.alto;
  const margen = 0.03 * metro;
  const opciones: { error: number; lado: number; alInicio: boolean; w: number; d: number }[] = [];

  ["arriba", "derecha", "abajo", "izquierda"].forEach((_, lado) => {
    const enY = lado % 2 === 0;
    const [largo, base] = enY ? [r.ancho, r.x] : [r.alto, r.y];
    // «t» recorre el lado y «n» se aleja de la estancia.
    const piezas = muros.map((m) => {
      const [t1, t2] = enY ? [m.x, m.x + m.ancho] : [m.y, m.y + m.alto];
      const [p, q] = enY ? [m.y, m.y + m.alto] : [m.x, m.x + m.ancho];
      const fin = enY ? r.y + r.alto : r.x + r.ancho;
      const inicio = enY ? r.y : r.x;
      const [n1, n2] = lado === 1 || lado === 2 ? [p - fin, q - fin] : [inicio - q, inicio - p];
      return { t1: t1 - base, t2: t2 - base, n1, n2 };
    });
    const solape = (a1: number, a2: number, b1: number, b2: number) => Math.max(0, Math.min(a2, b2) - Math.max(a1, b1));
    /** Parte de un tramo que tiene muro: paralelo al lado, a la distancia «n», o perpendicular, en «t». */
    const frente = (n: number, de: number, hasta: number) =>
      piezas.reduce((s, p) => s + (p.n1 <= n && n < p.n2 ? solape(p.t1, p.t2, de, hasta) : 0), 0) / (hasta - de);
    const lateral = (t: number, hasta: number) =>
      piezas.reduce((s, p) => s + (p.t1 <= t && t < p.t2 ? solape(p.n1, p.n2, 0, hasta) : 0), 0) / hasta;

    for (const alInicio of [true, false]) {
      const anchos = new Set(piezas.map((p) => (alInicio ? p.t1 : largo - p.t2)).filter((w) => w > 0.5 * metro && w < largo - 0.2 * metro));
      const fondos = new Set(piezas.map((p) => p.n1).filter((n) => n > 0.2 * metro));
      for (const w of anchos) for (const d of fondos) {
        const error = Math.abs(w * d - falta) / (superficie * metro ** 2);
        if (error > MARGEN_SUPERFICIE) continue;
        const [de, hasta] = alInicio ? [0, w] : [largo - w, largo];
        const resto: [number, number] = alInicio ? [w, largo] : [0, largo - w];
        const ocupado = ocupacion(piezas.map((p) => ({ x: p.t1, y: p.n1, ancho: p.t2 - p.t1, alto: p.n2 - p.n1 })), { x: de, y: 0, ancho: w, alto: d }, margen);
        // Abierto hacia la estancia y cerrado por lo demás; el fondo y el resto del lado pueden tener una puerta.
        // El lateral que prolonga la estancia también, si es lo bastante largo.
        const prolonga = lateral(alInicio ? -margen : largo + margen, d);
        const cerrado = (prolonga > 0.6 || (prolonga > 0.3 && (1 - prolonga) * d < MAX_PUERTA * metro)) && lateral(alInicio ? w + margen : largo - w - margen, d) > 0.6;
        const tapado = frente(margen, ...resto);
        const contiguo = tapado > 0.35 || (tapado > 0.1 && (1 - tapado) * (largo - w) < PUERTA * metro);
        if (ocupado < 0.1 && cerrado && frente(d + margen, de, hasta) > 0.35 && frente(margen, de, hasta) < 0.3 && contiguo) {
          opciones.push({ error, lado, alInicio, w, d });
        }
      }
    }
  });

  const [mejor, ...otras] = opciones.sort((p, q) => p.error - q.error);
  const igual = (o: typeof opciones[number]) =>
    o.lado === mejor!.lado && o.alInicio === mejor!.alInicio && Math.abs(o.w - mejor!.w) < 0.1 * metro && Math.abs(o.d - mejor!.d) < 0.1 * metro;
  if (!mejor || !otras.every(igual)) return a;

  const { lado, alInicio, w, d } = mejor;
  const enY = lado % 2 === 0;
  const rect = {
    x: r.x - (lado === 3 ? d : 0), y: r.y - (lado === 0 ? d : 0),
    ancho: r.ancho + (enY ? 0 : d), alto: r.alto + (enY ? d : 0),
  };
  // Falta la esquina de ese lado que no ocupa el espacio añadido.
  const esquina: Esquina = enY
    ? `${lado === 0 ? "arriba" : "abajo"}-${alInicio ? "derecha" : "izquierda"}`
    : `${alInicio ? "abajo" : "arriba"}-${lado === 3 ? "izquierda" : "derecha"}`;
  return {
    rect, ampliada: true,
    tamano: { ancho: rect.ancho / metro, largo: rect.alto / metro },
    recorte: enY ? { esquina, ancho: 1 - w / r.ancho, alto: d / rect.alto } : { esquina, ancho: d / rect.ancho, alto: 1 - w / r.alto },
  };
}

/**
 * Forma de una estancia sin cotas: el rectángulo alrededor de su rótulo cerrado por muros, con puertas, que da sus m²;
 * o ese rectángulo más un espacio contiguo, en L. Si hay varias formas posibles, o ninguna, no propone nada.
 */
export function formaPorMuros(p: Punto, superficie: number, escala: number, muros: Rect[], ajenos: Punto[]): Acotada | null {
  const metro = 1 / escala;
  const margen = 0.03 * metro;
  const cerca = 2 * Math.sqrt(superficie) * metro + 4 * metro;
  /** Líneas posibles para un lado, de la más cercana al rótulo a la más lejana, sin repetir las casi iguales. */
  const lineas = (caras: number[], centro: number) =>
    caras.filter((n) => Math.abs(n - centro) < cerca).sort((a, b) => Math.abs(a - centro) - Math.abs(b - centro))
      .filter((n, i, l) => !l.slice(0, i).some((o) => Math.abs(o - n) < margen));
  const izquierdas = lineas(muros.map((m) => m.x + m.ancho).filter((n) => n < p.x), p.x);
  const derechas = lineas(muros.map((m) => m.x).filter((n) => n > p.x), p.x);
  const arribas = lineas(muros.map((m) => m.y + m.alto).filter((n) => n < p.y), p.y);
  const abajos = lineas(muros.map((m) => m.y).filter((n) => n > p.y), p.y);

  /** Un lado está cerrado si tiene algo de muro y ningún tramo libre mayor que una puerta. */
  const cerrado = (enY: boolean, n: number, de: number, hasta: number) => {
    const tapas = muros
      .filter((m) => (enY ? m.y <= n && n < m.y + m.alto : m.x <= n && n < m.x + m.ancho))
      .map((m) => (enY ? [m.x, m.x + m.ancho] : [m.y, m.y + m.alto]) as [number, number])
      .map(([a, b]): [number, number] => [Math.max(a, de), Math.min(b, hasta)])
      .filter(([a, b]) => b > a)
      .sort((a, b) => a[0] - b[0]);
    let [fin, tapado] = [de, 0];
    for (const [a, b] of [...tapas, [hasta, hasta] as const]) {
      if (a - fin > MAX_PUERTA * metro) return false;
      if (b > fin) { tapado += b - Math.max(a, fin); fin = b; }
    }
    return tapado > MIN_MURO * (hasta - de);
  };
  const dentro = (r: Rect, q: Punto) => q.x > r.x && q.x < r.x + r.ancho && q.y > r.y && q.y < r.y + r.alto;
  const cubre = ({ rect: r, recorte }: Acotada, q: Punto) => {
    if (!dentro(r, q)) return false;
    if (!recorte) return true;
    const [v, h] = recorte.esquina.split("-");
    const [w, d] = [r.ancho * recorte.ancho, r.alto * recorte.alto];
    return !dentro({ x: h === "izquierda" ? r.x : r.x + r.ancho - w, y: v === "arriba" ? r.y : r.y + r.alto - d, ancho: w, alto: d }, q);
  };

  const formas: Acotada[] = [];
  const pedida = superficie * metro ** 2;
  for (const x1 of izquierdas) for (const x2 of derechas) for (const y1 of arribas) for (const y2 of abajos) {
    const rect = { x: x1, y: y1, ancho: x2 - x1, alto: y2 - y1 };
    const area = rect.ancho * rect.alto;
    if (Math.min(rect.ancho, rect.alto) < LADO_MINIMO * metro || area > pedida * (1 + MARGEN_SUPERFICIE) || area < pedida * 0.3) continue;
    if (ocupacion(muros, rect, margen) > 0.03) continue;
    if (!cerrado(false, x1 - margen, y1, y2) || !cerrado(false, x2 + margen, y1, y2) || !cerrado(true, y1 - margen, x1, x2) || !cerrado(true, y2 + margen, x1, x2)) continue;
    const base: Acotada = { rect, tamano: { ancho: rect.ancho * escala, largo: rect.alto * escala } };
    const forma = area >= pedida * (1 - MARGEN_SUPERFICIE) ? base : ampliarConMuros(base, superficie, muros);
    if (forma === base && area < pedida * (1 - MARGEN_SUPERFICIE)) continue;
    if (!ajenos.some((q) => cubre(forma, q))) formas.push(forma);
  }
  const [primera, ...otras] = formas;
  const lados = ({ rect: r, recorte: c }: Acotada) => [r.x, r.y, r.x + r.ancho, r.y + r.alto, (c?.ancho ?? 0) * r.ancho, (c?.alto ?? 0) * r.alto];
  const igual = (o: Acotada) => o.recorte?.esquina === primera!.recorte?.esquina && lados(o).every((n, i) => Math.abs(n - lados(primera!)[i]!) < 0.1 * metro);
  if (!primera || !otras.every(igual)) return null;
  const { rect, tamano, recorte } = primera;
  return { rect, tamano, ...(recorte && { recorte }), deMuros: true };
}
