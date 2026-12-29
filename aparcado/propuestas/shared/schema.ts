import { z } from "zod";

// Medidas en centímetros. Origen de la estancia: esquina superior izquierda del plano.

export const Pared = z.enum(["norte", "sur", "este", "oeste"]);
export const TipoHueco = z.enum(["puerta", "balconera", "paso", "ventana"]);

export const Hueco = z.object({
  tipo: TipoHueco,
  pared: Pared.describe("Norte es la pared superior del plano; oeste, la izquierda"),
  desde: z.number().describe("cm desde el extremo izquierdo (norte/sur) o superior (este/oeste) de la pared"),
  ancho: z.number(),
});

const datosEstancia = {
  nombre: z.string().describe("Nombre tal como aparece en el plano, o uno descriptivo"),
  tipo: z.enum(["salon", "comedor", "cocina", "dormitorio", "bano", "despacho", "recibidor", "pasillo", "terraza", "otro"]),
  ancho: z.number().describe("Dimensión horizontal en el plano, en cm"),
  largo: z.number().describe("Dimensión vertical en el plano, en cm"),
  origenMedidas: z.enum(["cota", "superficie", "estimada"]),
  huecos: z.array(Hueco),
  nota: z.string().describe("Dudas o particularidades relevantes para amueblar; vacío si no hay"),
};

export const EstanciaLeida = z.object(datosEstancia);
export const LecturaPlano = z.object({
  estancias: z.array(EstanciaLeida).describe("Vacío si la imagen no es un plano de vivienda"),
});
export const Estancia = z.object({ id: z.string(), ...datosEstancia });

export const Categoria = z.enum([
  "asiento", "silla", "mesa", "cama", "almacenaje", "equipamiento",
  "iluminacion", "textil", "planta", "decoracion",
]);

export const Elemento = z.object({
  nombre: z.string(),
  categoria: Categoria.describe("'silla' solo para sillas y taburetes que se meten bajo una mesa"),
  colocacion: z.enum(["suelo", "alfombra", "pared", "techo", "sobre_mueble"]),
  x: z.number().describe("cm desde la pared oeste hasta el borde izquierdo de la huella"),
  y: z.number().describe("cm desde la pared norte hasta el borde superior de la huella"),
  ancho: z.number().describe("Huella horizontal en el plano, ya girada, en cm"),
  fondo: z.number().describe("Huella vertical en el plano, ya girada, en cm"),
  alto: z.number(),
  material: z.string(),
  color: z.string().describe("Color dominante en formato #rrggbb"),
  motivo: z.string().describe("Por qué se elige y se coloca ahí, en una frase"),
  precioMin: z.number().describe("Euros"),
  precioMax: z.number().describe("Euros"),
});

export const Propuesta = z.object({
  titulo: z.string(),
  estilo: z.string(),
  concepto: z.string().describe("Dos o tres frases"),
  paleta: z.array(z.object({ nombre: z.string(), hex: z.string(), uso: z.string() })),
  elementos: z.array(Elemento),
  consejos: z.array(z.string()),
});
export const Propuestas = z.object({ propuestas: z.array(Propuesta) });

export type Hueco = z.infer<typeof Hueco>;
export type Estancia = z.infer<typeof Estancia>;
export type Elemento = z.infer<typeof Elemento>;
export type Propuesta = z.infer<typeof Propuesta>;

export const TIPOS_ARCHIVO = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export const MAX_PDF_BYTES = 20 * 1024 * 1024;

export const PeticionPlano = z.object({
  tipo: z.enum(TIPOS_ARCHIVO),
  datos: z.string().min(1).describe("Contenido en base64"),
});
export const PeticionPropuestas = z.object({ estancia: Estancia, preferencias: z.string().max(2000) });
export const PeticionAjuste = z.object({
  estancia: Estancia,
  propuesta: Propuesta,
  peticion: z.string().trim().min(1).max(2000),
});
export type PeticionPlano = z.infer<typeof PeticionPlano>;

export interface Estado { demo: boolean }
