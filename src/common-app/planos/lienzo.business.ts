export function crearLienzo(ancho: number, alto: number) {
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(ancho);
  lienzo.height = Math.round(alto);
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  return { lienzo, ctx };
}
