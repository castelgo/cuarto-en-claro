import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Estancia } from "@/common-app/estancias";
import {
  avisoDeMedidas, centroDe, conRecorte, conRect, contorno, estimarEscala, horizontal, ladoDe, mover, moverEntrante, rectInicial, tramo,
  type Escala, type Lado, type Medidas, type Pared, type Rect,
} from "@/common-app/medidas";
import { centradaEn, sobreRotulo, type Plano } from "@/common-app/planos";
import { BotonIcono } from "./boton-icono.component";
import "@/common-app/components/plano.styles.css";
import "./marcador.styles.css";

const PROPORCION = 4 / 3;
const TIRADORES: [string, Lado[]][] = [
  ["lado superior", ["arriba"]], ["lado derecho", ["derecha"]], ["lado inferior", ["abajo"]], ["lado izquierdo", ["izquierda"]],
  ["esquina superior izquierda", ["arriba", "izquierda"]], ["esquina superior derecha", ["arriba", "derecha"]],
  ["esquina inferior derecha", ["abajo", "derecha"]], ["esquina inferior izquierda", ["abajo", "izquierda"]],
];
const TIRADORES_ENTRANTE: [string, Pared[]][] = [
  ["lado horizontal del entrante", ["entrante-h"]], ["lado vertical del entrante", ["entrante-v"]], ["esquina del entrante", ["entrante-h", "entrante-v"]],
];
const CSS_LADO = { arriba: "top", derecha: "right", abajo: "bottom", izquierda: "left" } as const;
const porCiento = (n: number) => `${n * 100}%`;
const FLECHAS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** La hoja completa, centrada en una vista con la misma proporción que la ampliada: así nada cambia de sitio al alejar. */
function hojaEntera({ ancho, alto }: Plano): Rect {
  const vista = { ancho: Math.max(ancho, alto * PROPORCION), alto: Math.max(alto, ancho / PROPORCION) };
  return { x: (ancho - vista.ancho) / 2, y: (alto - vista.alto) / 2, ...vista };
}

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

interface Inicio { x: number; y: number; medidas: Medidas }

export function Marcador({ plano, estancia, medidas, referencia, editando, onEditar, onCambio }: {
  plano: Plano;
  estancia: Estancia;
  medidas: Medidas;
  referencia: Escala | null;
  editando: boolean;
  onEditar: (v: boolean) => void;
  onCambio: (m: Medidas) => void;
}) {
  const { rect, recorte } = medidas;
  const puntos = contorno(recorte);
  const mascara = useId();
  // Muros dentro de lo marcado, en tantos por ciento del rectángulo: ahí no se pinta la estancia.
  const muros = rect
    ? (plano.muros ?? [])
      .filter((m) => m.x < rect.x + rect.ancho && m.x + m.ancho > rect.x && m.y < rect.y + rect.alto && m.y + m.alto > rect.y)
      .map((m) => ({ x: ((m.x - rect.x) / rect.ancho) * 100, y: ((m.y - rect.y) / rect.alto) * 100, width: (m.ancho / rect.ancho) * 100, height: (m.alto / rect.alto) * 100 }))
    : [];
  const { posicion } = estancia;
  const entero = hojaEntera(plano);
  const escala = referencia?.valor ?? estimarEscala(plano.estancias);
  const parcial = avisoDeMedidas(estancia, medidas, referencia) === "parcial";
  const [cerca, setCerca] = useState(() => acercar(plano, estancia, rect, escala, parcial));
  const acercada = acercar(plano, estancia, rect, escala, parcial);
  const vista = cerca ?? entero;
  const marco = useRef<HTMLDivElement>(null);
  const arrastre = useRef<Inicio | null>(null);

  // El nombre, en el centro de la estancia y sin pasarse de su ancho; si no se conoce su zona, encima del rótulo original.
  const centro = centroDe(medidas);
  const sitio = centro
    ? { ...centradaEn(centro, vista), "--ancho": `${(rect!.ancho / vista.ancho) * 92}cqw` } as CSSProperties
    : posicion && sobreRotulo(posicion, plano, vista);

  const izquierda = (x: number) => `${((x - vista.x) / vista.ancho) * 100}%`;
  const arriba = (y: number) => `${((y - vista.y) / vista.alto) * 100}%`;

  /** Coloca un tirador en el centro de su pared. */
  const enMedio = (p: Pared): CSSProperties => {
    const { inicio, largo } = tramo(p, recorte);
    return { [horizontal(p) ? "left" : "top"]: `calc(${porCiento(inicio + largo / 2)} - 1.1rem)` };
  };

  function handleEmpezar() {
    if (!rect) {
      const centro = posicion ?? { x: plano.ancho / 2, y: plano.alto / 2 };
      const nuevo = rectInicial(centro, estancia.superficie ?? 0, escala, vista.ancho * 0.3, plano);
      // Lo que ya se hubiera escrito a mano se respeta hasta que se mueva el rectángulo.
      onCambio({ ...medidas, rect: nuevo });
    }
    onEditar(true);
  }

  /** Eventos comunes: el puntero queda capturado para poder salirse del tirador al arrastrar. */
  const alArrastrar = (mueve: (e: PointerEvent, inicio: Inicio) => void) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || !rect) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      arrastre.current = { x: e.clientX, y: e.clientY, medidas };
    },
    onPointerMove: (e: PointerEvent) => { if (arrastre.current) mueve(e, arrastre.current); },
    onPointerUp: () => { arrastre.current = null; },
    onPointerCancel: () => { arrastre.current = null; },
  });

  /** Mueve lados del rectángulo, paredes del entrante o, sin ninguno, todo el conjunto. */
  const desplazar = (m: Medidas, paredes: Pared[], dx: number, dy: number) => {
    const r = m.rect!;
    if (m.recorte && paredes.some((p) => p.startsWith("entrante"))) return conRecorte(m, moverEntrante(m.recorte, paredes, dx / r.ancho, dy / r.alto));
    return conRect(m, mover(r, paredes as Lado[], dx, dy, plano), !paredes.length);
  };
  const tirador = (lados: Pared[]) => ({
    ...alArrastrar((e, inicio) => {
      const unidad = vista.ancho / marco.current!.clientWidth;
      const [dx, dy] = [(e.clientX - inicio.x) * unidad, (e.clientY - inicio.y) * unidad];
      if (dx || dy) onCambio(desplazar(inicio.medidas, lados, dx, dy));
    }),
    onKeyDown: (e: KeyboardEvent) => {
      const flecha = FLECHAS[e.key];
      if (!flecha || !rect) return;
      e.preventDefault();
      const paso = plano.ancho * (e.shiftKey ? 0.01 : 0.001);
      onCambio(desplazar(medidas, lados, flecha[0] * paso, flecha[1] * paso));
    },
  });

  return (
    <>
      <div className="con-herramientas" style={{ "--proporcion": PROPORCION } as CSSProperties}>
        <div className="plano ampliado" ref={marco} style={{ aspectRatio: PROPORCION }}>
          <img
            src={plano.imagen} draggable={false} alt={cerca ? `Zona del plano alrededor de ${estancia.nombre}` : "Plano completo"}
            style={{ width: `${(plano.ancho / vista.ancho) * 100}%`, left: izquierda(0), top: arriba(0) }}
          />
          {sitio && !editando && (
            <span className="etiqueta elegida" aria-hidden="true" style={sitio}>{estancia.nombre}</span>
          )}
          {rect && (
            <div
              className={`cuarto${editando ? " editando" : ""}`}
              style={{ left: izquierda(rect.x), top: arriba(rect.y), width: `${(rect.ancho / vista.ancho) * 100}%`, height: `${(rect.alto / vista.alto) * 100}%` }}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <mask id={mascara} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
                  <rect width="100" height="100" fill="#fff" />
                  {muros.map((m, i) => <rect key={i} {...m} fill="#000" />)}
                </mask>
                <polygon className="suelo" mask={`url(#${mascara})`} points={puntos.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")} />
                <polygon points={puntos.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")} />
              </svg>
              {editando && (
                <button
                  type="button" className="interior" aria-label={recorte ? "Mover la estancia entera" : "Mover el rectángulo entero"}
                  style={{ clipPath: `polygon(${puntos.map(([x, y]) => `${porCiento(x)} ${porCiento(y)}`).join(",")})` }} {...tirador([])}
                />
              )}
              {editando && TIRADORES.filter(([, lados]) => lados.join("-") !== recorte?.esquina).map(([nombre, lados]) => (
                <button
                  key={nombre} type="button" className={`tirador ${lados.join(" ")}`} aria-label={`Mover ${nombre}`}
                  style={lados.length === 1 ? enMedio(lados[0]!) : undefined} {...tirador(lados)}
                />
              ))}
              {editando && recorte && TIRADORES_ENTRANTE.map(([nombre, paredes]) => (
                <button
                  key={nombre} type="button" aria-label={`Mover ${nombre}`}
                  className={`tirador ${paredes.length === 1 ? ladoDe(paredes[0]!, recorte) : `vertice ${recorte.esquina}`}`}
                  style={paredes.length === 1
                    ? { ...enMedio(paredes[0]!), [CSS_LADO[ladoDe(paredes[0]!, recorte)]]: `calc(${porCiento(tramo(paredes[0]!, recorte).fondo)} - 1.95rem)` }
                    : { left: `calc(${porCiento(puntos[5]![0])} - 1.1rem)`, top: `calc(${porCiento(puntos[5]![1])} - 1.1rem)` }}
                  {...tirador(paredes)}
                />
              ))}
            </div>
          )}
        </div>
        <div className="herramientas">
          {(cerca || acercada) && <BotonIcono icono={cerca ? "alejar" : "acercar"} nombre={cerca ? "Ver plano completo" : "Acercar"} onClick={() => setCerca(cerca ? null : acercada)} />}
          <BotonIcono
            icono={editando ? "listo" : "ajustar"} activo={editando} nombre={editando ? "Listo" : rect ? "Ajustar en el plano" : "Marcar en el plano"}
            onClick={() => (editando ? onEditar(false) : handleEmpezar())}
          />
        </div>
      </div>
      {editando && <p className="nota">Lleva los lados a las paredes interiores. También puedes usar las flechas del teclado, y Mayúsculas para ir más deprisa.</p>}
      {!posicion && !rect && !editando && <p className="nota">Esta estancia no está señalada en el plano, así que lo ves completo.</p>}
    </>
  );
}
