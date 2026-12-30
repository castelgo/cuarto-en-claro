import { useEffect, useRef, useState } from "react";
import { ESTILOS, MAX_NOTAS, usosPara, type Encargo } from "@/common-app/encargos";
import { formatoM2, type Estancia } from "@/common-app/estancias";
import { avisoDeMedidas, formatoTamano, medir, type Escala, type Medidas } from "@/common-app/medidas";
import type { Plano } from "@/common-app/planos";
import { Marcador, Opcion, PanelMedidas, Pestanas, type CambiosHueco } from "./components";
import "./ficha.styles.css";

export function Ficha({ plano, estancia, encargo, onCambio, medidas, referencia, onMedidas, onHueco, onVolver }: {
  plano: Plano;
  estancia: Estancia;
  encargo: Encargo;
  onCambio: (e: Encargo) => void;
  medidas: Medidas;
  referencia: Escala | null;
  onMedidas: (m: Medidas) => void;
  onHueco: (id: number, cambios: CambiosHueco) => void;
  onVolver: () => void;
}) {
  const titulo = useRef<HTMLHeadingElement>(null);
  // Si la estancia ha cambiado de nombre, los usos ya elegidos siguen a la vista para poder quitarlos.
  const [usos] = useState(() => [...new Set([...usosPara(estancia.nombre), ...encargo.usos])]);

  const [editando, setEditando] = useState(false);
  const [mirado, setMirado] = useState<string | null>(null); // estilo bajo el ratón
  const tamano = medir(estancia, medidas, referencia);
  const revisar = !!avisoDeMedidas(estancia, medidas, referencia);
  const [pestana, setPestana] = useState<"idea" | "medidas">(!tamano || revisar ? "medidas" : "idea");
  const comunes = { estancia, medidas, referencia, onCambio: onMedidas };

  // Al ajustar en el plano, se ve cómo cambian las medidas.
  function handleEditar(v: boolean) {
    setEditando(v);
    if (v) setPestana("medidas");
  }

  useEffect(() => {
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
  }, []);

  const handleUsoCambio = (uso: string) =>
    onCambio({ ...encargo, usos: usos.filter((u) => (u === uso) !== encargo.usos.includes(u)) });
  const lleno = encargo.notas.length >= MAX_NOTAS;

  const idea = (
    <div className="encargo">
      <fieldset>
        <legend>¿Para qué la usarás? <small>Puedes elegir varios</small></legend>
        <div className="usos">
          {usos.map((u) => <Opcion key={u} tipo="checkbox" nombre={u} elegida={encargo.usos.includes(u)} onCambio={() => handleUsoCambio(u)} />)}
        </div>
      </fieldset>

      <fieldset>
        <legend>¿Qué estilo te gusta?</legend>
        <div className="estilos">
          {ESTILOS.map((e) => (
            <Opcion
              key={e.nombre} tipo="radio" {...e} elegida={encargo.estilo === e.nombre}
              onCambio={() => onCambio({ ...encargo, estilo: e.nombre })} onSenalar={(v) => setMirado(v ? e.nombre : null)}
            />
          ))}
        </div>
        <p className="ayuda descripcion">{ESTILOS.find((e) => e.nombre === (mirado ?? encargo.estilo))?.descripcion ?? "Señala o elige uno para saber cómo es."}</p>
      </fieldset>

      <div className="notas">
        <label htmlFor="notas">¿Algo más que debamos saber?</label>
        <textarea
          id="notas" rows={2} maxLength={MAX_NOTAS} aria-describedby="limite" placeholder="Tenemos dos gatos y queremos conservar la cómoda"
          value={encargo.notas} onChange={(e) => onCambio({ ...encargo, notas: e.target.value })}
        />
        <p id="limite" className="ayuda">{encargo.notas.length} de {MAX_NOTAS}{lleno && ". Has llegado al límite."}</p>
      </div>
    </div>
  );

  return (
    <main className="ficha">
      <div className="cabecera">
        <h2 id="t-ficha" ref={titulo} tabIndex={-1}>{estancia.nombre}</h2>
        <p className="suma"><strong>{formatoM2(estancia.superficie ?? 0)}</strong></p>
        {tamano && <p className="dimensiones">{formatoTamano(tamano)}</p>}
      </div>
      <div className="lateral">
        <Marcador {...comunes} plano={plano} editando={editando} onEditar={handleEditar} onHueco={onHueco} />
      </div>
      <Pestanas
        nombre="Datos de la estancia" activa={pestana} onCambio={setPestana}
        pestanas={[
          { id: "idea", nombre: "Tu idea", contenido: idea },
          {
            id: "medidas", nombre: "Medidas", revisar,
            contenido: <PanelMedidas {...comunes} tamano={tamano} />,
          },
        ]}
      />
      <button type="button" className="boton final" onClick={onVolver}>Volver al plano</button>
    </main>
  );
}
