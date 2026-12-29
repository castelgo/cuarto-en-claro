import type { MouseEvent } from "react";
import "./ruta.styles.css";

/** Fases por las que ha pasado el usuario; la última es la actual. */
export function Ruta({ pasos }: { pasos: { nombre: string; onIr?: () => void }[] }) {
  const handleClick = (onIr: () => void) => (e: MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return; // abrir en otra pestaña
    e.preventDefault();
    onIr();
  };
  return (
    <nav className="ruta" aria-label="Fases">
      <ol>
        {pasos.map(({ nombre, onIr }) => (
          <li key={nombre}>
            {onIr ? <a href="/" onClick={handleClick(onIr)}>{nombre}</a> : <span aria-current="page" title={nombre}>{nombre}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
