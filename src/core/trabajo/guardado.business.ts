import { ESQUINAS, type Esquina, type Medidas, type Recorte } from "@/common-app/medidas";
import { VERSION, type Datos } from "./trabajo.model";

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const esNumeroONulo = (v: unknown) => v === null || Number.isFinite(v);

const esRecorte = (r: unknown): r is Recorte =>
  esObjeto(r) && ESQUINAS.includes(r.esquina as Esquina) && [r.ancho, r.alto].every((n) => Number(n) >= 0 && Number(n) < 1);
const sonRecortes = (l: unknown) =>
  l === undefined || (Array.isArray(l) && l.every(esRecorte) && new Set(l.map((r: Recorte) => r.esquina)).size === l.length);

/** Medidas de trabajos anteriores: sin esquinas que falten o con una sola, en «recorte», y con las puertas y ventanas puestas a mano. */
interface MedidasAntiguas extends Omit<Medidas, "recortes" | "escritas"> {
  recortes?: Recorte[];
  recorte?: Recorte | null;
  huecos?: unknown;
  escritas: (NonNullable<Medidas["escritas"]> & { entrante?: { ancho: number; largo: number } }) | null;
}

function medidasAlDia({ recorte, recortes, escritas, huecos: _, ...m }: MedidasAntiguas): Medidas {
  if (recortes) return { ...m, recortes, escritas };
  const entrantes = recorte && escritas?.entrante && { [recorte.esquina]: escritas.entrante };
  return { ...m, recortes: recorte ? [recorte] : [], escritas: escritas && { ancho: escritas.ancho, largo: escritas.largo, ...(entrantes && { entrantes }) } };
}

/** Comprueba que lo guardado se puede usar: podría ser de otra versión o estar a medias. */
export function validarDatos(d: unknown): d is Datos {
  if (!esObjeto(d) || d.version !== VERSION || !Number.isFinite(d.lectura) || !Number.isFinite(d.cuando)) return false;
  const p = d.plano;
  if (!esObjeto(p) || !(Number(p.ancho) > 0) || !(Number(p.alto) > 0) || !Array.isArray(p.estancias) || !esNumeroONulo(p.escalaCotas)) return false;
  if ([p.muros, p.huecos].some((l) => l !== undefined && !Array.isArray(l))) return false;
  const estanciasBien = p.estancias.every((e: unknown) =>
    esObjeto(e) && Number.isFinite(e.id) && typeof e.nombre === "string" && typeof e.rotulo === "string" && esNumeroONulo(e.superficie) &&
    (e.medidas === undefined || (esObjeto(e.medidas) && Number(e.medidas.ancho) > 0 && Number(e.medidas.largo) > 0)) &&
    (e.posicion === null || (esObjeto(e.posicion) && Number.isFinite(e.posicion.x) && Number.isFinite(e.posicion.y))));
  return estanciasBien && esObjeto(d.encargos) && esObjeto(d.medidas) &&
    Object.values(d.encargos).every((e) => esObjeto(e) && Array.isArray(e.usos) && typeof e.notas === "string") &&
    Object.values(d.medidas).every((m) => esObjeto(m) && (m.rect === null || esObjeto(m.rect)) && (m.recorte === undefined || m.recorte === null || esRecorte(m.recorte)) && sonRecortes(m.recortes));
}

/** Entre lo guardado y la copia hecha al cerrar, la más reciente que corresponda a la imagen, con el formato actual. */
export function elegirDatos(lectura: number, guardados: unknown, copia: unknown): Datos | null {
  const datos = [guardados, copia]
    .filter(validarDatos)
    .filter((d) => d.lectura === lectura)
    .sort((a, b) => b.cuando - a.cuando)[0];
  return datos ? { ...datos, medidas: Object.fromEntries(Object.entries(datos.medidas).map(([id, m]) => [id, medidasAlDia(m)])) } : null;
}
