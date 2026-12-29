import { useEffect, useRef, useState } from "react";
import { ESTILOS, MAX_NOTAS, usosPara, type Encargo } from "./encargo";
import { formatoM2, type Estancia } from "./estancias";
import type { Plano } from "./leerPlano";

const PROPORCION = 4 / 3;
const entre = (n: number, max: number) => Math.max(0, Math.min(n, max));

/** Los alrededores del rótulo. No se conoce el contorno de la estancia, así que la zona tiene un tamaño fijo. */
function Zona({ plano, estancia, numero }: { plano: Plano; estancia: Estancia; numero: number }) {
  const { posicion } = estancia;
  if (!posicion) {
    return (
      <>
        <div className="plano"><img src={plano.imagen} alt="Plano completo" /></div>
        <p className="nota">Esta estancia no está señalada en el plano, así que lo ves completo.</p>
      </>
    );
  }
  const ancho = Math.min(plano.ancho, 0.4 * Math.max(plano.ancho, plano.alto));
  const alto = ancho / PROPORCION;
  const x = entre(posicion.x - ancho / 2, plano.ancho - ancho);
  const y = entre(posicion.y - alto / 2, plano.alto - alto);
  return (
    <div className="plano ampliado" style={{ aspectRatio: PROPORCION }}>
      <img
        src={plano.imagen} alt={`Zona del plano alrededor de ${estancia.nombre}`}
        style={{ width: `${(plano.ancho / ancho) * 100}%`, left: `${(-x / ancho) * 100}%`, top: `${(-y / alto) * 100}%` }}
      />
      <span
        className="marca elegida" aria-hidden="true"
        style={{ left: `${((posicion.x - x) / ancho) * 100}%`, top: `${((posicion.y - y) / alto) * 100}%` }}
      >{numero}</span>
    </div>
  );
}

function Opcion({ tipo, nombre, descripcion, elegida, onCambio }: {
  tipo: "checkbox" | "radio";
  nombre: string;
  descripcion?: string;
  elegida: boolean;
  onCambio: () => void;
}) {
  return (
    <label className="opcion">
      <input type={tipo} name={tipo === "radio" ? "estilo" : undefined} checked={elegida} onChange={onCambio} />
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
      <span>{nombre}{descripcion && <small>{descripcion}</small>}</span>
    </label>
  );
}

export function Ficha({ plano, estancia, numero, encargo, onCambio, onVolver }: {
  plano: Plano;
  estancia: Estancia;
  numero: number;
  encargo: Encargo;
  onCambio: (e: Encargo) => void;
  onVolver: () => void;
}) {
  const titulo = useRef<HTMLHeadingElement>(null);
  // Si la estancia ha cambiado de nombre, los usos ya elegidos siguen a la vista para poder quitarlos.
  const [usos] = useState(() => [...new Set([...usosPara(estancia.nombre), ...encargo.usos])]);

  useEffect(() => {
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, []);

  const alternar = (uso: string) =>
    onCambio({ ...encargo, usos: usos.filter((u) => (u === uso) !== encargo.usos.includes(u)) });
  const lleno = encargo.notas.length >= MAX_NOTAS;

  return (
    <main className="ficha">
      <div className="lateral">
        <button type="button" className="boton claro" onClick={onVolver}>Volver al plano</button>
        <Zona plano={plano} estancia={estancia} numero={numero} />
      </div>
      <section aria-labelledby="t-ficha">
        <h2 id="t-ficha" ref={titulo} tabIndex={-1}>{estancia.nombre}</h2>
        <p className="suma"><strong>{formatoM2(estancia.superficie ?? 0)}</strong></p>
        <p className="alcance">Cuenta qué quieres para esta estancia. La app lo recoge, pero todavía no genera el diseño. Se borra al recargar la página.</p>

        <fieldset>
          <legend>¿Para qué la usarás?</legend>
          <p className="ayuda">Elige todos los que quieras.</p>
          <div className="usos">
            {usos.map((u) => <Opcion key={u} tipo="checkbox" nombre={u} elegida={encargo.usos.includes(u)} onCambio={() => alternar(u)} />)}
          </div>
        </fieldset>

        <fieldset>
          <legend>¿Qué estilo te gusta?</legend>
          <div className="estilos">
            {ESTILOS.map((e) => (
              <Opcion key={e.nombre} tipo="radio" {...e} elegida={encargo.estilo === e.nombre} onCambio={() => onCambio({ ...encargo, estilo: e.nombre })} />
            ))}
          </div>
        </fieldset>

        <div className="notas">
          <label htmlFor="notas">¿Algo más que debamos saber?</label>
          <textarea
            id="notas" rows={4} maxLength={MAX_NOTAS} aria-describedby="limite" placeholder="Tenemos dos gatos y queremos conservar la cómoda"
            value={encargo.notas} onChange={(e) => onCambio({ ...encargo, notas: e.target.value })}
          />
          <p id="limite" className="ayuda">{encargo.notas.length} de {MAX_NOTAS} caracteres{lleno && ". Has llegado al límite."}</p>
        </div>
        <button type="button" className="boton final" onClick={onVolver}>Volver al plano</button>
      </section>
    </main>
  );
}
