import { useId, useRef, type CSSProperties, type PointerEvent } from "react";
import { Popup } from "@/common-app/components";
import type { usePopup } from "../popup.hook";
import { FormularioEstancia, type DatosEstancia } from "./formulario-estancia.component";

/** Nombre de una estancia y, si está abierto, su popup. El clic va al diseño; en pantallas táctiles abre el popup. */
export function EtiquetaEstancia({ popup, style, ...datos }: DatosEstancia & { popup: ReturnType<typeof usePopup>; style?: CSSProperties }) {
  const { estancia: { id, nombre }, onDisenar } = datos;
  const abierto = popup.abierto === id;
  const idDatos = useId();
  const dedo = useRef(false);
  const zona = useRef<HTMLDivElement>(null);
  const etiqueta = useRef<HTMLButtonElement>(null);
  const conRaton = (f: () => void) => (e: PointerEvent) => { if (e.pointerType !== "touch") f(); };

  function handleClick() {
    if (dedo.current) popup.abrir(abierto ? null : id);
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
      >{nombre || "Sin nombre"}</button>
      {abierto && (
        <Popup ancla={etiqueta} dentroDe={zona} nombre={`Datos de ${nombre || "la estancia sin nombre"}`} onCerrar={(motivo) => popup.cerrar(motivo, etiqueta.current)}>
          <FormularioEstancia idDatos={idDatos} {...datos} />
        </Popup>
      )}
    </div>
  );
}
