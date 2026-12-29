/** Fragmento de texto del plano. Coordenadas desde la esquina superior izquierda. */
export interface Texto { texto: string; x: number; y: number; ancho: number; alto: number }

export interface Estancia {
  id: number;
  nombre: string;
  /** Texto tal como aparece en el plano; vacío si la ha añadido el usuario. */
  rotulo: string;
  superficie: number | null;
  exterior: boolean;
  posicion: { x: number; y: number } | null;
}

export interface Deteccion { estancias: Estancia[]; utilDeclarada: number | null }
