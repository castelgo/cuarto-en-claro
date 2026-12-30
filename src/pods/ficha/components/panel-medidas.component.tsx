import {
  avisoDeMedidas, cambiarEsquina, conCotas, corregidas, escribirRecorte, escribirTamano, esquinaProbable, ESQUINAS, formaDe, recortar, redondear, sinRecorte, superficieDe,
  type Escala, type Esquina, type Medidas, type Recorte, type Tamano,
} from "@/common-app/medidas";
import { formatoM2, type Estancia } from "@/common-app/estancias";
import { BotonIcono } from "./boton-icono.component";
import "./panel-medidas.styles.css";

const ESQUINA: Record<Esquina, string> = {
  "arriba-izquierda": "Arriba a la izquierda", "arriba-derecha": "Arriba a la derecha", "abajo-izquierda": "Abajo a la izquierda", "abajo-derecha": "Abajo a la derecha",
};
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
  onCambio: (m: Medidas) => void;
}) {
  const { rect, recortes, escritas, huecos, cotas, usaCotas } = medidas;
  const aviso = avisoDeMedidas(estancia, medidas, referencia);
  const maximo = formaDe(medidas) === "rectangulo" ? "" : " máximo";
  const valor = (lado: "ancho" | "largo") => (escritas ? escritas[lado] : (tamano?.[lado].toFixed(2) ?? null));
  const handleTamanoCambio = (lado: "ancho" | "largo", n: number | null) => onCambio(escribirTamano(medidas, tamano, lado, n));
  const handleRecorteCambio = ({ esquina }: Recorte, lado: "ancho" | "largo", n: number | null) => onCambio(escribirRecorte(estancia, medidas, referencia, esquina, lado, n ?? 0));
  const libre = esquinaProbable(estancia, medidas);
  const cambiadas = corregidas(medidas);

  const volver = cotas && (
    <button type="button" className="enlace" onClick={() => onCambio({ ...conCotas(cotas, estancia.superficie), huecos })}>{cotas.deMuros ? "Volver a las del plano" : "Volver a las cotas"}</button>
  );

  return (
    <div className="medidas">
      <div className="tamano">
        <Metros nombre={`Ancho${maximo}`} detalle="De izquierda a derecha" flecha="horizontal" valor={valor("ancho")} onCambio={(n) => handleTamanoCambio("ancho", n)} />
        <Metros nombre={`Largo${maximo}`} detalle="De arriba abajo" flecha="vertical" valor={valor("largo")} onCambio={(n) => handleTamanoCambio("largo", n)} />
      </div>
      {!rect && !tamano && <p className="ayuda">Marca la estancia en el plano para calcularlas, o escríbelas.</p>}
      {tamano && !escritas && usaCotas && <p className="ayuda">{cotas?.deMuros ? "Según los muros y la escala del plano. Compruébalas." : cotas?.ampliada ? "Según las cotas y los muros del plano." : "Según las cotas del plano."}{cambiadas && <> Has cambiado las esquinas. {volver}</>}</p>}
      {(escritas || (tamano && !usaCotas)) && (
        <p className="ayuda">
          {escritas ? "Escritas por ti." : "Aproximadas, calculadas con el plano."}{" "}
          {volver}
          {escritas && rect && !cotas && <button type="button" className="enlace" onClick={() => onCambio({ ...medidas, escritas: null })}>Usar las del plano</button>}
        </p>
      )}
      {recortes.length > 0 && (
        <ul className="recortes">
          {recortes.map((r) => (
            <li key={r.esquina} role="group" aria-label={`Esquina ${ESQUINA[r.esquina].toLowerCase()}`}>
              <label className="metros esquina">
                <span>Esquina que falta</span>
                <select value={r.esquina} onChange={(e) => onCambio(cambiarEsquina(medidas, r.esquina, e.target.value as Esquina))}>
                  {ESQUINAS.filter((e) => e === r.esquina || !recortes.some((o) => o.esquina === e)).map((e) => <option key={e} value={e}>{ESQUINA[e]}</option>)}
                </select>
              </label>
              {tamano && <Metros nombre="Ancho" detalle="De la esquina que falta" valor={redondear(r.ancho * tamano.ancho) || null} onCambio={(n) => handleRecorteCambio(r, "ancho", n)} />}
              {tamano && <Metros nombre="Largo" detalle="De la esquina que falta" valor={redondear(r.alto * tamano.largo) || null} onCambio={(n) => handleRecorteCambio(r, "largo", n)} />}
              <BotonIcono icono="quitar" nombre="Quitar esta esquina" onClick={() => onCambio(sinRecorte(medidas, r.esquina))} />
            </li>
          ))}
        </ul>
      )}
      {libre && (rect || tamano) && (
        <button type="button" className="enlace recortar-otra" onClick={() => onCambio(recortar(estancia, medidas, libre, referencia))}>{recortes.length ? "Recortar otra esquina" : "Recortar una esquina"}</button>
      )}
      {aviso === "escala" && <p className="aviso" role="status">No encaja con {referencia?.deCotas ? "los m² de la estancia" : "las otras estancias que has marcado"}. Revisa lo marcado.</p>}
      {aviso === "parcial" && <p className="aviso" role="status">Las cotas no cubren toda la estancia: dan {formatoM2(tamano!.ancho * tamano!.largo)} de {formatoM2(estancia.superficie ?? 0)}. Ajusta el rectángulo en el plano para incluir la parte que falta.</p>}
      {aviso === "corta" && <p className="aviso" role="status">Estas medidas pueden quedar cortas. Marca antes una estancia rectangular para calcularlas mejor.</p>}
      {aviso === "superficie" && tamano && (
        <p className="aviso" role="status">Estas medidas dan {formatoM2(superficieDe(tamano))} y la estancia tiene {formatoM2(estancia.superficie ?? 0)}. Revísalas.</p>
      )}
    </div>
  );
}
