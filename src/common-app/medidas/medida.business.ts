import type { Estancia } from "@/common-app/estancias";
import { MARGEN_SUPERFICIE, SIN_MEDIDAS, type Acotada, type Escala, type Forma, type Medidas, type Recorte, type Rect, type Tamano } from "./medida.model";

const MARGEN_ESCALA = 0.04;
const dosDecimales = (n: number) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatoTamano = (t: Tamano) => `${dosDecimales(t.ancho)} × ${dosDecimales(t.largo)} m${t.recorte ? ", en L" : ""}`;

/** Parte del rectángulo que ocupa la estancia. */
const ocupado = (r: Recorte | null | undefined) => (r ? 1 - r.ancho * r.alto : 1);

export const superficieDe = (t: Tamano) => t.ancho * t.largo * ocupado(t.recorte);
export const formaDe = (m: Medidas): Forma => (m.recorte ? "l" : m.irregular ? "otra" : "rectangulo");

/** Metros por unidad del plano, si la forma marcada contiene justo esa superficie. */
const escala = (r: Rect, superficie: number, recorte?: Recorte | null) => Math.sqrt(superficie / (r.ancho * r.alto * ocupado(recorte)));

/** Medidas de partida de una estancia acotada. Si las cotas dan más m² de los que tiene, no es un rectángulo: será una L si se ha podido deducir. */
export const conCotas = (cotas: Acotada, superficie: number | null): Medidas => ({
  ...SIN_MEDIDAS, cotas, usaCotas: true, rect: cotas.rect, recorte: cotas.recorte ?? null,
  irregular: !cotas.recorte && !!superficie && (cotas.tamano.ancho * cotas.tamano.largo) / superficie > 1 + MARGEN_SUPERFICIE,
});

/** Escala del plano: la de las cotas o la de las demás estancias rectangulares. La mediana aguanta una mal marcada. */
export function escalaDeReferencia(
  { estancias, escalaCotas }: { estancias: Estancia[]; escalaCotas: number | null }, medidas: Record<number, Medidas>, excepto?: number,
): Escala | null {
  if (escalaCotas) return { valor: escalaCotas, deCotas: true };
  const escalas = estancias
    .flatMap((e) => {
      const m = medidas[e.id];
      return e.id !== excepto && m?.rect && formaDe(m) === "rectangulo" && e.superficie ? [escala(m.rect, e.superficie)] : [];
    })
    .sort((a, b) => a - b);
  const mitad = Math.floor(escalas.length / 2);
  if (!escalas.length) return null;
  return { valor: escalas.length % 2 ? escalas[mitad]! : (escalas[mitad - 1]! + escalas[mitad]!) / 2, deCotas: false };
}

/**
 * Escala aproximada sin nada marcado, para encuadrar pero no para medir: compara lo que ocupan los rótulos
 * con la superficie total. Añade media estancia por lado, porque los rótulos quedan dentro, y un 30 % de muros y huecos.
 */
export function estimarEscala(estancias: Estancia[]): number | null {
  const todas = estancias.filter((e) => e.posicion && e.superficie);
  // Una cifra mal leída, como «890» por «8.90», falsearía el total.
  const mediana = todas.map((e) => e.superficie!).sort((a, b) => a - b)[Math.floor(todas.length / 2)] ?? 0;
  const l = todas.filter((e) => e.superficie! < 8 * mediana);
  if (l.length < 3) return null;
  const lado = (eje: "x" | "y") => Math.max(...l.map((e) => e.posicion![eje])) - Math.min(...l.map((e) => e.posicion![eje]));
  const [w, h] = [lado("x"), lado("y")];
  const total = l.reduce((s, e) => s + e.superficie!, 0);
  const borde = Math.sqrt(total / l.length);
  // (w·s + borde)·(h·s + borde) = 1,3·total
  const [a, b, c] = [w * h, (w + h) * borde, borde ** 2 - 1.3 * total];
  if (!b) return null;
  return a ? (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a) : -c / b;
}

export function medir({ superficie }: Estancia, m: Medidas, referencia: Escala | null): Tamano | null {
  const { recorte } = m;
  if (m.escritas) {
    const { ancho, largo } = m.escritas;
    return ancho && largo ? { ancho, largo, recorte } : null;
  }
  if (m.usaCotas && m.cotas) return { ...m.cotas.tamano, recorte };
  if (!m.rect) return null;
  const e = referencia && (m.irregular || referencia.deCotas) ? referencia.valor : superficie ? escala(m.rect, superficie, recorte) : null;
  if (!e) return null;
  return { ancho: m.rect.ancho * e, largo: m.rect.alto * e, recorte };
}

/** «escala»: no encaja con las demás. «corta»: irregular sin otra con la que comparar. «superficie»: lo escrito no da los m². «parcial»: las cotas no llegan a los m². */
export function avisoDeMedidas(e: Estancia, m: Medidas, referencia: Escala | null): "escala" | "corta" | "superficie" | "parcial" | null {
  if (!e.superficie) return null;
  if (m.escritas) {
    const t = medir(e, m, referencia);
    return t && !m.irregular && Math.abs(superficieDe(t) / e.superficie - 1) > MARGEN_SUPERFICIE ? "superficie" : null;
  }
  if (!m.rect) return null;
  if (m.usaCotas && m.cotas && (m.cotas.tamano.ancho * m.cotas.tamano.largo) / e.superficie < 1 - MARGEN_SUPERFICIE) return "parcial";
  if (m.irregular) return referencia ? null : "corta";
  return referencia && Math.abs(escala(m.rect, e.superficie, m.recorte) / referencia.valor - 1) > MARGEN_ESCALA ? "escala" : null;
}
