import type { Hueco } from "@/common-app/planos";
import "./leyenda.styles.css";

const TIPOS = [
  { tipo: "ventana", nombre: "Ventanas" },
  { tipo: "puerta", nombre: "Puertas" },
] as const;

/** Qué significa cada color del plano. Solo nombra lo que se ve en él. */
export function Leyenda({ huecos }: { huecos: Hueco[] }) {
  const presentes = TIPOS.filter(({ tipo }) => huecos.some((h) => h.tipo === tipo));
  if (!presentes.length) return null;
  return (
    <ul className="leyenda" aria-label="Leyenda del plano">
      {presentes.map(({ tipo, nombre }) => (
        <li key={tipo}>
          <svg className={`huecos-simbolo ${tipo}`} viewBox="0 0 20 16" aria-hidden="true">
            {tipo === "ventana"
              ? <><rect x="1" y="4" width="18" height="8" /><path className="vidrio" d="M1 8h18" /></>
              : <><path className="barrido" d="M4 14V2A12 12 0 0 1 16 14Z" /><path className="hoja" d="M4 14V2" /></>}
          </svg>
          {nombre}
        </li>
      ))}
    </ul>
  );
}
