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
  [/^(AP|P|DIST)$/, /^(distribuidor|pasillo|passad[ií]s|paso(?!\p{L})|[aà]rea de pas)/iu, "Distribuidor"],
  [/^(R|REC|V)$/, /^(recibidor|rebedor|vest[ií]bul|hall|entrada)/i, "Recibidor"],
  [/^(L|LAV)$/, /^(lavadero|safareig|galer[ií]a)/i, "Lavadero"],
  [/^(T|TER)$/, /^terra[sz]+a/i, "Terraza", true],
  [/^ARM$/, /^armari/i, "Armario"],
  [null, /^balc[oó]/i, "Balcón", true],
  [null, /^(jard[ií]n?|patio?|solarium|sol[aà]rium)/i, "", true],
  [null, /^(despacho|despatx|estudio?|vestidor|trastero|traster|despensa|rebost)/i, ""],
];

// Nombres que ya se entienden y se muestran como en el plano. Lo demás son siglas, abreviaturas u otros idiomas.
const CLARO = /^(sal[oó]n|sala|estar|comedor|cocina|dormitorio|habitaci[oó]n|suite|ba[ñn]o|aseo|lavabo|distribuidor|pasillo|paso|recibidor|vest[ií]bulo|hall|entrada|lavadero|galer[ií]a|terraza|armario)(?!\p{L})/iu;
const OTRO_IDIOMA = /menjador|cuina|d.estar/i;
const SIN_TILDE: [RegExp, string][] = [
  [/\bsalon\b/gi, "salón"], [/\bbano\b/gi, "baño"], [/\bhabitacion\b/gi, "habitación"], [/\bvestibulo\b/gi, "vestíbulo"], [/\bgaleria\b/gi, "galería"],
];

/** «DORMITORIO PRINCIPAL» pasa a «Dormitorio principal». Las siglas y lo que ya lleva minúsculas no cambian. */
function enMinusculas(texto: string): string {
  if (/\p{Ll}/u.test(texto) || !/\p{L}{4}/u.test(texto)) return texto;
  const s = SIN_TILDE.reduce((t, [mal, bien]) => t.replace(mal, bien), texto.toLowerCase());
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** «tipo» es el nombre general, como «Dormitorio»; vacío si no se reconoce o no tiene uno propio. */
export function interpretar(rotulo: string): { nombre: string; tipo: string; exterior: boolean; conocida: boolean } {
  const [, base = rotulo, numero = ""] = /^(.*?)[\s.\-]*(\d{0,2})$/.exec(
    rotulo.trim(),
  ) ?? [];
  for (const [sigla, palabra, nombre, exterior = false] of TIPOS) {
    if (!sigla?.test(base.toUpperCase()) && !palabra.test(base)) continue;
    const legible = !sigla?.test(base.toUpperCase()) && (!nombre || (CLARO.test(base) && !OTRO_IDIOMA.test(base)));
    return { nombre: legible ? enMinusculas(rotulo) : `${nombre} ${numero}`.trim(), tipo: nombre, exterior, conocida: true };
  }
  return { nombre: enMinusculas(rotulo), tipo: "", exterior: false, conocida: false };
}

const centro = (t: Texto) => ({ x: t.x + t.ancho / 2, y: t.y + t.alto / 2 });

/** «a» está justo encima de «b» y centrado con él. */
const encima = (a: Texto, b: Texto) => {
  const dy = centro(b).y - centro(a).y;
  const alto = Math.max(a.alto, b.alto);
  return dy > alto * 0.5 && dy < alto * 2.4 && Math.abs(centro(a).x - centro(b).x) < Math.max(a.ancho, b.ancho) / 2;
};

const tieneLetras = (s: string) => /\p{L}/u.test(s);

/** Algunos programas escriben cada texto dos veces en el mismo sitio, para darle contorno. */
export function sinRepetidos(textos: Texto[]): Texto[] {
  const vistos = new Map<string, Texto[]>();
  return textos.filter((t) => {
    const iguales = vistos.get(t.texto) ?? [];
    if (iguales.some((o) => Math.hypot(o.x - t.x, o.y - t.y) < t.alto * 0.2)) return false;
    vistos.set(t.texto, [...iguales, t]);
    return true;
  });
}

const NUMERO = /^\d{1,3}[.,]\d{1,2}$/;
const UNIDAD = /^m\s?[2²?*°>z]{0,2}$/i;
/** Una cota a la izquierda de un rótulo no es parte de él. */
const separados = (previo: string, texto: string) => NUMERO.test(previo) && /^\p{L}{2}/u.test(texto) && !/^mt?s?[2²]?\b/i.test(texto);

/** Une los fragmentos contiguos de una misma línea, como «23.00» + «m» + «2». */
export function unirLineas(textos: Texto[]): Texto[] {
  const lineas: Texto[] = [];
  for (const t of textos.filter((v) => v.texto.trim()).sort((a, b) => a.x - b.x)) {
    const previa = lineas.find((l) => {
      if (l.girado || t.girado || separados(l.texto, t.texto.trim())) return false;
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

/** Completa las cifras sin unidad: la llevan en la línea siguiente, o el OCR la ha perdido bajo un rótulo claro. */
function completarUnidades(lineas: Texto[]): Texto[] {
  const unidades = new Set<Texto>();
  const completas = lineas.map((l) => {
    if (!NUMERO.test(l.texto)) return l;
    const unidad = lineas.find((u) => UNIDAD.test(u.texto) && encima(l, u));
    if (unidad) unidades.add(unidad);
    const conCifra = (n: Texto) => lineas.some((s) => SUPERFICIE.test(s.texto) && encima(n, s));
    const rotulada = lineas.some((n) => encima(n, l) && interpretar(n.texto).conocida && !conCifra(n));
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

const MEDIDAS = /(\d{1,2}[.,]\d{1,2})\s*m?\s*[x×]\s*(\d{1,2}[.,]\d{1,2})(?:\s*m(?!\s?[2²]))?/i;
const SOLO_MEDIDAS = /^[\d\s.,x×+m]+$/i;
const MARGEN_MEDIDAS = 0.03;

/** Ancho y largo escritos en alguno de los textos, si dan esa superficie. */
function medidasEscritas(textos: string[], superficie: number): Estancia["medidas"] {
  for (const texto of textos) {
    const [, a, b] = MEDIDAS.exec(texto) ?? [];
    if (!a || !b) continue;
    const [ancho, largo] = [Number(a.replace(",", ".")), Number(b.replace(",", "."))];
    if (Math.abs((ancho * largo) / superficie - 1) <= MARGEN_MEDIDAS) return { ancho, largo };
  }
  return undefined;
}

const SOLO_CIFRAS = /^\d{1,2}$/;
/** «03 Cocina»: el número con el que el cuadro identifica la estancia. */
const NUMERADO = /^(\d{1,2})[\s.\-–)]+(\p{L}.*)$/u;
const sinNumero = (rotulo: string) => NUMERADO.exec(rotulo)?.[2] ?? rotulo;

/** Con texto de OCR, los rótulos que no se entienden se marcan en lugar de mostrar letras sin sentido. */
export function detectarEstancias(textos: Texto[], ocr = false): Deteccion {
  // Un número girado es una cota.
  const unidas = unirLineas(textos.filter((t) => !t.girado || !NUMERO.test(t.texto.trim())));
  const lineas = completarUnidades(ocr ? unidas.map((l) => ({ ...l, texto: corregirOcr(l.texto) })) : unidas);
  const usadas = new Set<Texto>();
  const conSuperficie = lineas.filter((l) => SUPERFICIE.test(l.texto));
  const medidas = lineas.filter((l) => MEDIDAS.test(l.texto) && SOLO_MEDIDAS.test(l.texto));
  const nombres = lineas.filter((l) => !SUPERFICIE.test(l.texto) && !medidas.includes(l) && tieneLetras(l.texto) && l.texto.length <= 40);
  const enPlano: Estancia[] = [];
  const enTabla: Estancia[] = [];
  let utilDeclarada: number | null = null;

  const enFila = (n: Texto, l: Texto) => n.x + n.ancho <= l.x + l.alto && Math.abs(centro(n).y - centro(l).y) < l.alto * 0.7;
  /** En un cuadro, el rótulo es el texto de la izquierda, que puede venir partido en palabras y empezar por un número. */
  const filaDe = (l: Texto): Texto[] => {
    const fila: Texto[] = [];
    for (const n of lineas
      .filter((n) => (nombres.includes(n) || SOLO_CIFRAS.test(n.texto)) && enFila(n, l))
      .sort((a, b) => b.x - a.x)) {
      if (fila[0] && fila[0].x - (n.x + n.ancho) > l.alto * 3) break;
      if (fila[0] || nombres.includes(n)) fila.unshift(n);
    }
    return fila;
  };
  const textoDe = (l: Texto[]) => l.map((n) => n.texto).join(" ").replace(/-\s+/g, "-");
  /** Añade las líneas de encima que completan el nombre, como «DORMITORIO» sobre «PRINCIPAL». */
  const nombreEntero = (n: Texto): Texto[] => {
    const partes = [n];
    for (;;) {
      const actual = interpretar(textoDe(partes));
      const previa = nombres.find((o) => {
        if (usadas.has(o) || partes.includes(o) || !encima(o, partes[0]!) || centro(partes[0]!).y - centro(o).y > n.alto * 1.7) return false;
        const junto = interpretar(textoDe([o, ...partes]));
        return junto.conocida && (!actual.conocida || (junto.tipo !== actual.tipo && junto.tipo.includes("-")));
      });
      if (!previa) return partes;
      partes.unshift(previa);
    }
  };
  /** Fila del cuadro con esos m² y ese número o, si no lleva, ese nombre. */
  const delCuadro = (cifra: string, { numero, rotulo }: { numero?: string; rotulo?: string }) => conSuperficie.flatMap((l) => {
    if (SUPERFICIE.exec(l.texto)![1] !== cifra) return [];
    const texto = textoDe(filaDe(l));
    const [, n, nombre = texto] = NUMERADO.exec(texto) ?? [];
    const coincide = numero ? n && Number(n) === Number(numero) : nombre && interpretar(nombre).nombre === interpretar(rotulo!).nombre;
    return coincide ? [{ nombre, medidas: medidas.filter((m) => enFila(m, l)).map((m) => m.texto) }] : [];
  })[0];

  const crear = (rotulo: string, superficie: number | null, l: Texto, escritas: string[] = []): Estancia => {
    const { nombre, exterior, conocida } = interpretar(rotulo);
    const leidas = superficie ? medidasEscritas(escritas, superficie) : undefined;
    return { id: 0, nombre: ocr && !conocida ? "Sin identificar" : nombre, rotulo, superficie, exterior, posicion: centro(l), ...(leidas && { medidas: leidas }) };
  };

  for (const l of conSuperficie) {
    const [entera, cifra] = SUPERFICIE.exec(l.texto)!;
    const superficie = Number(cifra!.replace(",", "."));
    // Las medidas pueden ir en la misma línea, encima, debajo o, en un cuadro, a la izquierda.
    const sobre = medidas.find((m) => encima(m, l));
    const escritas = [l, ...medidas.filter((m) => m === sobre || encima(l, m) || enFila(m, l))].map((m) => m.texto);
    let rotulo = l.texto.replace(entera, "").replace(MEDIDAS, "").replace(/^[\s:.,·\-–|]+|[\s:.,·\-–|]+$/g, "");
    let tabla = false;

    if (!tieneLetras(rotulo)) {
      const c = centro(sobre ?? l);
      const vecino = nombres
        .filter((n) => !usadas.has(n) && Math.abs(centro(n).x - c.x) < Math.max(n.ancho, l.ancho) / 2 + l.alto)
        .map((n) => ({ n, dy: c.y - centro(n).y }))
        .filter(({ n, dy }) => Math.abs(dy) > l.alto * 0.4 && Math.abs(dy) < Math.max(l.alto, n.alto) * 2.2)
        // El rótulo suele estar encima de la superficie; debajo solo si no hay otro.
        .sort((a, b) => Number(a.dy < 0) - Number(b.dy < 0) || Math.abs(a.dy) - Math.abs(b.dy))[0]?.n;
      const numero = vecino ? undefined : lineas.find((n) => SOLO_CIFRAS.test(n.texto) && encima(n, l));
      const enCuadro = numero && delCuadro(cifra!, { numero: numero.texto });
      if (enCuadro) {
        enPlano.push(crear(enCuadro.nombre, superficie, l, [...escritas, ...enCuadro.medidas]));
        continue;
      }
      const elegidos = vecino ? nombreEntero(vecino) : filaDe(l);
      if (!elegidos.length) continue;
      elegidos.forEach((n) => usadas.add(n));
      rotulo = sinNumero(textoDe(elegidos));
      tabla = !vecino;
    }

    if (TOTAL.test(rotulo)) {
      if (/[uú]til|interior/i.test(rotulo)) utilDeclarada ??= superficie;
      continue;
    }
    if (tabla) enTabla.push(crear(rotulo, superficie, l, escritas));
    else enPlano.push(crear(rotulo, superficie, l, [...escritas, ...(delCuadro(cifra!, { rotulo })?.medidas ?? [])]));
  }

  // Si el plano rotula las estancias, las filas del cuadro resumen están repetidas.
  const detectadas = enPlano.length >= 2 ? enPlano : [...enPlano, ...enTabla];
  // Un armario sin superficie es un mueble.
  const conocida = (texto: string) => { const i = interpretar(texto); return i.conocida && i.tipo !== "Armario"; };
  for (const n of enPlano.length >= 2 ? [] : nombres) {
    // Sin superficie solo se aceptan palabras completas: una letra suelta puede ser cualquier cosa.
    if (!usadas.has(n) && n.texto.length >= 4 && n.texto.length <= 30 && conocida(n.texto)) {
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
