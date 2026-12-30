import "./boton-icono.styles.css";

const ICONOS = {
  acercar: "M7 2.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9M10.3 10.3l3.2 3.2M7 5v4M5 7h4",
  alejar: "M7 2.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9M10.3 10.3l3.2 3.2M5 7h4",
  ajustar: "M2.5 5.5v-3h3M10.5 2.5h3v3M13.5 10.5v3h-3M5.5 13.5h-3v-3M8 5.5v5M5.5 8h5",
  deshacer: "M5.5 3L2.5 6l3 3M2.5 6h7a4 4 0 0 1 0 8H6",
  rehacer: "M10.5 3l3 3-3 3M13.5 6h-7a4 4 0 0 0 0 8H10",
  listo: "M3 8.5l3.2 3.2L13 4.8",
};

/** Botón cuadrado con un icono. Su nombre se lee al señalarlo. Sin «onClick» se ve apagado, pero no pierde el foco. */
export function BotonIcono({ icono, nombre, atajo, activo = false, onClick }: { icono: keyof typeof ICONOS; nombre: string; atajo?: string; activo?: boolean; onClick: (() => void) | null }) {
  return (
    <button type="button" className={`boton-icono${activo ? " activo" : ""}`} aria-label={nombre} aria-disabled={!onClick || undefined} data-nombre={atajo ? `${nombre} (${atajo})` : nombre} onClick={onClick ?? undefined}>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONOS[icono]} /></svg>
    </button>
  );
}
