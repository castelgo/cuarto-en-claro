import type { ReactNode } from "react";
import { useSoltarPlano } from "./soltar-plano.hook";
import "./portada.layout.styles.css";

export function PortadaLayout({ children }: { children: ReactNode }) {
  return <main className="portada" {...useSoltarPlano()}>{children}</main>;
}
