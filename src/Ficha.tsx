import { useEffect, useRef, useState } from "react";
import { ESTILOS, MAX_NOTAS, usosPara, type Encargo } from "./encargo";
import { formatoM2, type Estancia } from "./estancias";
import type { Plano } from "./leerPlano";
import { Marcador } from "./Marcador";
import { medir, type Medidas } from "./medidas";
import { Opcion } from "./Opcion";
import { PanelMedidas } from "./PanelMedidas";

export function Ficha({ plano, estancia, numero, encargo, onCambio, medidas, referencia, onMedidas, onVolver }: {
  plano: Plano;
  estancia: Estancia;
  numero: number;
  encargo: Encargo;
  onCambio: (e: Encargo) => void;
  medidas: Medidas;
  /** Escala del plano según las demás estancias marcadas. */
  referencia: number | null;
  onMedidas: (m: Medidas) => void;
  onVolver: () => void;
}) {
  const titulo = useRef<HTMLHeadingElement>(null);
  // Si la estancia ha cambiado de nombre, los usos ya elegidos siguen a la vista para poder quitarlos.
  const [usos] = useState(() => [...new Set([...usosPara(estancia.nombre), ...encargo.usos])]);

  const [editando, setEditando] = useState(false);
  const [senalado, setSenalado] = useState<number | null>(null);
  const tamano = medir(estancia, medidas, referencia);
  const comunes = { estancia, medidas, tamano, referencia, senalado, onSenalar: setSenalado, onCambio: onMedidas };

  function anadirHueco(m: Medidas) {
    onMedidas(m);
    setSenalado(m.huecos.at(-1)!.id);
    if (m.rect) setEditando(true); // para poder arrastrarla a su sitio
  }

  useEffect(() => {
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, []);

  const alternar = (uso: string) =>
    onCambio({ ...encargo, usos: usos.filter((u) => (u === uso) !== encargo.usos.includes(u)) });
  const lleno = encargo.notas.length >= MAX_NOTAS;

  return (
    <main className="ficha">
      <div className="cabecera">
        <button type="button" className="boton claro" onClick={onVolver}>Volver al plano</button>
        <h2 id="t-ficha" ref={titulo} tabIndex={-1}>{estancia.nombre}</h2>
        <p className="suma"><strong>{formatoM2(estancia.superficie ?? 0)}</strong></p>
        <p className="alcance">Cuenta qué quieres para esta estancia. La app lo recoge, pero todavía no genera el diseño. Se borra al recargar la página.</p>
      </div>
      <div className="lateral">
        <Marcador {...comunes} plano={plano} numero={numero} editando={editando} onEditar={setEditando} />
        <PanelMedidas {...comunes} onAnadir={anadirHueco} />
      </div>
      <section aria-labelledby="t-ficha">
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
