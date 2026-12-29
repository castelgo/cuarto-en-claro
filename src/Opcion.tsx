export function Opcion({ tipo, nombre, descripcion, elegida, onCambio }: {
  tipo: "checkbox" | "radio";
  nombre: string;
  descripcion?: string;
  elegida: boolean;
  onCambio: () => void;
}) {
  return (
    <label className="opcion">
      <input type={tipo} name={tipo === "radio" ? "estilo" : undefined} checked={elegida} onChange={onCambio} />
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
      <span>{nombre}{descripcion && <small>{descripcion}</small>}</span>
    </label>
  );
}
