import type { Elemento, Estancia, Propuesta } from "../shared/schema";
import { ErrorUsuario, type Agente } from "./agente";

const ESTANCIAS: Estancia[] = [
  {
    id: "estancia-1", nombre: "Salón (ejemplo)", tipo: "salon", ancho: 420, largo: 360, origenMedidas: "cota",
    huecos: [
      { tipo: "ventana", pared: "norte", desde: 120, ancho: 180 },
      { tipo: "puerta", pared: "sur", desde: 325, ancho: 82 },
    ],
    nota: "",
  },
  {
    id: "estancia-2", nombre: "Dormitorio (ejemplo)", tipo: "dormitorio", ancho: 340, largo: 300, origenMedidas: "estimada",
    huecos: [
      { tipo: "ventana", pared: "norte", desde: 100, ancho: 140 },
      { tipo: "puerta", pared: "sur", desde: 20, ancho: 72 },
    ],
    nota: "Medidas estimadas: compruébalas antes de comprar muebles.",
  },
];

type Medidas = [x: number, y: number, ancho: number, fondo: number, alto: number];
const el = (
  nombre: string, categoria: Elemento["categoria"], colocacion: Elemento["colocacion"],
  [x, y, ancho, fondo, alto]: Medidas, material: string, color: string,
  [precioMin, precioMax]: [number, number], motivo: string,
): Elemento => ({ nombre, categoria, colocacion, x, y, ancho, fondo, alto, material, color, precioMin, precioMax, motivo });

const ESTILOS = [
  {
    estilo: "Mediterráneo",
    concepto: "Fibras naturales, madera clara y blancos rotos para multiplicar la luz. Los muebles se apoyan en las paredes y dejan el centro despejado.",
    paleta: [
      { nombre: "Cal", hex: "#f1ede4", uso: "Paredes" }, { nombre: "Olivo", hex: "#7d8763", uso: "Tapicería" },
      { nombre: "Roble", hex: "#c39a6b", uso: "Muebles" }, { nombre: "Terracota", hex: "#b9653f", uso: "Acentos" },
    ],
  },
  {
    estilo: "Nórdico práctico",
    concepto: "Piezas ligeras, almacenaje a la vista y contraste suave. Una distribución pensada para el día a día y fácil de limpiar.",
    paleta: [
      { nombre: "Nieve", hex: "#f4f6f6", uso: "Paredes" }, { nombre: "Azul bruma", hex: "#7f9bab", uso: "Tapicería" },
      { nombre: "Abedul", hex: "#d8bd94", uso: "Muebles" }, { nombre: "Grafito", hex: "#3c464c", uso: "Acentos" },
    ],
  },
  {
    estilo: "Japandi",
    concepto: "Pocas piezas, bajas y bien escogidas. Reserva un rincón de trabajo sin renunciar a una sensación de calma.",
    paleta: [
      { nombre: "Arena", hex: "#e5ddd0", uso: "Paredes" }, { nombre: "Musgo", hex: "#5f6b57", uso: "Textiles" },
      { nombre: "Nogal", hex: "#80583b", uso: "Muebles" }, { nombre: "Tinta", hex: "#2f3437", uso: "Acentos" },
    ],
  },
];

function salon(w: number, l: number, i: number): Elemento[] {
  const c = ESTILOS[i]!.paleta.map((p) => p.hex) as [string, string, string, string];
  if (i === 0) return [
    el("Sofá de tres plazas", "asiento", "suelo", [0, 75, 90, 200, 82], "Lino lavable", c[1], [650, 1100], "Apoyado en la pared larga, deja libre el paso hacia la puerta."),
    el("Alfombra de yute", "textil", "alfombra", [70, 95, 170, 160, 1], "Yute", c[2], [90, 190], "Une el sofá y la mesa de centro."),
    el("Mesa de centro", "mesa", "suelo", [135, 125, 60, 100, 38], "Roble", c[2], [120, 260], "A unos 45 cm del sofá, cómoda para alcanzar."),
    el("Mueble bajo de televisión", "almacenaje", "suelo", [w - 40, 95, 40, 160, 45], "Roble y ratán", c[2], [220, 450], "Enfrentado al sofá y perpendicular a la ventana para evitar reflejos."),
    el("Mesa de comedor", "mesa", "suelo", [130, l - 80, 120, 75, 75], "Roble", c[2], [180, 380], "Convierte el fondo del salón en zona de comidas."),
    el("Silla", "silla", "suelo", [140, l - 118, 45, 45, 80], "Madera y enea", c[3], [45, 95], "Se recoge bajo la mesa."),
    el("Silla", "silla", "suelo", [195, l - 118, 45, 45, 80], "Madera y enea", c[3], [45, 95], "Se recoge bajo la mesa."),
    el("Lámpara de pie", "iluminacion", "suelo", [10, 25, 35, 35, 155], "Lino y metal", c[0], [60, 140], "Luz cálida de lectura junto al sofá."),
    el("Olivo de interior", "planta", "suelo", [w - 50, 10, 45, 45, 150], "Maceta de barro", c[1], [50, 110], "Recibe la luz de la ventana."),
    el("Cerámica artesanal", "decoracion", "sobre_mueble", [w - 30, 120, 18, 18, 28], "Barro", c[3], [20, 55], "Acento terracota sobre el mueble bajo."),
  ];
  if (i === 1) return [
    el("Sofá de tres plazas", "asiento", "suelo", [20, l - 90, 210, 90, 84], "Tejido reciclado", c[1], [600, 1000], "De cara a la ventana, sin invadir la puerta."),
    el("Alfombra", "textil", "alfombra", [30, 120, 210, 170, 1], "Lana corta", c[0], [130, 280], "Delimita la zona de estar."),
    el("Mesa de centro", "mesa", "suelo", [75, 170, 100, 55, 40], "Abedul", c[2], [90, 200], "Superficie amplia sin cerrar el paso."),
    el("Butaca", "asiento", "suelo", [265, 145, 75, 75, 80], "Lana", c[3], [180, 390], "Cierra el círculo de conversación."),
    el("Mueble bajo de televisión", "almacenaje", "suelo", [50, 0, 160, 40, 45], "Abedul", c[2], [160, 350], "Bajo, para no tapar la ventana."),
    el("Estantería", "almacenaje", "suelo", [w - 35, 10, 35, 120, 190], "Abedul", c[2], [140, 320], "Aprovecha la altura en la pared este."),
    el("Lámpara de arco", "iluminacion", "suelo", [240, l - 45, 35, 35, 180], "Acero", c[3], [80, 180], "Ilumina el sofá sin obra."),
    el("Monstera", "planta", "suelo", [5, 5, 40, 40, 110], "Maceta de fibra", c[1], [30, 70], "Tolera luz indirecta; es tóxica para gatos y perros."),
    el("Trío de láminas", "decoracion", "pared", [60, l - 3, 130, 3, 50], "Papel y madera", c[3], [60, 140], "Dan ritmo a la pared del sofá."),
  ];
  return [
    el("Sofá bajo", "asiento", "suelo", [100, 170, 200, 90, 72], "Algodón", c[1], [700, 1300], "Separa la zona de estar de la de trabajo."),
    el("Alfombra", "textil", "alfombra", [90, 60, 220, 140, 1], "Lana", c[0], [150, 320], "Suaviza la zona de estar."),
    el("Mesa de centro", "mesa", "suelo", [160, 80, 80, 50, 32], "Nogal", c[2], [140, 300], "Baja, en línea con el sofá."),
    el("Aparador bajo", "almacenaje", "suelo", [120, 0, 180, 35, 50], "Nogal", c[2], [280, 600], "Queda bajo la ventana sin restar luz."),
    el("Escritorio", "mesa", "suelo", [0, l - 60, 140, 60, 74], "Nogal", c[2], [160, 380], "Rincón de trabajo en la esquina más tranquila."),
    el("Silla de escritorio", "silla", "suelo", [45, l - 100, 45, 45, 82], "Madera curvada", c[3], [80, 190], "Se recoge bajo el escritorio."),
    el("Lámpara de papel", "iluminacion", "techo", [175, 80, 50, 50, 50], "Papel de arroz", c[0], [35, 90], "Luz general difusa."),
    el("Ficus", "planta", "suelo", [w - 50, 10, 45, 45, 160], "Maceta de cemento", c[1], [50, 120], "Aporta verticalidad junto a la ventana."),
    el("Jarrón", "decoracion", "sobre_mueble", [140, 8, 16, 16, 30], "Gres", c[3], [20, 60], "Una sola pieza, con espacio alrededor."),
  ];
}

function dormitorio(w: number, l: number, i: number): Elemento[] {
  const c = ESTILOS[i]!.paleta.map((p) => p.hex) as [string, string, string, string];
  const comunes = (x: number, y: number, ancho: number, fondo: number) => [
    el("Alfombra", "textil", "alfombra", [x, y, ancho, fondo, 1], "Lana", c[0], [90, 200], "Calidez al levantarse."),
    el("Lámpara colgante", "iluminacion", "techo", [w / 2 - 20, l / 2 - 20, 40, 40, 35], "Fibra natural", c[2], [40, 110], "Luz general suave."),
  ];
  if (i === 0) return [
    el("Cama con cabecero", "cama", "suelo", [w - 200, 70, 200, 150, 100], "Roble y lino", c[1], [500, 950], "Accesible por ambos lados y sin luz directa en la cara."),
    el("Mesita", "almacenaje", "suelo", [w - 45, 24, 45, 40, 50], "Roble", c[2], [50, 120], "Apoyo para lectura."),
    el("Mesita", "almacenaje", "suelo", [w - 45, 226, 45, 40, 50], "Roble", c[2], [50, 120], "Apoyo para lectura."),
    el("Armario", "almacenaje", "suelo", [0, 10, 60, 180, 220], "Lacado mate", c[0], [450, 900], "Deja 80 cm de paso frente a la cama."),
    el("Lámpara de mesa", "iluminacion", "sobre_mueble", [w - 33, 34, 20, 20, 35], "Cerámica", c[3], [25, 70], "Luz de lectura."),
    el("Potos", "planta", "sobre_mueble", [w - 30, 236, 18, 18, 30], "Maceta de barro", c[1], [12, 30], "Poco exigente; es tóxico para gatos y perros."),
    ...comunes(80, 60, 150, 170),
  ];
  if (i === 1) return [
    el("Cama con almacenaje", "cama", "suelo", [95, 0, 150, 200, 95], "Tapizado gris azulado", c[1], [550, 1000], "Centrada bajo la ventana; guarda la ropa de temporada."),
    el("Mesita", "almacenaje", "suelo", [45, 0, 45, 40, 50], "Abedul", c[2], [40, 100], "Mantiene la simetría."),
    el("Mesita", "almacenaje", "suelo", [250, 0, 45, 40, 50], "Abedul", c[2], [40, 100], "Mantiene la simetría."),
    el("Cómoda", "almacenaje", "suelo", [w - 45, 95, 45, 140, 85], "Abedul", c[2], [180, 390], "Complementa el almacenaje de la cama."),
    el("Sansevieria", "planta", "sobre_mueble", [w - 32, 110, 18, 18, 45], "Maceta blanca", c[1], [15, 35], "Muy resistente; es tóxica para gatos y perros."),
    el("Espejo", "decoracion", "pared", [w - 3, 140, 3, 60, 80], "Vidrio y abedul", c[3], [50, 120], "Refleja la luz de la ventana."),
    ...comunes(75, 110, 190, 130),
  ];
  return [
    el("Cama baja", "cama", "suelo", [w - 195, 10, 195, 140, 75], "Nogal", c[2], [450, 900], "Junto a la pared para liberar espacio."),
    el("Mesita", "almacenaje", "suelo", [w - 40, 155, 40, 40, 40], "Nogal", c[2], [50, 130], "En el lado accesible de la cama."),
    el("Armario", "almacenaje", "suelo", [0, 10, 60, 170, 220], "Chapa de nogal", c[2], [450, 950], "Al fondo, lejos de la puerta."),
    el("Escritorio", "mesa", "suelo", [w - 120, l - 55, 120, 55, 74], "Nogal", c[2], [130, 300], "Zona de trabajo separada de la cama."),
    el("Silla", "silla", "suelo", [w - 85, l - 95, 45, 45, 80], "Madera curvada", c[3], [70, 160], "Se recoge bajo el escritorio."),
    el("Bonsái de interior", "planta", "sobre_mueble", [w - 30, l - 40, 20, 20, 30], "Cerámica", c[1], [25, 60], "Punto verde discreto."),
    el("Lámina caligráfica", "decoracion", "pared", [w - 3, 45, 3, 70, 50], "Papel japonés", c[3], [30, 90], "Punto focal sobre el cabecero."),
    ...comunes(90, 100, 130, 80),
  ];
}

export const agenteDemo: Agente = {
  async leerPlano() {
    return structuredClone(ESTANCIAS);
  },
  async proponer({ tipo, ancho, largo }): Promise<Propuesta[]> {
    const distribuir = tipo === "dormitorio" ? dormitorio : salon;
    return ESTILOS.map((e, i) => ({
      ...e,
      titulo: ["Luz de costa", "Orden ligero", "Calma esencial"][i]!,
      elementos: distribuir(ancho, largo, i),
      consejos: [
        "Marca los muebles en el suelo con cinta de carrocero antes de comprarlos.",
        "Usa bombillas cálidas, de unos 2700 K, y regula las luces por zonas.",
      ],
    }));
  },
  async ajustar() {
    throw new ErrorUsuario("El modo demo no interpreta cambios. Configura las credenciales de Claude para usar el agente.", 409);
  },
};
