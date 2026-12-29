import { useEffect, useRef, useState } from "react";
import { datoQueFalta } from "@/common-app/encargos";
import type { Estancia } from "@/common-app/estancias";
import { escalaDeReferencia, formatoTamano, medir, SIN_MEDIDAS } from "@/common-app/medidas";
import { useRouter } from "@/core/router";
import { useTrabajo } from "@/core/trabajo";
import { Estancias } from "./estancias.component";
import type { Falta } from "./estancias.vm";

export function EstanciasContainer() {
  const { ir, anterior } = useRouter();
  const { plano, lectura, encargos, medidas, activa, setActiva, editarEstancia, quitarEstancia, anadirEstancia } = useTrabajo();
  const [falta, setFalta] = useState<Falta | null>(null);
  const lista = useRef<HTMLUListElement>(null);
  const buscar = <T extends HTMLElement>(id: number, selector = "") => lista.current?.querySelector<T>(`[data-id="${id}"]${selector}`);

  // Al volver de la ficha, la estancia queda a la vista y con el foco en su acción.
  useEffect(() => {
    if (anterior?.fase !== "ficha" || anterior.lectura !== lectura) return;
    buscar(anterior.id)?.scrollIntoView({ block: "center" });
    buscar(anterior.id, " .disenar")?.focus({ preventScroll: true });
  }, []);

  if (!plano) return null;

  function handleEditar(id: number, cambios: Partial<Estancia>) {
    if (falta?.id === id) setFalta(null);
    editarEstancia(id, cambios);
  }

  function handleDisenar(e: Estancia) {
    const dato = datoQueFalta(e);
    setFalta(dato && { id: e.id, dato });
    if (dato) buscar(e.id, ` .${dato}`)?.focus();
    else ir({ fase: "ficha", id: e.id, lectura });
  }

  function handleSenalar(id: number) {
    setActiva(id);
    buscar(id)?.scrollIntoView({ block: "nearest" });
  }

  function handleAnadir() {
    const id = anadirEstancia();
    requestAnimationFrame(() => buscar(id, " input")?.focus());
  }

  const tamanoDe = (e: Estancia) => {
    const t = medir(e, medidas[e.id] ?? SIN_MEDIDAS, escalaDeReferencia(plano, medidas, e.id));
    return t && formatoTamano(t);
  };

  return (
    <Estancias
      lista={lista} plano={plano} encargos={encargos} tamanoDe={tamanoDe} activa={activa} falta={falta}
      onActivar={setActiva} onSenalar={handleSenalar} onEditar={handleEditar} onQuitar={quitarEstancia} onDisenar={handleDisenar} onAnadir={handleAnadir}
    />
  );
}
