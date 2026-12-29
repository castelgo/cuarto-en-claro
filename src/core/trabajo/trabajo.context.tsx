import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { datoQueFalta, type Encargo } from "@/common-app/encargos";
import type { Estancia } from "@/common-app/estancias";
import type { Medidas } from "@/common-app/medidas";
import { ANALISIS, completarMuros, leerPlano, type Plano } from "@/common-app/planos";
import { useConfirmar } from "@/core/confirmacion";
import { ESTANCIAS, useRouter } from "@/core/router";
import { useGuardado } from "./guardado.hook";
import { actualizarMedidas, medidasDeCotas } from "./trabajo.business";
import type { Trabajo } from "./trabajo.model";

const SUSTITUIR = {
  titulo: "¿Cambiar de plano?",
  texto: "Solo se guarda un plano. Si lees otro, perderás lo que has hecho con el actual.",
  accion: "Leer el nuevo",
};
const BORRAR = {
  titulo: "¿Borrar este plano?",
  texto: "Se borrarán de este navegador el plano y todo lo que has hecho con él. No se puede deshacer.",
  accion: "Borrar plano",
};

/** El plano y todo lo que el usuario hace con él. Se guarda solo y se recupera al abrir. */
function useCrearTrabajo() {
  const { paso, ir, reiniciar, restaurar } = useRouter();
  const confirmar = useConfirmar();
  const [plano, setPlano] = useState<Plano | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activa, setActiva] = useState<number | null>(null);
  const [lectura, setLectura] = useState(0);
  const [encargos, setEncargos] = useState<Record<number, Encargo>>({});
  const [medidas, setMedidas] = useState<Record<number, Medidas>>({});
  const [tocado, setTocado] = useState(false);
  const siguiente = useRef(1000);
  const { recuperando, avisoGuardado, borrarGuardado } = useGuardado({ plano, lectura, encargos, medidas, tocado }, handleRecuperar);

  function handleRecuperar(trabajo: Trabajo | null) {
    if (!trabajo) return reiniciar();
    const { imagen, datos } = trabajo;
    setPlano({ ...datos.plano, imagen });
    setLectura(datos.lectura);
    setEncargos(datos.encargos);
    setMedidas(datos.medidas);
    setTocado(datos.tocado);
    siguiente.current = Math.max(siguiente.current, ...datos.plano.estancias.map((e) => e.id + 1));
    restaurar();
  }

  // Los planos guardados con un análisis de los muros anterior se completan con su propia imagen.
  useEffect(() => {
    if (!plano || plano.analisis === ANALISIS) return;
    let vigente = true;
    void completarMuros(plano).catch((e: unknown) => { console.error(e); return { ...plano, muros: plano.muros ?? [] }; }).then(({ muros, acotadas }) => {
      if (!vigente) return;
      setPlano((p) => p && { ...p, muros, acotadas, analisis: ANALISIS });
      setMedidas((m) => actualizarMedidas(m, plano.estancias, acotadas));
    });
    return () => { vigente = false; };
  }, [lectura, !plano || plano.analisis === ANALISIS]);

  async function elegir(archivo?: File) {
    if (!archivo || leyendo) return;
    if (plano && tocado && !(await confirmar(SUSTITUIR))) return;
    setLeyendo(true);
    setError(null);
    try {
      const leido = await leerPlano(archivo);
      setPlano(leido);
      setLectura(Date.now());
      setEncargos({});
      setMedidas(medidasDeCotas(leido.estancias, leido.acotadas));
      setActiva(null);
      setTocado(false);
      if (paso.fase !== "estancias") ir(ESTANCIAS);
      window.scrollTo(0, 0);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "No se ha podido leer el plano.");
    } finally {
      setLeyendo(false);
    }
  }

  async function borrar() {
    if (!(await confirmar(BORRAR))) return;
    borrarGuardado();
    setPlano(null);
    setLectura(0);
    setEncargos({});
    setMedidas({});
    setTocado(false);
    setError(null);
  }

  const cambiarEstancias = (f: (l: Estancia[]) => Estancia[]) => {
    setTocado(true);
    setPlano((p) => p && { ...p, estancias: f(p.estancias) });
  };
  const editarEstancia = (id: number, cambios: Partial<Estancia>) =>
    cambiarEstancias((l) => l.map((e) => (e.id === id ? { ...e, ...cambios } : e)));

  function quitarEstancia(id: number) {
    cambiarEstancias((l) => l.filter((e) => e.id !== id));
    setEncargos(({ [id]: _, ...resto }) => resto);
    setMedidas(({ [id]: _, ...resto }) => resto);
  }

  /** Devuelve el id de la nueva. */
  function anadirEstancia() {
    const id = siguiente.current++;
    cambiarEstancias((l) => [...l, { id, nombre: "", rotulo: "", superficie: null, exterior: false, posicion: null }]);
    setActiva(id);
    return id;
  }

  function cambiarEncargo(id: number, encargo: Encargo) {
    setTocado(true);
    setEncargos((v) => ({ ...v, [id]: encargo }));
  }
  function cambiarMedidas(id: number, nuevas: Medidas) {
    setTocado(true);
    setMedidas((v) => ({ ...v, [id]: nuevas }));
  }

  // La estancia de la ficha abierta, si es de este plano y tiene lo necesario para diseñarla.
  const indice = plano && paso.fase === "ficha" && paso.lectura === lectura ? plano.estancias.findIndex((e) => e.id === paso.id) : -1;
  const elegida = plano?.estancias[indice];
  const abierta = elegida && !datoQueFalta(elegida) ? { estancia: elegida, numero: indice + 1 } : null;

  return {
    plano, lectura, encargos, medidas, abierta, activa, setActiva,
    leyendo, recuperando, error, avisoGuardado,
    elegir, borrar, editarEstancia, quitarEstancia, anadirEstancia, cambiarEncargo, cambiarMedidas,
  };
}

const TrabajoContext = createContext<ReturnType<typeof useCrearTrabajo> | null>(null);

export function TrabajoProvider({ children }: { children: ReactNode }) {
  return <TrabajoContext value={useCrearTrabajo()}>{children}</TrabajoContext>;
}

export function useTrabajo() {
  const trabajo = use(TrabajoContext);
  if (!trabajo) throw new Error("useTrabajo necesita TrabajoProvider.");
  return trabajo;
}
