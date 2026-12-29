import type { DragEvent } from "react";
import { useTrabajo } from "@/core/trabajo";

/** Permite soltar el archivo en cualquier punto de la página. */
export function useSoltarPlano() {
  const { elegir } = useTrabajo();
  return {
    onDragOver: (e: DragEvent) => e.preventDefault(),
    onDrop: (e: DragEvent) => { e.preventDefault(); void elegir(e.dataTransfer.files[0]); },
  };
}
