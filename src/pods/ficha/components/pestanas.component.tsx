import type { ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";
import "./pestanas.styles.css";

export interface Pestana<T extends string> {
  id: T;
  nombre: string;
  /** Lleva una señal porque hay algo que revisar dentro. */
  revisar?: boolean;
  contenido: ReactNode;
}

/** Varios contenidos en el mismo sitio, de uno en uno. Los ocultos conservan su estado. */
export function Pestanas<T extends string>({ nombre, pestanas, activa, onCambio }: {
  /** Nombre del grupo para los lectores de pantalla. */
  nombre: string;
  pestanas: Pestana<T>[];
  activa: T;
  onCambio: (id: T) => void;
}) {
  return (
    <Tabs.Root className="pestanas" value={activa} onValueChange={(id) => onCambio(id as T)}>
      <Tabs.List className="pestanas-lista" aria-label={nombre} activateOnFocus>
        {pestanas.map((p) => (
          <Tabs.Tab key={p.id} value={p.id} className="pestana">
            {p.nombre}
            {p.revisar && <> <span className="revisar" role="img" aria-label="por revisar">!</span></>}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {pestanas.map((p) => <Tabs.Panel key={p.id} value={p.id} className="pestana-panel" keepMounted>{p.contenido}</Tabs.Panel>)}
    </Tabs.Root>
  );
}
