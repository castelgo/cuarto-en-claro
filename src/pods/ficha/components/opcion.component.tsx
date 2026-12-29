import "./opcion.styles.css";

export function Opcion({ tipo, grupo = "estilo", nombre, descripcion, elegida, onCambio }: {
  tipo: "checkbox" | "radio";
  /** Nombre común de las opciones de tipo «radio» entre las que se elige. */
  grupo?: string;
  nombre: string;
  descripcion?: string;
  elegida: boolean;
  onCambio: () => void;
}) {
  return (
    <label className="opcion">
      <input type={tipo} name={tipo === "radio" ? grupo : undefined} checked={elegida} onChange={onCambio} />
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
      <span>{nombre}{descripcion && <small>{descripcion}</small>}</span>
    </label>
  );
}
