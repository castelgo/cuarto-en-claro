import type { PDFPageProxy } from "pdfjs-dist";
import { deducirSiglas, detectarEstancias, sinRepetidos, soltarCuadro, type Deteccion, type Estancia, type Texto } from "@/common-app/estancias";
import { estimarEscala, MARGEN_SUPERFICIE, type Acotada, type Rect } from "@/common-app/medidas";
import { asignarCotas, escalarCotas, leerCotas, type Cotas, type Segmento } from "./cota.business";
import { encuadrar } from "./encuadre.business";
import { conservarCorregidos, detectarHuecos, detectarHuecosSinCotas, enGris } from "./hueco.business";
import { crearLienzo } from "./lienzo.business";
import { ajustarAMuros, ampliarConMuros, detectarMuros, formaPorMuros, rinconesMacizos } from "./muro.business";
import { reconocer } from "./ocr.business";
import { ANALISIS, FORMATOS, type Plano } from "./plano.model";

type Leido = Omit<Plano, "escalaCotas" | "acotadas" | "muros" | "analisis">;
const LADO_VISTA = 2400;
const LADO_OCR = 3600;
const MAX_PAGINAS = 30;

/** Lo mínimo para considerarlo un muro: en metros o, sin escala, en parte del ancho del plano. */
const GROSOR = 0.06;

const GROSOR_SIN_ESCALA = 0.003;

async function conOcr(lienzo: HTMLCanvasElement): Promise<Leido> {
  const deteccion = await reconocer(lienzo);
  return { ...deteccion, estancias: deducirSiglas(deteccion.estancias), imagen: lienzo.toDataURL("image/jpeg", 0.9), ancho: lienzo.width, alto: lienzo.height, ocr: true };
}

async function dibujar(pagina: PDFPageProxy, lado: number) {
  const base = pagina.getViewport({ scale: 1 });
  const viewport = pagina.getViewport({ scale: lado / Math.max(base.width, base.height) });
  const { lienzo } = crearLienzo(viewport.width, viewport.height);
  await pagina.render({ canvas: lienzo, viewport }).promise;
  return lienzo;
}

function conCotasDe(plano: Leido, cotas: Cotas | null, lienzo: HTMLCanvasElement): Plano {
  const estancias = soltarCuadro(plano.estancias);
  return conMuros({ ...plano, estancias, escalaCotas: cotas?.escala ?? null, acotadas: cotas ? asignarCotas(cotas, estancias) : {} }, lienzo);
}

/** Busca en el dibujo los muros, con sus puertas y ventanas, y ajusta a ellos lo que las cotas dejan incompleto o impreciso. */
function conMuros(plano: Plano, lienzo: HTMLCanvasElement): Plano {
  const { width: w, height: h } = lienzo;
  const unidad = plano.ancho / w;
  const grosor = Math.max(4, Math.round(plano.escalaCotas ? GROSOR / (plano.escalaCotas * unidad) : w * GROSOR_SIN_ESCALA));
  const { data } = lienzo.getContext("2d")!.getImageData(0, 0, w, h);
  const enPlano = (r: Rect): Rect => ({ x: r.x * unidad, y: r.y * unidad, ancho: r.ancho * unidad, alto: r.alto * unidad });
  const enDibujo = detectarMuros(data, w, h, grosor);
  const muros = enDibujo.map(enPlano);
  const { escalaCotas, estancias } = plano;
  const deMuros = (e: Estancia) => (escalaCotas && e.posicion && e.superficie
    ? formaPorMuros(e.posicion, e.superficie, escalaCotas, muros, estancias.flatMap((o) => (o.id !== e.id && o.posicion ? [o.posicion] : [])))
    : null);
  const sinCotas = Object.fromEntries(estancias.flatMap((e) => {
    const forma = plano.acotadas[e.id] ? null : deMuros(e);
    return forma ? [[e.id, forma]] : [];
  }));
  const conCotas = Object.fromEntries(Object.entries(plano.acotadas).map(([id, a]) => {
    if (a.ampliada || a.deMuros) return [id, a];
    if (a.recorte) return [id, { ...a, recorte: ajustarAMuros(a, muros) }];
    const e = estancias.find((o) => o.id === Number(id));
    if (!e?.superficie) return [id, a];
    const ampliada = ampliarConMuros(a, e.superficie, muros);
    if (ampliada !== a || a.tamano.ancho * a.tamano.largo <= e.superficie * (1 + MARGEN_SUPERFICIE)) return [id, ampliada];
    // Las cotas dan de más: si los muros muestran una L de ese mismo tamaño, le falta su esquina.
    const forma = deMuros(e);
    const coincide = forma?.recorte && Math.abs(forma.tamano.ancho - a.tamano.ancho) < 0.1 && Math.abs(forma.tamano.largo - a.tamano.largo) < 0.1;
    return [id, coincide ? { ...a, recorte: forma.recorte, ampliada: true } : a];
  }));
  const acotadas = Object.fromEntries(Object.entries({ ...conCotas, ...sinCotas }).map(([id, a]) =>
    [id, { ...a, macizos: rinconesMacizos(a, estancias.find((o) => o.id === Number(id))?.superficie ?? null, muros) }]));
  const completo = { ...plano, muros, acotadas, analisis: ANALISIS };
  const escala = escalaCotas ?? estimarEscala(estancias);
  if (!escala) return completo;
  // Fuera de la vivienda, las letras del logotipo o un mapa de situación también parecen muros.
  const v = encuadrar(completo);
  const enVivienda = (r: Rect) => r.x >= v.x && r.y >= v.y && r.x + r.ancho <= v.x + v.ancho && r.y + r.alto <= v.y + v.alto;
  const huecos = (escalaCotas ? detectarHuecos : detectarHuecosSinCotas)(enGris(data, w, h), enDibujo.filter((r) => enVivienda(enPlano(r))), escala * unidad).map((o) => ({ ...o, rect: enPlano(o.rect) }));
  return { ...completo, huecos: conservarCorregidos(huecos, plano.huecos) };
}

/** Completa un plano guardado con un análisis de los muros anterior, o sin él. */
export async function completarMuros(plano: Plano): Promise<Plano> {
  const imagen = new Image();
  imagen.src = plano.imagen;
  await imagen.decode();
  const { lienzo, ctx } = crearLienzo(imagen.naturalWidth, imagen.naturalHeight);
  ctx.drawImage(imagen, 0, 0);
  return conMuros(plano, lienzo);
}

/** Trazos horizontales y verticales de la página, entre los que están las líneas de cota. */
async function leerSegmentos(pagina: PDFPageProxy, { OPS, Util }: typeof import("pdfjs-dist")): Promise<Segmento[]> {
  const { fnArray, argsArray } = await pagina.getOperatorList();
  const segmentos: Segmento[] = [];
  const pila: number[][] = [];
  let m: number[] = [...pagina.getViewport({ scale: 1 }).transform];
  const punto = (x: number, y: number) => [m[0]! * x + m[2]! * y + m[4]!, m[1]! * x + m[3]! * y + m[5]!] as const;
  fnArray.forEach((fn, i) => {
    const args = argsArray[i];
    if (fn === OPS.save) pila.push(m);
    else if (fn === OPS.restore || fn === OPS.paintFormXObjectEnd) m = pila.pop() ?? m;
    else if (fn === OPS.transform) m = Util.transform(m, args);
    else if (fn === OPS.paintFormXObjectBegin) {
      pila.push(m);
      if (args[0]) m = Util.transform(m, args[0]);
    } else if (fn === OPS.constructPath && args[1]?.[0]) {
      // Trazado de pdf.js: 0 mover, 1 línea, 2 curva cúbica, 3 curva cuadrática, 4 cerrar.
      const d = args[1][0] as Float32Array;
      let previo = punto(0, 0);
      for (let k = 0; k < d.length;) {
        const tipo = d[k++]!;
        if (tipo === 4) continue;
        const usa = [2, 2, 6, 4][tipo];
        if (!usa) break;
        k += usa;
        const fin = punto(d[k - 2]!, d[k - 1]!);
        const [dx, dy] = [Math.abs(fin[0] - previo[0]), Math.abs(fin[1] - previo[1])];
        if (tipo === 1 && Math.min(dx, dy) < 0.3 && Math.max(dx, dy) > 3) {
          const eje = dx > dy ? 0 : 1;
          segmentos.push({ horizontal: !eje, a: Math.min(previo[eje], fin[eje]), b: Math.max(previo[eje], fin[eje]), linea: previo[1 - eje]! });
        }
        previo = fin;
      }
    }
  });
  return segmentos;
}

/** Sitio que ocupa un texto con la matriz «m» de pdf.js. */
function situarTexto(texto: string, m: number[], largo: number): Texto {
  const alto = Math.hypot(m[2]!, m[3]!);
  const [x, y] = [m[4]!, m[5]!];
  if (Math.abs(m[1]!) <= Math.abs(m[0]!)) return { texto, x, y: y - alto, ancho: largo, alto };
  return { texto, x: m[2]! < 0 ? x - alto : x, y: m[1]! < 0 ? y - largo : y, ancho: alto, alto: largo, girado: true };
}

async function leerPdf(archivo: File): Promise<Plano> {
  const [pdfjs, trabajador] = await Promise.all([import("pdfjs-dist"), import("pdfjs-dist/build/pdf.worker.min.mjs?url")]);
  pdfjs.GlobalWorkerOptions.workerSrc = trabajador.default;
  const carga = pdfjs.getDocument({ data: new Uint8Array(await archivo.arrayBuffer()) });
  try {
    const pdf = await carga.promise.catch((e: Error) => {
      throw new Error(e.name === "PasswordException" ? "El PDF está protegido con contraseña." : "El PDF está dañado o no se puede leer.");
    });
    let mejor: { pagina: PDFPageProxy; deteccion: Deteccion; textos: Texto[] } | null = null;
    for (let n = 1; n <= Math.min(pdf.numPages, MAX_PAGINAS); n++) {
      const pagina = await pdf.getPage(n);
      const vista = pagina.getViewport({ scale: 1 });
      const { items } = await pagina.getTextContent();
      const textos = sinRepetidos(items.flatMap((i) =>
        ("str" in i && i.str.trim() ? [situarTexto(i.str, pdfjs.Util.transform(vista.transform, i.transform) as number[], i.width)] : [])));
      const deteccion = detectarEstancias(textos);
      if (!mejor || deteccion.estancias.length > mejor.deteccion.estancias.length) mejor = { pagina, deteccion, textos };
    }
    if (!mejor) throw new Error("El PDF no tiene páginas.");
    const { width, height } = mejor.pagina.getViewport({ scale: 1 });
    // Las cotas pueden ser texto aunque los rótulos estén dibujados. Si fallan, se sigue sin ellas.
    const cotas = await leerSegmentos(mejor.pagina, pdfjs).then((s) => leerCotas(mejor!.textos, s)).catch((e: unknown) => {
      console.error(e);
      return null;
    });
    if (!mejor.deteccion.estancias.length) {
      const lienzo = await dibujar(mejor.pagina, LADO_OCR);
      const plano = await conOcr(lienzo);
      return conCotasDe(plano, cotas && escalarCotas(cotas, plano.ancho / width), lienzo);
    }
    const lienzo = await dibujar(mejor.pagina, LADO_VISTA);
    return conCotasDe({ ...mejor.deteccion, imagen: lienzo.toDataURL("image/jpeg", 0.9), ancho: width, alto: height, ocr: false }, cotas, lienzo);
  } finally {
    await carga.destroy();
  }
}

async function leerImagen(archivo: File): Promise<Plano> {
  const mapa = await createImageBitmap(archivo).catch(() => {
    throw new Error("La imagen está dañada o no se puede leer.");
  });
  // Ampliar los planos pequeños mejora el reconocimiento de los rótulos.
  const escala = Math.min(3, LADO_OCR / Math.max(mapa.width, mapa.height));
  const { lienzo, ctx } = crearLienzo(mapa.width * escala, mapa.height * escala);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  mapa.close();
  return conCotasDe(await conOcr(lienzo), null, lienzo);
}

export async function leerPlano(archivo: File): Promise<Plano> {
  if (!FORMATOS.split(",").includes(archivo.type)) {
    throw new Error("Formato no admitido. Elige un PDF o una imagen JPG, PNG o WebP.");
  }
  return archivo.type === "application/pdf" ? leerPdf(archivo) : leerImagen(archivo);
}
