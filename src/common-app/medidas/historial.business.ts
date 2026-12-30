import type { Medidas } from "./medida.model";

/** Los cambios seguidos de un mismo gesto son un solo paso si entre ellos pasa menos de «plazo», en milisegundos. */
export interface Gesto { id: string; plazo: number }

/** Lo que hubo antes y, si se ha deshecho algo, lo que vino después; lo más cercano, al final. */
export interface Historial { pasados: Medidas[]; futuros: Medidas[]; ultimo: { id: string; hora: number } | null }

export const HISTORIAL_VACIO: Historial = { pasados: [], futuros: [], ultimo: null };
export const MAX_PASOS = 50;
/** Para lo que se repite, como pulsar una flecha o escribir un número. */
export const PLAZO_SEGUIDO = 1000;

/** Anota el paso de unas medidas a otras. Sin gesto, siempre es un paso nuevo. */
export function anotar(h: Historial, antes: Medidas, despues: Medidas, hora: number, gesto?: Gesto): Historial {
  if (JSON.stringify(antes) === JSON.stringify(despues)) return h;
  const ultimo = gesto ? { id: gesto.id, hora } : null;
  const sigue = !!gesto && h.ultimo?.id === gesto.id && hora - h.ultimo.hora < gesto.plazo;
  return { pasados: sigue ? h.pasados : [...h.pasados, antes].slice(-MAX_PASOS), futuros: [], ultimo };
}

export interface Vuelta { historial: Historial; medidas: Medidas }

export function deshacer({ pasados, futuros }: Historial, actuales: Medidas): Vuelta | null {
  const medidas = pasados.at(-1);
  return medidas ? { medidas, historial: { pasados: pasados.slice(0, -1), futuros: [...futuros, actuales], ultimo: null } } : null;
}

export function rehacer({ pasados, futuros }: Historial, actuales: Medidas): Vuelta | null {
  const medidas = futuros.at(-1);
  return medidas ? { medidas, historial: { pasados: [...pasados, actuales], futuros: futuros.slice(0, -1), ultimo: null } } : null;
}
