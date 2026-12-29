import { franjaHueco } from "../shared/geometry";
import type { Elemento, Estancia } from "../shared/schema";

const MURO = 12;
const CAPA: Record<Elemento["colocacion"], number> = { alfombra: 0, suelo: 1, sobre_mueble: 2, pared: 3, techo: 4 };
const colorSeguro = (c: string) => (/^#[0-9a-f]{6}$/i.test(c) ? c : "#c9c9c9");

function contraste(hex: string) {
  const n = parseInt(colorSeguro(hex).slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 145 ? "#17262c" : "#ffffff";
}

export function Planta({ estancia, elementos = [], activo, onActivo }: {
  estancia: Estancia;
  elementos?: Elemento[];
  activo?: number | null;
  onActivo?: (i: number | null) => void;
}) {
  const { ancho, largo } = estancia;
  if (!(ancho > 0 && largo > 0)) return null;
  const margen = 46;
  const letra = Math.max(ancho, largo) / 27;
  const orden = elementos.map((e, i) => ({ e, i })).sort((a, b) => CAPA[a.e.colocacion] - CAPA[b.e.colocacion]);

  return (
    <svg
      className="planta" role="img"
      aria-label={`Planta de ${estancia.nombre}, ${ancho} por ${largo} centímetros`}
      viewBox={`${-margen} ${-margen} ${ancho + margen * 2} ${largo + margen * 2}`}
    >
      <rect x={-MURO} y={-MURO} width={ancho + MURO * 2} height={largo + MURO * 2} className="muro" />
      <rect width={ancho} height={largo} className="suelo" />

      {estancia.huecos.map((h, i) => {
        const r = franjaHueco(estancia, h, MURO);
        const fuera = { norte: [0, -MURO], sur: [0, MURO], oeste: [-MURO, 0], este: [MURO, 0] }[h.pared];
        const libre = franjaHueco(estancia, h, Math.min(h.ancho, 90));
        return (
          <g key={i}>
            {h.tipo !== "ventana" && (
              <rect x={libre.x} y={libre.y} width={Math.max(0, libre.ancho)} height={Math.max(0, libre.fondo)} className="libre" />
            )}
            <rect
              x={r.x + fuera[0]!} y={r.y + fuera[1]!} width={Math.max(0, r.ancho)} height={Math.max(0, r.fondo)}
              className={h.tipo === "ventana" || h.tipo === "balconera" ? "vidrio" : "abertura"}
            />
          </g>
        );
      })}

      {orden.map(({ e, i }) => {
        const redondo = e.colocacion === "techo" || e.categoria === "planta";
        const color = colorSeguro(e.color);
        const w = Math.max(0, e.ancho);
        const h = Math.max(0, e.fondo);
        return (
          <g
            key={i} onMouseEnter={() => onActivo?.(i)} onMouseLeave={() => onActivo?.(null)}
            className={`pieza ${e.colocacion}${activo === i ? " activa" : ""}`}
          >
            <title>{`${i + 1}. ${e.nombre}: ${e.ancho} × ${e.fondo} cm`}</title>
            <rect x={e.x} y={e.y} width={w} height={h} rx={redondo ? Math.min(w, h) / 2 : 3} fill={color} />
            <text
              x={e.x + w / 2} y={e.y + (e.colocacion === "alfombra" ? h - letra * 0.7 : e.colocacion === "techo" ? -letra * 0.6 : h / 2)} fontSize={letra}
              fill={e.colocacion === "techo" || e.colocacion === "pared" ? "#17262c" : contraste(color)}
            >{i + 1}</text>
          </g>
        );
      })}

      <text x={ancho / 2} y={-28} fontSize={letra} className="cota">{ancho} cm</text>
      <text x={-28} y={largo / 2} fontSize={letra} className="cota" transform={`rotate(-90 -28 ${largo / 2})`}>{largo} cm</text>
    </svg>
  );
}
