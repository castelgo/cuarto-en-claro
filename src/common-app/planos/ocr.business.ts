import { combinar, cuadra, detectarEstancias, type Deteccion, type Texto } from "@/common-app/estancias";
import { crearLienzo } from "./lienzo.business";
import { agruparRenglones, aislarTrazos, engrosar, type Renglon } from "./trazo.business";

const MAX_RENGLONES = 200;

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
export async function reconocer(lienzo: HTMLCanvasElement): Promise<Deteccion> {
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
