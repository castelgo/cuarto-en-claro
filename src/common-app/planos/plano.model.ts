import type { Deteccion } from "@/common-app/estancias";
import type { Acotada, Rect } from "@/common-app/medidas";

export interface Plano extends Deteccion {
  imagen: string;
  ancho: number;
  alto: number;
  ocr: boolean;
  /** Metros por unidad del plano según sus cotas, y medidas de las estancias acotadas por id. */
  escalaCotas: number | null;
  acotadas: Record<number, Acotada>;
  /** Muros y pilares del dibujo. Falta en los trabajos guardados antes de existir. */
  muros?: Rect[];
  /** Versión del análisis de los muros con la que se completó el plano. */
  analisis?: number;
}

export const FORMATOS = "application/pdf,image/jpeg,image/png,image/webp";

/** Al mejorar el análisis de los muros se aumenta, y los planos guardados se vuelven a completar. */
export const ANALISIS = 3;
