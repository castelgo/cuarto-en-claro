import type { Deteccion, Estancia, Texto } from "./estancia.model";

export const formatoM2 = (n: number) =>
  `${n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m²`;

// Admite los errores habituales del OCR al leer «m²».
const SUPERFICIE = /(\d{1,3}(?:[.,]\d{1,2})?)\s*m\s?(?:[2²?*°>]|ts?2?\b)/i;

const TOTAL = /s[uo]perf|sup\.|constru|truida|\btil|[uú]til|interior|total|com[uú]n|parcela|escala/i;

// [sigla, palabra, nombre, exterior]. Siglas y palabras en castellano y catalán.
const TIPOS: [RegExp | null, RegExp, string, boolean?][] = [
  [/^(EMC|SMC|SCC|ECC|E-M-C|S-C-C)$/, /(sal[oó]n?|sala|estar).*(comedor|menjador).*(cocina|cuina)/i, "Salón-comedor-cocina"],
  [/^(EM|SM|SC|E-M|S-C)$/, /(sal[oó]n?|sala|estar).*(comedor|menjador)/i, "Salón-comedor"],
  [/^(H|D|HAB|DORM)$/, /^(dormitori[oi]?|habitaci[oó]n?|dorm\.|hab\.|suite)/i, "Dormitorio"],
  [/^(B|BP)$/, /^(ba[ñn]o|bany|aseo|lavabo)/i, "Baño"],
  [/^(C|K)$/, /^(cocina|cuina)/i, "Cocina"],
  [/^(S|E)$/, /^(sal[oó]n|sala\b|estar|sala d.estar)/i, "Salón"],
  [null, /^(comedor|menjador)/i, "Comedor"],
  [/^(AP|P|DIST)$/, /^(distribuidor|pasillo|passad[ií]s|[aà]rea de pas)/i, "Distribuidor"],
  [/^(R|REC|V)$/, /^(recibidor|rebedor|vest[ií]bul|hall|entrada)/i, "Recibidor"],
  [/^(L|LAV)$/, /^(lavadero|safareig|galer[ií]a)/i, "Lavadero"],
  [/^(T|TER)$/, /^terra[sz]+a/i, "Terraza", true],
  [null, /^balc[oó]/i, "Balcón", true],
  [null, /^(jard[ií]n?|patio?|solarium|sol[aà]rium)/i, "", true],
  [null, /^(despacho|despatx|estudio?|vestidor|trastero|traster|despensa|rebost)/i, ""],
];

/** «tipo» es el nombre general, como «Dormitorio»; vacío si no se reconoce o no tiene uno propio. */
export function interpretar(rotulo: string): { nombre: string; tipo: string; exterior: boolean; conocida: boolean } {
  const [, base = rotulo, numero = ""] = /^(.*?)[\s.\-]*(\d{0,2})$/.exec(
    rotulo.trim(),
  ) ?? [];
  for (const [sigla, palabra, nombre, exterior = false] of TIPOS) {
    if (!sigla?.test(base.toUpperCase()) && !palabra.test(base)) continue;
    // «Dormitorio principal» ya es claro; solo se traducen siglas y otros idiomas.
    const legible = !sigla?.test(base.toUpperCase()) && (!nombre || base.toLowerCase().startsWith(nombre.toLowerCase()));
    return { nombre: legible ? rotulo : `${nombre} ${numero}`.trim(), tipo: nombre, exterior, conocida: true };
  }
  return { nombre: rotulo, tipo: "", exterior: false, conocida: false };
}

const centro = (t: Texto) => ({ x: t.x + t.ancho / 2, y: t.y + t.alto / 2 });

/** «a» está justo encima de «b» y centrado con él. */
const encima = (a: Texto, b: Texto) => {
  const dy = centro(b).y - centro(a).y;
  const alto = Math.max(a.alto, b.alto);
  return dy > alto * 0.5 && dy < alto * 2.4 && Math.abs(centro(a).x - centro(b).x) < Math.max(a.ancho, b.ancho) / 2;
};

const tieneLetras = (s: string) => /\p{L}/u.test(s);

/** Une los fragmentos contiguos de una misma línea, como «23.00» + «m» + «2». */
export function unirLineas(textos: Texto[]): Texto[] {
  const lineas: Texto[] = [];
  for (const t of textos.filter((v) => v.texto.trim()).sort((a, b) => a.x - b.x)) {
    const previa = lineas.find((l) => {
      const alto = Math.max(l.alto, t.alto);
      const hueco = t.x - (l.x + l.ancho);
      return Math.abs(centro(l).y - centro(t).y) < alto * 0.6 && hueco > -alto * 0.5 && hueco < alto * 0.8;
    });
    if (!previa) { lineas.push({ ...t, texto: t.texto.trim() }); continue; }
    const espacio = t.x - (previa.x + previa.ancho) > previa.alto * 0.12 ? " " : "";
    const arriba = Math.min(previa.y, t.y);
    previa.alto = Math.max(previa.y + previa.alto, t.y + t.alto) - arriba;
    previa.y = arriba;
    previa.ancho = Math.max(previa.x + previa.ancho, t.x + t.ancho) - previa.x;
    previa.texto += espacio + t.texto.trim();
  }
  return lineas;
}

/** Confusiones habituales del OCR en cifras y siglas: «11-50», «23 00», «H!» o «82» por «B2». */
const corregirOcr = (texto: string) =>
  texto
    .trim()
    .replace(/^(\d{1,3})\s?[-·:;\s]\s?(\d{2})(?=\s*(?:m|$))/i, "$1.$2")
    .replace(/^([HDB])\s?[Iil|!]$/, "$11")
    .replace(/^8([1-4])$/, "B$1");

const NUMERO = /^\d{1,3}[.,]\d{1,2}$/;
const UNIDAD = /^m\s?[2²?*°>z]{0,2}$/i;

/** Completa las cifras sin unidad: la llevan en la línea siguiente, o el OCR la ha perdido bajo un rótulo claro. */
function completarUnidades(lineas: Texto[]): Texto[] {
  const unidades = new Set<Texto>();
  const completas = lineas.map((l) => {
    if (!NUMERO.test(l.texto)) return l;
    const unidad = lineas.find((u) => UNIDAD.test(u.texto) && encima(l, u));
    if (unidad) unidades.add(unidad);
    const rotulada = lineas.some((n) => encima(n, l) && interpretar(n.texto).conocida);
    return unidad || rotulada ? { ...l, texto: `${l.texto} m2` } : l;
  });
  return completas.filter((l) => !unidades.has(l));
}

/** Reúne varias lecturas del mismo plano: cada una puede acertar estancias distintas. */
export function combinar(lecturas: Deteccion[], cercania: number): Deteccion {
  const orden = [...lecturas].sort((a, b) => b.estancias.length - a.estancias.length);
  const estancias: Estancia[] = [];
  for (const e of orden.flatMap((l) => l.estancias)) {
    const i = estancias.findIndex((o) => Math.hypot(o.posicion!.x - e.posicion!.x, o.posicion!.y - e.posicion!.y) < cercania);
    const previa = estancias[i];
    if (!previa) estancias.push(e);
    else if (
      (!interpretar(previa.rotulo).conocida && interpretar(e.rotulo).conocida) ||
      (previa.superficie === null && e.superficie !== null)
    ) estancias[i] = e;
  }
  return { estancias: ordenar(estancias), utilDeclarada: orden.find((l) => l.utilDeclarada !== null)?.utilDeclarada ?? null };
}

// Cifras que el OCR confunde con cada letra.
const PARECIDAS: Record<string, number[]> = { S: [3, 5, 8], E: [3], B: [3, 8], Z: [2, 7], A: [4], G: [6] };

/**
 * Deduce la cifra de siglas mal leídas, como «HS» por «H3», si es la que falta en la serie.
 * Si no encaja, conserva al menos el tipo de estancia.
 */
export function deducirSiglas(estancias: Estancia[]): Estancia[] {
  const usados = new Set(estancias.map((e) => e.nombre));
  return estancias.map((e) => {
    const [, sigla, letra] = /^([HDB])\s?(\p{L})$/u.exec(e.rotulo.toUpperCase()) ?? [];
    if (!sigla || !letra || interpretar(e.rotulo).conocida) return e;
    const tipo = interpretar(sigla).nombre;
    let falta = 1;
    while (usados.has(`${tipo} ${falta}`)) falta++;
    const nombre = PARECIDAS[letra]?.includes(falta) ? `${tipo} ${falta}` : tipo;
    usados.add(nombre);
    return { ...e, nombre };
  });
}

/** La suma confirma la lectura. */
export function cuadra({ estancias, utilDeclarada }: Deteccion): boolean {
  const { interior, exterior } = sumar(estancias);
  return utilDeclarada !== null && [interior, interior + exterior].some((s) => Math.abs(s - utilDeclarada) < 0.1);
}

const ordenar = (l: Estancia[]) =>
  [...l]
    .sort((a, b) => Number(a.exterior) - Number(b.exterior) || (b.superficie ?? 0) - (a.superficie ?? 0))
    .map((e, i) => ({ ...e, id: i + 1 }));

/** Con texto de OCR, los rótulos que no se entienden se marcan en lugar de mostrar letras sin sentido. */
export function detectarEstancias(textos: Texto[], ocr = false): Deteccion {
  const unidas = unirLineas(textos);
  const lineas = completarUnidades(ocr ? unidas.map((l) => ({ ...l, texto: corregirOcr(l.texto) })) : unidas);
  const usadas = new Set<Texto>();
  const conSuperficie = lineas.filter((l) => SUPERFICIE.test(l.texto));
  const nombres = lineas.filter((l) => !SUPERFICIE.test(l.texto) && tieneLetras(l.texto) && l.texto.length <= 40);
  const enPlano: Estancia[] = [];
  const enTabla: Estancia[] = [];
  let utilDeclarada: number | null = null;

  const crear = (rotulo: string, superficie: number | null, l: Texto): Estancia => {
    const { nombre, exterior, conocida } = interpretar(rotulo);
    return { id: 0, nombre: ocr && !conocida ? "Sin identificar" : nombre, rotulo, superficie, exterior, posicion: centro(l) };
  };

  for (const l of conSuperficie) {
    const superficie = Number(SUPERFICIE.exec(l.texto)![1]!.replace(",", "."));
    const c = centro(l);
    let rotulo = l.texto.replace(SUPERFICIE, "").replace(/^[\s:.,\-–|]+|[\s:.,\-–|]+$/g, "");
    let tabla = false;

    if (!tieneLetras(rotulo)) {
      const vecino = nombres
        .filter((n) => !usadas.has(n) && Math.abs(centro(n).x - c.x) < Math.max(n.ancho, l.ancho) / 2 + l.alto)
        .map((n) => ({ n, dy: c.y - centro(n).y }))
        .filter(({ n, dy }) => Math.abs(dy) > l.alto * 0.4 && Math.abs(dy) < Math.max(l.alto, n.alto) * 2.2)
        // El rótulo suele estar encima de la superficie; debajo solo si no hay otro.
        .sort((a, b) => Number(a.dy < 0) - Number(b.dy < 0) || Math.abs(a.dy) - Math.abs(b.dy))[0]?.n;
      // En un cuadro, el rótulo es el texto de la izquierda, que puede venir partido en palabras.
      const fila: Texto[] = [];
      for (const n of nombres
        .filter((n) => n.x + n.ancho <= l.x + l.alto && Math.abs(centro(n).y - c.y) < l.alto * 0.7)
        .sort((a, b) => b.x - a.x)) {
        if (fila[0] && fila[0].x - (n.x + n.ancho) > l.alto * 3) break;
        fila.unshift(n);
      }
      const elegidos = vecino ? [vecino] : fila;
      if (!elegidos.length) continue;
      elegidos.forEach((n) => usadas.add(n));
      rotulo = elegidos.map((n) => n.texto).join(" ");
      tabla = !vecino;
    }

    if (TOTAL.test(rotulo)) {
      if (/[uú]til|interior/i.test(rotulo)) utilDeclarada ??= superficie;
      continue;
    }
    (tabla ? enTabla : enPlano).push(crear(rotulo, superficie, l));
  }

  // Si el plano rotula las estancias, las filas del cuadro resumen están repetidas.
  const detectadas = enPlano.length >= 2 ? enPlano : [...enPlano, ...enTabla];
  for (const n of enPlano.length >= 2 ? [] : nombres) {
    // Sin superficie solo se aceptan palabras completas: una letra suelta puede ser cualquier cosa.
    if (!usadas.has(n) && n.texto.length >= 4 && n.texto.length <= 30 && interpretar(n.texto).conocida) {
      detectadas.push(crear(n.texto, null, n));
    }
  }

  const vistas = new Set<string>();
  const estancias = ordenar(detectadas.filter((e) => {
      const clave = `${e.nombre.toLowerCase()}|${e.superficie}`;
      return e.superficie === null || (!vistas.has(clave) && vistas.add(clave));
    }));
  return { estancias, utilDeclarada };
}

/** Si todas las cifras forman una columna, vienen de un cuadro y no se sabe dónde está cada estancia. */
export function soltarCuadro(estancias: Estancia[]): Estancia[] {
  const l = estancias.flatMap((e) => (e.posicion ? [e.posicion] : []));
  const lado = (eje: "x" | "y") => Math.max(...l.map((p) => p[eje])) - Math.min(...l.map((p) => p[eje]));
  return l.length > 2 && lado("x") < lado("y") * 0.1 ? estancias.map((e) => ({ ...e, posicion: null })) : estancias;
}

export function sumar(estancias: Estancia[]) {
  const suma = (l: Estancia[]) => Math.round(l.reduce((s, e) => s + (e.superficie ?? 0), 0) * 100) / 100;
  return { interior: suma(estancias.filter((e) => !e.exterior)), exterior: suma(estancias.filter((e) => e.exterior)) };
}
