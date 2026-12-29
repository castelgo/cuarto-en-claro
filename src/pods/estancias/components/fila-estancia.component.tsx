import { resumir, type Encargo } from "@/common-app/encargos";
import type { Estancia } from "@/common-app/estancias";
import type { Falta } from "../estancias.vm";
import "./fila-estancia.styles.css";

const FALTA: Record<Falta["dato"], string> = {
  nombre: "Ponle un nombre para poder diseñarla.",
  superficie: "Indica su superficie para poder diseñarla.",
};

export function FilaEstancia({ estancia, numero, proporcion, tamano, encargo, activa, falta, onActivar, onEditar, onQuitar, onDisenar }: {
  estancia: Estancia;
  numero: number;
  /** Superficie respecto a la mayor, de 0 a 1. */
  proporcion: number;
  tamano: string | null;
  encargo?: Encargo;
  activa: boolean;
  falta: Falta["dato"] | null;
  onActivar: () => void;
  onEditar: (cambios: Partial<Estancia>) => void;
  onQuitar: () => void;
  onDisenar: () => void;
}) {
  const { id, nombre, rotulo, superficie } = estancia;
  return (
    <li data-id={id} className={activa ? "activa" : undefined} onFocus={onActivar} onMouseMove={onActivar}>
      <span className="numero" aria-hidden="true">{numero}</span>
      <input
        className="nombre" aria-label={`Nombre de la estancia ${numero}`} placeholder="Nombre"
        value={nombre} onChange={(v) => onEditar({ nombre: v.target.value })}
      />
      <span className="medida">
        <input
          className="superficie" type="number" min={0} step={0.01} aria-label={`Superficie en m² de la estancia ${numero}`} placeholder="0"
          value={superficie ?? ""}
          onChange={(v) => onEditar({ superficie: v.target.value === "" ? null : Math.max(0, Number(v.target.value)) })}
        />
        <span aria-hidden="true">m²</span>
      </span>
      <button type="button" className="quitar" title="Quitar" aria-label={`Quitar ${nombre || `estancia ${numero}`}`} onClick={onQuitar}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
      </button>
      <div className="detalles">
        {rotulo && rotulo !== nombre && <small>En el plano: {rotulo}</small>}
        {tamano && <small className="tamano-lista">{tamano}</small>}
        {encargo && <small className="resumen">{resumir(encargo)}</small>}
      </div>
      <button type="button" className="disenar" aria-label={`Diseñar ${nombre || `estancia ${numero}`}`} onClick={onDisenar}>Diseñar</button>
      {falta && <p className="aviso" role="alert">{FALTA[falta]}</p>}
      <span className="barra" aria-hidden="true"><span style={{ width: `${proporcion * 100}%` }} /></span>
    </li>
  );
}
