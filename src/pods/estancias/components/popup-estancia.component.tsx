import { useEffect, useLayoutEffect, useRef } from "react";
import { resumir, type Encargo } from "@/common-app/encargos";
import type { Estancia } from "@/common-app/estancias";
import type { Falta } from "../estancias.vm";
import { situar } from "../popup.business";
import "./popup-estancia.styles.css";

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

/** Datos de una estancia, para verlos y corregirlos. Se coloca junto a la etiqueta que lo precede. */
export function PopupEstancia({ idDatos, estancia, tamano, encargo, falta, onEditar, onQuitar, onDisenar }: DatosEstancia & { idDatos: string }) {
  const { nombre, rotulo, superficie } = estancia;
  const popup = useRef<HTMLDivElement>(null);

  function colocar() {
    const p = popup.current!;
    const origen = p.parentElement!.getBoundingClientRect();
    const e = p.parentElement!.querySelector(".etiqueta")!.getBoundingClientRect();
    const { x, y } = situar(
      { x: e.x, y: e.y, ancho: e.width, alto: e.height }, { ancho: p.offsetWidth, alto: p.offsetHeight },
      { ancho: document.documentElement.clientWidth, alto: window.innerHeight },
    );
    p.style.left = `${x - origen.x}px`;
    p.style.top = `${y - origen.y}px`;
  }

  // Una estancia recién añadida puede quedar fuera de la vista.
  useLayoutEffect(() => {
    const etiqueta = popup.current!.parentElement!.querySelector(".etiqueta")!;
    const { top, bottom } = etiqueta.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) etiqueta.scrollIntoView({ block: "center" });
  }, []);
  useLayoutEffect(colocar);
  useEffect(() => {
    window.addEventListener("resize", colocar);
    return () => window.removeEventListener("resize", colocar);
  }, []);

  return (
    <div ref={popup} className="popup" role="group" aria-label={`Datos de ${nombre || "la estancia sin nombre"}`}>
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
      <div className="acciones-popup">
        <button type="button" className="boton" onClick={onDisenar}>Diseñar</button>
        <button type="button" className="boton claro" onClick={onQuitar}>Quitar</button>
      </div>
    </div>
  );
}
