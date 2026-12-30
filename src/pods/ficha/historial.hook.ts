import { useEffect, useState } from "react";
import { anotar, deshacer, HISTORIAL_VACIO, rehacer, type Gesto, type Medidas } from "@/common-app/medidas";

/** Donde Ctrl+Z es del navegador o de lo que esté abierto encima. */
const AJENO = "input:not([type=checkbox], [type=radio]), textarea, [role$=dialog]";

/** Deshacer y rehacer cambios de medidas, solo mientras está activo. */
export function useHistorial(medidas: Medidas, onMedidas: (m: Medidas) => void, activo: boolean) {
  const [historial, setHistorial] = useState(HISTORIAL_VACIO);

  const cambiar = (nuevas: Medidas, gesto?: Gesto) => {
    if (activo) {
      const hora = Date.now();
      setHistorial((h) => anotar(h, medidas, nuevas, hora, gesto));
    }
    onMedidas(nuevas);
  };
  const volver = (paso: typeof deshacer) => {
    const vuelta = paso(historial, medidas);
    if (!vuelta) return;
    setHistorial(vuelta.historial);
    onMedidas(vuelta.medidas);
  };

  useEffect(() => {
    if (!activo) return;
    const handleTecla = (e: KeyboardEvent) => {
      const tecla = e.key.toLowerCase();
      if (!(e.ctrlKey || e.metaKey) || e.altKey || (tecla !== "z" && tecla !== "y")) return;
      if (e.target instanceof Element && e.target.closest(AJENO)) return;
      e.preventDefault();
      volver(tecla === "y" || e.shiftKey ? rehacer : deshacer);
    };
    window.addEventListener("keydown", handleTecla);
    return () => window.removeEventListener("keydown", handleTecla);
  });

  return {
    cambiar,
    olvidar: () => setHistorial(HISTORIAL_VACIO),
    deshacer: historial.pasados.length ? () => volver(deshacer) : null,
    rehacer: historial.futuros.length ? () => volver(rehacer) : null,
  };
}
