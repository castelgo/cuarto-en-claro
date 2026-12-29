import { elegirDatos } from "./guardado.business";
import type { Datos, Trabajo } from "./trabajo.model";

const COPIA = "cuarto-en-claro";
const ESPERA = 250;

function abrir(): Promise<IDBDatabase> {
  return new Promise((bien, mal) => {
    const peticion = indexedDB.open("cuarto-en-claro", 1);
    peticion.onupgradeneeded = () => peticion.result.createObjectStore("trabajo");
    peticion.onsuccess = () => bien(peticion.result);
    peticion.onerror = () => mal(peticion.error);
  });
}

/** Ejecuta una transacción completa. Termina cuando los datos están escritos. */
async function transaccion<T>(modo: IDBTransactionMode, usar: (almacen: IDBObjectStore) => T): Promise<T> {
  const db = await abrir();
  try {
    return await new Promise<T>((bien, mal) => {
      const t = db.transaction("trabajo", modo);
      const resultado = usar(t.objectStore("trabajo"));
      t.oncomplete = () => bien(resultado);
      t.onabort = () => mal(t.error ?? new Error("No se ha podido guardar."));
    });
  } finally {
    db.close();
  }
}

/** Lo último guardado; nulo si no hay nada. Falla si hay algo que no se puede usar. */
export async function recuperar(): Promise<Trabajo | null> {
  const [imagen, datos] = await transaccion("readonly", (a) => [a.get("imagen"), a.get("datos")] as const);
  if (!imagen.result && !datos.result) return null;
  const { lectura, url } = (imagen.result ?? {}) as { lectura?: number; url?: string };
  let copia: unknown = null;
  try { copia = JSON.parse(sessionStorage.getItem(COPIA) ?? "null"); } catch { /* copia ilegible: basta con lo guardado */ }
  const elegidos = lectura !== undefined && url?.startsWith("data:image/") ? elegirDatos(lectura, datos.result, copia) : null;
  if (!elegidos) throw new Error("Lo guardado no se puede usar.");
  return { imagen: url!, datos: elegidos };
}

/** Guarda los cambios agrupando los muy seguidos. «alTerminar» recibe si se ha podido. */
export function crearGuardador(alTerminar: (bien: boolean) => void) {
  let pendiente: Datos | null = null;
  let reloj: ReturnType<typeof setTimeout> | undefined;
  // En cola, para que un borrado o un plano nuevo no se crucen con una escritura anterior.
  let cola: Promise<void> = Promise.resolve();
  const encolar = (tarea: () => Promise<unknown>) => {
    cola = cola.then(tarea).then(() => alTerminar(true), (e: unknown) => { console.error(e); alTerminar(false); });
    return cola;
  };
  const olvidar = () => { clearTimeout(reloj); pendiente = null; };

  function escribir() {
    const datos = pendiente;
    olvidar();
    if (!datos) return;
    void encolar(() => transaccion("readwrite", (a) => {
      const actual = a.get("imagen");
      actual.onsuccess = () => {
        // En otra pestaña se ha cambiado de plano: estos datos ya no corresponden a la imagen guardada.
        if ((actual.result as { lectura?: number } | undefined)?.lectura === datos.lectura) a.put(datos, "datos");
        else a.transaction.abort();
      };
    }));
  }

  return {
    plano: (imagen: string, datos: Datos) => {
      olvidar();
      return encolar(() => transaccion("readwrite", (a) => {
        a.put({ lectura: datos.lectura, url: imagen }, "imagen");
        a.put(datos, "datos");
      }));
    },
    cambio: (datos: Datos) => {
      pendiente = datos;
      clearTimeout(reloj);
      reloj = setTimeout(escribir, ESPERA);
    },
    /** Al recargar, una escritura asíncrona puede no terminar: se deja además una copia inmediata. */
    alOcultar: () => {
      if (!pendiente) return;
      try { sessionStorage.setItem(COPIA, JSON.stringify(pendiente)); } catch { /* queda la escritura normal */ }
      escribir();
    },
    borrar: () => {
      olvidar();
      try { sessionStorage.removeItem(COPIA); } catch { /* sin permiso tampoco hay copia */ }
      return encolar(() => transaccion("readwrite", (a) => { a.clear(); }));
    },
  };
}
