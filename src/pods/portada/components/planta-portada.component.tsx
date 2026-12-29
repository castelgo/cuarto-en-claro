import type { CSSProperties } from "react";
import "./planta-portada.styles.css";

/** Habitaciones en el orden en que se encienden. */
const HABITACIONES = [
  [320, 20, 220, 360], [20, 190, 300, 56], [20, 20, 170, 170], [190, 20, 130, 170], [140, 246, 180, 134], [20, 246, 120, 134],
] as const;
// Huecos de puertas y ventanas: se dibujan borrando el tramo de pared.
const PUERTAS = [
  ["M20 202v34", "M20 202h34a34 34 0 0 1-34 34"], ["M120 190h42", "M120 190v-42a42 42 0 0 1 42 42"], ["M212 190h42", "M212 190v-42a42 42 0 0 1 42 42"],
  ["M320 200v36", "M320 200h36a36 36 0 0 1-36 36"], ["M52 246h36", "M52 246v36a36 36 0 0 0 36-36"], ["M206 246h42", "M206 246v42a42 42 0 0 0 42-42"],
] as const;
const VENTANAS = ["M70 20h70", "M225 20h60", "M370 20h120", "M540 220v80"];

/** Señal de que se está leyendo un plano: una planta que se dibuja y cuyas habitaciones se encienden una a una. */
export function PlantaPortada() {
  const turno = (i: number) => ({ "--turno": i }) as CSSProperties;
  return (
    <svg className="planta-portada" viewBox="10 10 540 380" aria-hidden="true">
      {HABITACIONES.map(([x, y, w, h], i) => <rect key={i} className="luz" x={x} y={y} width={w} height={h} style={turno(i)} />)}
      {HABITACIONES.map(([x, y, w, h], i) => <rect key={i} className="muro" pathLength={1} x={x} y={y} width={w} height={h} style={turno(i)} />)}
      {PUERTAS.map(([hueco, hoja]) => <g key={hueco}><path d={hueco} className="hueco" /><path d={hoja} className="hoja" /></g>)}
      {VENTANAS.map((d) => <g key={d}><path d={d} className="hueco" /><path d={d} className="hoja" /></g>)}
    </svg>
  );
}
