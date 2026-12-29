import type { PDFPageProxy } from "pdfjs-dist";
import { agruparRenglones, aislarTrazos, engrosar, type Renglon } from "./reforzar";
import { asignarCotas, escalarCotas, leerCotas, type Acotada, type Cotas, type Segmento } from "./cotas";
import { combinar, cuadra, deducirSiglas, detectarEstancias, type Deteccion, type Texto } from "./estancias";

export interface Plano extends Deteccion {
  imagen: string;
  ancho: number;
  alto: number;
  ocr: boolean;
  /** Metros por unidad del plano según sus cotas, y medidas de las estancias acotadas por id. */
  escalaCotas: number | null;
  acotadas: Record<number, Acotada>;
}
type Leido = Omit<Plano, "escalaCotas" | "acotadas">;

export const FORMATOS = "application/pdf,image/jpeg,image/png,image/webp";
const LADO_VISTA = 2400;
const LADO_OCR = 3600;
const MAX_PAGINAS = 30;
const MAX_RENGLONES = 200;

function crearLienzo(ancho: number, alto: number) {
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(ancho);
  lienzo.height = Math.round(alto);
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  return { lienzo, ctx };
}

/** Copia un renglón a un lienzo propio, ampliado, engrosado y con margen. */
function recortar(origen: HTMLCanvasElement, r: Renglon): HTMLCanvasElement {
  const escala = 44 / r.alto;
  const margen = 24;
  const extra = engrosar(r);
  const { lienzo, ctx } = crearLienzo((r.ancho + extra) * escala + margen * 2, (r.alto + extra) * escala + margen * 2);
  ctx.globalCompositeOperation = "darken";
  ctx.imageSmoothingQuality = "high";
  for (let dx = 0; dx <= extra; dx++) {
    for (let dy = 0; dy <= extra; dy++) {
      ctx.drawImage(origen, r.x, r.y, r.ancho, r.alto, margen + dx * escala, margen + dy * escala, r.ancho * escala, r.alto * escala);
    }
  }
  return lienzo;
}

/**
 * Reconoce texto en el propio navegador. Motor e idioma se sirven con la app.
 * Si la suma no cuadra con la superficie declarada, repite la lectura rótulo a rótulo.
 */
async function reconocer(lienzo: HTMLCanvasElement): Promise<Deteccion> {
  const [{ createWorker, OEM, PSM }, trabajador, nucleo] = await Promise.all([
    import("tesseract.js"),
    import("tesseract.js/dist/worker.min.js?url"),
    import("tesseract.js-core/tesseract-core-simd-lstm.wasm.js?url"),
  ]);
  const absoluta = (url: string) => new URL(url, location.href).href;
  const worker = await createWorker("spa", OEM.LSTM_ONLY, {
    workerPath: absoluta(trabajador.default),
    corePath: absoluta(nucleo.default),
    langPath: absoluta("/ocr"), // public/ocr
    workerBlobURL: false,
    cacheMethod: "none",
  }).catch((e: unknown) => {
    console.error(e);
    throw new Error("No se ha podido cargar el reconocimiento de texto.");
  });
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    const cercania = lienzo.width * 0.015;
    const { data } = await worker.recognize(lienzo, {}, { blocks: true, text: false });
    const pagina = detectarEstancias(
      (data.blocks ?? [])
        .flatMap((b) => b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words)))
        .filter((w) => w.confidence >= 30)
        .map(({ text, bbox }) => ({ texto: text, x: bbox.x0, y: bbox.y0, ancho: bbox.x1 - bbox.x0, alto: bbox.y1 - bbox.y0 })),
      true,
    );
    if (cuadra(pagina)) return pagina;

    // Muebles, cotas y letras muy finas confunden la lectura de página: se aíslan los rótulos y se leen uno a uno.
    const { width: w, height: h } = lienzo;
    const { pixeles, trazos } = aislarTrazos(lienzo.getContext("2d")!.getImageData(0, 0, w, h).data, w, h);
    const limpio = crearLienzo(w, h);
    limpio.ctx.putImageData(new ImageData(pixeles, w, h), 0, 0);
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_LINE });
    const textos: Texto[] = [];
    for (const r of agruparRenglones(trazos, w).slice(0, MAX_RENGLONES)) {
      const { data } = await worker.recognize(recortar(limpio.lienzo, r));
      if (data.confidence >= 30) textos.push({ texto: data.text.trim(), x: r.x, y: r.y, ancho: r.ancho, alto: r.alto });
    }
    const rotulos = detectarEstancias(textos, true);
    return cuadra(rotulos) ? rotulos : combinar([rotulos, pagina], cercania);
  } finally {
    await worker.terminate();
  }
}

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

const conCotasDe = (plano: Leido, cotas: Cotas | null): Plano =>
  ({ ...plano, escalaCotas: cotas?.escala ?? null, acotadas: cotas ? asignarCotas(cotas, plano.estancias) : {} });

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
      const textos = items.flatMap((i): Texto[] => {
        if (!("str" in i)) return [];
        const m = pdfjs.Util.transform(vista.transform, i.transform) as number[];
        const alto = Math.hypot(m[2]!, m[3]!);
        return [{ texto: i.str, x: m[4]!, y: m[5]! - alto, ancho: i.width, alto }];
      });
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
      const plano = await conOcr(await dibujar(mejor.pagina, LADO_OCR));
      return conCotasDe(plano, cotas && escalarCotas(cotas, plano.ancho / width));
    }
    const lienzo = await dibujar(mejor.pagina, LADO_VISTA);
    return conCotasDe({ ...mejor.deteccion, imagen: lienzo.toDataURL("image/jpeg", 0.9), ancho: width, alto: height, ocr: false }, cotas);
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
  return conCotasDe(await conOcr(lienzo), null);
}

export async function leerPlano(archivo: File): Promise<Plano> {
  if (!FORMATOS.split(",").includes(archivo.type)) {
    throw new Error("Formato no admitido. Elige un PDF o una imagen JPG, PNG o WebP.");
  }
  return archivo.type === "application/pdf" ? leerPdf(archivo) : leerImagen(archivo);
}
