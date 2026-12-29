import { describe, expect, it } from "vitest";
import { presupuesto, problemasDistribucion, problemasEstancia } from "../shared/geometry";
import type { Elemento, Estancia } from "../shared/schema";

const estancia: Estancia = {
  id: "1", nombre: "Salón", tipo: "salon", ancho: 200, largo: 300, origenMedidas: "cota", nota: "",
  huecos: [{ tipo: "puerta", pared: "este", desde: 200, ancho: 80 }],
};
const elemento = (e: Partial<Elemento>): Elemento => ({
  nombre: "Mueble", categoria: "almacenaje", colocacion: "suelo", x: 0, y: 0, ancho: 50, fondo: 50, alto: 50,
  material: "", color: "#000000", motivo: "", precioMin: 10, precioMax: 20, ...e,
});
const problemas = (...e: Partial<Elemento>[]) => problemasDistribucion(estancia, e.map(elemento));

describe("problemasDistribucion", () => {
  it("acepta muebles contiguos y dentro", () => {
    expect(problemas({}, { x: 50 })).toEqual([]);
  });
  it("detecta un sofá de 240 cm en una estancia de 200", () => {
    expect(problemas({ nombre: "Sofá", ancho: 240 })).toEqual(["«1. Sofá» se sale de la estancia."]);
  });
  it("detecta solapes entre muebles de suelo", () => {
    expect(problemas({ nombre: "A" }, { nombre: "B", x: 30 })).toEqual(["«1. A» y «2. B» se solapan."]);
  });
  it("admite alfombras y sillas bajo la mesa", () => {
    expect(problemas(
      { categoria: "mesa" },
      { categoria: "textil", colocacion: "alfombra", ancho: 150, fondo: 150 },
      { categoria: "silla", x: 30 },
    )).toEqual([]);
  });
  it.each([
    ["norte", { x: 100, y: 0 }], ["sur", { x: 100, y: 250 }],
    ["oeste", { x: 0, y: 100 }], ["este", { x: 150, y: 100 }],
  ] as const)("detecta una puerta bloqueada en la pared %s", (pared, pos) => {
    const e: Estancia = { ...estancia, huecos: [{ tipo: "puerta", pared, desde: 100, ancho: 80 }] };
    expect(problemasDistribucion(e, [elemento(pos)])).toEqual([`«1. Mueble» bloquea la puerta de la pared ${pared}.`]);
  });
  it("no trata la ventana como zona de paso", () => {
    const e: Estancia = { ...estancia, huecos: [{ tipo: "ventana", pared: "norte", desde: 0, ancho: 100 }] };
    expect(problemasDistribucion(e, [elemento({})])).toEqual([]);
  });
});

describe("problemasEstancia", () => {
  it("acepta una estancia correcta", () => expect(problemasEstancia(estancia)).toEqual([]));
  it("detecta huecos fuera de su pared y medidas imposibles", () => {
    expect(problemasEstancia({ ...estancia, largo: 250 })).toHaveLength(1);
    expect(problemasEstancia({ ...estancia, ancho: 0 })).toHaveLength(1);
    expect(problemasEstancia({ ...estancia, ancho: NaN })).toHaveLength(1);
  });
});

it("suma el presupuesto", () => {
  expect(presupuesto([elemento({}), elemento({})])).toEqual({ min: 20, max: 40 });
});
