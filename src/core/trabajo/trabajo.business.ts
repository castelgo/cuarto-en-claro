import type { Estancia } from "@/common-app/estancias";
import { conCotas, conCotasNuevas, type Medidas } from "@/common-app/medidas";
import type { Plano } from "@/common-app/planos";

/** Las estancias acotadas en el plano empiezan ya medidas. */
export const medidasDeCotas = (estancias: Estancia[], acotadas: Plano["acotadas"]): Record<number, Medidas> =>
  Object.fromEntries(estancias.flatMap((e) => (acotadas[e.id] ? [[e.id, conCotas(acotadas[e.id]!, e.superficie)]] : [])));

/** Aplica un análisis más reciente del plano respetando lo que ha corregido el usuario. */
export const actualizarMedidas = (medidas: Record<number, Medidas>, estancias: Estancia[], acotadas: Plano["acotadas"]): Record<number, Medidas> => ({
  ...medidasDeCotas(estancias, acotadas),
  ...Object.fromEntries(Object.entries(medidas).map(([id, m]) => [id, conCotasNuevas(m, acotadas[Number(id)])])),
});
