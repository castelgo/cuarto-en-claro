import type { Encargo } from "@/common-app/encargos";
import type { Medidas } from "@/common-app/medidas";
import type { Plano } from "@/common-app/planos";

/** Todo menos la imagen, que solo cambia con el plano y se guarda aparte. */
export interface Datos {
  version: number;
  /** Identifica el plano leído, para no mezclar datos de uno con la imagen de otro. */
  lectura: number;
  cuando: number;
  plano: Omit<Plano, "imagen">;
  encargos: Record<number, Encargo>;
  medidas: Record<number, Medidas>;
  /** El usuario ha cambiado algo: hay que preguntar antes de sustituirlo. */
  tocado: boolean;
}

export interface Trabajo { imagen: string; datos: Datos }
export const VERSION = 1;
