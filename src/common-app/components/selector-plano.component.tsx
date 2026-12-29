import type { ReactNode } from "react";
import { FORMATOS } from "@/common-app/planos";
import "./selector-plano.styles.css";

export function SelectorPlano({ leyendo, onElegir, children }: {
  leyendo: boolean;
  onElegir: (f?: File) => void;
  children: ReactNode;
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
