import { useCallback, useEffect, useRef, useState } from "react";

const ABRIR = 100;
const CERRAR = 200; // da tiempo a pasar de la etiqueta al popup

const zona = (id: number | null) => (id === null ? null : document.querySelector<HTMLElement>(`.estancia[data-id="${id}"]`));
const confirmando = () => document.querySelector("dialog[open]") !== null;
const escribiendo = (id: number | null) => {
  const e = document.activeElement;
  return e instanceof HTMLInputElement && !!zona(id)?.contains(e);
};

/** Qué popup está abierto, uno como máximo. Se cierra al salir con el ratón, con Escape y al pulsar fuera. */
export function usePopup() {
  const [abierto, setAbierto] = useState<number | null>(null);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const callado = useRef(false); // el foco vuelve a la etiqueta sin abrir de nuevo su popup

  const abrir = useCallback((id: number | null) => {
    clearTimeout(espera.current);
    setAbierto(id);
  }, []);

  useEffect(() => () => clearTimeout(espera.current), []);
  useEffect(() => {
    if (abierto === null) return;
    const handlePulsar = (e: PointerEvent) => {
      if (e.target instanceof Element && !zona(abierto)?.contains(e.target) && !e.target.closest("dialog")) abrir(null);
    };
    const handleTecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || confirmando()) return;
      const z = zona(abierto);
      if (z?.contains(document.activeElement)) {
        callado.current = true;
        z.querySelector<HTMLElement>(".etiqueta")?.focus();
        callado.current = false;
      }
      abrir(null);
    };
    document.addEventListener("pointerdown", handlePulsar);
    document.addEventListener("keydown", handleTecla);
    return () => {
      document.removeEventListener("pointerdown", handlePulsar);
      document.removeEventListener("keydown", handleTecla);
    };
  }, [abierto, abrir]);

  return {
    abierto,
    abrir,
    /** El ratón entra en la etiqueta o en el popup. */
    entrar: (id: number) => {
      clearTimeout(espera.current);
      if (id !== abierto) espera.current = setTimeout(() => { if (!escribiendo(abierto) && !confirmando()) setAbierto(id); }, ABRIR);
    },
    /** El ratón sale: se queda abierto si se está escribiendo o confirmando algo. */
    salir: () => {
      clearTimeout(espera.current);
      espera.current = setTimeout(() => { if (!escribiendo(abierto) && !confirmando()) setAbierto(null); }, CERRAR);
    },
    /** El foco llega a la etiqueta. */
    enfocar: (id: number) => { if (!callado.current) abrir(id); },
    /** El foco pasa a otro elemento. */
    desenfocar: (id: number, destino: EventTarget | null) => {
      if (destino instanceof Element && !zona(id)?.contains(destino) && !destino.closest("dialog")) setAbierto((a) => (a === id ? null : a));
    },
  };
}
