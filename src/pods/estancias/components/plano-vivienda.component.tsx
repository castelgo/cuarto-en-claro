import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Rect } from "@/common-app/medidas";
import type { Plano } from "@/common-app/planos";
import { separar } from "../etiqueta.business";
import "@/common-app/components/plano.styles.css";

/** La zona visible del plano, con las etiquetas de las estancias encima. La de la estancia iluminada se colorea. */
export function PlanoVivienda({ plano, vista, rects, zonas, iluminada, children }: {
  plano: Plano;
  vista: Rect;
  rects: Record<string, Rect | null>;
  zonas: { id: number; puntos: [number, number][] }[];
  iluminada: number | null;
  children: ReactNode;
}) {
  const marco = useRef<HTMLDivElement>(null);

  function repartir() {
    const etiquetas = [...marco.current!.querySelectorAll<HTMLElement>(".etiqueta")];
    etiquetas.forEach((e) => { e.style.setProperty("--dx", "0px"); e.style.setProperty("--dy", "0px"); });
    const origen = marco.current!.getBoundingClientRect();
    const enPixeles = (x: number) => ((x - vista.x) / vista.ancho) * origen.width;
    const cajas = etiquetas.map((e) => {
      const r = e.getBoundingClientRect();
      const estancia = rects[e.parentElement!.dataset.id!];
      return {
        x: r.x - origen.x, y: r.y - origen.y, ancho: r.width, alto: r.height,
        ...(estancia && { desde: enPixeles(estancia.x), hasta: enPixeles(estancia.x + estancia.ancho) }),
      };
    });
    separar(cajas, origen.width).forEach(({ dx, dy }, i) => {
      etiquetas[i]!.style.setProperty("--dx", `${dx}px`);
      etiquetas[i]!.style.setProperty("--dy", `${dy}px`);
    });
  }

  const reparto = useRef(repartir);
  reparto.current = repartir;
  const nombres = plano.estancias.map((e) => e.nombre).join("|");
  useLayoutEffect(repartir, [nombres, vista]);
  useLayoutEffect(() => {
    const observador = new ResizeObserver(() => reparto.current());
    observador.observe(marco.current!);
    void document.fonts.ready.then(() => { if (marco.current) reparto.current(); });
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={marco} className="plano vivienda" style={{ aspectRatio: vista.ancho / vista.alto, "--proporcion": vista.ancho / vista.alto } as CSSProperties}>
      <div className="hoja">
        <img
          src={plano.imagen} alt="Plano elegido"
          style={{ width: `${(plano.ancho / vista.ancho) * 100}%`, left: `${(-vista.x / vista.ancho) * 100}%`, top: `${(-vista.y / vista.alto) * 100}%` }}
        />
        <svg className="zonas" viewBox={`${vista.x} ${vista.y} ${vista.ancho} ${vista.alto}`} preserveAspectRatio="none" aria-hidden="true">
          {zonas.map(({ id, puntos }) => <polygon key={id} className={id === iluminada ? "iluminada" : undefined} points={puntos.join(" ")} />)}
        </svg>
      </div>
      {children}
    </div>
  );
}
