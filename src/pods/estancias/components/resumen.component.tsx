import { cuadra, formatoM2, sumar } from "@/common-app/estancias";
import type { Plano } from "@/common-app/planos";

export function Resumen({ plano }: { plano: Plano }) {
  const { estancias, utilDeclarada: util, ocr } = plano;
  if (!estancias.length) {
    return <p className="aviso">No se ha reconocido ninguna estancia. Prueba con el PDF original o una imagen más nítida, o añádelas a mano.</p>;
  }
  const { interior, exterior } = sumar(estancias);
  const coincide = cuadra(plano);
  return (
    <>
      <p className="suma">
        <strong>{formatoM2(interior)}</strong> interiores{exterior > 0 && <> y <strong>{formatoM2(exterior)}</strong> exteriores</>}
      </p>
      {coincide && <p className="correcto">Coincide con la superficie útil que declara el plano.</p>}
      {util !== null && !coincide && (
        <p className="aviso">El plano declara {formatoM2(util)} útiles. Revisa si falta alguna estancia o hay una cifra incorrecta.</p>
      )}
      {ocr && <p className="aviso">Datos leídos de una imagen: comprueba los nombres y las cifras.</p>}
    </>
  );
}
