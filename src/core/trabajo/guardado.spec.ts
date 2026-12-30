import { describe, expect, it } from "vitest";
import { ENCARGO_VACIO } from "@/common-app/encargos";
import { elegirDatos, validarDatos } from "./guardado.business";
import { VERSION, type Datos } from "./trabajo.model";
import { SIN_MEDIDAS, type Medidas } from "@/common-app/medidas";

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

  it("acepta medidas anteriores y rechaza una esquina imposible", () => {
    const { recortes: _, ...antiguas } = SIN_MEDIDAS;
    const con = (recorte: unknown) => validarDatos({ ...datos(), medidas: { 1: { ...antiguas, recorte } } });
    expect(validarDatos(datos({ medidas: { 1: antiguas as Medidas } }))).toBe(true);
    expect([con({ esquina: "arriba-izquierda", ancho: 0.2, alto: 0.6 }), con({ esquina: "centro", ancho: 0.2, alto: 0.6 }), con({ esquina: "arriba-izquierda", ancho: 2, alto: 0.6 })]).toEqual([true, false, false]);
    const pilar = { esquina: "arriba-izquierda", ancho: 0.2, alto: 0.1 } as const;
    const lista = (recortes: unknown) => validarDatos({ ...datos(), medidas: { 1: { ...SIN_MEDIDAS, recortes } } });
    expect([lista([pilar]), lista([pilar, pilar]), lista([{ ...pilar, alto: 1 }]), lista("dos")]).toEqual([true, false, false, false]);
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
  it("convierte la única esquina de los trabajos anteriores en una lista", () => {
    const { recortes: _, ...antiguas } = SIN_MEDIDAS;
    const recorte = { esquina: "abajo-derecha", ancho: 0.2, alto: 0.6 };
    const escritas = { ancho: 3, largo: 4, entrante: { ancho: 0.6, largo: 2.4 } };
    const leidas = elegirDatos(7, { ...datos(), medidas: { 1: { ...antiguas, recorte, escritas, huecos: [{ id: 1, tipo: "puerta" }] }, 2: antiguas } }, null)!.medidas;
    expect(leidas[1]).toEqual({ ...antiguas, recortes: [recorte], escritas: { ancho: 3, largo: 4, entrantes: { "abajo-derecha": { ancho: 0.6, largo: 2.4 } } } });
    expect(leidas[2]).toEqual(SIN_MEDIDAS);
  });

  it("prefiere lo más reciente del mismo plano", () => {
    expect(elegirDatos(7, datos(), datos({ cuando: 200 }))?.cuando).toBe(200);
    expect(elegirDatos(7, datos({ cuando: 300 }), datos({ cuando: 200 }))?.cuando).toBe(300);
    expect(elegirDatos(7, datos(), datos({ cuando: 200, lectura: 6 }))?.cuando).toBe(100);
    expect(elegirDatos(7, datos({ version: 0 }), null)).toBeNull();
  });
});
