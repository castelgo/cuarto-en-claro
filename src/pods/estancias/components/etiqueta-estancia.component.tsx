import { useId, useRef, type CSSProperties, type PointerEvent } from "react";
import { Popup } from "@/common-app/components";
import type { usePopup } from "../popup.hook";
import { FormularioEstancia, type DatosEstancia } from "./formulario-estancia.component";

/** Nombre de una estancia y, si está abierto, su popup. El clic va al diseño; con el dedo, el primer toque abre el popup y el segundo va al diseño. */
export function EtiquetaEstancia({ popup, style, ...datos }: DatosEstancia & { popup: ReturnType<typeof usePopup>; style?: CSSProperties }) {
  const { estancia: { id, nombre }, onDisenar } = datos;
  const abierto = popup.abierto === id;
  // La flecha va con la última palabra: si el nombre se parte, no lo ensancha ni se queda sola.
  const [, inicio, final] = /^(.*[\s-])?(.*)$/.exec(nombre.trim() || "Sin nombre")!;
  const idDatos = useId();
  const dedo = useRef(false);
  const zona = useRef<HTMLDivElement>(null);
  const etiqueta = useRef<HTMLButtonElement>(null);
  const conRaton = (f: () => void) => (e: PointerEvent) => { if (e.pointerType !== "touch") f(); };

  function handleClick() {
    if (dedo.current && !abierto) popup.abrir(id);
    else onDisenar();
    dedo.current = false;
  }

  return (
    <div
      ref={zona}
      className={`estancia${abierto ? " abierta" : ""}`} data-id={id} style={style}
      onPointerEnter={conRaton(() => popup.entrar(id))} onPointerLeave={conRaton(popup.salir)} onBlur={(e) => popup.desenfocar(id, e.relatedTarget)}
    >
      <button
        ref={etiqueta} type="button" className={`etiqueta${abierto ? " elegida" : ""}`} aria-label={`Diseñar ${nombre || "estancia sin nombre"}`} aria-describedby={abierto ? idDatos : undefined}
        onPointerDown={(e) => { dedo.current = e.pointerType === "touch"; }} onClick={handleClick}
        onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) popup.enfocar(id); }}
      >
        {inicio}
        <span className="final">{final}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" /></svg></span>
      </button>
      {abierto && (
        <Popup ancla={etiqueta} dentroDe={zona} nombre={`Datos de ${nombre || "la estancia sin nombre"}`} onCerrar={(motivo) => popup.cerrar(motivo, etiqueta.current)}>
          <FormularioEstancia idDatos={idDatos} {...datos} />
        </Popup>
      )}
    </div>
  );
}
