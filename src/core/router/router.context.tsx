import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { ESTANCIAS, INICIO, type Paso } from "./router.model";

const enHistorial = () => (history.state as { paso?: Paso } | null)?.paso ?? null;

function useCrearRouter() {
  const [{ paso, anterior }, setRecorrido] = useState<{ paso: Paso; anterior: Paso | null }>({ paso: INICIO, anterior: null });
  const setPaso = (nuevo: Paso) => setRecorrido((r) => ({ paso: nuevo, anterior: r.paso }));

  useEffect(() => {
    history.scrollRestoration = "manual";
    const handleNavegar = () => setPaso(enHistorial() ?? INICIO);
    window.addEventListener("popstate", handleNavegar);
    return () => window.removeEventListener("popstate", handleNavegar);
  }, []);
  useEffect(() => { if (paso.fase === "inicio") window.scrollTo(0, 0); }, [paso]);

  function ir(nuevo: Paso) {
    history.pushState({ paso: nuevo }, "");
    setPaso(nuevo);
  }
  const reiniciar = () => history.replaceState({ paso: INICIO }, "");
  /** Vuelve al punto que recuerda el historial o, si no hay ninguno, a la lista. */
  function restaurar() {
    const previo = enHistorial();
    if (previo) return setPaso(previo);
    reiniciar();
    ir(ESTANCIAS);
  }
  return { paso, anterior, ir, reiniciar, restaurar };
}

const RouterContext = createContext<ReturnType<typeof useCrearRouter> | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  return <RouterContext value={useCrearRouter()}>{children}</RouterContext>;
}

export function useRouter() {
  const router = use(RouterContext);
  if (!router) throw new Error("useRouter necesita RouterProvider.");
  return router;
}
