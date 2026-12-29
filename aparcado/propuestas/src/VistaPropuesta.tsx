import { useState } from "react";
import { presupuesto, problemasDistribucion } from "../shared/geometry";
import type { Elemento, Estancia, Propuesta } from "../shared/schema";
import { Planta } from "./Planta";

const GRUPOS: [string, Elemento["categoria"][]][] = [
  ["Mobiliario", ["asiento", "silla", "mesa", "cama", "almacenaje", "equipamiento"]],
  ["Iluminación", ["iluminacion"]],
  ["Textiles", ["textil"]],
  ["Plantas", ["planta"]],
  ["Decoración", ["decoracion"]],
];
const numero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 });
const rango = (min: number, max: number) => `${numero.format(min)}–${numero.format(max)} €`;

export function VistaPropuesta({ estancia, propuesta, ocupado, onAjustar }: {
  estancia: Estancia;
  propuesta: Propuesta;
  ocupado: boolean;
  onAjustar: (peticion: string) => Promise<boolean>;
}) {
  const [activo, setActivo] = useState<number | null>(null);
  const [peticion, setPeticion] = useState("");
  const problemas = problemasDistribucion(estancia, propuesta.elementos);
  const total = presupuesto(propuesta.elementos);
  const numerados = propuesta.elementos.map((e, i) => ({ e, i }));

  return (
    <article className="propuesta">
      <div className="lateral">
        <div className="lamina">
          <Planta estancia={estancia} elementos={propuesta.elementos} activo={activo} onActivo={setActivo} />
        </div>
        {problemas.length > 0 ? (
          <div className="aviso" role="status">
            <strong>Revisa el espacio</strong>
            <ul>{problemas.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ) : <p className="correcto">Todo cabe, sin solapes y con las puertas despejadas.</p>}
        <form onSubmit={async (ev) => {
          ev.preventDefault();
          if (await onAjustar(peticion)) setPeticion("");
        }}>
          <label>¿Qué cambiarías de esta propuesta?
            <textarea
              rows={3} maxLength={2000} value={peticion} onChange={(e) => setPeticion(e.target.value)}
              placeholder="Por ejemplo: cambia el sofá por uno más pequeño"
            />
          </label>
          <button disabled={ocupado || !peticion.trim()}>Aplicar cambios</button>
        </form>
      </div>

      <div>
        <p className="suave">{propuesta.estilo}</p>
        <h3>{propuesta.titulo}</h3>
        <p>{propuesta.concepto}</p>
        <ul className="paleta">
          {propuesta.paleta.map((c, i) => (
            <li key={i}><span style={{ background: c.hex }} /><strong>{c.nombre}</strong><small>{c.uso}</small></li>
          ))}
        </ul>
        <p className="total"><strong>{rango(total.min, total.max)}</strong> Presupuesto orientativo estimado por la IA</p>

        {GRUPOS.map(([nombre, categorias]) => {
          const grupo = numerados.filter(({ e }) => categorias.includes(e.categoria));
          return grupo.length > 0 && (
            <section key={nombre}>
              <h4>{nombre}</h4>
              <ul className="elementos">
                {grupo.map(({ e, i }) => (
                  <li
                    key={i} className={activo === i ? "activa" : ""}
                    onMouseEnter={() => setActivo(i)} onMouseLeave={() => setActivo(null)}
                  >
                    <span className="num">{i + 1}</span>
                    <div>
                      <strong>{e.nombre}</strong>
                      <small>{e.ancho} × {e.fondo} × {e.alto} cm, {e.material}</small>
                      <p>{e.motivo}</p>
                    </div>
                    <span className="precio">{rango(e.precioMin, e.precioMax)}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        {propuesta.consejos.length > 0 && (
          <section><h4>Consejos</h4><ul className="consejos">{propuesta.consejos.map((c, i) => <li key={i}>{c}</li>)}</ul></section>
        )}
      </div>
    </article>
  );
}
