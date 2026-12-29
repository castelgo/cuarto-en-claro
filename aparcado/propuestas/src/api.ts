import type { Estado, Estancia, PeticionPlano, Propuesta } from "../shared/schema";

async function pedir<T>(ruta: string, cuerpo?: unknown, signal?: AbortSignal): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`/api${ruta}`, cuerpo === undefined ? { signal } : {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo), signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("No se puede conectar con la aplicación. Comprueba que sigue abierta en la terminal.");
  }
  const datos = await r.json().catch(() => null);
  if (!r.ok || !datos) throw new Error(datos?.error ?? "La aplicación ha dado una respuesta inesperada.");
  return datos as T;
}

export const api = {
  estado: () => pedir<Estado>("/estado"),
  plano: (p: PeticionPlano, s: AbortSignal) => pedir<{ estancias: Estancia[] }>("/plano", p, s),
  propuestas: (estancia: Estancia, preferencias: string, s: AbortSignal) =>
    pedir<{ propuestas: Propuesta[] }>("/propuestas", { estancia, preferencias }, s),
  ajuste: (estancia: Estancia, propuesta: Propuesta, peticion: string, s: AbortSignal) =>
    pedir<{ propuesta: Propuesta }>("/ajuste", { estancia, propuesta, peticion }, s),
};
