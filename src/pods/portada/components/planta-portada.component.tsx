import "./planta-portada.styles.css";

const ESTANCIAS = [
  [20, 20, 170, 170], [190, 20, 130, 170], [320, 20, 220, 360], [20, 190, 300, 56], [20, 246, 120, 134], [140, 246, 180, 134],
] as const;
// Huecos de puertas y ventanas: se dibujan borrando el tramo de pared.
const HUECOS = ["M120 190h42", "M212 190h42", "M320 200v36", "M52 246h36", "M206 246h42"];
const VENTANAS = ["M70 20h70", "M225 20h60", "M370 20h120", "M540 220v80"];

/** Planta esquemática de la portada. Mientras se lee un plano, las estancias se encienden una a una. */
export function PlantaPortada({ leyendo }: { leyendo: boolean }) {
  return (
    <svg className={`planta-portada${leyendo ? " leyendo" : ""}`} viewBox="0 0 560 400" aria-hidden="true">
      {ESTANCIAS.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} style={{ animationDelay: `${i * 0.35}s` }} />)}
      {HUECOS.map((d) => <path key={d} d={d} className="hueco" />)}
      {VENTANAS.map((d) => <g key={d}><path d={d} className="hueco" /><path d={d} className="ventana" /></g>)}
    </svg>
  );
}
