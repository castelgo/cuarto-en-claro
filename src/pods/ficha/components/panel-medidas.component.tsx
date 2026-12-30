import type { ReactNode } from "react";
import {
  avisoDeMedidas, conCotas, corregidas, escribirTamano, formaDe, PLAZO_SEGUIDO, superficieDe,
  type Escala, type Gesto, type Medidas, type Tamano,
} from "@/common-app/medidas";
import { formatoM2, type Estancia } from "@/common-app/estancias";
import "./panel-medidas.styles.css";

const FLECHA = { horizontal: "M2 8h12M5 5L2 8l3 3M11 5l3 3-3 3", vertical: "M8 2v12M5 5l3-3 3 3M5 11l3 3 3-3" };
const numero = (texto: string) => (texto === "" ? null : Math.max(0, Number(texto)));

function Metros({ nombre, detalle, flecha, valor, onCambio }: {
  nombre: string;
  detalle?: string;
  /** Sentido en el plano, a la vista. */
  flecha?: keyof typeof FLECHA;
  valor: number | string | null;
  onCambio: (n: number | null) => void;
}) {
  return (
    <label className="metros">
      <span>{nombre}{flecha && <> <svg viewBox="0 0 16 16" aria-hidden="true"><path d={FLECHA[flecha]} /></svg></>}</span>
      <span className="campo">
        <input aria-description={detalle} type="number" min={0} step={0.01} placeholder="0" value={valor ?? ""} onChange={(e) => onCambio(numero(e.target.value))} />
        <span aria-hidden="true">m</span>
      </span>
    </label>
  );
}

export function PanelMedidas({ estancia, medidas, tamano, referencia, onCambio }: {
  estancia: Estancia;
  medidas: Medidas;
  tamano: Tamano | null;
  referencia: Escala | null;
  onCambio: (m: Medidas, gesto?: Gesto) => void;
}) {
  const { rect, escritas, cotas, usaCotas } = medidas;
  const aviso = avisoDeMedidas(estancia, medidas, referencia);
  const maximo = formaDe(medidas) === "rectangulo" ? "" : " máximo";
  const valor = (lado: "ancho" | "largo") => (escritas ? escritas[lado] : (tamano?.[lado].toFixed(2) ?? null));
  const handleTamanoCambio = (lado: "ancho" | "largo", n: number | null) => onCambio(escribirTamano(medidas, tamano, lado, n), { id: `campo ${lado}`, plazo: PLAZO_SEGUIDO });

  const volver = cotas && (
    <button type="button" className="enlace" onClick={() => onCambio(conCotas(cotas, estancia.superficie))}>{cotas.deMuros ? "Volver a las del plano" : "Volver a las cotas"}</button>
  );

  let origen: ReactNode = null;
  if (escritas) origen = <>Escritas por ti. {volver}{(rect || estancia.medidas) && !cotas && <button type="button" className="enlace" onClick={() => onCambio({ ...medidas, escritas: null })}>Usar las del plano</button>}</>;
  else if (!tamano) origen = !rect && "Marca la estancia en el plano o escríbelas.";
  else if (!rect) origen = "Escritas en el plano.";
  else if (!usaCotas) origen = <>Calculadas con el plano, aproximadas. {volver}</>;
  else if (corregidas(medidas)) origen = <>Con las esquinas que has cambiado. {volver}</>;
  else origen = cotas?.deMuros ? "Según los muros del plano. Compruébalas." : cotas?.ampliada ? "Según las cotas y los muros del plano." : "Según las cotas del plano.";

  return (
    <section className="medidas" aria-labelledby="t-medidas">
      <div className="titulo">
        <h3 id="t-medidas">Medidas</h3>
        <p className="ayuda">{origen}</p>
      </div>
      <div className="tamano">
        <Metros nombre={`Ancho${maximo}`} detalle="De izquierda a derecha" flecha="horizontal" valor={valor("ancho")} onCambio={(n) => handleTamanoCambio("ancho", n)} />
        <Metros nombre={`Largo${maximo}`} detalle="De arriba abajo" flecha="vertical" valor={valor("largo")} onCambio={(n) => handleTamanoCambio("largo", n)} />
      </div>
      {aviso === "escala" && <p className="aviso" role="status">No encaja con {referencia?.deCotas ? "los m² de la estancia" : "las otras estancias que has marcado"}. Revisa lo marcado.</p>}
      {aviso === "parcial" && <p className="aviso" role="status">Las cotas no cubren toda la estancia: dan {formatoM2(tamano!.ancho * tamano!.largo)} de {formatoM2(estancia.superficie ?? 0)}. Ajusta el rectángulo en el plano para incluir la parte que falta.</p>}
      {aviso === "corta" && <p className="aviso" role="status">Estas medidas pueden quedar cortas. Marca antes una estancia rectangular para calcularlas mejor.</p>}
      {aviso === "superficie" && tamano && (
        <p className="aviso" role="status">Estas medidas dan {formatoM2(superficieDe(tamano))} y la estancia tiene {formatoM2(estancia.superficie ?? 0)}. Revísalas.</p>
      )}
    </section>
  );
}
