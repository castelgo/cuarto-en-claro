import { useMemo, useState, type CSSProperties, type RefObject } from "react";
import type { Estancia } from "@/common-app/estancias";
import type { Rect } from "@/common-app/medidas";
import { encuadrar, sobreRotulo, type Plano } from "@/common-app/planos";
import { EtiquetaEstancia, PlanoVivienda, Resumen, type DatosEstancia } from "./components";
import type { usePopup } from "./popup.hook";
import "./estancias.styles.css";

export function Estancias({ titulo, plano, popup, datosDe, rectDe, onAnadir }: {
  titulo: RefObject<HTMLHeadingElement | null>;
  plano: Plano;
  popup: ReturnType<typeof usePopup>;
  datosDe: (e: Estancia) => DatosEstancia;
  rectDe: (e: Estancia) => Rect | null;
  onAnadir: () => void;
}) {
  const { estancias } = plano;
  const [entera, setEntera] = useState(false);
  // Corregir un nombre o los m² no debe mover el plano.
  const encuadre = useMemo(() => encuadrar(plano), [plano.imagen, plano.muros]);
  const hoja = useMemo(() => ({ x: 0, y: 0, ancho: plano.ancho, alto: plano.alto }), [plano.imagen]);
  const vista = entera ? hoja : encuadre;
  const sinSituar = estancias.filter((e) => !e.posicion);

  /** Encima del rótulo original y, si se conoce la estancia, sin pasarse de su ancho. */
  const enPlano = (e: Estancia) => {
    const rect = rectDe(e);
    return { ...sobreRotulo(e.posicion!, plano, vista), "--ancho": rect ? `${(rect.ancho / vista.ancho) * 92}cqw` : "9rem" } as CSSProperties;
  };

  return (
    <main className="vista-estancias">
      <div className="datos">
        <h2 ref={titulo} tabIndex={-1}>{estancias.length === 1 ? "1 estancia" : `${estancias.length} estancias`}</h2>
        <Resumen plano={plano} />
      </div>
      <PlanoVivienda plano={plano} vista={vista} rects={Object.fromEntries(estancias.map((e) => [e.id, rectDe(e)]))}>
        {estancias.filter((e) => e.posicion).map((e) => <EtiquetaEstancia key={e.id} popup={popup} style={enPlano(e)} {...datosDe(e)} />)}
      </PlanoVivienda>
      <div className="extra">
        {sinSituar.length > 0 && (
          <section className="sin-situar" aria-labelledby="t-sin-situar">
            <h3 id="t-sin-situar">Sin situar en el plano</h3>
            <div>{sinSituar.map((e) => <EtiquetaEstancia key={e.id} popup={popup} {...datosDe(e)} />)}</div>
          </section>
        )}
        <button type="button" className="boton claro" onClick={onAnadir}>Añadir estancia</button>
        {encuadre.ancho < plano.ancho && (
          <button type="button" className="boton claro" onClick={() => setEntera(!entera)}>{entera ? "Ver solo la vivienda" : "Ver hoja completa"}</button>
        )}
      </div>
    </main>
  );
}
