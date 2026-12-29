import { ConfirmacionProvider } from "@/core/confirmacion";
import { RouterProvider, useRouter } from "@/core/router";
import { TrabajoProvider, useTrabajo } from "@/core/trabajo";
import { AppLayout, PortadaLayout } from "@/layout";
import { EstanciasContainer } from "@/pods/estancias";
import { FichaContainer } from "@/pods/ficha";
import { Portada } from "@/pods/portada";

function Pantalla() {
  const { paso } = useRouter();
  const { plano, abierta, lectura, recuperando } = useTrabajo();
  if (recuperando) return null;
  if (!plano || paso.fase === "inicio") return <PortadaLayout><Portada /></PortadaLayout>;
  // La lista y la ficha comparten armazón, para que la cabecera conserve el foco al pasar de una a otra.
  return (
    <AppLayout abierta={abierta?.estancia.nombre}>
      {abierta ? <FichaContainer /> : <EstanciasContainer key={lectura} />}
    </AppLayout>
  );
}

export function App() {
  return (
    <ConfirmacionProvider><RouterProvider><TrabajoProvider><Pantalla /></TrabajoProvider></RouterProvider></ConfirmacionProvider>
  );
}
