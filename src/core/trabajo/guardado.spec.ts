import { describe, expect, it } from "vitest";
import { ENCARGO_VACIO } from "@/common-app/encargos";
import { elegirDatos, validarDatos } from "./guardado.business";
import { VERSION, type Datos } from "./trabajo.model";
import { SIN_MEDIDAS } from "@/common-app/medidas";

const datos = (mas: Partial<Datos> = {}): Datos => ({
  version: VERSION, lectura: 7, cuando: 100, tocado: false,
  plano: {
    ancho: 100, alto: 50, ocr: false, utilDeclarada: null, escalaCotas: null, acotadas: {},
    estancias: [{ id: 1, nombre: "Cocina", rotulo: "K", superficie: null, exterior: false, posicion: { x: 1, y: 2 } }],
  },
  encargos: { 1: ENCARGO_VACIO }, medidas: { 1: SIN_MEDIDAS }, ...mas,
});

describe("validarDatos", () => {
  it("acepta lo que guarda la app, también tras pasar por JSON", () => {
    expect(validarDatos(datos())).toBe(true);
    expect(validarDatos(JSON.parse(JSON.stringify(datos())))).toBe(true);
  });

  it("acepta medidas anteriores a la forma de L y rechaza un entrante imposible", () => {
    const { recorte: _, ...antiguas } = SIN_MEDIDAS;
    const con = (recorte: unknown) => validarDatos({ ...datos(), medidas: { 1: { ...antiguas, recorte } } });
    expect(validarDatos(datos({ medidas: { 1: antiguas } }))).toBe(true);
    expect([con({ esquina: "arriba-izquierda", ancho: 0.2, alto: 0.6 }), con({ esquina: "centro", ancho: 0.2, alto: 0.6 }), con({ esquina: "arriba-izquierda", ancho: 2, alto: 0.6 })]).toEqual([true, false, false]);
  });

  it("rechaza otra versión y datos incompletos", () => {
    const { plano } = datos();
    for (const malo of [
      null, "texto", {}, datos({ version: VERSION + 1 }), { ...datos(), plano: undefined }, { ...datos(), medidas: { 1: {} } }, { ...datos(), encargos: null },
      datos({ plano: { ...plano, ancho: 0 } }), { ...datos(), plano: { ...plano, estancias: [{ id: 1 }] } },
    ]) expect(validarDatos(malo)).toBe(false);
  });
});

describe("elegirDatos", () => {
  it("prefiere lo más reciente del mismo plano", () => {
    expect(elegirDatos(7, datos(), datos({ cuando: 200 }))?.cuando).toBe(200);
    expect(elegirDatos(7, datos({ cuando: 300 }), datos({ cuando: 200 }))?.cuando).toBe(300);
    expect(elegirDatos(7, datos(), datos({ cuando: 200, lectura: 6 }))?.cuando).toBe(100);
    expect(elegirDatos(7, datos({ version: 0 }), null)).toBeNull();
  });
});
