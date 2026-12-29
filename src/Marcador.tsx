import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Estancia } from "./estancias";
import type { Plano } from "./leerPlano";
import {
  aDistancia, avisoDeMedidas, distancia, enPared, estimarEscala, horizontal, largoDePared, mover, nombreDeHueco, rectInicial,
  type Escala, type Hueco, type Medidas, type Pared, type Rect, type Tamano,
} from "./medidas";

const PROPORCION = 4 / 3;
const TIRADORES: [string, Pared[]][] = [
  ["lado superior", ["arriba"]], ["lado derecho", ["derecha"]], ["lado inferior", ["abajo"]], ["lado izquierdo", ["izquierda"]],
  ["esquina superior izquierda", ["arriba", "izquierda"]], ["esquina superior derecha", ["arriba", "derecha"]],
  ["esquina inferior derecha", ["abajo", "derecha"]], ["esquina inferior izquierda", ["abajo", "izquierda"]],
];
const FLECHAS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * Zona visible: los alrededores del rectángulo o, si no hay, los del rótulo. Como el rótulo puede estar en un
 * extremo, deja sitio para la estancia hacia todos los lados. Si no cabe o no se puede estimar, el plano entero.
 */
function acercar(plano: Plano, { posicion, superficie }: Estancia, rect: Rect | null, escala: number | null, parcial: boolean): Rect | null {
  const centro = rect ? { x: rect.x + rect.ancho / 2, y: rect.y + rect.alto / 2 } : posicion;
  if (!centro) return null;
  if (!rect && !escala) return null;
  const ancho = rect
    ? Math.max(1.6 * rect.ancho, 1.4 * rect.alto * PROPORCION) * (parcial ? 1.6 : 1) // si falta una parte, que se vea
    : ((2.5 * Math.sqrt(superficie ?? 0) + 1) / escala!) * PROPORCION;
  if (ancho > Math.min(plano.ancho, plano.alto * PROPORCION)) return null;
  const alto = ancho / PROPORCION;
  const dentro = (n: number, max: number) => Math.max(0, Math.min(n, max));
  return { x: dentro(centro.x - ancho / 2, plano.ancho - ancho), y: dentro(centro.y - alto / 2, plano.alto - alto), ancho, alto };
}

export function Marcador({ plano, estancia, numero, medidas, tamano, referencia, editando, onEditar, senalado, onSenalar, onCambio }: {
  plano: Plano;
  estancia: Estancia;
  numero: number;
  medidas: Medidas;
  tamano: Tamano | null;
  referencia: Escala | null;
  editando: boolean;
  onEditar: (v: boolean) => void;
  senalado: number | null;
  onSenalar: (id: number) => void;
  onCambio: (m: Medidas) => void;
}) {
  const { rect, huecos } = medidas;
  const { posicion } = estancia;
  const entero: Rect = { x: 0, y: 0, ancho: plano.ancho, alto: plano.alto };
  const escala = referencia?.valor ?? estimarEscala(plano.estancias);
  const parcial = avisoDeMedidas(estancia, medidas, referencia) === "parcial";
  const [cerca, setCerca] = useState(() => acercar(plano, estancia, rect, escala, parcial));
  const vista = cerca ?? entero;
  const marco = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; y: number; rect: Rect } | null>(null);

  const izquierda = (x: number) => `${((x - vista.x) / vista.ancho) * 100}%`;
  const arriba = (y: number) => `${((y - vista.y) / vista.alto) * 100}%`;
  const ponerRect = (r: Rect) => onCambio({ ...medidas, rect: r, escritas: null, usaCotas: false });

  function empezar() {
    if (!rect) {
      const centro = posicion ?? { x: plano.ancho / 2, y: plano.alto / 2 };
      const nuevo = rectInicial(centro, estancia.superficie ?? 0, escala, vista.ancho * 0.3, plano);
      // Lo que ya se hubiera escrito a mano se respeta hasta que se mueva el rectángulo.
      onCambio({ ...medidas, rect: nuevo });
    }
    onEditar(true);
  }

  /** Eventos comunes: el puntero queda capturado para poder salirse del tirador al arrastrar. */
  const alArrastrar = (mueve: (e: PointerEvent, inicio: { x: number; y: number; rect: Rect }) => void) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || !rect) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      arrastre.current = { x: e.clientX, y: e.clientY, rect };
    },
    onPointerMove: (e: PointerEvent) => { if (arrastre.current) mueve(e, arrastre.current); },
    onPointerUp: () => { arrastre.current = null; },
    onPointerCancel: () => { arrastre.current = null; },
  });

  const tirador = (lados: Pared[]) => ({
    ...alArrastrar((e, inicio) => {
      const unidad = vista.ancho / marco.current!.clientWidth;
      const [dx, dy] = [(e.clientX - inicio.x) * unidad, (e.clientY - inicio.y) * unidad];
      if (dx || dy) ponerRect(mover(inicio.rect, lados, dx, dy, plano));
    }),
    onKeyDown: (e: KeyboardEvent) => {
      const flecha = FLECHAS[e.key];
      if (!flecha || !rect) return;
      e.preventDefault();
      const paso = plano.ancho * (e.shiftKey ? 0.01 : 0.001);
      ponerRect(mover(rect, lados, flecha[0] * paso, flecha[1] * paso, plano));
    },
  });

  const cambiarHueco = (h: Hueco) => onCambio({ ...medidas, huecos: huecos.map((o) => (o.id === h.id ? h : o)) });
  const tiradorDeHueco = (h: Hueco) => ({
    ...alArrastrar((e, inicio) => {
      if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < 3) return;
      const caja = marco.current!.getBoundingClientRect();
      const unidad = vista.ancho / marco.current!.clientWidth;
      cambiarHueco({ ...h, ...enPared(rect!, vista.x + (e.clientX - caja.left) * unidad, vista.y + (e.clientY - caja.top) * unidad) });
    }),
    onKeyDown: (e: KeyboardEvent) => {
      const flecha = FLECHAS[e.key];
      if (!flecha || !tamano) return;
      e.preventDefault();
      const sentido = horizontal(h.pared) ? flecha[0] : flecha[1];
      if (sentido) cambiarHueco(aDistancia(h, distancia(h, tamano) + sentido * (e.shiftKey ? 0.25 : 0.05), tamano));
    },
  });

  return (
    <>
      <div className="plano ampliado" ref={marco} style={{ aspectRatio: vista.ancho / vista.alto, "--proporcion": vista.ancho / vista.alto } as CSSProperties}>
        <img
          src={plano.imagen} draggable={false} alt={cerca ? `Zona del plano alrededor de ${estancia.nombre}` : "Plano completo"}
          style={{ width: `${(plano.ancho / vista.ancho) * 100}%`, left: izquierda(0), top: arriba(0) }}
        />
        {posicion && !editando && (
          <span className="marca elegida" aria-hidden="true" style={{ left: izquierda(posicion.x), top: arriba(posicion.y) }}>{numero}</span>
        )}
        {rect && (
          <div
            className={`cuarto${editando ? " editando" : ""}`}
            style={{ left: izquierda(rect.x), top: arriba(rect.y), width: `${(rect.ancho / vista.ancho) * 100}%`, height: `${(rect.alto / vista.alto) * 100}%` }}
          >
            {editando && <button type="button" className="interior" aria-label="Mover el rectángulo entero" {...tirador([])} />}
            {editando && TIRADORES.map(([nombre, lados]) => (
              <button key={nombre} type="button" className={`tirador ${lados.join(" ")}`} aria-label={`Mover ${nombre}`} {...tirador(lados)} />
            ))}
            {tamano && huecos.map((h) => {
              const pared = largoDePared(h.pared, tamano);
              const inicio = `${(distancia(h, tamano) / pared) * 100}%`;
              const largo = `${Math.min(1, h.ancho / pared) * 100}%`;
              return (
                <button
                  key={h.id} type="button" disabled={!editando} aria-label={`Mover ${nombreDeHueco(h, huecos)}`}
                  className={`hueco ${h.tipo} ${h.pared}${senalado === h.id ? " senalado" : ""}`}
                  style={horizontal(h.pared) ? { left: inicio, width: largo } : { top: inicio, height: largo }}
                  onFocus={() => onSenalar(h.id)} {...tiradorDeHueco(h)}
                />
              );
            })}
          </div>
        )}
      </div>
      <div className="acciones">
        <button type="button" className={`boton${editando ? "" : " claro"}`} onClick={() => (editando ? onEditar(false) : empezar())}>
          {editando ? "Listo" : rect ? "Ajustar en el plano" : "Marcar en el plano"}
        </button>
        {(cerca || acercar(plano, estancia, rect, escala, parcial)) && (
          <button type="button" className="boton claro" onClick={() => setCerca(cerca ? null : acercar(plano, estancia, rect, escala, parcial))}>
            {cerca ? "Ver plano completo" : "Acercar"}
          </button>
        )}
      </div>
      {editando && <p className="nota">Lleva los lados a las paredes interiores. También puedes usar las flechas del teclado, y Mayúsculas para ir más deprisa.</p>}
      {!posicion && !rect && !editando && <p className="nota">Esta estancia no está señalada en el plano, así que lo ves completo.</p>}
    </>
  );
}
