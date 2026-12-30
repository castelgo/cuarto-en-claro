import { describe, expect, it } from "vitest";
import { combinar, cuadra, deducirSiglas, detectarEstancias, soltarCuadro, sumar, type Texto } from "./index";

const t = (texto: string, x: number, y: number, alto = 8): Texto => ({ texto, x, y, alto, ancho: texto.length * alto * 0.5 });
const rotulo = (nombre: string, m2: string, x: number, y: number) => [t(nombre, x + 10, y), t(m2, x, y + 10)];
const resumen = (d: ReturnType<typeof detectarEstancias>) => d.estancias.map((e) => [e.nombre, e.superficie]);

describe("detectarEstancias", () => {
  it("lee rótulos en catalán y separa el cuadro de superficies", () => {
    const d = detectarEstancias([
      ...rotulo("EMC", "23.00 m2", 890, 500), ...rotulo("H1", "11.50 m2", 460, 430), ...rotulo("H2", "8.00 m2", 670, 430),
      ...rotulo("H3", "7.90 m2", 765, 430), ...rotulo("AP", "6.85 m2", 675, 535), ...rotulo("B1", "4.45 m2", 675, 605),
      ...rotulo("B2", "3.00 m2", 460, 500), ...rotulo("T", "10.00 m2", 840, 220),
      t("Superficie útil interior", 41, 392, 13), t("64.70 m2", 237, 392, 12),
      t("Superfície construïda", 41, 418, 13), t("75.00 m2", 237, 418, 12),
      t("Terrassa", 41, 444, 13), t("10.00 m2", 238, 444, 12), t("RENT.", 758, 598), t("NEV.", 803, 611),
    ]);
    expect(resumen(d)).toEqual([
      ["Salón-comedor-cocina", 23], ["Dormitorio 1", 11.5], ["Dormitorio 2", 8], ["Dormitorio 3", 7.9],
      ["Distribuidor", 6.85], ["Baño 1", 4.45], ["Baño 2", 3], ["Terraza", 10],
    ]);
    expect(d.utilDeclarada).toBe(64.7);
    expect(sumar(d.estancias)).toEqual({ interior: 64.7, exterior: 10 });
    expect(d.estancias[1]!.rotulo).toBe("H1");
  });

  it("admite nombre y superficie en una línea, coma decimal y fragmentos sueltos", () => {
    const d = detectarEstancias([
      t("Dormitorio principal: 12,35 m²", 0, 0), t("Cocina", 200, 0), t("9,1", 200, 10), t("m", 214, 10), t("2", 218, 8, 5),
    ]);
    expect(resumen(d)).toEqual([["Dormitorio principal", 12.35], ["Cocina", 9.1]]);
  });

  it("usa el cuadro cuando el plano no está rotulado", () => {
    const d = detectarEstancias([
      t("Salón", 0, 0), t("20,00 m²", 200, 0), t("Bany", 0, 30), t("4,00 m²", 200, 30), t("Total útil", 0, 60), t("24,00 m²", 200, 60),
    ]);
    expect(resumen(d)).toEqual([["Salón", 20], ["Baño", 4]]);
    expect(d.utilDeclarada).toBe(24);
  });

  it("no sitúa en el plano las estancias leídas de un cuadro", () => {
    const fila = (id: number, x: number, y: number) => ({ id, nombre: `E${id}`, rotulo: "", superficie: 5, exterior: false, posicion: { x, y } });
    expect(soltarCuadro([fila(1, 200, 0), fila(2, 203, 30), fila(3, 200, 60)]).every((e) => e.posicion === null)).toBe(true);
    const repartidas = [fila(1, 200, 0), fila(2, 300, 30), fila(3, 200, 60)];
    expect(soltarCuadro(repartidas)).toEqual(repartidas);
  });

  it("acepta palabras conocidas sin superficie y conserva las siglas desconocidas", () => {
    const d = detectarEstancias([t("Cocina", 0, 0), t("NEV.", 0, 100), ...rotulo("XY", "5 m2", 300, 0)]);
    expect(resumen(d)).toEqual([["XY", 5], ["Cocina", null]]);
  });

  it("corrige confusiones habituales del OCR y marca lo que no entiende", () => {
    const d = detectarEstancias([
      ...rotulo("H!", "11-50", 0, 0), ...rotulo("82", "3 00", 200, 0), ...rotulo("LAA uay", "8.00 m2", 400, 0),
    ], true);
    expect(resumen(d)).toEqual([["Dormitorio 1", 11.5], ["Sin identificar", 8], ["Baño 2", 3]]);
  });

  it("une la cifra con la unidad de la línea siguiente e ignora las cotas", () => {
    const d = detectarEstancias([
      t("H1", 100, 0), t("11.50", 93, 14), t("m2", 100, 28), t("3.20", 140, 5), t("3.25", 80, -60),
      t("B2", 100, 100), t("3.00", 96, 114), t("1.60", 100, 160),
      t("Superfície", 0, 300), t("útil", 60, 300), t("interior", 85, 300), t("14.50", 200, 300), t("m2", 222, 300),
    ]);
    expect(resumen(d)).toEqual([["Dormitorio 1", 11.5], ["Baño 2", 3]]);
    expect(cuadra(d)).toBe(true);
  });

  it("deduce la cifra mal leída solo si encaja en la serie", () => {
    const nombres = (...siglas: string[]) =>
      deducirSiglas(detectarEstancias(siglas.flatMap((s, i) => rotulo(s, `${20 - i}.00 m2`, i * 200, 0)), true).estancias).map((e) => e.nombre);
    expect(nombres("H1", "H2", "HS")).toEqual(["Dormitorio 1", "Dormitorio 2", "Dormitorio 3"]);
    expect(nombres("H1", "HS")).toEqual(["Dormitorio 1", "Dormitorio"]);
    expect(nombres("B1", "BZ", "XS")).toEqual(["Baño 1", "Baño 2", "Sin identificar"]);
  });

  it("combina lecturas parciales del mismo plano", () => {
    const a = detectarEstancias([...rotulo("H1", "10 m2", 0, 0), ...rotulo("??X", "4 m2", 300, 0)]);
    const b = detectarEstancias([...rotulo("B1", "4 m2", 302, 1), t("Total útil", 0, 300), t("14 m2", 200, 300)]);
    const d = combinar([b, a], 20);
    expect(resumen(d)).toEqual([["Dormitorio 1", 10], ["Baño 1", 4]]);
    expect(cuadra(d)).toBe(true);
  });

  it("no inventa estancias", () => {
    expect(detectarEstancias([t("Hola", 0, 0), t("12.00", 50, 0)])).toEqual({ estancias: [], utilDeclarada: null });
  });
});
