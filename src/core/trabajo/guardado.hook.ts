import { useEffect, useRef, useState } from "react";
import type { Plano } from "@/common-app/planos";
import { crearGuardador, recuperar } from "./guardado.api";
import { VERSION, type Datos, type Trabajo } from "./trabajo.model";

const SIN_GUARDAR = "Este navegador no deja guardar tu trabajo: se perderá al cerrar o recargar la página.";
const ESPERA_RECUPERAR = 4000;

type Estado = Pick<Datos, "lectura" | "encargos" | "medidas" | "tocado"> & { plano: Plano | null };

/** Recupera el trabajo al abrir y guarda cada cambio. «onRecuperar» recibe nulo si no hay nada que se pueda usar. */
export function useGuardado({ plano, lectura, encargos, medidas, tocado }: Estado, onRecuperar: (t: Trabajo | null) => void) {
  const [recuperando, setRecuperando] = useState(true);
  const [avisoGuardado, setAvisoGuardado] = useState<string | null>(null);
  const [guardador] = useState(() => crearGuardador((bien) => setAvisoGuardado(bien ? null : SIN_GUARDAR)));
  /** Lectura cuya imagen ya está guardada. */
  const guardada = useRef(0);

  const iniciado = useRef(false);
  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;
    const tope = new Promise<never>((_, mal) => setTimeout(() => mal(new Error("El navegador no responde.")), ESPERA_RECUPERAR));
    Promise.race([recuperar(), tope])
      .then((trabajo) => {
        if (trabajo) guardada.current = trabajo.datos.lectura;
        onRecuperar(trabajo);
      })
      .catch((e: unknown) => {
        console.error(e);
        onRecuperar(null);
        setAvisoGuardado("No se ha podido recuperar tu trabajo anterior.");
      })
      .finally(() => setRecuperando(false));
  }, []);

  useEffect(() => {
    const handleOcultar = () => { if (document.visibilityState === "hidden") guardador.alOcultar(); };
    window.addEventListener("pagehide", guardador.alOcultar);
    document.addEventListener("visibilitychange", handleOcultar);
    return () => {
      window.removeEventListener("pagehide", guardador.alOcultar);
      document.removeEventListener("visibilitychange", handleOcultar);
    };
  }, [guardador]);

  useEffect(() => {
    if (!plano || recuperando) return;
    const { imagen, ...resto } = plano;
    const datos = { version: VERSION, lectura, cuando: Date.now(), plano: resto, encargos, medidas, tocado };
    if (guardada.current === lectura) return guardador.cambio(datos);
    guardada.current = lectura;
    void guardador.plano(imagen, datos);
  }, [plano, lectura, encargos, medidas, tocado, recuperando, guardador]);

  function borrarGuardado() {
    void guardador.borrar();
    guardada.current = 0;
  }
  return { recuperando, avisoGuardado, borrarGuardado };
}
