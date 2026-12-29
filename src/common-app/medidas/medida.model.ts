/** Rectángulo en las coordenadas del plano. */
export interface Rect { x: number; y: number; ancho: number; alto: number }

export type Lado = "arriba" | "derecha" | "abajo" | "izquierda";

/** Los lados del rectángulo y, si la estancia tiene forma de L, las dos paredes del entrante. */
export type Pared = Lado | "entrante-h" | "entrante-v";

export type Esquina = `${"arriba" | "abajo"}-${"izquierda" | "derecha"}`;

/** Entrante de una estancia en L: la esquina que falta y qué parte del ancho y del alto ocupa, de 0 a 1. */
export interface Recorte { esquina: Esquina; ancho: number; alto: number }

export type Forma = "rectangulo" | "l" | "otra";

/** «centro» va de 0 a 1 a lo largo de la pared, desde la izquierda o desde arriba. «ancho», en metros. */
export interface Hueco { id: number; tipo: "puerta" | "ventana"; pared: Pared; centro: number; ancho: number }

/** En metros. «ancho» es el lado horizontal en el plano y «largo», el vertical. */
export interface Tamano { ancho: number; largo: number; recorte?: Recorte | null }

/** «ampliada»: las cotas no bastaban para conocer la forma y se ha completado con los muros. «deMuros»: no tenía cotas. */
export interface Acotada { rect: Rect; tamano: Tamano; recorte?: Recorte; ampliada?: boolean; deMuros?: boolean }

export interface Medidas {
  rect: Rect | null;
  /** Ni rectángulo ni L: ocupa menos que el rectángulo, pero no se sabe cuánto. */
  irregular: boolean;
  /** Falta en los trabajos guardados antes de existir. */
  recorte?: Recorte | null;
  /** Lo que ha escrito el usuario, en metros. Tiene prioridad sobre lo calculado. */
  escritas: { ancho: number | null; largo: number | null; entrante?: { ancho: number; largo: number } } | null;
  huecos: Hueco[];
  /** Lo que dicen las cotas del plano, si las tiene, y si es lo que se está usando. */
  cotas: Acotada | null;
  usaCotas: boolean;
}

/** Metros por unidad del plano. La de las cotas es fiable; la otra se deduce de las estancias marcadas. */
export interface Escala { valor: number; deCotas: boolean }

export const SIN_MEDIDAS: Medidas = { rect: null, irregular: false, recorte: null, escritas: null, huecos: [], cotas: null, usaCotas: false };
export const ESQUINAS: Esquina[] = ["arriba-izquierda", "arriba-derecha", "abajo-izquierda", "abajo-derecha"];

/** Diferencia de superficie que se admite, en partes de la unidad. */
export const MARGEN_SUPERFICIE = 0.05;
