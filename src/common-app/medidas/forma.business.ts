import { entre, redondear } from "./numero.business";
import type { Estancia } from "@/common-app/estancias";
import { esquinasGrandes, medir, recortesDe } from "./medida.business";
import { ESQUINAS, type Acotada, type Escala, type Esquina, type Hueco, type Lado, type Medidas, type Pared, type Recorte, type Rect, type Tamano } from "./medida.model";

const LADOS: Lado[] = ["arriba", "derecha", "abajo", "izquierda"];
const MIN_RECORTE = 0.02;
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

/** Lados del rectángulo que toca una esquina: el horizontal y el vertical. */
const ladosDe = (e: Esquina) => e.split("-") as ["arriba" | "abajo", "izquierda" | "derecha"];

/** La esquina a la que pertenece una pared, si no es un lado del rectángulo. */
export const esquinaDe = (p: Pared): Esquina | null => ESQUINAS.find((e) => p === `${e}-h` || p === `${e}-v`) ?? null;
export const horizontal = (p: Pared) => p === "arriba" || p === "abajo" || p.endsWith("-h");
export const paredesDe = (recortes: Recorte[] = []): Pared[] => [...LADOS, ...recortes.flatMap(({ esquina: e }): Pared[] => [`${e}-h`, `${e}-v`])];

/** Lado del rectángulo al que equivale una pared: el mismo o, en una esquina que falta, el paralelo que recorta. */
export function ladoDe(p: Pared): Lado {
  const esquina = esquinaDe(p);
  return esquina ? ladosDe(esquina)[horizontal(p) ? 0 : 1] : (p as Lado);
}

/** Dónde está una pared, en partes del rectángulo: de dónde a dónde va y a qué distancia queda de su lado. */
export function tramo(p: Pared, recortes: Recorte[] = []): { inicio: number; largo: number; fondo: number } {
  const enX = horizontal(p);
  const esquina = esquinaDe(p);
  if (esquina) {
    const r = recortes.find((o) => o.esquina === esquina);
    if (!r) return { inicio: 0, largo: 0, fondo: 0 };
    const [largo, fondo] = enX ? [r.ancho, r.alto] : [r.alto, r.ancho];
    const alPrincipio = ladosDe(esquina)[enX ? 1 : 0] === (enX ? "izquierda" : "arriba");
    return { inicio: alPrincipio ? 0 : 1 - largo, largo, fondo };
  }
  // Lo que le quitan las esquinas de sus dos extremos.
  const quita = (extremo: Lado) => {
    const r = recortes.find(({ esquina: e }) => ladosDe(e).includes(p as never) && ladosDe(e).includes(extremo as never));
    return r ? (enX ? r.ancho : r.alto) : 0;
  };
  const [inicio, fin] = enX ? [quita("izquierda"), quita("derecha")] : [quita("arriba"), quita("abajo")];
  return { inicio, largo: 1 - inicio - fin, fondo: 0 };
}

/** Vértice interior de una esquina que falta, en partes del rectángulo. */
export function verticeDe({ esquina, ancho, alto }: Recorte): [number, number] {
  const [v, h] = ladosDe(esquina);
  return [h === "izquierda" ? ancho : 1 - ancho, v === "arriba" ? alto : 1 - alto];
}

/** Contorno en partes del rectángulo, desde arriba a la izquierda y en el sentido de las agujas del reloj. */
export function contorno(recortes: Recorte[] = []): [number, number][] {
  return (["arriba-izquierda", "arriba-derecha", "abajo-derecha", "abajo-izquierda"] as const).flatMap((e): [number, number][] => {
    const [v, h] = ladosDe(e);
    const [x, y] = [h === "izquierda" ? 0 : 1, v === "arriba" ? 0 : 1];
    const r = recortes.find((o) => o.esquina === e);
    if (!r) return [[x, y]];
    const [vx, vy] = verticeDe(r);
    const puntos: [number, number][] = [[x, vy], [vx, vy], [vx, y]];
    return x === y ? puntos : puntos.reverse();
  });
}

/** Contorno de la estancia en las coordenadas del plano, si se conoce su sitio. */
export function zonaDe({ rect, recortes }: Medidas): [number, number][] | null {
  return rect && contorno(recortes).map(([x, y]) => [rect.x + x * rect.ancho, rect.y + y * rect.alto]);
}

/** Centro en el plano de la parte más grande de la estancia, para que caiga siempre dentro. Los pilares no la desplazan. */
export function centroDe({ rect, recortes }: Medidas): { x: number; y: number } | null {
  if (!rect) return null;
  const grandes = esquinasGrandes(recortes).map((r) => {
    const [v, h] = ladosDe(r.esquina);
    const [x, y] = verticeDe(r);
    return { x1: h === "izquierda" ? 0 : x, x2: h === "izquierda" ? x : 1, y1: v === "arriba" ? 0 : y, y2: v === "arriba" ? y : 1 };
  });
  const xs = [0, 1, ...grandes.flatMap((g) => [g.x1, g.x2])];
  const ys = [0, 1, ...grandes.flatMap((g) => [g.y1, g.y2])];
  let mejor = { area: 0, x: 0.5, y: 0.5 };
  for (const x1 of xs) for (const x2 of xs) for (const y1 of ys) for (const y2 of ys) {
    const area = x2 > x1 && y2 > y1 ? (x2 - x1) * (y2 - y1) : 0;
    if (area <= mejor.area || grandes.some((g) => x1 < g.x2 && x2 > g.x1 && y1 < g.y2 && y2 > g.y1)) continue;
    mejor = { area, x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  }
  return { x: rect.x + mejor.x * rect.ancho, y: rect.y + mejor.y * rect.alto };
}

/** Ajusta una esquina para que no pise las demás: siempre queda algo de pared entre dos del mismo lado. */
function limitar(r: Recorte, otras: Recorte[]): Recorte {
  const [v, h] = ladosDe(r.esquina);
  let [ancho, alto] = [entre(r.ancho, 0, MAX_RECORTE), entre(r.alto, 0, MAX_RECORTE)];
  for (const o of otras) {
    const [ov, oh] = ladosDe(o.esquina);
    if (ov === v) ancho = Math.min(ancho, Math.max(0, MAX_RECORTE - o.ancho));
    else if (oh === h) alto = Math.min(alto, Math.max(0, MAX_RECORTE - o.alto));
  }
  const opuesta = otras.find((o) => ladosDe(o.esquina)[0] !== v && ladosDe(o.esquina)[1] !== h);
  if (opuesta) {
    // Las de rincones opuestos pueden coincidir en un eje, pero no en los dos.
    const [sobraX, sobraY] = [ancho + opuesta.ancho - MAX_RECORTE, alto + opuesta.alto - MAX_RECORTE];
    if (sobraX > 0 && sobraY > 0) {
      if (sobraX <= sobraY) ancho -= sobraX;
      else alto -= sobraY;
    }
  }
  return { ...r, ancho, alto };
}
const limitarTodas = (recortes: Recorte[]) => recortes.reduce<Recorte[]>((l, r) => [...l, limitar(r, l)], []);

/** Cambia las esquinas que faltan. Puertas y ventanas siguen en su pared; si desaparece, pasan a la que ocupe su sitio. */
export function conRecortes(m: Medidas, recortes: Recorte[]): Medidas {
  const huecos = m.huecos.map((h): Hueco => {
    const antes = tramo(h.pared, m.recortes);
    const punto = antes.inicio + h.centro * antes.largo;
    let pared = paredesDe(recortes).includes(h.pared) ? h.pared : ladoDe(h.pared);
    const lado = tramo(pared, recortes);
    if (!esquinaDe(pared) && (punto < lado.inicio || punto > lado.inicio + lado.largo)) {
      const extremo = horizontal(pared) ? (punto < lado.inicio ? "izquierda" : "derecha") : (punto < lado.inicio ? "arriba" : "abajo");
      const nueva = recortes.find(({ esquina: e }) => ladosDe(e).includes(pared as never) && ladosDe(e).includes(extremo as never));
      if (nueva && !m.recortes.some((r) => r.esquina === nueva.esquina)) pared = `${nueva.esquina}-${horizontal(pared) ? "h" : "v"}`;
    }
    const t = tramo(pared, recortes);
    return { ...h, pared, centro: t.largo ? entre((punto - t.inicio) / t.largo, 0, 1) : 0.5 };
  });
  return {
    ...m, recortes, huecos, irregular: m.irregular && !esquinasGrandes(recortes).length,
    escritas: m.escritas && { ancho: m.escritas.ancho, largo: m.escritas.largo },
  };
}

const poner = (recortes: Recorte[], r: Recorte): Recorte[] => {
  const nuevo = limitar(r, recortes.filter((o) => o.esquina !== r.esquina));
  return recortes.some((o) => o.esquina === r.esquina) ? recortes.map((o) => (o.esquina === r.esquina ? nuevo : o)) : [...recortes, nuevo];
};

/** Añade una esquina que falta o cambia la que ya había en ese rincón, sin pisar las demás. */
export const conRecorte = (m: Medidas, r: Recorte): Medidas => conRecortes(m, poner(m.recortes, r));
export const sinRecorte = (m: Medidas, esquina: Esquina): Medidas => conRecortes(m, m.recortes.filter((r) => r.esquina !== esquina));

/** Lleva una esquina que falta a otro rincón libre, en el mismo puesto de la lista. */
export function cambiarEsquina(m: Medidas, de: Esquina, a: Esquina): Medidas {
  const otras = m.recortes.filter((r) => r.esquina !== de);
  if (otras.some((r) => r.esquina === a)) return m;
  return conRecortes(m, m.recortes.map((r) => (r.esquina === de ? limitar({ ...r, esquina: a }, otras) : r)));
}

export const esquinasLibres = (recortes: Recorte[]): Esquina[] => ESQUINAS.filter((e) => !recortes.some((r) => r.esquina === e));

/** El rincón libre más lejano del rótulo, que es donde más probable es que falte algo. */
export function esquinaProbable({ posicion }: Estancia, { rect, recortes }: Medidas): Esquina | undefined {
  const p = rect && posicion ? { x: (posicion.x - rect.x) / rect.ancho, y: (posicion.y - rect.y) / rect.alto } : { x: 1, y: 1 };
  const lejos = (e: Esquina) => {
    const [v, h] = ladosDe(e);
    return Math.hypot(p.x - (h === "izquierda" ? 0 : 1), p.y - (v === "arriba" ? 0 : 1));
  };
  return esquinasLibres(recortes).sort((a, b) => lejos(b) - lejos(a))[0];
}

/** Recorta un rincón completo, con los m² que sobran si se conocen. */
export function recortar(e: Estancia, m: Medidas, esquina: Esquina, referencia: Escala | null): Medidas {
  const t = medir(e, { ...m, irregular: true }, referencia);
  const sobra = t && e.superficie ? t.recortes!.reduce((s, r) => s - r.ancho * r.alto, 1) - e.superficie / (t.ancho * t.largo) : 0;
  const lado = sobra > 0.02 ? Math.min(Math.sqrt(sobra), 0.6) : 0.2;
  return conRecorte(m, { esquina, ancho: lado, alto: lado });
}

const mismas = (a: Recorte[], b: Recorte[]) =>
  a.length === b.length && a.every((r) => b.some((o) => o.esquina === r.esquina && o.ancho === r.ancho && o.alto === r.alto));

/** El usuario ha cambiado algo de lo propuesto por el plano. */
export const corregidas = (m: Medidas): boolean => !!m.cotas && (!m.usaCotas || !!m.escritas || !mismas(m.recortes, recortesDe(m.cotas)));

/** Cambia unas cotas recalculadas. Las medidas también, si el usuario no había corregido las anteriores. */
export function conCotasNuevas(m: Medidas, cotas: Acotada | undefined): Medidas {
  if (!cotas) return m;
  if (!m.cotas) return { ...m, cotas };
  const nuevos = recortesDe(cotas);
  if (!nuevos.length || corregidas(m) || !m.rect) return { ...m, cotas };
  // Si el rectángulo ha crecido, puertas y ventanas siguen en su sitio del plano.
  const [a, b] = [m.rect, cotas.rect];
  const huecos = m.huecos.map((h) => {
    if (m.recortes.length) return h;
    const centro = horizontal(h.pared) ? (a.x + h.centro * a.ancho - b.x) / b.ancho : (a.y + h.centro * a.alto - b.y) / b.alto;
    return { ...h, centro };
  });
  return { ...conRecortes({ ...m, rect: b, huecos }, nuevos), cotas };
}

/** Mueve las paredes de una esquina que falta. El desplazamiento va en partes del rectángulo. */
export function moverRecorte(r: Recorte, paredes: Pared[], dx: number, dy: number): Recorte {
  const [v, h] = ladosDe(r.esquina);
  return {
    ...r,
    ancho: paredes.some((p) => !horizontal(p)) ? entre(r.ancho + (h === "izquierda" ? dx : -dx), MIN_RECORTE, MAX_RECORTE) : r.ancho,
    alto: paredes.some(horizontal) ? entre(r.alto + (v === "arriba" ? dy : -dy), MIN_RECORTE, MAX_RECORTE) : r.alto,
  };
}

/** Cambia el rectángulo sin que las esquinas que faltan se desplacen en el plano. */
export function conRect(m: Medidas, rect: Rect, desplazado: boolean): Medidas {
  const { rect: antes } = m;
  let { recortes } = m;
  if (antes && !desplazado) {
    const parte = (n: number) => entre(n, MIN_RECORTE, MAX_RECORTE);
    recortes = limitarTodas(recortes.map((r) => {
      const [v, h] = ladosDe(r.esquina);
      const [x, y] = [antes.x + antes.ancho * verticeDe(r)[0], antes.y + antes.alto * verticeDe(r)[1]];
      return {
        ...r,
        ancho: parte((h === "izquierda" ? x - rect.x : rect.x + rect.ancho - x) / rect.ancho),
        alto: parte((v === "arriba" ? y - rect.y : rect.y + rect.alto - y) / rect.alto),
      };
    }));
  }
  return { ...m, rect, recortes, escritas: null, usaCotas: false };
}

/** Escribe el ancho o el largo. Las esquinas que faltan conservan sus metros, aunque se pase por valores intermedios. */
export function escribirTamano(m: Medidas, t: Tamano | null, lado: "ancho" | "largo", n: number | null): Medidas {
  const entrantes = m.escritas?.entrantes
    ?? (t ? Object.fromEntries(m.recortes.map((r) => [r.esquina, { ancho: r.ancho * t.ancho, largo: r.alto * t.largo }])) : undefined);
  const base = m.escritas ?? { ancho: t && redondear(t.ancho), largo: t && redondear(t.largo) };
  const eje = lado === "ancho" ? "ancho" : "alto";
  return {
    ...m, escritas: { ...base, entrantes, [lado]: n },
    recortes: n ? limitarTodas(m.recortes.map((r) => {
      const metros = entrantes?.[r.esquina]?.[lado];
      return metros === undefined ? r : { ...r, [eje]: Math.min(metros / n, MAX_RECORTE) };
    })) : m.recortes,
  };
}

/** Escribe un lado de una esquina que falta. Si la escala depende de la superficie, cambia con él: se busca la parte que da esos metros. */
export function escribirRecorte(e: Estancia, m: Medidas, referencia: Escala | null, esquina: Esquina, lado: "ancho" | "largo", metros: number): Medidas {
  const eje = lado === "ancho" ? "ancho" : "alto";
  let { recortes } = m;
  for (let i = 0; i < 40; i++) {
    const total = medir(e, { ...m, recortes }, referencia)?.[lado];
    const actual = recortes.find((r) => r.esquina === esquina);
    if (!total || !actual) return m;
    recortes = poner(recortes, { ...actual, [eje]: metros / total });
  }
  return conRecortes(m, recortes);
}
