import { useRef } from "react";
import { Modal } from "./modal.component";

export interface Pregunta {
  titulo: string;
  texto: string;
  /** Nombre del botón que sigue adelante: lo que va a pasar, no «Aceptar». */
  accion: string;
}

/** Pide confirmar algo que no se puede deshacer. Cancelar es lo primero y lo que hacen Escape y pulsar fuera. */
export function Confirmacion({ titulo, texto, accion, onResponder }: Pregunta & { onResponder: (si: boolean) => void }) {
  const cancelar = useRef<HTMLButtonElement>(null);
  return (
    <Modal urgente titulo={titulo} texto={texto} focoInicial={cancelar} onCerrar={() => onResponder(false)}>
      <div className="modal-acciones">
        <button ref={cancelar} type="button" className="boton claro" onClick={() => onResponder(false)}>Cancelar</button>
        <button type="button" className="boton" onClick={() => onResponder(true)}>{accion}</button>
      </div>
    </Modal>
  );
}
