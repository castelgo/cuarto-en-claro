import type { Plano } from "@/common-app/planos";
import "@/common-app/components/plano.styles.css";

export function PlanoMarcado({ plano, activa, onSenalar }: { plano: Plano; activa: number | null; onSenalar: (id: number) => void }) {
  return (
    <div className="plano">
      <img src={plano.imagen} alt="Plano elegido" />
      {plano.estancias.map((e, i) => e.posicion && (
        <button
          key={e.id} type="button" className="marca" title={e.nombre}
          aria-label={`Señalar ${e.nombre || "estancia sin nombre"}`} aria-pressed={activa === e.id}
          style={{ left: `${(e.posicion.x / plano.ancho) * 100}%`, top: `${(e.posicion.y / plano.alto) * 100}%` }}
          onClick={() => onSenalar(e.id)}
        >{i + 1}</button>
      ))}
    </div>
  );
}
