import type { RefObject } from "react";
import type { Encargo } from "@/common-app/encargos";
import type { Estancia } from "@/common-app/estancias";
import type { Plano } from "@/common-app/planos";
import { FilaEstancia, PlanoMarcado, Resumen } from "./components";
import type { Falta } from "./estancias.vm";

export function Estancias({ lista, plano, encargos, tamanoDe, activa, falta, onActivar, onSenalar, onEditar, onQuitar, onDisenar, onAnadir }: {
  lista: RefObject<HTMLUListElement | null>;
  plano: Plano;
  encargos: Record<number, Encargo>;
  tamanoDe: (e: Estancia) => string | null;
  activa: number | null;
  falta: Falta | null;
  onActivar: (id: number) => void;
  onSenalar: (id: number) => void;
  onEditar: (id: number, cambios: Partial<Estancia>) => void;
  onQuitar: (id: number) => void;
  onDisenar: (e: Estancia) => void;
  onAnadir: () => void;
}) {
  const { estancias } = plano;
  const mayor = Math.max(1, ...estancias.map((e) => e.superficie ?? 0));
  return (
    <main>
      <PlanoMarcado plano={plano} activa={activa} onSenalar={onSenalar} />
      <section aria-labelledby="t-estancias">
        <h2 id="t-estancias">{estancias.length === 1 ? "1 estancia" : `${estancias.length} estancias`}</h2>
        <Resumen plano={plano} />
        <ul ref={lista} className="estancias">
          {estancias.map((e, i) => (
            <FilaEstancia
              key={e.id} estancia={e} numero={i + 1} proporcion={(e.superficie ?? 0) / mayor}
              tamano={tamanoDe(e)} encargo={encargos[e.id]} activa={activa === e.id} falta={falta?.id === e.id ? falta.dato : null}
              onActivar={() => onActivar(e.id)} onEditar={(cambios) => onEditar(e.id, cambios)} onQuitar={() => onQuitar(e.id)} onDisenar={() => onDisenar(e)}
            />
          ))}
        </ul>
        <button type="button" className="boton claro" onClick={onAnadir}>Añadir estancia</button>
      </section>
    </main>
  );
}
