import type { Rect } from "@/common-app/medidas";

/**
 * Cómo abre una puerta: en qué extremo del vano están las bisagras y a qué lado del muro queda la hoja.
 * «inicio» y «antes» son la izquierda o arriba en el plano; «fin» y «despues», la derecha o abajo.
 */
export type Abatible = `${"inicio" | "fin"}-${"antes" | "despues"}`;
export type Apertura = Abatible | "corredera";
export const ABATIBLES: Abatible[] = ["inicio-antes", "fin-antes", "inicio-despues", "fin-despues"];

/** Puerta o ventana del plano. Es la misma para las dos estancias que une. */
export interface Hueco {
  id: number;
  tipo: "puerta" | "ventana";
  /** El vano: su ancho a lo largo del muro y el grosor de este. */
  rect: Rect;
  /** El muro va de izquierda a derecha en el plano. */
  horizontal: boolean;
  /** Solo en puertas; nulo si el dibujo no lo muestra. */
  apertura: Apertura | null;
  quitado?: boolean;
  /** El usuario lo ha cambiado: se respeta al repetir el análisis. */
  corregido?: boolean;
}
