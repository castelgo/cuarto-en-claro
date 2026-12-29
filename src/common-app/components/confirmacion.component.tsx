import { useEffect, useId, useRef, type DragEvent, type MouseEvent } from "react";
import "./confirmacion.styles.css";

export interface Pregunta {
  titulo: string;
  texto: string;
  /** Nombre del botón que sigue adelante: lo que va a pasar, no «Aceptar». */
  accion: string;
}

const noSoltar = (e: DragEvent) => e.preventDefault(); // si no, el navegador abriría el archivo

/** Modal que pide confirmar algo que no se puede deshacer. Cancelar es lo primero y lo que hacen Escape y pulsar fuera. */
export function Confirmacion({ titulo, texto, accion, onResponder }: Pregunta & { onResponder: (si: boolean) => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => { if (!dialogo.current?.open) dialogo.current?.showModal(); }, []);

  const handleFuera = (e: MouseEvent) => { if (e.target === e.currentTarget) dialogo.current?.close(); };

  return (
    <dialog
      ref={dialogo} className="confirmacion" aria-labelledby={`${id}-titulo`} aria-describedby={`${id}-texto`}
      onClose={(e) => onResponder(e.currentTarget.returnValue === "si")} onClick={handleFuera} onDragOver={noSoltar} onDrop={noSoltar}
    >
      <form method="dialog">
        <h2 id={`${id}-titulo`}>{titulo}</h2>
        <p id={`${id}-texto`}>{texto}</p>
        <div className="respuestas">
          <button className="boton claro" value="">Cancelar</button>
          <button className="boton" value="si">{accion}</button>
        </div>
      </form>
    </dialog>
  );
}
