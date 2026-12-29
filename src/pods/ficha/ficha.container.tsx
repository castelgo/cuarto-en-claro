import { useEffect } from "react";
import { ENCARGO_VACIO } from "@/common-app/encargos";
import { escalaDeReferencia, SIN_MEDIDAS } from "@/common-app/medidas";
import { ESTANCIAS, useRouter } from "@/core/router";
import { useTrabajo } from "@/core/trabajo";
import { Ficha } from "./ficha.component";

export function FichaContainer() {
  const { ir } = useRouter();
  const { plano, abierta, encargos, medidas, setActiva, cambiarEncargo, cambiarMedidas } = useTrabajo();
  const id = abierta?.estancia.id;

  // Al salir de la ficha, su estancia queda destacada en la lista.
  useEffect(() => { if (id !== undefined) setActiva(id); }, [id]);

  if (!plano || !abierta || id === undefined) return null;
  return (
    <Ficha
      key={id} plano={plano} estancia={abierta.estancia} numero={abierta.numero}
      encargo={encargos[id] ?? ENCARGO_VACIO} onCambio={(e) => cambiarEncargo(id, e)}
      medidas={medidas[id] ?? SIN_MEDIDAS} referencia={escalaDeReferencia(plano, medidas, id)} onMedidas={(m) => cambiarMedidas(id, m)}
      onVolver={() => ir(ESTANCIAS)}
    />
  );
}
