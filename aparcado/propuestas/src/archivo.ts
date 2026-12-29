import { MAX_PDF_BYTES, TIPOS_ARCHIVO, type PeticionPlano } from "../shared/schema";

const LADO_MAXIMO = 2576; // Máxima resolución que aprovecha el modelo.

const comoDataUrl = (archivo: Blob) =>
  new Promise<string>((ok, mal) => {
    const lector = new FileReader();
    lector.onload = () => ok(lector.result as string);
    lector.onerror = () => mal(new Error("No se ha podido leer el archivo."));
    lector.readAsDataURL(archivo);
  });

const base64 = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(",") + 1);

export async function prepararArchivo(archivo: File): Promise<PeticionPlano> {
  const tipo = TIPOS_ARCHIVO.find((t) => t === archivo.type);
  if (!tipo) throw new Error("Formato no admitido. Sube el plano en JPG, PNG, WebP o PDF.");
  if (tipo === "application/pdf") {
    if (archivo.size > MAX_PDF_BYTES) throw new Error("El PDF supera los 20 MB. Sube solo la página del plano.");
    return { tipo, datos: base64(await comoDataUrl(archivo)) };
  }

  const imagen = await createImageBitmap(archivo).catch(() => {
    throw new Error("La imagen está dañada o no se puede leer.");
  });
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.max(1, Math.round(imagen.width * escala));
  lienzo.height = Math.max(1, Math.round(imagen.height * escala));
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#fff"; // Los PNG transparentes quedarían negros en JPEG.
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  return { tipo: "image/jpeg", datos: base64(lienzo.toDataURL("image/jpeg", 0.92)) };
}
