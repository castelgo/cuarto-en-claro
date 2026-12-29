import type { Acotada } from "./cotas";
import type { Estancia } from "./estancias";

/** Rectángulo en las coordenadas del plano. */
export interface Rect { x: number; y: number; ancho: number; alto: number }
export type Pared = "arriba" | "derecha" | "abajo" | "izquierda";
/** «centro» va de 0 a 1 a lo largo de la pared, desde la izquierda o desde arriba. «ancho», en metros. */
export interface Hueco { id: number; tipo: "puerta" | "ventana"; pared: Pared; centro: number; ancho: number }

export interface Medidas {
  rect: Rect | null;
  /** Forma de L o con entrantes: el rectángulo ocupa más que la superficie. */
  irregular: boolean;
  /** Lo que ha escrito el usuario, en metros. Tiene prioridad sobre lo calculado. */
  escritas: { ancho: number | null; largo: number | null } | null;
  huecos: Hueco[];
  /** Lo que dicen las cotas del plano, si las tiene, y si es lo que se está usando. */
  cotas: Acotada | null;
  usaCotas: boolean;
}
/** Metros por unidad del plano. La de las cotas es fiable; la otra se deduce de las estancias marcadas. */
export interface Escala { valor: number; deCotas: boolean }
/** En metros. «ancho» es el lado horizontal en el plano y «largo», el vertical. */
export interface Tamano { ancho: number; largo: number }

export const SIN_MEDIDAS: Medidas = { rect: null, irregular: false, escritas: null, huecos: [], cotas: null, usaCotas: false };
export const PAREDES: Pared[] = ["arriba", "derecha", "abajo", "izquierda"];
const ANCHO_INICIAL = { puerta: 0.8, ventana: 1.2 };
const MARGEN_ESCALA = 0.04;
const MARGEN_SUPERFICIE = 0.05;
const HOLGURA = 0.005;

const entre = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
const dosDecimales = (n: number) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatoTamano = (t: Tamano) => `${dosDecimales(t.ancho)} × ${dosDecimales(t.largo)} m`;

/** Metros por unidad del plano, si el rectángulo contiene justo esa superficie. */
const escala = (r: Rect, superficie: number) => Math.sqrt(superficie / (r.ancho * r.alto));

/** Medidas de partida de una estancia acotada. Si las cotas dan más m² de los que tiene, no es un rectángulo. */
export const conCotas = (cotas: Acotada, superficie: number | null): Medidas => ({
  ...SIN_MEDIDAS, cotas, usaCotas: true, rect: cotas.rect,
  irregular: !!superficie && (cotas.tamano.ancho * cotas.tamano.largo) / superficie > 1 + MARGEN_SUPERFICIE,
});

/** Escala del plano: la de las cotas o la de las demás estancias rectangulares. La mediana aguanta una mal marcada. */
export function escalaDeReferencia(
  { estancias, escalaCotas }: { estancias: Estancia[]; escalaCotas: number | null }, medidas: Record<number, Medidas>, excepto?: number,
): Escala | null {
  if (escalaCotas) return { valor: escalaCotas, deCotas: true };
  const escalas = estancias
    .flatMap((e) => {
      const m = medidas[e.id];
      return e.id !== excepto && m?.rect && !m.irregular && e.superficie ? [escala(m.rect, e.superficie)] : [];
    })
    .sort((a, b) => a - b);
  const mitad = Math.floor(escalas.length / 2);
  if (!escalas.length) return null;
  return { valor: escalas.length % 2 ? escalas[mitad]! : (escalas[mitad - 1]! + escalas[mitad]!) / 2, deCotas: false };
}

/**
 * Escala aproximada sin nada marcado, para encuadrar pero no para medir: compara lo que ocupan los rótulos
 * con la superficie total. Añade media estancia por lado, porque los rótulos quedan dentro, y un 30 % de muros y huecos.
 */
export function estimarEscala(estancias: Estancia[]): number | null {
  const todas = estancias.filter((e) => e.posicion && e.superficie);
  // Una cifra mal leída, como «890» por «8.90», falsearía el total.
  const mediana = todas.map((e) => e.superficie!).sort((a, b) => a - b)[Math.floor(todas.length / 2)] ?? 0;
  const l = todas.filter((e) => e.superficie! < 8 * mediana);
  if (l.length < 3) return null;
  const lado = (eje: "x" | "y") => Math.max(...l.map((e) => e.posicion![eje])) - Math.min(...l.map((e) => e.posicion![eje]));
  const [w, h] = [lado("x"), lado("y")];
  const total = l.reduce((s, e) => s + e.superficie!, 0);
  const borde = Math.sqrt(total / l.length);
  // (w·s + borde)·(h·s + borde) = 1,3·total
  const [a, b, c] = [w * h, (w + h) * borde, borde ** 2 - 1.3 * total];
  if (!b) return null;
  return a ? (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a) : -c / b;
}

export function medir({ superficie }: Estancia, m: Medidas, referencia: Escala | null): Tamano | null {
  if (m.escritas) {
    const { ancho, largo } = m.escritas;
    return ancho && largo ? { ancho, largo } : null;
  }
  if (m.usaCotas && m.cotas) return m.cotas.tamano;
  if (!m.rect) return null;
  const e = referencia && (m.irregular || referencia.deCotas) ? referencia.valor : superficie ? escala(m.rect, superficie) : null;
  if (!e) return null;
  return { ancho: m.rect.ancho * e, largo: m.rect.alto * e };
}

/** «escala»: no encaja con las demás. «corta»: irregular sin otra con la que comparar. «superficie»: lo escrito no da los m². «parcial»: las cotas no llegan a los m². */
export function avisoDeMedidas(e: Estancia, m: Medidas, referencia: Escala | null): "escala" | "corta" | "superficie" | "parcial" | null {
  if (!e.superficie) return null;
  if (m.escritas) {
    const t = medir(e, m, referencia);
    return t && !m.irregular && Math.abs((t.ancho * t.largo) / e.superficie - 1) > MARGEN_SUPERFICIE ? "superficie" : null;
  }
  if (!m.rect) return null;
  if (m.usaCotas && m.cotas && (m.cotas.tamano.ancho * m.cotas.tamano.largo) / e.superficie < 1 - MARGEN_SUPERFICIE) return "parcial";
  if (m.irregular) return referencia ? null : "corta";
  return referencia && Math.abs(escala(m.rect, e.superficie) / referencia.valor - 1) > MARGEN_ESCALA ? "escala" : null;
}

/** Rectángulo de partida: del tamaño de la estancia si se conoce la escala, o del lado indicado. */
export function rectInicial(centro: { x: number; y: number }, superficie: number, referencia: number | null, lado: number, plano: { ancho: number; alto: number }): Rect {
  const l = Math.min(referencia ? Math.sqrt(superficie) / referencia : lado, plano.ancho, plano.alto);
  return { x: entre(centro.x - l / 2, 0, plano.ancho - l), y: entre(centro.y - l / 2, 0, plano.alto - l), ancho: l, alto: l };
}

/** Mueve los lados indicados, o todo el rectángulo si no se indica ninguno, sin salirse del plano. */
export function mover(r: Rect, lados: Pared[], dx: number, dy: number, plano: { ancho: number; alto: number }): Rect {
  if (!lados.length) return { ...r, x: entre(r.x + dx, 0, plano.ancho - r.ancho), y: entre(r.y + dy, 0, plano.alto - r.alto) };
  const minimo = plano.ancho * 0.01;
  let [x1, y1, x2, y2] = [r.x, r.y, r.x + r.ancho, r.y + r.alto];
  if (lados.includes("izquierda")) x1 = entre(x1 + dx, 0, x2 - minimo);
  if (lados.includes("derecha")) x2 = entre(x2 + dx, x1 + minimo, plano.ancho);
  if (lados.includes("arriba")) y1 = entre(y1 + dy, 0, y2 - minimo);
  if (lados.includes("abajo")) y2 = entre(y2 + dy, y1 + minimo, plano.alto);
  return { x: x1, y: y1, ancho: x2 - x1, alto: y2 - y1 };
}

export const horizontal = (p: Pared) => p === "arriba" || p === "abajo";
export const largoDePared = (p: Pared, t: Tamano) => (horizontal(p) ? t.ancho : t.largo);

/** Distancia de la esquina izquierda o superior al hueco, sin que se salga de la pared. */
export function distancia(h: Hueco, t: Tamano): number {
  const pared = largoDePared(h.pared, t);
  return entre(h.centro * pared - h.ancho / 2, 0, Math.max(0, pared - h.ancho));
}

export function aDistancia(h: Hueco, metros: number, t: Tamano): Hueco {
  const pared = largoDePared(h.pared, t);
  const d = entre(metros, 0, Math.max(0, pared - h.ancho));
  return { ...h, centro: entre((d + h.ancho / 2) / pared, 0, 1) };
}

/** Pared más cercana a un punto del plano y posición en ella. */
export function enPared(r: Rect, x: number, y: number): { pared: Pared; centro: number } {
  const fx = entre((x - r.x) / r.ancho, 0, 1);
  const fy = entre((y - r.y) / r.alto, 0, 1);
  const a = (px: number, py: number) => Math.hypot(x - px, y - py);
  const opciones: [Pared, number, number][] = [
    ["arriba", fx, a(r.x + fx * r.ancho, r.y)],
    ["derecha", fy, a(r.x + r.ancho, r.y + fy * r.alto)],
    ["abajo", fx, a(r.x + fx * r.ancho, r.y + r.alto)],
    ["izquierda", fy, a(r.x, r.y + fy * r.alto)],
  ];
  const [pared, centro] = opciones.sort((p, q) => p[2] - q[2])[0]!;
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
