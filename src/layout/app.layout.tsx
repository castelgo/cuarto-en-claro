import type { ReactNode } from "react";
import { Avisos, Logo, SelectorPlano } from "@/common-app/components";
import { ESTANCIAS, INICIO, useRouter } from "@/core/router";
import { useTrabajo } from "@/core/trabajo";
import { Ruta } from "./ruta.component";
import { useSoltarPlano } from "./soltar-plano.hook";
import "./app.layout.styles.css";

/** Cabecera y ruta. «abierta» es el nombre de la estancia cuya ficha se está viendo. */
export function AppLayout({ abierta, children }: { abierta?: string; children: ReactNode }) {
  const { ir } = useRouter();
  const { leyendo, error, avisoGuardado, elegir } = useTrabajo();
  return (
    <div className="casa" {...useSoltarPlano()}>
      <header>
        <h1><Logo />Cuarto en Claro</h1>
        <Ruta pasos={[
          { nombre: "Inicio", onIr: () => ir(INICIO) },
          ...(abierta === undefined ? [{ nombre: "Estancias" }] : [{ nombre: "Estancias", onIr: () => ir(ESTANCIAS) }, { nombre: abierta }]),
        ]} />
        <SelectorPlano leyendo={leyendo} onElegir={elegir}>
          <span className="boton claro" role="status">{leyendo ? "Leyendo el plano…" : "Cambiar de plano"}</span>
        </SelectorPlano>
      </header>
      <Avisos error={error} avisoGuardado={avisoGuardado} />
      {children}
    </div>
  );
}
