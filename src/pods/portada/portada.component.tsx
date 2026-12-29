import { Avisos, Logo, SelectorPlano } from "@/common-app/components";
import { ESTANCIAS, useRouter } from "@/core/router";
import { useTrabajo } from "@/core/trabajo";
import { PlantaPortada, VideoPortada } from "./components";
import "./portada.styles.css";

export function Portada() {
  const { ir } = useRouter();
  const { plano, leyendo, error, avisoGuardado, elegir, borrar } = useTrabajo();
  const conPlano = plano !== null; // hay uno guardado con el que continuar
  return (
    <>
      <div className={leyendo ? "leyendo" : undefined}>
        <h1><Logo />Cuarto en Claro</h1>
        <p className="entrada">Sube el plano de tu casa y mira qué estancias tiene y cuánto mide cada una.</p>
        <div className="entradas">
          {conPlano && <button type="button" className="boton" onClick={() => ir(ESTANCIAS)}>Continuar con tu plano</button>}
          <SelectorPlano leyendo={leyendo} onElegir={elegir}>
            <span className={`boton${conPlano ? " claro" : ""}`} role="status">{leyendo ? "Leyendo el plano…" : conPlano ? "Elegir otro plano" : "Elegir plano"}</span>
          </SelectorPlano>
        </div>
        <p className="nota">También puedes arrastrarlo a esta página. PDF, JPG, PNG o WebP. El archivo no sale de tu equipo.</p>
        <p className="nota">
          Tu trabajo se guarda solo en este navegador.{" "}
          {conPlano && <button type="button" className="enlace" onClick={borrar}>Borrar este plano</button>}
        </p>
        <Avisos error={error} avisoGuardado={avisoGuardado} />
      </div>
      {leyendo && <PlantaPortada />}
      <VideoPortada leyendo={leyendo} />
    </>
  );
}
