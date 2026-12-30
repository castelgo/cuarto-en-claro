import { useRef, useState, type CSSProperties, type RefObject } from "react";
import { Popup } from "@/common-app/components";
import type { Rect } from "@/common-app/medidas";
import { ABATIBLES, trazoDeHoja, type Hueco } from "@/common-app/planos";
import { FormularioHueco, type CambiosHueco } from "./formulario-hueco.component";
import "./huecos-plano.styles.css";

/** Hoja abierta y arco que barre, en las unidades del plano. */
function Hoja({ hueco }: { hueco: Hueco }) {
  const apertura = ABATIBLES.find((a) => a === hueco.apertura);
  if (!apertura) return null;
  const { bisagra, abierta, cerrada } = trazoDeHoja(hueco, apertura);
  const radio = hueco.horizontal ? hueco.rect.ancho : hueco.rect.alto;
  // El arco va por el lado corto: su sentido depende de dónde quedan la hoja abierta y la cerrada.
  const giro = (abierta[0] - bisagra[0]) * (cerrada[1] - bisagra[1]) - (abierta[1] - bisagra[1]) * (cerrada[0] - bisagra[0]) > 0 ? 1 : 0;
  return (
    <>
      <path className="barrido" d={`M${bisagra}L${abierta}A${radio} ${radio} 0 0 ${giro} ${cerrada}Z`} />
      <path className="hoja" d={`M${bisagra}L${abierta}`} />
    </>
  );
}

/** Puertas y ventanas sobre el plano. Al pulsar una se abre un popup para corregirla. */
export function HuecosPlano({ huecos, vista, escala, bloqueado, dentroDe, onCambio }: {
  huecos: Hueco[];
  vista: Rect;
  escala: number | null;
  /** Se ven, pero no se pueden pulsar. */
  bloqueado: boolean;
  dentroDe: RefObject<HTMLElement | null>;
  onCambio: (id: number, cambios: CambiosHueco) => void;
}) {
  const [abierto, setAbierto] = useState<number | null>(null);
  const ancla = useRef<HTMLButtonElement | null>(null);
  const elegido = bloqueado ? undefined : huecos.find((h) => h.id === abierto);
  const ancho = ({ horizontal, rect }: Hueco) => (escala ? (horizontal ? rect.ancho : rect.alto) * escala : null);
  const metros = (h: Hueco) => ancho(h)?.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sitio = ({ rect }: Hueco): CSSProperties => ({
    left: `${((rect.x + rect.ancho / 2 - vista.x) / vista.ancho) * 100}%`, top: `${((rect.y + rect.alto / 2 - vista.y) / vista.alto) * 100}%`,
    width: `${(rect.ancho / vista.ancho) * 100}%`, height: `${(rect.alto / vista.alto) * 100}%`,
  });

  return (
    <>
      <svg className="huecos" viewBox={`${vista.x} ${vista.y} ${vista.ancho} ${vista.alto}`} preserveAspectRatio="none" aria-hidden="true">
        {huecos.map((h) => {
          const { x, y, ancho: w, alto } = h.rect;
          const medio = h.horizontal ? `M${x} ${y + alto / 2}h${w}` : `M${x + w / 2} ${y}v${alto}`;
          return (
            <g key={h.id} className={h.tipo}>
              {h.tipo === "puerta" && <Hoja hueco={h} />}
              <rect x={x} y={y} width={w} height={alto} />
              {(h.tipo === "ventana" || h.apertura === "corredera") && <path className={h.tipo === "ventana" ? "vidrio" : "corredera"} d={medio} />}
            </g>
          );
        })}
      </svg>
      {!bloqueado && huecos.map((h) => (
        <button
          key={h.id} type="button" className="hueco" style={sitio(h)} aria-expanded={abierto === h.id}
          aria-label={`${h.tipo === "puerta" ? "Puerta" : "Ventana"}${metros(h) ? ` de ${metros(h)} m` : ""}`}
          onClick={(e) => { ancla.current = e.currentTarget; setAbierto(abierto === h.id ? null : h.id); }}
        />
      ))}
      {elegido && (
        <Popup
          key={elegido.id} ancla={ancla} dentroDe={dentroDe} nombre="Datos de la puerta o ventana" conFoco alLado
          onCerrar={(motivo) => { setAbierto(null); if (motivo === "escape") ancla.current?.focus(); }}
        >
          <FormularioHueco hueco={elegido} metros={metros(elegido)} onCambio={(cambios) => { onCambio(elegido.id, cambios); if (cambios.quitado) setAbierto(null); }} />
        </Popup>
      )}
    </>
  );
}
