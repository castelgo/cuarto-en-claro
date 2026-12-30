import { resumir, type Encargo } from "@/common-app/encargos";
import type { Estancia } from "@/common-app/estancias";
import type { Falta } from "../estancias.vm";
import "./formulario-estancia.styles.css";

const FALTA: Record<Falta["dato"], string> = {
  nombre: "Ponle un nombre para poder diseñarla.",
  superficie: "Indica su superficie para poder diseñarla.",
};

export interface DatosEstancia {
  estancia: Estancia;
  tamano: string | null;
  encargo?: Encargo;
  falta: Falta["dato"] | null;
  onEditar: (cambios: Partial<Estancia>) => void;
  onQuitar: () => void;
  onDisenar: () => void;
}

/** Contenido del popup: los datos de una estancia, para verlos y corregirlos. */
export function FormularioEstancia({ idDatos, estancia, tamano, encargo, falta, onEditar, onQuitar, onDisenar }: DatosEstancia & { idDatos: string }) {
  const { nombre, rotulo, superficie } = estancia;

  return (
    <>
      <input className="nombre" aria-label="Nombre" placeholder="Nombre" value={nombre} onChange={(v) => onEditar({ nombre: v.target.value })} />
      <span className="cifra">
        <input
          className="superficie" type="number" min={0} step={0.01} aria-label="Superficie en m²" placeholder="0" value={superficie ?? ""}
          onChange={(v) => onEditar({ superficie: v.target.value === "" ? null : Math.max(0, Number(v.target.value)) })}
        />
        <span aria-hidden="true">m²</span>
      </span>
      <div id={idDatos}>
        {tamano && <p className="dimensiones">{tamano}</p>}
        {rotulo && rotulo !== nombre && <small>En el plano: {rotulo}</small>}
        {encargo && <small className="resumen">{resumir(encargo)}</small>}
      </div>
      {falta && <p className="aviso" role="alert">{FALTA[falta]}</p>}
      <div className="acciones-estancia">
        <button type="button" className="boton" onClick={onDisenar}>Diseñar</button>
        <button type="button" className="boton claro" onClick={onQuitar}>Quitar</button>
      </div>
    </>
  );
}
