import type { Estancia, Texto } from "@/common-app/estancias";
import { MARGEN_SUPERFICIE, type Acotada, type Esquina, type Recorte } from "@/common-app/medidas";

/** Trazo recto. «a» y «b» son sus extremos y «linea», su posición en la otra dirección. */
export interface Segmento { horizontal: boolean; a: number; b: number; linea: number }

export interface Cota extends Segmento { valor: number }

/** «continua»: el número va junto a la línea, sin interrumpirla, y sus extremos son los de la medida. */
interface Candidata extends Cota { continua?: boolean }

/** «escala»: metros por unidad del plano. */
export interface Cotas { escala: number; cotas: Cota[] }

interface Cruce extends Acotada { h: Cota; v: Cota }
const COTA = /^\d{1,2}[.,]\d{1,2}$/;
const MINIMO = 3;
const MAX_CANDIDATAS = 200;
/** Cualquier número puede tener una línea cerca: si ninguna está interrumpida, deben concordar más. */
const MINIMO_CONTINUAS = 4;
const PARTE_CONTINUAS = 0.25;
const MAX_POR_NUMERO = 6;
const concuerda = (valor: number, calculado: number) => Math.abs(calculado - valor) <= Math.max(0.03, valor * 0.02);

/** Líneas que un número interrumpe: un trazo a cada lado, en la misma recta. */
function interrumpidas(t: Texto, segmentos: Segmento[]): Candidata[] {
  const valor = Number(t.texto.replace(",", "."));
  const x = t.x + t.ancho / 2;
  const y = t.y + t.alto * (t.girado ? 0.5 : 0.64); // el texto se mide desde la línea base y las cifras no llenan toda su altura
  return (t.girado ? [false] : [true, false]).flatMap((horizontal) => {
    const [centro, linea] = horizontal ? [x, y] : [y, x];
    const [hueco, desvio] = horizontal ? [t.ancho * 1.6, t.alto] : [t.alto * 1.6, t.girado ? t.ancho : t.ancho / 2];
    const cerca = segmentos.filter((s) => s.horizontal === horizontal && Math.abs(s.linea - linea) < desvio);
    const antes = cerca.filter((s) => s.b <= centro + 1 && centro - s.b < hueco);
    const despues = cerca.filter((s) => s.a >= centro - 1 && s.a - centro < hueco);
    return antes.flatMap((p) =>
      despues
        .filter((q) => Math.abs(p.linea - q.linea) < 0.3)
        .map((q) => ({ valor, horizontal, a: p.a, b: q.b, linea: p.linea })));
  });
}

/** Líneas enteras que pasan junto al número, por delante de su centro, de la más cercana a la más lejana. */
function continuas(t: Texto, segmentos: Segmento[]): Candidata[] {
  const valor = Number(t.texto.replace(",", "."));
  const letra = Math.min(t.ancho, t.alto);
  const vistas = new Set<string>();
  return segmentos
    .flatMap((s) => {
      if (t.girado && s.horizontal) return [];
      const [centro, tamano, de, hasta] = s.horizontal
        ? [t.x + t.ancho / 2, t.ancho, t.y + t.alto * 0.28, t.y + t.alto] // las cifras no llegan arriba
        : [t.y + t.alto / 2, t.alto, t.x, t.x + t.ancho];
      const lejos = Math.max(de - s.linea, s.linea - hasta, 0);
      return lejos < letra * 0.6 && s.a < centro && s.b > centro && s.b - s.a > tamano ? [{ s, lejos }] : [];
    })
    .sort((p, q) => p.lejos - q.lejos)
    .filter(({ s }) => {
      const clave = [s.a, s.b, s.linea].map(Math.round).join();
      return !vistas.has(clave) && vistas.add(clave);
    })
    .slice(0, MAX_POR_NUMERO)
    .map(({ s }) => ({ ...s, valor, continua: true }));
}

function lineasDe(t: Texto, segmentos: Segmento[]): Candidata[] {
  const partidas = interrumpidas(t, segmentos);
  return partidas.length ? partidas : continuas(t, segmentos);
}

/**
 * Empareja números y líneas y se queda con los que comparten escala. El trazo no incluye las flechas,
 * de tamaño constante: valor = escala × (trazo + flechas).
 */
export function leerCotas(textos: Texto[], segmentos: Segmento[]): Cotas | null {
  const numeros = textos.filter((t) => COTA.test(t.texto.trim())).map((t) => ({ ...t, texto: t.texto.trim() }));
  const grupos = numeros.map((t) => lineasDe(t, segmentos)).filter((g) => g.length);
  const todas = grupos.flat().sort((p, q) => Number(!!p.continua) - Number(!!q.continua)).slice(0, MAX_CANDIDATAS);
  if (grupos.length < MINIMO) return null;
  const maxFlechas = 6 * Math.max(...numeros.map((t) => t.alto));
  const largo = (c: Cota) => c.b - c.a;
  const total = (c: Candidata, flechas: number) => largo(c) + (c.continua ? 0 : flechas);

  /** La mejor línea de cada número según una escala. */
  const elegir = (escala: number, flechas: number) =>
    grupos.flatMap((g) => {
      const error = (c: Candidata) => Math.abs(escala * total(c, flechas) - c.valor);
      const mejor = g.reduce((m, c) => (error(c) < error(m) ? c : m));
      return concuerda(mejor.valor, escala * total(mejor, flechas)) ? [mejor] : [];
    });

  let mejor: { cotas: Candidata[]; escala: number; flechas: number } | null = null;
  const probar = (escala: number, flechas: number) => {
    if (!(escala > 0) || flechas < 0 || flechas > maxFlechas) return;
    const cotas = elegir(escala, flechas);
    const minimo = cotas.some((c) => !c.continua) ? MINIMO : Math.max(MINIMO_CONTINUAS, grupos.length * PARTE_CONTINUAS);
    if (cotas.length >= minimo && cotas.length > (mejor?.cotas.length ?? 0)) mejor = { cotas, escala, flechas };
  };
  todas.forEach((p, i) => {
    probar(p.valor / largo(p), 0);
    for (const q of p.continua ? [] : todas.slice(i + 1)) {
      if (q.continua) break;
      if (Math.abs(largo(p) - largo(q)) < 5) continue;
      const escala = (p.valor - q.valor) / (largo(p) - largo(q));
      probar(escala, p.valor / escala - largo(p));
    }
  });
  if (!mejor) return null;

  // Recta de mínimos cuadrados con las que concuerdan.
  let { cotas, escala, flechas } = mejor as { cotas: Candidata[]; escala: number; flechas: number };
  const partidas = cotas.filter((c) => !c.continua);
  const media = (f: (c: Cota) => number) => partidas.reduce((s, c) => s + f(c), 0) / partidas.length;
  const [ml, mv] = [media(largo), media((c) => c.valor)];
  const varianza = media((c) => (largo(c) - ml) ** 2);
  // La mediana aguanta las cotas generales, cuyas líneas sobresalen de la medida.
  if (!partidas.length) escala = cotas.map((c) => c.valor / largo(c)).sort((p, q) => p - q)[Math.floor(cotas.length / 2)]!;
  else if (flechas && varianza > 1) {
    escala = media((c) => (largo(c) - ml) * (c.valor - mv)) / varianza;
    flechas = mv / escala - ml;
  }
  return { escala, cotas: cotas.map(({ continua, ...c }) => (continua ? c : { ...c, a: c.a - flechas / 2, b: c.b + flechas / 2 })) };
}

/** Pasa las cotas a las coordenadas de la imagen, «factor» veces mayores. */
export const escalarCotas = ({ escala, cotas }: Cotas, factor: number): Cotas => ({
  escala: escala / factor,
  cotas: cotas.map((c) => ({ ...c, a: c.a * factor, b: c.b * factor, linea: c.linea * factor })),
});

/**
 * Entrante de una estancia en L. Una cota más corta, apoyada en una pared, da un lado; los m² que sobran, el otro.
 * El entrante debe quedar frente a la cota corta, sin tocar las mayores ni el rótulo. Si no hay una única opción, nada.
 */
function deducirRecorte({ rect: r, tamano, h, v }: Cruce, superficie: number, rotulo: { x: number; y: number }, cotas: Cota[]): Recorte | null {
  const sobra = 1 - superficie / (tamano.ancho * tamano.largo);
  if (1 / (1 - sobra) <= 1 + MARGEN_SUPERFICIE) return null;
  const apoyo = 0.08 * Math.min(r.ancho, r.alto);
  const opciones = cotas.flatMap((c): Recorte[] => {
    const mayor = c.horizontal ? h : v;
    const [inicio, largo] = c.horizontal ? [r.x, r.ancho] : [r.y, r.alto];
    const linea = c.horizontal ? (c.linea - r.y) / r.alto : (c.linea - r.x) / r.ancho;
    const [alInicio, alFinal] = [Math.abs(c.a - inicio) < apoyo, Math.abs(c.b - inicio - largo) < apoyo];
    if (c.valor >= mayor.valor || alInicio === alFinal || linea <= 0 || linea >= 1) return [];
    const quita = 1 - c.valor / mayor.valor;
    const otro = sobra / quita;
    if (otro < 0.05 || otro > 0.95) return [];
    return [true, false].flatMap((alPrincipio) => {
      const [ancho, alto] = c.horizontal ? [quita, otro] : [otro, quita];
      const izquierda = c.horizontal ? alFinal : alPrincipio;
      const arriba = c.horizontal ? alPrincipio : alFinal;
      const enX = (n: number) => { const f = (n - r.x) / r.ancho; return izquierda ? f < ancho : f > 1 - ancho; };
      const enY = (n: number) => { const f = (n - r.y) / r.alto; return arriba ? f < alto : f > 1 - alto; };
      if (!(c.horizontal ? enY(c.linea) : enX(c.linea)) || enY(h.linea) || enX(v.linea) || (enX(rotulo.x) && enY(rotulo.y))) return [];
      const esquina: Esquina = `${arriba ? "arriba" : "abajo"}-${izquierda ? "izquierda" : "derecha"}`;
      return [{ esquina, ancho, alto }];
    });
  });
  const [primera, ...resto] = opciones;
  const igual = (o: Recorte) => o.esquina === primera!.esquina && Math.abs(o.ancho - primera!.ancho) < 0.03 && Math.abs(o.alto - primera!.alto) < 0.03;
  return primera && resto.every(igual) ? primera : null;
}

/** Medidas de cada estancia con una cota horizontal y otra vertical que se cruzan alrededor de su rótulo. */
export function asignarCotas({ cotas }: Cotas, estancias: Estancia[]): Record<number, Acotada> {
  const cruces = cotas.filter((c) => c.horizontal).flatMap((h) =>
    cotas
      .filter((v) => !v.horizontal && v.linea > h.a && v.linea < h.b && h.linea > v.a && h.linea < v.b)
      .map((v): Cruce => ({
        h, v,
        rect: { x: h.a, y: v.a, ancho: h.b - h.a, alto: v.b - v.a },
        tamano: { ancho: h.valor, largo: v.valor },
      })));
  const m2 = ({ tamano: t }: Acotada) => t.ancho * t.largo;
  const lejania = ({ rect: r }: Cruce, p: { x: number; y: number }) => Math.hypot(p.x - r.x - r.ancho / 2, p.y - r.y - r.alto / 2);

  const elegidas = estancias.flatMap(({ id, posicion: p, superficie }) => {
    if (!p) return [];
    const posibles = cruces
      .filter(({ rect: r }) => p.x > r.x && p.x < r.x + r.ancho && p.y > r.y && p.y < r.y + r.alto)
      // Las cotas generales de la vivienda también rodean el rótulo, pero no cuadran con sus m².
      .filter((c) => !superficie || (m2(c) > superficie * 0.5 && m2(c) < superficie * 1.7))
      .sort((c, d) => (superficie ? m2(d) - m2(c) : m2(c) - m2(d)));
    return posibles[0] ? [{ id, p, superficie, cruce: posibles[0], lejos: lejania(posibles[0], p) }] : [];
  });
  return Object.fromEntries(
    elegidas
      .filter((e) => !elegidas.some((o) => o !== e && o.cruce === e.cruce && o.lejos < e.lejos))
      .map(({ id, p, superficie, cruce }): [number, Acotada] => {
        const recorte = superficie ? deducirRecorte(cruce, superficie, p, cotas) : null;
        return [id, { rect: cruce.rect, tamano: cruce.tamano, ...(recorte && { recorte }) }];
      }),
  );
}
