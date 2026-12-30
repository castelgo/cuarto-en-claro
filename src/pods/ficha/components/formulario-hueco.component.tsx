import { ABATIBLES, type Abatible, type Apertura, type Hueco } from "@/common-app/planos";
import { Opcion } from "./opcion.component";
import "./formulario-hueco.styles.css";

export type CambiosHueco = Partial<Pick<Hueco, "tipo" | "apertura" | "quitado">>;

/** Hoja y arco de cada sentido, en un muro horizontal; en uno vertical se intercambian los ejes. */
const TRAZO: Record<Abatible, [number, number][]> = {
  "inicio-antes": [[3, 13], [3, 3], [13, 13]], "fin-antes": [[13, 13], [13, 3], [3, 13]],
  "inicio-despues": [[3, 3], [3, 13], [13, 3]], "fin-despues": [[13, 3], [13, 13], [3, 3]],
};

function dibujo(a: Abatible, horizontal: boolean): string {
  const [bisagra, abierta, cerrada] = TRAZO[a].map(([l, t]) => (horizontal ? [l, t] : [t, l])) as [number[], number[], number[]];
  // La curva pasa por el lado opuesto a las bisagras.
  const control = [abierta[0]! + cerrada[0]! - bisagra[0]!, abierta[1]! + cerrada[1]! - bisagra[1]!];
  return `M${bisagra}L${abierta}Q${control} ${cerrada}L${bisagra}`;
}

function describir(a: Apertura, horizontal: boolean): string {
  if (a === "corredera") return "Corredera";
  const [extremo, lado] = a.split("-");
  const [inicio, fin, antes, despues] = horizontal ? ["a la izquierda", "a la derecha", "hacia arriba", "hacia abajo"] : ["arriba", "abajo", "hacia la izquierda", "hacia la derecha"];
  return `Bisagras ${extremo === "inicio" ? inicio : fin}, abre ${lado === "antes" ? antes : despues}`;
}

export function FormularioHueco({ hueco, metros, onCambio }: { hueco: Hueco; metros?: string; onCambio: (c: CambiosHueco) => void }) {
  const { tipo, apertura, horizontal } = hueco;
  return (
    <div className="formulario-hueco">
      {metros && <p className="ancho">{metros} m <small>de ancho, aproximado</small></p>}
      <fieldset className="tipos">
        <legend>Qué es</legend>
        <Opcion tipo="radio" grupo="tipo-hueco" nombre="Puerta" elegida={tipo === "puerta"} onCambio={() => onCambio({ tipo: "puerta" })} />
        <Opcion tipo="radio" grupo="tipo-hueco" nombre="Ventana" elegida={tipo === "ventana"} onCambio={() => onCambio({ tipo: "ventana", apertura: null })} />
      </fieldset>
      {tipo === "puerta" && (
        <fieldset>
          <legend>Cómo abre</legend>
          <div className="aperturas">
            {[...ABATIBLES, "corredera" as const].map((a) => (
              <label key={a} title={describir(a, horizontal)}>
                <input type="radio" name="apertura" aria-label={describir(a, horizontal)} checked={apertura === a} onChange={() => onCambio({ apertura: a })} />
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d={a === "corredera" ? (horizontal ? "M1.5 8h13M4 5.5 1.5 8 4 10.5M12 5.5 14.5 8 12 10.5" : "M8 1.5v13M5.5 4 8 1.5 10.5 4M5.5 12 8 14.5 10.5 12") : dibujo(a, horizontal)} /></svg>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button type="button" className="enlace" onClick={() => onCambio({ quitado: true })}>{tipo === "puerta" ? "Quitar esta puerta" : "Quitar esta ventana"}</button>
    </div>
  );
}
