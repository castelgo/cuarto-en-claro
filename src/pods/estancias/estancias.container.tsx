import { useEffect, useRef, useState } from "react";
import { datoQueFalta } from "@/common-app/encargos";
import type { Estancia } from "@/common-app/estancias";
import { escalaDeReferencia, formatoTamano, medir, SIN_MEDIDAS } from "@/common-app/medidas";
import { useConfirmar } from "@/core/confirmacion";
import { useRouter } from "@/core/router";
import { useTrabajo } from "@/core/trabajo";
import { Estancias } from "./estancias.component";
import type { Falta } from "./estancias.vm";
import { usePopup } from "./popup.hook";

const quitar = ({ nombre, rotulo }: Estancia) => ({
  titulo: `¿Quitar ${nombre || "la estancia"}?`,
  texto: `Dejará de contar en la suma y perderás lo que hayas indicado para ella.${rotulo ? " Para recuperarla tendrías que volver a leer el plano." : ""}`,
  accion: "Quitar",
});

export function EstanciasContainer() {
  const { ir, anterior } = useRouter();
  const { plano, lectura, encargos, medidas, editarEstancia, quitarEstancia, anadirEstancia } = useTrabajo();
  const confirmar = useConfirmar();
  const popup = usePopup();
  const [falta, setFalta] = useState<Falta | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const buscar = (id: number, selector: string) => document.querySelector<HTMLElement>(`.estancia[data-id="${id}"] ${selector}`);

  // Al volver de la ficha, el foco queda en el nombre de su estancia.
  useEffect(() => {
    if (anterior?.fase !== "ficha" || anterior.lectura !== lectura) return;
    buscar(anterior.id, ".etiqueta")?.focus();
  }, []);
  // El aviso de lo que falta se va con su popup.
  useEffect(() => { if (falta && falta.id !== popup.abierto) setFalta(null); }, [popup.abierto]);

  if (!plano) return null;

  function handleEditar(id: number, cambios: Partial<Estancia>) {
    setFalta(null);
    editarEstancia(id, cambios);
  }

  function abrirEn(id: number, campo: Falta["dato"]) {
    popup.abrir(id);
    requestAnimationFrame(() => {
      buscar(id, ".etiqueta")?.scrollIntoView({ block: "nearest" });
      buscar(id, `.${campo}`)?.focus({ preventScroll: true });
    });
  }

  function handleDisenar(e: Estancia) {
    const dato = datoQueFalta(e);
    if (!dato) return ir({ fase: "ficha", id: e.id, lectura });
    setFalta({ id: e.id, dato });
    abrirEn(e.id, dato);
  }

  async function handleQuitar(e: Estancia) {
    const vacia = !e.nombre && !e.superficie && !encargos[e.id]; // recién añadida: no hay nada que perder
    if (!vacia && !(await confirmar(quitar(e)))) return;
    popup.abrir(null);
    quitarEstancia(e.id);
    titulo.current?.focus({ preventScroll: true });
  }

  const tamanoDe = (e: Estancia) => {
    const t = medir(e, medidas[e.id] ?? SIN_MEDIDAS, escalaDeReferencia(plano, medidas, e.id));
    return t && formatoTamano(t);
  };

  return (
    <Estancias
      titulo={titulo} plano={plano} popup={popup} rectDe={(e) => medidas[e.id]?.rect ?? null} onAnadir={() => abrirEn(anadirEstancia(), "nombre")}
      datosDe={(e) => ({
        estancia: e, tamano: tamanoDe(e), encargo: encargos[e.id], falta: falta?.id === e.id ? falta.dato : null,
        onEditar: (cambios) => handleEditar(e.id, cambios), onQuitar: () => void handleQuitar(e), onDisenar: () => handleDisenar(e),
      })}
    />
  );
}
