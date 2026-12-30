/** Rectángulo en las coordenadas del plano. */
export interface Rect { x: number; y: number; ancho: number; alto: number }

export type Lado = "arriba" | "derecha" | "abajo" | "izquierda";

export type Esquina = `${"arriba" | "abajo"}-${"izquierda" | "derecha"}`;

/** Los lados del rectángulo y, por cada esquina que falta, su pared horizontal y su pared vertical. */
export type Pared = Lado | `${Esquina}-${"h" | "v"}`;

/** Esquina que le falta al rectángulo y qué parte de su ancho y de su alto ocupa, de 0 a 1. */
export interface Recorte { esquina: Esquina; ancho: number; alto: number }

/** «recortada»: le falta alguna esquina grande. «otra»: ocupa menos que el rectángulo, pero no se sabe dónde. */
export type Forma = "rectangulo" | "recortada" | "otra";

/** «centro» va de 0 a 1 a lo largo de la pared, desde la izquierda o desde arriba. «ancho», en metros. */
export interface Hueco { id: number; tipo: "puerta" | "ventana"; pared: Pared; centro: number; ancho: number }

/** En metros. «ancho» es el lado horizontal en el plano y «largo», el vertical. */
export interface Tamano { ancho: number; largo: number; recortes?: Recorte[] }

/**
 * «recorte»: la esquina que falta según las cotas, los muros y los m². «macizos»: los rincones que ocupa un pilar o un bloque.
 * «ampliada»: las cotas no bastaban para conocer la forma y se ha completado con los muros. «deMuros»: no tenía cotas.
 */
export interface Acotada { rect: Rect; tamano: Tamano; recorte?: Recorte; macizos?: Recorte[]; ampliada?: boolean; deMuros?: boolean }

export interface Medidas {
  rect: Rect | null;
  /** Ocupa menos que el rectángulo, pero no se sabe dónde ni cuánto. */
  irregular: boolean;
  /** Esquinas que faltan, una por rincón como máximo y sin pisarse. */
  recortes: Recorte[];
  /** Lo que ha escrito el usuario, en metros. Tiene prioridad sobre lo calculado. */
  escritas: { ancho: number | null; largo: number | null; entrantes?: Partial<Record<Esquina, { ancho: number; largo: number }>> } | null;
  huecos: Hueco[];
  /** Lo que dicen las cotas del plano, si las tiene, y si es lo que se está usando. */
  cotas: Acotada | null;
  usaCotas: boolean;
}

/** Metros por unidad del plano. La de las cotas es fiable; la otra se deduce de las estancias marcadas. */
export interface Escala { valor: number; deCotas: boolean }

export const SIN_MEDIDAS: Medidas = { rect: null, irregular: false, recortes: [], escritas: null, huecos: [], cotas: null, usaCotas: false };
export const ESQUINAS: Esquina[] = ["arriba-izquierda", "arriba-derecha", "abajo-izquierda", "abajo-derecha"];

/** Diferencia de superficie que se admite, en partes de la unidad. */
export const MARGEN_SUPERFICIE = 0.05;
/** Parte del rectángulo a partir de la cual una esquina que falta cambia la forma; por debajo es un pilar. */
export const ESQUINA_GRANDE = 0.05;
