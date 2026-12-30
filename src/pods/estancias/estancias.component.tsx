import { useMemo, useState, type CSSProperties } from "react";
import type { Estancia } from "@/common-app/estancias";
import { centroDe, zonaDe, type Medidas } from "@/common-app/medidas";
import { centradaEn, encuadrar, sobreRotulo, type Plano } from "@/common-app/planos";
import { EtiquetaEstancia, PlanoVivienda, Resumen, type DatosEstancia } from "./components";
import type { usePopup } from "./popup.hook";
import "./estancias.styles.css";

export function Estancias({ plano, popup, datosDe, medidas }: {
  plano: Plano;
  popup: ReturnType<typeof usePopup>;
  datosDe: (e: Estancia) => DatosEstancia;
  medidas: Record<number, Medidas>;
}) {
  const { estancias } = plano;
  const [entera, setEntera] = useState(false);
  // Corregir un nombre o los m² no debe mover el plano.
  const encuadre = useMemo(() => encuadrar(plano), [plano.imagen, plano.muros]);
  const hoja = useMemo(() => ({ x: 0, y: 0, ancho: plano.ancho, alto: plano.alto }), [plano.imagen]);
  const vista = entera ? hoja : encuadre;
  const rectDe = (e: Estancia) => medidas[e.id]?.rect ?? null;
  const zonas = estancias.flatMap(({ id }) => {
    const puntos = medidas[id] && zonaDe(medidas[id]);
    return puntos ? [{ id, puntos }] : [];
  });
  const sinSituar = estancias.filter((e) => !e.posicion);

  /** En el centro de la estancia y sin pasarse de su ancho; si no se conoce su zona, encima del rótulo original. */
  const enPlano = (e: Estancia) => {
    const rect = rectDe(e);
    const centro = medidas[e.id] && centroDe(medidas[e.id]!);
    const sitio: CSSProperties = centro ? centradaEn(centro, vista) : sobreRotulo(e.posicion!, plano, vista);
    return { ...sitio, "--ancho": rect ? `${(rect.ancho / vista.ancho) * 92}cqw` : "9rem" } as CSSProperties;
  };

  return (
    <main className="vista-estancias">
      <div className="datos">
        <h2>{estancias.length === 1 ? "1 estancia" : `${estancias.length} estancias`}</h2>
        <Resumen plano={plano} />
      </div>
      <PlanoVivienda plano={plano} vista={vista} rects={Object.fromEntries(estancias.map((e) => [e.id, rectDe(e)]))} zonas={zonas} iluminada={popup.abierto}>
        {estancias.filter((e) => e.posicion).map((e) => <EtiquetaEstancia key={e.id} popup={popup} style={enPlano(e)} {...datosDe(e)} />)}
      </PlanoVivienda>
      <div className="extra">
        {sinSituar.length > 0 && (
          <section className="sin-situar" aria-labelledby="t-sin-situar">
            <h3 id="t-sin-situar">Sin situar en el plano</h3>
            <div>{sinSituar.map((e) => <EtiquetaEstancia key={e.id} popup={popup} {...datosDe(e)} />)}</div>
          </section>
        )}
        {encuadre.ancho < plano.ancho && (
          <button type="button" className="boton claro" onClick={() => setEntera(!entera)}>{entera ? "Ver solo la vivienda" : "Ver hoja completa"}</button>
        )}
      </div>
    </main>
  );
}
