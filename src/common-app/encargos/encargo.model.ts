/** Lo que el usuario quiere para una estancia. Todo es opcional. */
export interface Encargo { usos: string[]; estilo: string | null; notas: string }

export const ENCARGO_VACIO: Encargo = { usos: [], estilo: null, notas: "" };
export const MAX_NOTAS = 500;
export const SIN_ESTILO = "Aún no lo sé";

export const ESTILOS: { nombre: string; descripcion: string }[] = [
  { nombre: "Nórdico", descripcion: "Madera clara, blancos y textiles cálidos." },
  { nombre: "Mediterráneo", descripcion: "Mucha luz, fibras naturales y tonos tierra." },
  { nombre: "Minimalista", descripcion: "Pocas piezas, líneas limpias y espacio libre." },
  { nombre: "Industrial", descripcion: "Metal, madera oscura y aire de taller." },
  { nombre: "Rústico moderno", descripcion: "Madera con veta, piedra y formas actuales." },
  { nombre: "Clásico renovado", descripcion: "Piezas elegantes, molduras y colores suaves." },
  { nombre: SIN_ESTILO, descripcion: "Puedes decidirlo más adelante." },
];
