import { interpretar, type Estancia } from "@/common-app/estancias";
import { SIN_ESTILO, type Encargo } from "./encargo.model";

const PASO = ["Guardar abrigos y zapatos", "Almacenaje", "Exponer cuadros", "Rincón de lectura"];
const EXTERIOR = ["Comer fuera", "Descansar", "Cuidar plantas", "Jugar con niños", "Tender la ropa"];
const GENERAL = ["Zona de trabajo", "Descansar", "Almacenaje", "Invitados", "Jugar con niños"];

const USOS: Record<string, string[]> = {
  dormitorio: ["Pareja", "Individual", "Infantil", "Juvenil", "Invitados", "Zona de trabajo"],
  "salón": ["Ver la tele", "Leer", "Recibir invitados", "Jugar con niños", "Zona de trabajo"],
  comedor: ["Comer a diario", "Recibir invitados", "Zona de trabajo"],
  cocina: ["Cocinar a diario", "Cocinar en grupo", "Desayunar", "Almacenaje"],
  "baño": ["Uso diario", "Invitados", "Baño de niños", "Relajarse", "Lavar la ropa"],
  distribuidor: PASO,
  recibidor: PASO,
  lavadero: ["Lavar la ropa", "Planchar", "Almacenaje", "Despensa"],
};

/** Usos según el nombre. Una estancia combinada, como «Salón-comedor», reúne los de sus partes. */
export function usosPara(nombre: string): string[] {
  const { tipo, exterior } = interpretar(nombre);
  if (exterior) return EXTERIOR;
  const usos = tipo.toLowerCase().split("-").flatMap((parte) => USOS[parte] ?? []);
  return usos.length ? [...new Set(usos)] : GENERAL;
}

/** Dato imprescindible que falta para poder diseñar la estancia. */
export function datoQueFalta(e: Estancia): "nombre" | "superficie" | null {
  if (!e.nombre.trim()) return "nombre";
  return e.superficie && e.superficie > 0 ? null : "superficie";
}

/** Una frase breve para la lista; vacía si no se ha indicado nada. */
export function resumir({ usos, estilo, notas }: Encargo): string {
  const partes = usos.length > 2 ? [usos[0]!, `${usos.length - 1} usos más`] : [...usos];
  if (estilo) partes.push(estilo === SIN_ESTILO ? "estilo por decidir" : `estilo ${estilo}`);
  if (notas.trim()) partes.push("con notas");
  const frase = partes.join(", ").toLowerCase();
  return frase.charAt(0).toUpperCase() + frase.slice(1);
}
