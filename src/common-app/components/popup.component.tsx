import type { ReactNode, RefObject } from "react";
import { Popover } from "@base-ui/react/popover";
import "./popup.styles.css";

/** Por qué se cierra: solo con Escape tiene sentido devolver el foco a su origen. */
export type MotivoCierre = "escape" | "fuera";

/**
 * Ventana pequeña junto a un elemento, sin bloquear la página. Se coloca sola dentro de la ventana y se cierra con Escape
 * o al pulsar fuera. Cuándo se abre lo decide quien la usa: se muestra mientras está montada.
 */
export function Popup({ ancla, dentroDe, nombre, onCerrar, children }: {
  /** Elemento junto al que se coloca. Pulsarlo no cuenta como pulsar fuera. */
  ancla: RefObject<HTMLElement | null>;
  /** Dónde se inserta. Justo detrás del ancla, el tabulador pasa de una a otra. */
  dentroDe: RefObject<HTMLElement | null>;
  /** Nombre para los lectores de pantalla. */
  nombre: string;
  onCerrar: (motivo: MotivoCierre) => void;
  children: ReactNode;
}) {
  function handleCambio(abierto: boolean, { reason, event, cancel }: Popover.Root.ChangeEventDetails) {
    if (abierto) return;
    const destino = event.target instanceof Element ? event.target : null;
    // Un modal abierto desde el popup tampoco es «fuera».
    if (ancla.current?.contains(destino) || destino?.closest(".modal") || (reason === "escape-key" && document.querySelector(".modal"))) return cancel();
    if (reason === "escape-key") onCerrar("escape");
    else if (reason === "outside-press") onCerrar("fuera");
    else cancel();
  }

  return (
    <Popover.Root open onOpenChange={handleCambio}>
      <Popover.Portal container={dentroDe}>
        <Popover.Positioner className="popup-posicion" anchor={ancla} sideOffset={6} collisionPadding={20} collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }}>
          <Popover.Popup className="popup" aria-label={nombre} initialFocus={false} finalFocus={false}>{children}</Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
