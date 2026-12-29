import { createContext, use, useCallback, useState, type ReactNode } from "react";
import { Confirmacion, type Pregunta } from "@/common-app/components";

type Confirmar = (p: Pregunta) => Promise<boolean>;

const ConfirmacionContext = createContext<Confirmar | null>(null);

export function ConfirmacionProvider({ children }: { children: ReactNode }) {
  const [abierta, setAbierta] = useState<(Pregunta & { responder: (si: boolean) => void }) | null>(null);
  const confirmar = useCallback<Confirmar>((p) => new Promise((responder) => setAbierta({ ...p, responder })), []);

  function handleResponder(si: boolean) {
    abierta?.responder(si);
    setAbierta(null);
  }
  return (
    <ConfirmacionContext value={confirmar}>
      {children}
      {abierta && <Confirmacion titulo={abierta.titulo} texto={abierta.texto} accion={abierta.accion} onResponder={handleResponder} />}
    </ConfirmacionContext>
  );
}

/** Devuelve una función que pregunta y espera la respuesta: «if (!(await confirmar({ … }))) return;». */
export function useConfirmar() {
  const confirmar = use(ConfirmacionContext);
  if (!confirmar) throw new Error("useConfirmar necesita ConfirmacionProvider.");
  return confirmar;
}
