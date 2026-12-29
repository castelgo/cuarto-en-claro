import {
  aDistancia, anadirHueco, avisoDeMedidas, conCotas, conForma, conRecorte, distancia, escribirEntrante, escribirTamano, ESQUINAS, formaDe,
  horizontal, nombreDeHueco, paredesDe, problemaDeHueco, redondear, superficieDe,
  type Escala, type Esquina, type Forma, type Hueco, type Medidas, type Pared, type Tamano,
} from "@/common-app/medidas";
import { formatoM2, type Estancia } from "@/common-app/estancias";
import { Opcion } from "./opcion.component";
import "./panel-medidas.styles.css";

const PARED: Record<Pared, string> = { arriba: "Arriba", derecha: "Derecha", abajo: "Abajo", izquierda: "Izquierda", "entrante-h": "Entrante horizontal", "entrante-v": "Entrante vertical" };
const ESQUINA: Record<Esquina, string> = {
  "arriba-izquierda": "Arriba a la izquierda", "arriba-derecha": "Arriba a la derecha", "abajo-izquierda": "Abajo a la izquierda", "abajo-derecha": "Abajo a la derecha",
};
const FORMAS: [Forma, string][] = [["rectangulo", "Rectángulo"], ["l", "En L"], ["otra", "Otra forma"]];
const numero = (texto: string) => (texto === "" ? null : Math.max(0, Number(texto)));

function Metros({ nombre, detalle, valor, onCambio }: {
  nombre: string;
  detalle?: string;
  valor: number | string | null;
  onCambio: (n: number | null) => void;
}) {
  return (
    <label className="metros">
      <span>{nombre}</span>
      <span className="campo">
        <input type="number" min={0} step={0.01} placeholder="0" value={valor ?? ""} onChange={(e) => onCambio(numero(e.target.value))} />
        <span aria-hidden="true">m</span>
      </span>
      {detalle && <small>{detalle}</small>}
    </label>
  );
}

export function PanelMedidas({ estancia, estancias, medidas, tamano, referencia, senalado, onSenalar, onCambio, onAnadir }: {
  estancia: Estancia;
  estancias: Estancia[];
  medidas: Medidas;
  tamano: Tamano | null;
  referencia: Escala | null;
  senalado: number | null;
  onSenalar: (id: number) => void;
  onCambio: (m: Medidas) => void;
  onAnadir: (m: Medidas) => void;
}) {
  const { rect, recorte, escritas, huecos, cotas, usaCotas } = medidas;
  const aviso = avisoDeMedidas(estancia, medidas, referencia);
  const forma = formaDe(medidas);
  const maximo = forma === "rectangulo" ? "" : " máximo";
  const valor = (lado: "ancho" | "largo") => (escritas ? escritas[lado] : (tamano?.[lado].toFixed(2) ?? null));
  const handleTamanoCambio = (lado: "ancho" | "largo", n: number | null) => onCambio(escribirTamano(medidas, tamano, lado, n));
  const handleEntranteCambio = (lado: "ancho" | "largo", n: number | null) => onCambio(escribirEntrante(estancia, medidas, referencia, lado, n ?? 0));
  const handleHuecoCambio = (h: Hueco) => onCambio({ ...medidas, huecos: huecos.map((o) => (o.id === h.id ? h : o)) });

  return (
    <section className="medidas" aria-labelledby="t-medidas">
      <h3 id="t-medidas">Medidas</h3>
      <div className="tamano">
        <Metros nombre={`Ancho${maximo}`} detalle="De izquierda a derecha" valor={valor("ancho")} onCambio={(n) => handleTamanoCambio("ancho", n)} />
        <Metros nombre={`Largo${maximo}`} detalle="De arriba abajo" valor={valor("largo")} onCambio={(n) => handleTamanoCambio("largo", n)} />
      </div>
      {!rect && !tamano && <p className="ayuda">Marca la estancia en el plano para calcularlas, o escríbelas.</p>}
      {tamano && !escritas && usaCotas && <p className="ayuda">{cotas?.deMuros ? "Según los muros y la escala del plano. Compruébalas." : cotas?.ampliada ? "Según las cotas y los muros del plano." : "Según las cotas del plano."}</p>}
      {(escritas || (tamano && !usaCotas)) && (
        <p className="ayuda">
          {escritas ? "Escritas por ti." : "Aproximadas, calculadas con el plano."}{" "}
          {cotas && <button type="button" className="enlace" onClick={() => onCambio({ ...conCotas(cotas, estancia.superficie), huecos })}>{cotas.deMuros ? "Volver a las del plano" : "Volver a las cotas"}</button>}
          {escritas && rect && !cotas && <button type="button" className="enlace" onClick={() => onCambio({ ...medidas, escritas: null })}>Usar las del plano</button>}
        </p>
      )}
      <fieldset className="forma">
        <legend>Forma</legend>
        <div className="usos">
          {FORMAS.map(([f, nombre]) => (
            <Opcion key={f} tipo="radio" grupo="forma" nombre={nombre} elegida={forma === f} onCambio={() => onCambio(conForma(estancia, medidas, f, estancias, referencia))} />
          ))}
        </div>
      </fieldset>
      {recorte && (
        <div className="tamano" role="group" aria-label="Entrante">
          <label className="metros esquina">
            <span>Esquina que falta</span>
            <select value={recorte.esquina} onChange={(e) => onCambio(conRecorte(medidas, { ...recorte, esquina: e.target.value as Esquina }))}>
              {ESQUINAS.map((e) => <option key={e} value={e}>{ESQUINA[e]}</option>)}
            </select>
          </label>
          {tamano && <Metros nombre="Ancho del entrante" valor={redondear(recorte.ancho * tamano.ancho) || null} onCambio={(n) => handleEntranteCambio("ancho", n)} />}
          {tamano && <Metros nombre="Largo del entrante" valor={redondear(recorte.alto * tamano.largo) || null} onCambio={(n) => handleEntranteCambio("largo", n)} />}
        </div>
      )}
      {aviso === "escala" && <p className="aviso" role="status">No encaja con {referencia?.deCotas ? "los m² de la estancia" : "las otras estancias que has marcado"}. Revisa lo marcado o indica otra forma.</p>}
      {aviso === "parcial" && <p className="aviso" role="status">Las cotas no cubren toda la estancia: dan {formatoM2(tamano!.ancho * tamano!.largo)} de {formatoM2(estancia.superficie ?? 0)}. Ajusta el rectángulo en el plano para incluir la parte que falta.</p>}
      {aviso === "corta" && <p className="aviso" role="status">Estas medidas pueden quedar cortas. Marca antes una estancia rectangular para calcularlas mejor.</p>}
      {aviso === "superficie" && tamano && (
        <p className="aviso" role="status">Estas medidas dan {formatoM2(superficieDe(tamano))} y la estancia tiene {formatoM2(estancia.superficie ?? 0)}. Revísalas.</p>
      )}

      <h3>Puertas y ventanas</h3>
      {!tamano && <p className="ayuda">Necesitan el ancho y el largo de la estancia.</p>}
      {tamano && huecos.length > 0 && (
        <ul className="huecos">
          {huecos.map((h) => {
            const nombre = nombreDeHueco(h, huecos);
            const problema = problemaDeHueco(h, huecos, tamano);
            return (
              <li key={h.id} role="group" aria-label={nombre} className={senalado === h.id ? "activa" : undefined} onFocus={() => onSenalar(h.id)} onMouseMove={() => onSenalar(h.id)}>
                <strong>{nombre}</strong>
                <button type="button" className="quitar" title="Quitar" aria-label={`Quitar ${nombre}`} onClick={() => onCambio({ ...medidas, huecos: huecos.filter((o) => o.id !== h.id) })}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                </button>
                <div className="datos">
                  <label className="metros">
                    <span>Pared</span>
                    <select value={h.pared} onChange={(e) => handleHuecoCambio({ ...h, pared: e.target.value as Pared })}>
                      {paredesDe(recorte).map((p) => <option key={p} value={p}>{PARED[p]}</option>)}
                    </select>
                  </label>
                  <Metros nombre={horizontal(h.pared) ? "Desde la izquierda" : "Desde arriba"} valor={redondear(distancia(h, tamano))} onCambio={(n) => handleHuecoCambio(aDistancia(h, n ?? 0, tamano))} />
                  <Metros nombre="Ancho" valor={h.ancho || null} onCambio={(n) => handleHuecoCambio({ ...h, ancho: n ?? 0 })} />
                </div>
                {problema && <p className="aviso" role="status">{problema}</p>}
              </li>
            );
          })}
        </ul>
      )}
      <div className="acciones">
        {(["puerta", "ventana"] as const).map((tipo) => (
          <button key={tipo} type="button" className="boton claro" disabled={!tamano} onClick={() => tamano && onAnadir({ ...medidas, huecos: anadirHueco(huecos, tipo, tamano) })}>
            Añadir {tipo}
          </button>
        ))}
      </div>
    </section>
  );
}
