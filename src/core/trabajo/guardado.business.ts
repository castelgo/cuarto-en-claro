import { ESQUINAS, type Esquina } from "@/common-app/medidas";
import { VERSION, type Datos } from "./trabajo.model";

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const esNumeroONulo = (v: unknown) => v === null || Number.isFinite(v);

/** Los trabajos guardados antes de existir la forma de L no lo llevan. */
const esRecorte = (r: unknown) => r === undefined || r === null ||
  (esObjeto(r) && ESQUINAS.includes(r.esquina as Esquina) && [r.ancho, r.alto].every((n) => Number(n) >= 0 && Number(n) < 1));

/** Comprueba que lo guardado se puede usar: podría ser de otra versión o estar a medias. */
export function validarDatos(d: unknown): d is Datos {
  if (!esObjeto(d) || d.version !== VERSION || !Number.isFinite(d.lectura) || !Number.isFinite(d.cuando)) return false;
  const p = d.plano;
  if (!esObjeto(p) || !(Number(p.ancho) > 0) || !(Number(p.alto) > 0) || !Array.isArray(p.estancias) || !esNumeroONulo(p.escalaCotas)) return false;
  if (p.muros !== undefined && !Array.isArray(p.muros)) return false;
  const estanciasBien = p.estancias.every((e: unknown) =>
    esObjeto(e) && Number.isFinite(e.id) && typeof e.nombre === "string" && typeof e.rotulo === "string" && esNumeroONulo(e.superficie) &&
    (e.posicion === null || (esObjeto(e.posicion) && Number.isFinite(e.posicion.x) && Number.isFinite(e.posicion.y))));
  return estanciasBien && esObjeto(d.encargos) && esObjeto(d.medidas) &&
    Object.values(d.encargos).every((e) => esObjeto(e) && Array.isArray(e.usos) && typeof e.notas === "string") &&
    Object.values(d.medidas).every((m) => esObjeto(m) && Array.isArray(m.huecos) && esRecorte(m.recorte));
}

/** Entre lo guardado y la copia hecha al cerrar, la más reciente que corresponda a la imagen. */
export function elegirDatos(lectura: number, guardados: unknown, copia: unknown): Datos | null {
  return [guardados, copia]
    .filter(validarDatos)
    .filter((d) => d.lectura === lectura)
    .sort((a, b) => b.cuando - a.cuando)[0] ?? null;
}
