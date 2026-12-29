import type { Estancia, Hueco } from "../shared/schema";
import { Planta } from "./Planta";

const ORIGEN = {
  cota: "Medidas leídas de las cotas del plano.",
  superficie: "Medidas calculadas a partir de la superficie. Revísalas.",
  estimada: "Medidas estimadas. Revísalas antes de pedir propuestas.",
};
const TIPOS: Record<Hueco["tipo"], string> = { puerta: "Puerta", balconera: "Balconera", paso: "Paso", ventana: "Ventana" };
const PAREDES: Record<Hueco["pared"], string> = { norte: "Superior", sur: "Inferior", este: "Derecha", oeste: "Izquierda" };

function Numero({ etiqueta, valor, onCambio }: { etiqueta: string; valor: number; onCambio: (n: number) => void }) {
  return (
    <label>
      {etiqueta}
      <input type="number" min={0} step={1} value={valor || ""} onChange={(e) => onCambio(Number(e.target.value))} />
    </label>
  );
}

export function EditorEstancia({ estancia, problemas, demo, onCambio }: {
  estancia: Estancia;
  problemas: string[];
  demo: boolean;
  onCambio: (e: Estancia) => void;
}) {
  const cambiarHueco = (i: number, cambios: Partial<Hueco>) =>
    onCambio({ ...estancia, huecos: estancia.huecos.map((h, k) => (k === i ? { ...h, ...cambios } : h)) });

  return (
    <div className="editor">
      <div className="lamina"><Planta estancia={estancia} /></div>
      <div>
        <h3>{estancia.nombre}</h3>
        <p className={demo || estancia.origenMedidas === "cota" ? "suave" : "aviso"}>
          {demo ? "Estancia y medidas de ejemplo, no proceden de tu plano." : ORIGEN[estancia.origenMedidas]}
        </p>
        {estancia.nota && <p className="suave">{estancia.nota}</p>}
        <div className="campos">
          <Numero etiqueta="Ancho (cm)" valor={estancia.ancho} onCambio={(ancho) => onCambio({ ...estancia, ancho })} />
          <Numero etiqueta="Largo (cm)" valor={estancia.largo} onCambio={(largo) => onCambio({ ...estancia, largo })} />
        </div>

        <h4>Puertas y ventanas</h4>
        <p className="suave">«Desde» se mide desde la izquierda en las paredes superior e inferior, y desde arriba en las laterales.</p>
        {estancia.huecos.map((h, i) => (
          <fieldset key={i} className="hueco">
            <legend className="oculto">Hueco {i + 1}</legend>
            <label>Tipo
              <select value={h.tipo} onChange={(e) => cambiarHueco(i, { tipo: e.target.value as Hueco["tipo"] })}>
                {Object.entries(TIPOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
            <label>Pared
              <select value={h.pared} onChange={(e) => cambiarHueco(i, { pared: e.target.value as Hueco["pared"] })}>
                {Object.entries(PAREDES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
            <Numero etiqueta="Desde" valor={h.desde} onCambio={(desde) => cambiarHueco(i, { desde })} />
            <Numero etiqueta="Ancho" valor={h.ancho} onCambio={(ancho) => cambiarHueco(i, { ancho })} />
            <button
              type="button" className="texto" aria-label={`Quitar hueco ${i + 1}`}
              onClick={() => onCambio({ ...estancia, huecos: estancia.huecos.filter((_, k) => k !== i) })}
            >Quitar</button>
          </fieldset>
        ))}
        <button
          type="button" className="secundario"
          onClick={() => onCambio({ ...estancia, huecos: [...estancia.huecos, { tipo: "puerta", pared: "sur", desde: 0, ancho: 80 }] })}
        >Añadir hueco</button>
        {problemas.length > 0 && <ul className="aviso" role="alert">{problemas.map((p) => <li key={p}>{p}</li>)}</ul>}
      </div>
    </div>
  );
}
