import type { Elemento, Estancia, Hueco } from "./schema";

export interface Rect { x: number; y: number; ancho: number; fondo: number }

const TOLERANCIA = 2;
const PASO_MAXIMO = 90;
export const LADO_MIN = 50;
export const LADO_MAX = 3000;

const seSolapan = (a: Rect, b: Rect) =>
  Math.min(a.x + a.ancho, b.x + b.ancho) - Math.max(a.x, b.x) > TOLERANCIA &&
  Math.min(a.y + a.fondo, b.y + b.fondo) - Math.max(a.y, b.y) > TOLERANCIA;

export const longitudPared = (e: Pick<Estancia, "ancho" | "largo">, pared: Hueco["pared"]) =>
  pared === "norte" || pared === "sur" ? e.ancho : e.largo;

/** Franja interior pegada a un hueco, con la profundidad indicada. */
export function franjaHueco(e: Pick<Estancia, "ancho" | "largo">, h: Hueco, profundidad: number): Rect {
  switch (h.pared) {
    case "norte": return { x: h.desde, y: 0, ancho: h.ancho, fondo: profundidad };
    case "sur": return { x: h.desde, y: e.largo - profundidad, ancho: h.ancho, fondo: profundidad };
    case "oeste": return { x: 0, y: h.desde, ancho: profundidad, fondo: h.ancho };
    case "este": return { x: e.ancho - profundidad, y: h.desde, ancho: profundidad, fondo: h.ancho };
  }
}

/** Errores en los datos de la estancia que impiden diseñar sobre ella. */
export function problemasEstancia(e: Estancia): string[] {
  const p: string[] = [];
  for (const [lado, valor] of [["ancho", e.ancho], ["largo", e.largo]] as const) {
    if (!(valor >= LADO_MIN && valor <= LADO_MAX)) p.push(`El ${lado} debe estar entre ${LADO_MIN} y ${LADO_MAX} cm.`);
  }
  e.huecos.forEach((h, i) => {
    if (!(h.ancho > 0) || !(h.desde >= 0) || h.desde + h.ancho > longitudPared(e, h.pared) + TOLERANCIA) {
      p.push(`El hueco ${i + 1} (${h.tipo}, pared ${h.pared}) se sale de su pared.`);
    }
  });
  return p;
}

/** Problemas de espacio de una distribución, comprobados sin intervención de la IA. */
export function problemasDistribucion(e: Estancia, elementos: Elemento[]): string[] {
  const p: string[] = [];
  const etiqueta = (i: number) => `${i + 1}. ${elementos[i]!.nombre}`;

  elementos.forEach((a, i) => {
    if (!(a.ancho > 0 && a.fondo > 0)) p.push(`«${etiqueta(i)}» no tiene medidas válidas.`);
    else if (
      a.x < -TOLERANCIA || a.y < -TOLERANCIA ||
      a.x + a.ancho > e.ancho + TOLERANCIA || a.y + a.fondo > e.largo + TOLERANCIA
    ) p.push(`«${etiqueta(i)}» se sale de la estancia.`);

    if (a.colocacion !== "suelo") return;

    elementos.slice(i + 1).forEach((b, k) => {
      if (b.colocacion !== "suelo" || !seSolapan(a, b)) return;
      const sillaBajoMesa =
        (a.categoria === "silla" && b.categoria === "mesa") || (a.categoria === "mesa" && b.categoria === "silla");
      if (!sillaBajoMesa) p.push(`«${etiqueta(i)}» y «${etiqueta(i + 1 + k)}» se solapan.`);
    });

    for (const h of e.huecos) {
      if (h.tipo === "ventana") continue;
      if (seSolapan(a, franjaHueco(e, h, Math.min(h.ancho, PASO_MAXIMO)))) {
        p.push(`«${etiqueta(i)}» bloquea la ${h.tipo === "paso" ? "zona de paso" : h.tipo} de la pared ${h.pared}.`);
      }
    }
  });
  return p;
}

export const presupuesto = (elementos: Elemento[]) => ({
  min: elementos.reduce((s, e) => s + e.precioMin, 0),
  max: elementos.reduce((s, e) => s + e.precioMax, 0),
});
