import "./opcion.styles.css";

export function Opcion({ tipo, grupo = "estilo", nombre, descripcion, elegida, onCambio, onSenalar }: {
  tipo: "checkbox" | "radio";
  /** Nombre común de las opciones de tipo «radio» entre las que se elige. */
  grupo?: string;
  nombre: string;
  /** Para lectores de pantalla; a la vista la muestra quien la usa. */
  descripcion?: string;
  elegida: boolean;
  onCambio: () => void;
  onSenalar?: (v: boolean) => void;
}) {
  return (
    <label className="opcion" onMouseEnter={() => onSenalar?.(true)} onMouseLeave={() => onSenalar?.(false)}>
      <input type={tipo} name={tipo === "radio" ? grupo : undefined} aria-description={descripcion} checked={elegida} onChange={onCambio} />
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
      <span>{nombre}</span>
    </label>
  );
}
