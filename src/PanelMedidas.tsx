import {
  aDistancia, anadirHueco, avisoDeMedidas, conCotas, distancia, horizontal, nombreDeHueco, PAREDES, problemaDeHueco,
  type Escala, type Hueco, type Medidas, type Pared, type Tamano,
} from "./medidas";
import { formatoM2, type Estancia } from "./estancias";
import { Opcion } from "./Opcion";

const PARED: Record<Pared, string> = { arriba: "Arriba", derecha: "Derecha", abajo: "Abajo", izquierda: "Izquierda" };
const numero = (texto: string) => (texto === "" ? null : Math.max(0, Number(texto)));
const redondo = (n: number) => Math.round(n * 100) / 100;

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

export function PanelMedidas({ estancia, medidas, tamano, referencia, senalado, onSenalar, onCambio, onAnadir }: {
  estancia: Estancia;
  medidas: Medidas;
  tamano: Tamano | null;
  referencia: Escala | null;
  senalado: number | null;
  onSenalar: (id: number) => void;
  onCambio: (m: Medidas) => void;
  onAnadir: (m: Medidas) => void;
}) {
  const { rect, irregular, escritas, huecos, cotas, usaCotas } = medidas;
  const aviso = avisoDeMedidas(estancia, medidas, referencia);
  const maximo = irregular ? " máximo" : "";
  const valor = (lado: keyof Tamano) => (escritas ? escritas[lado] : (tamano?.[lado].toFixed(2) ?? null));
  const escribir = (lado: keyof Tamano, n: number | null) => {
    const base = escritas ?? { ancho: tamano && redondo(tamano.ancho), largo: tamano && redondo(tamano.largo) };
    onCambio({ ...medidas, escritas: { ...base, [lado]: n } });
  };
  const cambiarHueco = (h: Hueco) => onCambio({ ...medidas, huecos: huecos.map((o) => (o.id === h.id ? h : o)) });

  return (
    <section className="medidas" aria-labelledby="t-medidas">
      <h3 id="t-medidas">Medidas</h3>
      <div className="tamano">
        <Metros nombre={`Ancho${maximo}`} detalle="De izquierda a derecha" valor={valor("ancho")} onCambio={(n) => escribir("ancho", n)} />
        <Metros nombre={`Largo${maximo}`} detalle="De arriba abajo" valor={valor("largo")} onCambio={(n) => escribir("largo", n)} />
      </div>
      {!rect && !tamano && <p className="ayuda">Marca la estancia en el plano para calcularlas, o escríbelas.</p>}
      {tamano && !escritas && usaCotas && <p className="ayuda">Según las cotas del plano.</p>}
      {(escritas || (tamano && !usaCotas)) && (
        <p className="ayuda">
          {escritas ? "Escritas por ti." : "Aproximadas, calculadas con el plano."}{" "}
          {cotas && <button type="button" className="enlace" onClick={() => onCambio({ ...conCotas(cotas, estancia.superficie), huecos })}>Volver a las cotas</button>}
          {escritas && rect && !cotas && <button type="button" className="enlace" onClick={() => onCambio({ ...medidas, escritas: null })}>Usar las del plano</button>}
        </p>
      )}
      <Opcion tipo="checkbox" nombre="No es un rectángulo" descripcion="Tiene forma de L o entrantes." elegida={irregular} onCambio={() => onCambio({ ...medidas, irregular: !irregular })} />
      {aviso === "escala" && <p className="aviso" role="status">No encaja con {referencia?.deCotas ? "los m² de la estancia" : "las otras estancias que has marcado"}. Revisa el rectángulo o indica que no es un rectángulo.</p>}
      {aviso === "parcial" && <p className="aviso" role="status">Las cotas no cubren toda la estancia: dan {formatoM2(tamano!.ancho * tamano!.largo)} de {formatoM2(estancia.superficie ?? 0)}. Ajusta el rectángulo en el plano para incluir la parte que falta.</p>}
      {aviso === "corta" && <p className="aviso" role="status">Estas medidas pueden quedar cortas. Marca antes una estancia rectangular para calcularlas mejor.</p>}
      {aviso === "superficie" && tamano && (
        <p className="aviso" role="status">Estas medidas dan {formatoM2(tamano.ancho * tamano.largo)} y la estancia tiene {formatoM2(estancia.superficie ?? 0)}. Revísalas.</p>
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
                    <select value={h.pared} onChange={(e) => cambiarHueco({ ...h, pared: e.target.value as Pared })}>
                      {PAREDES.map((p) => <option key={p} value={p}>{PARED[p]}</option>)}
                    </select>
                  </label>
                  <Metros nombre={horizontal(h.pared) ? "Desde la izquierda" : "Desde arriba"} valor={redondo(distancia(h, tamano))} onCambio={(n) => cambiarHueco(aDistancia(h, n ?? 0, tamano))} />
                  <Metros nombre="Ancho" valor={h.ancho || null} onCambio={(n) => cambiarHueco({ ...h, ancho: n ?? 0 })} />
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
