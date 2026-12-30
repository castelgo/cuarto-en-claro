import { useEffect, useRef, useState } from "react";
import type { MotivoCierre } from "@/common-app/components";

const ABRIR = 100;
const CERRAR = 200; // da tiempo a pasar de la etiqueta al popup

const zona = (id: number | null) => (id === null ? null : document.querySelector<HTMLElement>(`.estancia[data-id="${id}"]`));
const confirmando = () => document.querySelector(".modal") !== null;
const escribiendo = (id: number | null) => {
  const e = document.activeElement;
  return e instanceof HTMLInputElement && !!zona(id)?.contains(e);
};

/** Qué popup está abierto, uno como máximo. Aquí solo se decide cuándo se abre y se cierra; lo demás es de «Popup». */
export function usePopup() {
  const [abierto, setAbierto] = useState<number | null>(null);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  const callado = useRef(false); // el foco vuelve a la etiqueta sin abrir de nuevo su popup

  const abrir = (id: number | null) => {
    clearTimeout(espera.current);
    setAbierto(id);
  };

  useEffect(() => () => clearTimeout(espera.current), []);

  return {
    abierto,
    abrir,
    cerrar: (motivo: MotivoCierre, etiqueta: HTMLElement | null) => {
      if (motivo === "escape" && zona(abierto)?.contains(document.activeElement)) {
        callado.current = true;
        etiqueta?.focus();
        callado.current = false;
      }
      abrir(null);
    },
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
      if (destino instanceof Element && !zona(id)?.contains(destino) && !destino.closest(".modal")) setAbierto((a) => (a === id ? null : a));
    },
  };
}
