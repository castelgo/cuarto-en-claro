import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Estancia } from "@/common-app/estancias";
import {
  avisoDeMedidas, centroDe, conRecorte, conRect, contorno, esquinaDe, esquinasLibres, estimarEscala, horizontal, ladoDe, mover, moverRecorte, PLAZO_SEGUIDO, recortar, rectInicial, sinRecorte, tramo, verticeDe,
  type Escala, type Esquina, type Gesto, type Lado, type Medidas, type Pared, type Recorte, type Rect,
} from "@/common-app/medidas";
import { centradaEn, huecosDe, sobreRotulo, type Plano } from "@/common-app/planos";
import { BotonIcono } from "./boton-icono.component";
import type { CambiosHueco } from "./formulario-hueco.component";
import { HuecosPlano } from "./huecos-plano.component";
import { Leyenda } from "./leyenda.component";
import "@/common-app/components/plano.styles.css";
import "./marcador.styles.css";

/** Proporción de la vista con la que se decide si la estancia se puede ampliar. */
const PROPORCION = 4 / 3;
const TIRADORES: [string, Lado[]][] = [
  ["lado superior", ["arriba"]], ["lado derecho", ["derecha"]], ["lado inferior", ["abajo"]], ["lado izquierdo", ["izquierda"]],
  ["esquina superior izquierda", ["arriba", "izquierda"]], ["esquina superior derecha", ["arriba", "derecha"]],
  ["esquina inferior derecha", ["abajo", "derecha"]], ["esquina inferior izquierda", ["abajo", "izquierda"]],
];
const ESQUINA: Record<Esquina, string> = {
  "arriba-izquierda": "superior izquierda", "arriba-derecha": "superior derecha", "abajo-izquierda": "inferior izquierda", "abajo-derecha": "inferior derecha",
};
/** En píxeles: lo que deben medir los lados de un recorte para que sus puntos no se tapen entre sí ni con su «×», y la pared libre que pide un «+», solo o con otro enfrente. */
const SITIO_TIRADOR = { corto: 48, largo: 72 };
const SITIO_MAS = { solo: 52, dos: 64 };
/** Con menos sitio, los botones de los rincones se acercan a las paredes. */
const SITIO_HOLGADO = 90;
/** Lo que debe medir un recorte para que su «×» quepa en el propio rincón. */
const SITIO_QUITAR = 40;
const CSS_LADO = { arriba: "top", derecha: "right", abajo: "bottom", izquierda: "left" } as const;
const porCiento = (n: number) => `${n * 100}%`;
const FLECHAS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** La hoja completa, centrada en una vista con la misma proporción que la ampliada: así nada cambia de sitio al alejar. */
function hojaEntera({ ancho, alto }: Plano, proporcion: number): Rect {
  const vista = { ancho: Math.max(ancho, alto * proporcion), alto: Math.max(alto, ancho / proporcion) };
  return { x: (ancho - vista.ancho) / 2, y: (alto - vista.alto) / 2, ...vista };
}

/**
 * Zona visible: los alrededores del rectángulo o, si no hay, los del rótulo. Como el rótulo puede estar en un
 * extremo, deja sitio para la estancia hacia todos los lados. Si no cabe o no se puede estimar, el plano entero.
 */
function acercar(plano: Plano, { posicion, superficie }: Estancia, rect: Rect | null, escala: number | null, parcial: boolean, proporcion: number): Rect | null {
  const centro = rect ? { x: rect.x + rect.ancho / 2, y: rect.y + rect.alto / 2 } : posicion;
  if (!centro) return null;
  if (!rect && !escala) return null;
  const anchoCon = (p: number) => rect
    ? Math.max(1.6 * rect.ancho, 1.4 * rect.alto * p) * (parcial ? 1.6 : 1) // si falta una parte, que se vea
    : ((2.5 * Math.sqrt(superficie ?? 0) + 1) / escala!) * p;
  if (anchoCon(PROPORCION) > Math.min(plano.ancho, plano.alto * PROPORCION)) return null;
  const ancho = anchoCon(proporcion);
  const alto = ancho / proporcion;
  // Sin salirse de la hoja; si la vista es mayor, la hoja va centrada.
  const dentro = (n: number, max: number) => (max < 0 ? max / 2 : Math.max(0, Math.min(n, max)));
  return { x: dentro(centro.x - ancho / 2, plano.ancho - ancho), y: dentro(centro.y - alto / 2, plano.alto - alto), ancho, alto };
}

interface Inicio { x: number; y: number; medidas: Medidas; gesto: Gesto }

export function Marcador({ plano, estancia, medidas, referencia, editando, onEditar, onDeshacer, onRehacer, onCambio, onHueco }: {
  plano: Plano;
  estancia: Estancia;
  medidas: Medidas;
  referencia: Escala | null;
  editando: boolean;
  onEditar: (v: boolean) => void;
  /** Vacíos si no hay nada que deshacer o rehacer. */
  onDeshacer: (() => void) | null;
  onRehacer: (() => void) | null;
  onCambio: (m: Medidas, gesto?: Gesto) => void;
  onHueco: (id: number, cambios: CambiosHueco) => void;
}) {
  const { rect, recortes } = medidas;
  const puntos = contorno(recortes);
  const mascara = useId();
  // Muros dentro de lo marcado, en tantos por ciento del rectángulo: ahí no se pinta la estancia.
  const muros = rect
    ? (plano.muros ?? [])
      .filter((m) => m.x < rect.x + rect.ancho && m.x + m.ancho > rect.x && m.y < rect.y + rect.alto && m.y + m.alto > rect.y)
      .map((m) => ({ x: ((m.x - rect.x) / rect.ancho) * 100, y: ((m.y - rect.y) / rect.alto) * 100, width: (m.ancho / rect.ancho) * 100, height: (m.alto / rect.alto) * 100 }))
    : [];
  const { posicion } = estancia;
  const escala = referencia?.valor ?? estimarEscala(plano.estancias);
  const parcial = avisoDeMedidas(estancia, medidas, referencia) === "parcial";
  const [marcoVisto, setMarcoVisto] = useState({ ancho: 0, proporcion: PROPORCION });
  const { ancho: anchoMarco, proporcion } = marcoVisto;
  // Lo que se encuadra se fija al abrir o al acercar: así la vista no se mueve mientras se ajusta.
  const [encuadre, setEncuadre] = useState({ rect, escala, parcial, lejos: false });
  const cerca = encuadre.lejos ? null : acercar(plano, estancia, encuadre.rect, encuadre.escala, encuadre.parcial, proporcion);
  const acercada = acercar(plano, estancia, rect, escala, parcial, proporcion);
  const vista = cerca ?? hojaEntera(plano, proporcion);
  const huecos = huecosDe(medidas, plano.huecos);
  const visibles = huecos.filter((h) => !h.quitado);
  const quitados = huecos.filter((h) => h.quitado);
  const zona = useRef<HTMLDivElement>(null);
  const marco = useRef<HTMLDivElement>(null);
  const arrastre = useRef<Inicio | null>(null);
  // Antes de pintar, para que el plano no dé un salto al abrirse.
  useLayoutEffect(() => {
    const medirMarco = () => {
      const { clientWidth: ancho, clientHeight: alto } = marco.current!;
      if (ancho && alto) setMarcoVisto({ ancho, proporcion: ancho / alto });
    };
    medirMarco();
    const observador = new ResizeObserver(medirMarco);
    observador.observe(marco.current!);
    return () => observador.disconnect();
  }, []);

  // El nombre, en el centro de la estancia y sin pasarse de su ancho; si no se conoce su zona, encima del rótulo original.
  const centro = centroDe(medidas);
  const sitio = centro
    ? { ...centradaEn(centro, vista), "--ancho": `${(rect!.ancho / vista.ancho) * 92}cqw` } as CSSProperties
    : posicion && sobreRotulo(posicion, plano, vista);

  const izquierda = (x: number) => `${((x - vista.x) / vista.ancho) * 100}%`;
  const arriba = (y: number) => `${((y - vista.y) / vista.alto) * 100}%`;

  /** Coloca un tirador en el centro de su pared. */
  const enMedio = (p: Pared): CSSProperties => {
    const { inicio, largo } = tramo(p, recortes);
    return { [horizontal(p) ? "left" : "top"]: `calc(${porCiento(inicio + largo / 2)} - 1.1rem)` };
  };

  /** Lo que mide en pantalla una parte del rectángulo. */
  const enPantalla = (parte: number, eje: "ancho" | "alto") => (rect ? (parte * rect[eje] * anchoMarco) / vista.ancho : 0);
  /** Puntos de una esquina que falta: sus dos lados y el vértice, que mueve ambos y se queda solo si es muy pequeña. */
  const tiradoresDe = (r: Recorte): { nombre: string; paredes: Pared[]; clase: string; sitio: CSSProperties }[] => {
    const [h, v]: [Pared, Pared] = [`${r.esquina}-h`, `${r.esquina}-v`];
    const lados = [enPantalla(r.ancho, "ancho"), enPantalla(r.alto, "alto")];
    const caben = Math.min(...lados) >= SITIO_TIRADOR.corto && Math.max(...lados) >= SITIO_TIRADOR.largo;
    const lado = (p: Pared) => ({ paredes: [p], clase: ladoDe(p), sitio: { ...enMedio(p), [CSS_LADO[ladoDe(p)]]: `calc(${porCiento(tramo(p, recortes).fondo)} - 1.95rem)` } });
    const [x, y] = verticeDe(r);
    return [
      ...(caben ? [{ nombre: "lado horizontal", ...lado(h) }, { nombre: "lado vertical", ...lado(v) }] : []),
      { nombre: "vértice", paredes: [h, v], clase: `vertice ${r.esquina}`, sitio: { left: `calc(${porCiento(x)} - 1.1rem)`, top: `calc(${porCiento(y)} - 1.1rem)` } },
    ];
  };
  const estrecha = !!rect && Math.min(enPantalla(1, "ancho"), enPantalla(1, "alto"), ...recortes.flatMap((r) => [enPantalla(1 - r.ancho, "ancho"), enPantalla(1 - r.alto, "alto")])) < SITIO_HOLGADO;
  /** La «×» ocupa el rincón recortado, donde iría el «+»; si no cabe, se pone junto al vértice, por dentro. */
  const sitioDeQuitar = (r: Recorte): { clase: string; style?: CSSProperties } => {
    const menor = Math.min(enPantalla(r.ancho, "ancho"), enPantalla(r.alto, "alto"));
    if (menor >= SITIO_QUITAR) return { clase: `${r.esquina.replace("-", " ")}${menor < SITIO_HOLGADO ? " cerca" : ""}` };
    const [x, y] = verticeDe(r);
    return { clase: `junto ${r.esquina}`, style: { left: porCiento(x), top: porCiento(y) } };
  };
  /** Rincones completos con sitio para el «+». */
  const recortables = rect ? esquinasLibres(recortes).filter((e) => {
    const [lh, lv] = e.split("-") as [Lado, Lado];
    const cabe = (lado: Lado, eje: "ancho" | "alto") => {
      const otroRecortado = recortes.some((r) => r.esquina.split("-").includes(lado));
      return enPantalla(tramo(lado, recortes).largo, eje) >= (otroRecortado ? SITIO_MAS.solo : SITIO_MAS.dos);
    };
    return cabe(lh, "ancho") && cabe(lv, "alto");
  }) : [];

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
      arrastre.current = { x: e.clientX, y: e.clientY, medidas, gesto: { id: `arrastre ${e.timeStamp}`, plazo: Infinity } };
    },
    onPointerMove: (e: PointerEvent) => { if (arrastre.current) mueve(e, arrastre.current); },
    onPointerUp: () => { arrastre.current = null; },
    onPointerCancel: () => { arrastre.current = null; },
  });

  /** Mueve lados del rectángulo, paredes de una esquina que falta o, sin ninguno, todo el conjunto. */
  const desplazar = (m: Medidas, paredes: Pared[], dx: number, dy: number) => {
    const r = m.rect!;
    const esquina = paredes[0] && esquinaDe(paredes[0]);
    const recorte = m.recortes.find((o) => o.esquina === esquina);
    if (recorte) return conRecorte(m, moverRecorte(recorte, paredes, dx / r.ancho, dy / r.alto));
    return conRect(m, mover(r, paredes as Lado[], dx, dy, plano), !paredes.length);
  };
  const tirador = (lados: Pared[]) => ({
    ...alArrastrar((e, inicio) => {
      const unidad = vista.ancho / marco.current!.clientWidth;
      const [dx, dy] = [(e.clientX - inicio.x) * unidad, (e.clientY - inicio.y) * unidad];
      if (dx || dy) onCambio(desplazar(inicio.medidas, lados, dx, dy), inicio.gesto);
    }),
    onKeyDown: (e: KeyboardEvent) => {
      const flecha = FLECHAS[e.key];
      if (!flecha || !rect) return;
      e.preventDefault();
      const paso = plano.ancho * (e.shiftKey ? 0.01 : 0.001);
      onCambio(desplazar(medidas, lados, flecha[0] * paso, flecha[1] * paso), { id: `teclas ${lados.join()}`, plazo: PLAZO_SEGUIDO });
    },
  });

  return (
    <>
      <div className="con-herramientas" ref={zona}>
        <div className="plano ampliado" ref={marco}>
          <img
            src={plano.imagen} draggable={false} alt={cerca ? `Zona del plano alrededor de ${estancia.nombre}` : "Plano completo"}
            style={{ width: `${(plano.ancho / vista.ancho) * 100}%`, left: izquierda(0), top: arriba(0) }}
          />
          <HuecosPlano huecos={visibles} vista={vista} escala={escala} bloqueado={editando} dentroDe={zona} onCambio={onHueco} />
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
                  type="button" className="interior" aria-label={recortes.length ? "Mover la estancia entera" : "Mover el rectángulo entero"}
                  style={{ clipPath: `polygon(${puntos.map(([x, y]) => `${porCiento(x)} ${porCiento(y)}`).join(",")})` }} {...tirador([])}
                />
              )}
              {editando && TIRADORES.filter(([, lados]) => !recortes.some((r) => r.esquina === lados.join("-"))).map(([nombre, lados]) => (
                <button
                  key={nombre} type="button" className={`tirador ${lados.join(" ")}`} aria-label={`Mover ${nombre}`}
                  style={lados.length === 1 ? enMedio(lados[0]!) : undefined} {...tirador(lados)}
                />
              ))}
              {editando && recortes.flatMap((r) => tiradoresDe(r).map(({ nombre, paredes, clase, sitio: lugar }) => (
                <button
                  key={`${r.esquina} ${nombre}`} type="button" className={`tirador ${clase}`} style={lugar}
                  aria-label={`Mover ${nombre} del recorte de la esquina ${ESQUINA[r.esquina]}`} {...tirador(paredes)}
                />
              )))}
              {editando && recortes.map((r) => ({ r, ...sitioDeQuitar(r) })).map(({ r, clase, style }) => (
                <button
                  key={r.esquina} type="button" className={`recortar quitar ${clase}`} aria-label={`Quitar recorte de la esquina ${ESQUINA[r.esquina]}`} title="Quitar este recorte"
                  style={style} onClick={() => onCambio(sinRecorte(medidas, r.esquina))}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>
                </button>
              ))}
              {editando && recortables.map((e) => (
                <button
                  key={e} type="button" className={`recortar ${e.replace("-", " ")}${estrecha ? " cerca" : ""}`} aria-label={`Recortar esquina ${ESQUINA[e]}`} title="Recortar esta esquina"
                  onClick={() => onCambio(recortar(estancia, medidas, e, referencia))}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" /></svg>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="herramientas">
          {editando && <BotonIcono icono="deshacer" nombre="Deshacer" atajo="Ctrl+Z" onClick={onDeshacer} />}
          {editando && <BotonIcono icono="rehacer" nombre="Rehacer" atajo="Ctrl+Y" onClick={onRehacer} />}
          {(cerca || acercada) && <BotonIcono icono={cerca ? "alejar" : "acercar"} nombre={cerca ? "Ver plano completo" : "Acercar"} onClick={() => setEncuadre({ rect, escala, parcial, lejos: !!cerca })} />}
          <BotonIcono
            icono={editando ? "listo" : "ajustar"} activo={editando} nombre={editando ? "Listo" : rect ? "Ajustar en el plano" : "Marcar en el plano"}
            onClick={() => (editando ? onEditar(false) : handleEmpezar())}
          />
        </div>
        <Leyenda huecos={visibles} />
      </div>
      {editando && <p className="nota">Lleva los lados a las paredes interiores. Con «+» recortas una esquina que falta y con «×» la recuperas. También puedes usar las flechas del teclado, y Mayúsculas para ir más deprisa.</p>}
      {quitados.length > 0 && !editando && (
        <p className="nota">
          {quitados.length > 1 ? `Has quitado ${quitados.length} puertas o ventanas.` : `Has quitado una ${quitados[0]!.tipo}.`}{" "}
          <button type="button" className="enlace" onClick={() => quitados.forEach((h) => onHueco(h.id, { quitado: false }))}>{quitados.length > 1 ? "Recuperarlas" : "Recuperarla"}</button>
        </p>
      )}
      {!posicion && !rect && !editando && <p className="nota">Esta estancia no está señalada en el plano, así que lo ves completo.</p>}
    </>
  );
}
