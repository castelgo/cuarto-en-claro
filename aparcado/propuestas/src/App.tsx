import { useEffect, useRef, useState } from "react";
import { problemasEstancia } from "../shared/geometry";
import type { Estancia, PeticionPlano, Propuesta } from "../shared/schema";
import { api } from "./api";
import { prepararArchivo } from "./archivo";
import { EditorEstancia } from "./EditorEstancia";
import { VistaPropuesta } from "./VistaPropuesta";

interface Sesion {
  estancias: Estancia[];
  elegida: string | null;
  preferencias: string;
  propuestas: Record<string, Propuesta[]>;
}
const CLAVE = "cuarto-en-claro:v1";
const VACIA: Sesion = { estancias: [], elegida: null, preferencias: "", propuestas: {} };

function recuperar(): Sesion {
  try {
    return { ...VACIA, ...JSON.parse(localStorage.getItem(CLAVE) ?? "{}") };
  } catch {
    return VACIA;
  }
}

function Espera({ texto, onCancelar }: { texto: string; onCancelar: () => void }) {
  const [segundos, setSegundos] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="espera">
      <span role="status">{texto}</span>
      <span aria-hidden="true">{segundos} s</span>
      <button type="button" className="secundario" onClick={onCancelar}>Cancelar</button>
    </div>
  );
}

export function App() {
  const [sesion, setSesion] = useState(recuperar);
  const [demo, setDemo] = useState<boolean | null>(null);
  const [vista, setVista] = useState<{ url: string; pdf: boolean } | null>(null);
  const [pestana, setPestana] = useState(0);
  const [tarea, setTarea] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const control = useRef<AbortController | null>(null);

  useEffect(() => {
    api.estado().then((e) => setDemo(e.demo)).catch((e: Error) => setError(e.message));
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(sesion));
    } catch { /* Sin almacenamiento disponible, la sesión dura hasta recargar. */ }
  }, [sesion]);
  useEffect(() => () => { if (vista) URL.revokeObjectURL(vista.url); }, [vista]);

  const estancia = sesion.estancias.find((e) => e.id === sesion.elegida);
  const problemas = estancia ? problemasEstancia(estancia) : [];
  const propuestas = estancia ? sesion.propuestas[estancia.id] : undefined;
  const actual = propuestas?.[pestana];

  /** Ejecuta una consulta al agente; devuelve si ha terminado bien. */
  async function ejecutar(texto: string, accion: (s: AbortSignal) => Promise<void>): Promise<boolean> {
    const c = new AbortController();
    control.current = c;
    setTarea(texto);
    setError(null);
    try {
      await accion(c.signal);
      return true;
    } catch (e) {
      if (!c.signal.aborted) setError((e as Error).message);
      return false;
    } finally {
      setTarea(null);
    }
  }

  const leer = (preparar: () => Promise<PeticionPlano>, archivo?: File) =>
    ejecutar("Leyendo el plano…", async (s) => {
      const peticion = await preparar();
      setVista(archivo ? { url: URL.createObjectURL(archivo), pdf: archivo.type === "application/pdf" } : null);
      const { estancias } = await api.plano(peticion, s);
      if (!estancias.length) throw new Error("No se han encontrado estancias. Prueba con una imagen más nítida o solo con la página del plano.");
      setPestana(0);
      setSesion((v) => ({ ...v, estancias, elegida: estancias[0]!.id, propuestas: {} }));
    });

  function subir(archivo?: File) {
    if (!archivo || tarea) return;
    if (Object.keys(sesion.propuestas).length && !confirm("Se sustituirán las estancias y propuestas actuales. ¿Continuar?")) return;
    void leer(() => prepararArchivo(archivo), archivo);
  }

  const proponer = (e: Estancia) =>
    ejecutar("Diseñando tres propuestas. Puede tardar unos minutos…", async (s) => {
      const r = await api.propuestas(e, sesion.preferencias, s);
      setPestana(0);
      setSesion((v) => ({ ...v, propuestas: { ...v.propuestas, [e.id]: r.propuestas } }));
    });

  const ajustar = (e: Estancia, p: Propuesta, indice: number, peticion: string) =>
    ejecutar("Aplicando los cambios…", async (s) => {
      const r = await api.ajuste(e, p, peticion, s);
      setSesion((v) => ({
        ...v,
        propuestas: { ...v.propuestas, [e.id]: v.propuestas[e.id]!.map((x, i) => (i === indice ? r.propuesta : x)) },
      }));
    });

  return (
    <>
      {demo && (
        <p className="demo">
          <strong>Modo demo.</strong> No puede leer tu plano: solo muestra una vivienda de ejemplo. Para analizar el tuyo, configura las credenciales de Claude como indica el README y reinicia la web.
        </p>
      )}
      <header>
        <h1>Cuarto en Claro</h1>
        <p>Sube el plano de tu casa y recibe ideas de interiorismo que caben de verdad.</p>
      </header>

      <main>
        <section aria-labelledby="t-plano">
          <h2 id="t-plano">Tu plano</h2>
          {demo === null ? null : demo ? (
            <button type="button" disabled={!!tarea} onClick={() => leer(async () => ({ tipo: "image/png", datos: "demo" }))}>
              Ver vivienda de ejemplo
            </button>
          ) : <div className="plano">
            <label
              className={`subida${tarea ? " inactiva" : ""}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); subir(e.dataTransfer.files[0]); }}
            >
              <strong>{sesion.estancias.length ? "Cambiar de plano" : "Elige un plano o arrástralo aquí"}</strong>
              <span>De la promotora o hecho a mano. JPG, PNG, WebP o PDF.</span>
              <input
                type="file" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={!!tarea}
                onChange={(e) => { subir(e.target.files?.[0]); e.target.value = ""; }}
              />
            </label>
            {vista && (vista.pdf
              ? <iframe src={vista.url} title="Plano subido" />
              : <img src={vista.url} alt="Plano subido" />)}
          </div>}
        </section>

        {sesion.estancias.length > 0 && (
          <section aria-labelledby="t-estancias">
            <h2 id="t-estancias">Elige una estancia</h2>
            <div className="estancias">
              {sesion.estancias.map((e) => (
                <button
                  key={e.id} type="button" className="estancia" aria-pressed={e.id === sesion.elegida} disabled={!!tarea}
                  onClick={() => { setPestana(0); setSesion((v) => ({ ...v, elegida: e.id })); }}
                >
                  <strong>{e.nombre}</strong>
                  <span>{e.ancho} × {e.largo} cm{e.origenMedidas === "estimada" ? ", estimado" : ""}</span>
                </button>
              ))}
            </div>
            {estancia && (
              <fieldset className="marco" disabled={!!tarea}>
                <EditorEstancia
                  estancia={estancia} problemas={problemas} demo={!!demo}
                  onCambio={(n) => setSesion((v) => ({ ...v, estancias: v.estancias.map((e) => (e.id === n.id ? n : e)) }))}
                />
                <label>Gustos, necesidades y presupuesto (opcional)
                  <textarea
                    rows={3} maxLength={2000} value={sesion.preferencias}
                    placeholder="Por ejemplo: dos gatos, teletrabajo, colores cálidos, máximo 3000 €"
                    onChange={(e) => setSesion((v) => ({ ...v, preferencias: e.target.value }))}
                  />
                </label>
                <button type="button" disabled={problemas.length > 0} onClick={() => proponer(estancia)}>
                  {propuestas ? "Generar otras tres propuestas" : "Diseñar tres propuestas"}
                </button>
              </fieldset>
            )}
          </section>
        )}

        {estancia && propuestas && actual && (
          <section aria-labelledby="t-propuestas">
            <h2 id="t-propuestas">Propuestas para {estancia.nombre}</h2>
            <div className="pestanas">
              {propuestas.map((p, i) => (
                <button key={i} type="button" aria-pressed={i === pestana} onClick={() => setPestana(i)}>{p.titulo}</button>
              ))}
            </div>
            <VistaPropuesta
              key={`${estancia.id}-${pestana}`} estancia={estancia} propuesta={actual} ocupado={!!tarea || problemas.length > 0}
              onAjustar={(peticion) => ajustar(estancia, actual, pestana, peticion)}
            />
          </section>
        )}
      </main>

      {(tarea || error) && (
        <div className="barra">
          {tarea && <Espera key={tarea} texto={tarea} onCancelar={() => control.current?.abort()} />}
          {error && (
            <div className="error" role="alert">
              <span>{error}</span>
              <button type="button" className="secundario" onClick={() => setError(null)}>Cerrar</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
