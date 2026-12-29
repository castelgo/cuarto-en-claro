/** Fase en la que está el usuario. Va en el historial; «lectura» descarta las fichas de planos anteriores. */
export type Paso = { fase: "inicio" | "estancias" } | { fase: "ficha"; id: number; lectura: number };

export const INICIO: Paso = { fase: "inicio" };
export const ESTANCIAS: Paso = { fase: "estancias" };
