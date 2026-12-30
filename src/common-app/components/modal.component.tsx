import type { DragEvent, ReactNode, RefObject } from "react";
import { Dialog } from "@base-ui/react/dialog";
import "./modal.styles.css";

const noSoltar = (e: DragEvent) => e.preventDefault(); // si no, el navegador abriría el archivo

/** Ventana que bloquea la página hasta que se responde. Se cierra con Escape o al pulsar fuera; se muestra mientras está montada. */
export function Modal({ titulo, texto, urgente = false, focoInicial, onCerrar, children }: {
  titulo: string;
  texto?: string;
  /** Interrumpe para algo importante: los lectores de pantalla lo anuncian como alerta. */
  urgente?: boolean;
  focoInicial?: RefObject<HTMLElement | null>;
  onCerrar: () => void;
  /** Contenido y acciones. Las acciones van en un «.modal-acciones». */
  children: ReactNode;
}) {
  return (
    <Dialog.Root open onOpenChange={(abierto) => { if (!abierto) onCerrar(); }}>
      <Dialog.Portal>
        <div className="modal" onDragOver={noSoltar} onDrop={noSoltar}>
          <Dialog.Backdrop className="modal-fondo" />
          <Dialog.Popup className="modal-ventana" role={urgente ? "alertdialog" : "dialog"} initialFocus={focoInicial}>
            <Dialog.Title>{titulo}</Dialog.Title>
            {texto && <Dialog.Description>{texto}</Dialog.Description>}
            {children}
          </Dialog.Popup>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
