import { useEffect, useRef, useState } from "react";
import { datoQueFalta, ENCARGO_VACIO, resumir, type Encargo } from "./encargo";
import { cuadra, formatoM2 as m2, sumar, type Estancia } from "./estancias";
import { Ficha } from "./Ficha";
import { conCotas, escalaDeReferencia, formatoTamano, medir, SIN_MEDIDAS, type Medidas } from "./medidas";
import { FORMATOS, leerPlano, type Plano } from "./leerPlano";
import { Logo } from "./Logo";
import { PlantaPortada } from "./PlantaPortada";

const FALTA = {
  nombre: "Ponle un nombre para poder diseñarla.",
  superficie: "Indica su superficie para poder diseñarla.",
};

/** Ficha abierta. Va en el historial para que Atrás vuelva al plano; «lectura» descarta las de planos anteriores. */
interface Abierta { id: number; lectura: number }
const enHistorial = (): Abierta | null => (history.state as { ficha?: Abierta } | null)?.ficha ?? null;

function Resumen({ plano }: { plano: Plano }) {
  const { estancias, utilDeclarada: util, ocr } = plano;
  if (!estancias.length) {
    return <p className="aviso">No se ha reconocido ninguna estancia. Prueba con el PDF original o una imagen más nítida, o añádelas a mano.</p>;
  }
  const { interior, exterior } = sumar(estancias);
  const coincide = cuadra(plano);
  return (
    <>
      <p className="suma">
        <strong>{m2(interior)}</strong> interiores{exterior > 0 && <> y <strong>{m2(exterior)}</strong> exteriores</>}
      </p>
      {coincide && <p className="correcto">Coincide con la superficie útil que declara el plano.</p>}
      {util !== null && !coincide && (
        <p className="aviso">El plano declara {m2(util)} útiles. Revisa si falta alguna estancia o hay una cifra incorrecta.</p>
      )}
      {ocr && <p className="aviso">Datos leídos de una imagen: comprueba los nombres y las cifras.</p>}
    </>
  );
}

function Selector({ leyendo, onElegir, children }: {
  leyendo: boolean;
  onElegir: (f?: File) => void;
  children: React.ReactNode;
}) {
  return (
    <label className={`selector${leyendo ? " leyendo" : ""}`}>
      {children}
      <input
        type="file" accept={FORMATOS} disabled={leyendo}
        onChange={(e) => { onElegir(e.target.files?.[0]); e.target.value = ""; }}
      />
    </label>
  );
}

export function App() {
  const [plano, setPlano] = useState<Plano | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activa, setActiva] = useState<number | null>(null);
  const [lectura, setLectura] = useState(0);
  const [encargos, setEncargos] = useState<Record<number, Encargo>>({});
  const [medidas, setMedidas] = useState<Record<number, Medidas>>({});
  const [abierta, setAbierta] = useState<Abierta | null>(null);
  const [falta, setFalta] = useState<{ id: number; dato: keyof typeof FALTA } | null>(null);
  const anterior = useRef<Abierta | null>(null);
  const siguiente = useRef(1000);
  const lista = useRef<HTMLUListElement>(null);

  useEffect(() => {
    history.scrollRestoration = "manual";
    if (enHistorial()) history.replaceState(null, ""); // tras recargar no hay plano
    const alNavegar = () => setAbierta(enHistorial());
    window.addEventListener("popstate", alNavegar);
    return () => window.removeEventListener("popstate", alNavegar);
  }, []);

  const indice = plano && abierta?.lectura === lectura ? plano.estancias.findIndex((e) => e.id === abierta.id) : -1;
  const elegida = plano?.estancias[indice];
  const enFicha = elegida && !datoQueFalta(elegida) ? elegida : null;

  // Al volver de la ficha, la estancia queda destacada, a la vista y con el foco en su acción.
  useEffect(() => {
    const previa = anterior.current;
    anterior.current = enFicha && abierta;
    if (enFicha || previa?.lectura !== lectura) return;
    setActiva(previa.id);
    const fila = lista.current?.querySelector(`[data-id="${previa.id}"]`);
    fila?.scrollIntoView({ block: "center" });
    fila?.querySelector<HTMLElement>(".disenar")?.focus({ preventScroll: true });
  }, [enFicha?.id, lectura]);

  async function elegir(archivo?: File) {
    if (!archivo || leyendo) return;
    setLeyendo(true);
    setError(null);
    try {
      const leido = await leerPlano(archivo);
      setPlano(leido);
      setLectura(Date.now());
      setEncargos({});
      setMedidas(Object.fromEntries(leido.estancias.flatMap((e) => {
        const cotas = leido.acotadas[e.id];
        return cotas ? [[e.id, conCotas(cotas, e.superficie)]] : [];
      })));
      setFalta(null);
      setActiva(null);
      setAbierta(null);
      if (enHistorial()) history.back();
      window.scrollTo(0, 0);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "No se ha podido leer el plano.");
    } finally {
      setLeyendo(false);
    }
  }

  const cambiar = (f: (l: Estancia[]) => Estancia[]) => setPlano((p) => p && { ...p, estancias: f(p.estancias) });
  const editar = (id: number, cambios: Partial<Estancia>) => {
    if (falta?.id === id) setFalta(null);
    cambiar((l) => l.map((e) => (e.id === id ? { ...e, ...cambios } : e)));
  };

  function quitar(id: number) {
    cambiar((l) => l.filter((e) => e.id !== id));
    setEncargos(({ [id]: _, ...resto }) => resto);
    setMedidas(({ [id]: _, ...resto }) => resto);
  }

  function disenar(e: Estancia) {
    const dato = datoQueFalta(e);
    setFalta(dato && { id: e.id, dato });
    if (dato) {
      lista.current?.querySelector<HTMLInputElement>(`[data-id="${e.id}"] .${dato}`)?.focus();
      return;
    }
    const ficha: Abierta = { id: e.id, lectura };
    history.pushState({ ficha }, "");
    setAbierta(ficha);
  }

  function senalar(id: number) {
    setActiva(id);
    lista.current?.querySelector(`[data-id="${id}"]`)?.scrollIntoView({ block: "nearest" });
  }

  function anadir() {
    const id = siguiente.current++;
    cambiar((l) => [...l, { id, nombre: "", rotulo: "", superficie: null, exterior: false, posicion: null }]);
    setActiva(id);
    requestAnimationFrame(() => lista.current?.querySelector<HTMLInputElement>(`[data-id="${id}"] input`)?.focus());
  }

  // Se puede soltar el archivo en cualquier punto de la página.
  const soltar = {
    onDragOver: (e: React.DragEvent) => e.preventDefault(),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); void elegir(e.dataTransfer.files[0]); },
  };
  const aviso = error && <p className="aviso" role="alert">{error}</p>;

  if (!plano) {
    return (
      <main className="portada" {...soltar}>
        <div>
          <Logo />
          <h1>Cuarto en Claro</h1>
          <p className="entrada">Sube el plano de tu casa y mira qué estancias tiene y cuánto mide cada una.</p>
          <Selector leyendo={leyendo} onElegir={elegir}>
            <span className="boton" role="status">{leyendo ? "Leyendo el plano…" : "Elegir plano"}</span>
          </Selector>
          <p className="nota">También puedes arrastrarlo a esta página. PDF, JPG, PNG o WebP. El archivo no sale de tu equipo.</p>
          {aviso}
        </div>
        <PlantaPortada leyendo={leyendo} />
      </main>
    );
  }

  const referencia = (id: number) => escalaDeReferencia(plano, medidas, id);
  const tamano = (e: Estancia) => {
    const t = medir(e, medidas[e.id] ?? SIN_MEDIDAS, referencia(e.id));
    return t && formatoTamano(t);
  };
  const mayor = Math.max(1, ...plano.estancias.map((e) => e.superficie ?? 0));
  return (
    <div className="casa" {...soltar}>
      <header>
        <h1><Logo />Cuarto en Claro</h1>
        <Selector leyendo={leyendo} onElegir={elegir}>
          <span className="boton claro" role="status">{leyendo ? "Leyendo el plano…" : "Cambiar de plano"}</span>
        </Selector>
      </header>
      {aviso}
      {enFicha ? (
        <Ficha
          key={enFicha.id} plano={plano} estancia={enFicha} numero={indice + 1} encargo={encargos[enFicha.id] ?? ENCARGO_VACIO}
          onCambio={(n) => setEncargos((v) => ({ ...v, [enFicha.id]: n }))}
          medidas={medidas[enFicha.id] ?? SIN_MEDIDAS} referencia={referencia(enFicha.id)}
          onMedidas={(n) => setMedidas((v) => ({ ...v, [enFicha.id]: n }))} onVolver={() => history.back()}
        />
      ) : <main>
        <div className="plano">
          <img src={plano.imagen} alt="Plano elegido" />
          {plano.estancias.map((e, i) => e.posicion && (
            <button
              key={e.id} type="button" className="marca" title={e.nombre}
              aria-label={`Señalar ${e.nombre || "estancia sin nombre"}`} aria-pressed={activa === e.id}
              style={{ left: `${(e.posicion.x / plano.ancho) * 100}%`, top: `${(e.posicion.y / plano.alto) * 100}%` }}
              onClick={() => senalar(e.id)}
            >{i + 1}</button>
          ))}
        </div>

        <section aria-labelledby="t-estancias">
          <h2 id="t-estancias">{plano.estancias.length === 1 ? "1 estancia" : `${plano.estancias.length} estancias`}</h2>
          <Resumen plano={plano} />
          <ul ref={lista}>
            {plano.estancias.map((e, i) => (
              <li
                key={e.id} data-id={e.id} className={activa === e.id ? "activa" : undefined}
                onFocus={() => setActiva(e.id)} onMouseMove={() => setActiva(e.id)}
              >
                <span className="numero" aria-hidden="true">{i + 1}</span>
                  <input
                    className="nombre" aria-label={`Nombre de la estancia ${i + 1}`} placeholder="Nombre"
                    value={e.nombre} onChange={(v) => editar(e.id, { nombre: v.target.value })}
                  />
                <span className="medida">
                  <input
                    className="superficie" type="number" min={0} step={0.01} aria-label={`Superficie en m² de la estancia ${i + 1}`} placeholder="0"
                    value={e.superficie ?? ""}
                    onChange={(v) => editar(e.id, { superficie: v.target.value === "" ? null : Math.max(0, Number(v.target.value)) })}
                  />
                  <span aria-hidden="true">m²</span>
                </span>
                <button
                  type="button" className="quitar" title="Quitar" aria-label={`Quitar ${e.nombre || `estancia ${i + 1}`}`}
                  onClick={() => quitar(e.id)}
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                </button>
                <div className="detalles">
                  {e.rotulo && e.rotulo !== e.nombre && <small>En el plano: {e.rotulo}</small>}
                  {tamano(e) && <small className="tamano-lista">{tamano(e)}</small>}
                  {encargos[e.id] && <small className="resumen">{resumir(encargos[e.id]!)}</small>}
                </div>
                <button type="button" className="disenar" aria-label={`Diseñar ${e.nombre || `estancia ${i + 1}`}`} onClick={() => disenar(e)}>Diseñar</button>
                {falta?.id === e.id && <p className="aviso" role="alert">{FALTA[falta.dato]}</p>}
                <span className="barra" aria-hidden="true"><span style={{ width: `${((e.superficie ?? 0) / mayor) * 100}%` }} /></span>
              </li>
            ))}
          </ul>
          <button type="button" className="boton claro" onClick={anadir}>Añadir estancia</button>
        </section>
      </main>}
    </div>
  );
}
