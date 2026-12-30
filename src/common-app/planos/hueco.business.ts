import { zonaDe, type Medidas, type Rect } from "@/common-app/medidas";
import { ABATIBLES, type Abatible, type Hueco } from "./hueco.model";

type Encontrado = Omit<Hueco, "id">;
/** Dibujo en grises, de 0 a 255. */
export interface Dibujo { gris: Uint8Array; w: number; h: number }
/** Muro visto a lo largo: de «a» a «b», con caras en «c» y «d». */
interface Tramo { a: number; b: number; c: number; d: number }

/** Una línea fina puede quedar en gris claro al reducir el dibujo. */
const TINTA = 190;
/** Para contar líneas juntas hace falta más contraste: en una imagen ampliada, el borde de una se funde con la siguiente. */
const TINTA_JUNTAS = 165;
/** En metros. */
const PUERTA = [0.55, 1.25] as const;
const VENTANA = [0.4, 4] as const;
/** Una corredera deja ver junto al paso el cajón donde se guarda la hoja. */
const MAX_CON_CAJON = 2;
const MAX_CAJON = 0.6; // parte del vano
const GROSOR = [0.05, 0.6] as const;
const MIN_HOJA = 0.12;
/** Líneas de lado a lado que tiene como poco una ventana. En un muro grueso, de fachada, bastan dos: en un tabique podrían ser un umbral. */
const LINEAS_VENTANA = { tabique: 3, fachada: 2 };
const FACHADA = 0.2;
/** Partes del arco, o del ancho, que deben estar dibujadas. */
const COINCIDE = 0.75;
const LIMPIO = 0.6;
const PUNTOS_ARCO = 40;
/** Correcciones que se prueban sobre una escala estimada, de la más a la menos probable. */
const ESCALAS = [1, 0.85, 1.18, 0.72, 1.4];

export function enGris(data: Uint8ClampedArray, w: number, h: number): Dibujo {
  const gris = new Uint8Array(w * h);
  for (let i = 0; i < gris.length; i++) gris[i] = (data[i * 4]! * 3 + data[i * 4 + 1]! * 6 + data[i * 4 + 2]!) / 10;
  return { gris, w, h };
}

/** Lee el dibujo a lo largo de un muro: «l» en su dirección y «t» a través. */
const lector = ({ gris, w, h }: Dibujo, horizontal: boolean, tinta: number) => (l: number, t: number) => {
  const [x, y] = horizontal ? [Math.round(l), Math.round(t)] : [Math.round(t), Math.round(l)];
  return x >= 0 && y >= 0 && x < w && y < h && gris[y * w + x]! < tinta;
};
type Lector = ReturnType<typeof lector>;

/** El muro acaba en el vano con su propio grosor; si sigue hacia los lados, es una pared que lo cruza. */
function acabaAqui(muros: Tramo[], l: number, { c, d }: { c: number; d: number }): boolean {
  let [desde, hasta] = [c, d];
  for (let cambia = true; cambia;) {
    cambia = false;
    for (const m of muros) {
      if (m.a > l || m.b < l || m.c > hasta + 1 || m.d < desde - 1 || (m.c >= desde && m.d <= hasta)) continue;
      [desde, hasta, cambia] = [Math.min(desde, m.c), Math.max(hasta, m.d), true];
    }
  }
  return hasta - desde <= (d - c) * 1.5;
}

/** Cuántas líneas cruzan el vano de lado a lado. */
function lineas(hay: Lector, v: Tramo): number {
  let [cuenta, dentro] = [0, false];
  const [a, b] = [v.a + 4, v.b - 4];
  for (let t = Math.round(v.c) - 2; t <= v.d + 2; t++) {
    let tinta = 0;
    for (let l = a; l < b; l++) if (hay(l, t)) tinta++;
    const cruza = tinta > COINCIDE * (b - a);
    if (cruza && !dentro) cuenta++;
    dentro = cruza;
  }
  return cuenta;
}

/** Busca el arco que barre la hoja en sus cuatro posiciones posibles. */
function abatible(hay: Lector, v: Tramo): Abatible | null {
  const vano = v.b - v.a;
  const cerca = (l: number, t: number) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (hay(l + i, t + j)) return true;
    return false;
  };
  let mejor: { apertura: Abatible | null; parte: number } = { apertura: null, parte: COINCIDE };
  for (const apertura of ABATIBLES) {
    const alFinal = apertura.startsWith("fin");
    const lado = apertura.endsWith("antes") ? -1 : 1;
    // El marco y el grosor de la hoja desplazan un poco las bisagras y acortan el radio.
    for (const cara of [v.c, v.d]) for (let radio = 0.86 * vano; radio <= 1.06 * vano; radio++) for (let marco = -0.06 * vano; marco <= 0.1 * vano; marco += 2) {
      const parte = (n: number) => {
        let puntos = 0;
        for (let i = 0; i < PUNTOS_ARCO; i++) {
          const angulo = ((5 + (80 * i) / (PUNTOS_ARCO - 1)) * Math.PI) / 180;
          const l = n * radio * Math.cos(angulo) + marco;
          if (cerca(alFinal ? v.b - l : v.a + l, cara + lado * n * radio * Math.sin(angulo))) puntos++;
        }
        return puntos / PUNTOS_ARCO;
      };
      const dibujada = parte(1);
      // Una mancha, como una planta, también cubre el arco: a su lado el dibujo debe estar casi limpio.
      if (dibujada > mejor.parte && parte(0.8) < LIMPIO && parte(1.15) < LIMPIO) mejor = { apertura, parte: dibujada };
    }
  }
  return mejor.apertura;
}

/** Quita del vano el cajón de una corredera: la parte junto a un extremo donde el muro sigue, más fino. */
function sinCajon(hay: Lector, v: Tramo): Tramo {
  const macizo = (l: number) => {
    let tinta = 0;
    for (let t = v.c; t < v.d; t++) if (hay(l, t)) tinta++;
    return tinta > 0.5 * (v.d - v.c);
  };
  let { a, b } = v;
  while (a < b && macizo(a)) a++;
  while (b > a && macizo(b - 1)) b--;
  return { ...v, a, b };
}

/** Lo más largo que se ve de una hoja corredera, desde un extremo del paso. */
function hoja(hay: Lector, v: Tramo): number {
  let mayor = 0;
  for (let t = v.c; t <= v.d; t++) {
    let seguida = 0;
    for (let l = v.a; l < v.b; l++) mayor = Math.max(mayor, seguida = hay(l, t) ? seguida + 1 : 0);
  }
  return mayor;
}

function clasificar(hay: Lector, hayJuntas: Lector, v: Tramo, muros: Tramo[], metro: number): { tipo: Hueco["tipo"]; vano: Tramo; apertura: Hueco["apertura"] } | null {
  const mide = (t: Tramo, [min, max]: readonly [number, number]) => t.b - t.a >= min * metro && t.b - t.a <= max * metro;
  if (mide(v, PUERTA)) {
    const apertura = abatible(hay, v);
    if (apertura) return { tipo: "puerta", vano: v, apertura };
  }
  const cruzan = lineas(hayJuntas, v);
  if (cruzan >= LINEAS_VENTANA[v.d - v.c >= FACHADA * metro ? "fachada" : "tabique"]) return mide(v, VENTANA) ? { tipo: "ventana", vano: v, apertura: null } : null;
  if (cruzan || v.b - v.a > MAX_CON_CAJON * metro || !acabaAqui(muros, v.a - 2, v) || !acabaAqui(muros, v.b + 2, v)) return null;
  const vano = sinCajon(hay, v);
  if (!mide(vano, PUERTA)) return null;
  return { tipo: "puerta", vano, apertura: hoja(hay, vano) >= MIN_HOJA * metro ? "corredera" : null };
}

const solapan = (a: Rect, b: Rect, margen = 0) =>
  a.x < b.x + b.ancho + margen && b.x < a.x + a.ancho + margen && a.y < b.y + b.alto + margen && b.y < a.y + a.alto + margen;

/**
 * Puertas y ventanas: vanos entre dos muros alineados. Una puerta tiene el arco de su hoja o el paso libre; una ventana,
 * varias líneas de lado a lado. «escala» son los metros que mide un punto del dibujo.
 */
export function detectarHuecos(dibujo: Dibujo, muros: Rect[], escala: number): Encontrado[] {
  const metro = 1 / escala;
  const encontrados: Encontrado[] = [];
  for (const horizontal of [true, false]) {
    const hay = lector(dibujo, horizontal, TINTA);
    const hayJuntas = lector(dibujo, horizontal, TINTA_JUNTAS);
    const tramos = muros.map((m): Tramo => (horizontal
      ? { a: m.x, b: m.x + m.ancho, c: m.y, d: m.y + m.alto }
      : { a: m.y, b: m.y + m.alto, c: m.x, d: m.x + m.ancho }));
    for (const uno of tramos) for (const otro of tramos) {
      const v = { a: uno.b, b: otro.a, c: Math.max(uno.c, otro.c), d: Math.min(uno.d, otro.d) };
      const grosor = v.d - v.c;
      if (v.b - v.a < VENTANA[0] * metro || v.b - v.a > VENTANA[1] * metro || grosor < GROSOR[0] * metro || grosor > GROSOR[1] * metro) continue;
      // Un muro en medio lo descarta, salvo el tabique fino que acompaña al cajón de una corredera.
      if (tramos.some((m) => {
        const [largo, ancho] = [Math.min(m.b, v.b) - Math.max(m.a, v.a), Math.min(m.d, v.d) - Math.max(m.c, v.c)];
        return largo > 2 && ancho > 1 && (ancho > grosor / 2 || largo > MAX_CAJON * (v.b - v.a));
      })) continue;
      const hueco = clasificar(hay, hayJuntas, v, tramos, metro);
      if (!hueco) continue;
      const { a, b, c, d } = hueco.vano;
      const rect = horizontal ? { x: a, y: c, ancho: b - a, alto: d - c } : { x: c, y: a, ancho: d - c, alto: b - a };
      encontrados.push({ tipo: hueco.tipo, horizontal, apertura: hueco.apertura, rect });
    }
  }
  // Un muro partido en piezas da el mismo vano varias veces: se queda el más completo.
  const area = ({ rect }: Encontrado) => rect.ancho * rect.alto;
  return encontrados.sort((a, b) => area(b) - area(a)).filter((h, i, l) => !l.slice(0, i).some((o) => solapan(o.rect, h.rect, 0.1 * metro)));
}

/**
 * Lo mismo sin cotas. La escala estimada por los rótulos falla si alguna superficie se ha leído mal: se prueban otras
 * cercanas y vale la que reconoce más puertas por su arco, que no deja dudas.
 */
export function detectarHuecosSinCotas(dibujo: Dibujo, muros: Rect[], estimada: number): Encontrado[] {
  const arcos = (l: Encontrado[]) => l.filter((h) => h.apertura && h.apertura !== "corredera").length;
  return ESCALAS.map((n) => detectarHuecos(dibujo, muros, estimada * n)).reduce((mejor, l) => (arcos(l) > arcos(mejor) ? l : mejor));
}

/** Pasa a un análisis nuevo lo que el usuario corrigió en el anterior, reconociéndolo por su sitio. */
export function conservarCorregidos(nuevos: Encontrado[], previos: Hueco[] = []): Hueco[] {
  const corregidos = previos.filter((h) => h.corregido);
  const usados = new Set<Hueco>();
  const lista: Encontrado[] = nuevos.map((h) => {
    const previo = corregidos.find((c) => c.horizontal === h.horizontal && solapan(c.rect, h.rect));
    if (!previo) return h;
    usados.add(previo);
    return { ...previo, rect: h.rect };
  });
  return [...lista, ...corregidos.filter((c) => !usados.has(c))].map((h, i) => ({ ...h, id: i + 1 }));
}

/** Puertas y ventanas en las paredes de una estancia, también en las de sus esquinas que faltan. Incluye las quitadas. */
export function huecosDe(medidas: Medidas, huecos: Hueco[] = []): Hueco[] {
  const zona = zonaDe(medidas);
  if (!zona) return [];
  return huecos.filter(({ rect, horizontal }) => {
    const [a, b, c, d] = horizontal ? [rect.x, rect.x + rect.ancho, rect.y, rect.y + rect.alto] : [rect.y, rect.y + rect.alto, rect.x, rect.x + rect.ancho];
    const [largo, traves] = horizontal ? [0, 1] as const : [1, 0] as const;
    return zona.some((p, i) => {
      const q = zona[(i + 1) % zona.length]!;
      if (Math.abs(p[traves] - q[traves]) > 1e-6) return false;
      const comun = Math.min(b, Math.max(p[largo], q[largo])) - Math.max(a, Math.min(p[largo], q[largo]));
      return comun > 0.7 * (b - a) && p[traves] > c - (d - c) && p[traves] < d + (d - c);
    });
  });
}

/** Trazos para dibujar una puerta abatible: de las bisagras a la punta de la hoja abierta, y al otro extremo del vano. */
export function trazoDeHoja({ rect, horizontal }: Hueco, apertura: Abatible): { bisagra: [number, number]; abierta: [number, number]; cerrada: [number, number] } {
  const alFinal = apertura.startsWith("fin");
  const antes = apertura.endsWith("antes");
  const [l0, vano, t0, grosor] = horizontal ? [rect.x, rect.ancho, rect.y, rect.alto] : [rect.y, rect.alto, rect.x, rect.ancho];
  const cara = antes ? t0 : t0 + grosor;
  const punto = (l: number, t: number): [number, number] => (horizontal ? [l, t] : [t, l]);
  const l = alFinal ? l0 + vano : l0;
  return { bisagra: punto(l, cara), abierta: punto(l, cara + (antes ? -vano : vano)), cerrada: punto(alFinal ? l0 : l0 + vano, cara) };
}
