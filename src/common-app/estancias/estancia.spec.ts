import { describe, expect, it } from "vitest";
import { combinar, cuadra, deducirSiglas, detectarEstancias, interpretar, sinRepetidos, soltarCuadro, sumar, type Texto } from "./index";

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

  it("une el nombre en varias líneas y lo escribe en minúsculas", () => {
    const d = detectarEstancias([
      t("DORMITORIO", 95, 0), t("PRINCIPAL", 97, 11), t("11,47 m²", 99, 23), t("BAÑO", 300, 11), t("6,21 m²", 295, 23), t("SALÓN-", 500, 0), t("COMEDOR", 498, 11), t("19,24 m²", 497, 23),
    ]);
    expect(resumen(d)).toEqual([["Salón-comedor", 19.24], ["Dormitorio principal", 11.47], ["Baño", 6.21]]);
  });

  it("no mezcla las cotas cercanas con el rótulo ni con su superficie", () => {
    const d = detectarEstancias([
      t("3,70", 0, 0), t("SALÓN-COMEDOR", 17, 0), t("19,24 m²", 27, 12), { ...t("3,50", 30, 10), ancho: 8, alto: 16, girado: true },
      t("COCINA", 300, 0), t("9,00 m²", 298, 12), t("3,00", 300, 14),
    ]);
    expect(resumen(d)).toEqual([["Salón-comedor", 19.24], ["Cocina", 9]]);
  });

  it("lee las medidas del rótulo solo si dan su superficie", () => {
    const d = detectarEstancias([
      t("TERRAZA", 30, 0), t("5,20 × 1,40 m · 7,28 m²", 0, 12), t("COCINA", 200, 0), t("3,00 x 3,00", 196, 11), t("9,00 m²", 200, 22),
      t("PASO", 600, 0), t("1,00 x 2,00", 590, 11), t("6,00 m²", 594, 22),
    ]);
    expect(d.estancias.map((e) => [e.nombre, e.superficie, e.exterior, e.medidas])).toEqual([
      ["Cocina", 9, false, { ancho: 3, largo: 3 }], ["Paso", 6, false, undefined], ["Terraza", 7.28, true, { ancho: 5.2, largo: 1.4 }],
    ]);
  });

  it("toma del cuadro el nombre de las estancias numeradas", () => {
    const fila = (n: string, medidas: string, m2: string, y: number) => [t(n, 600, y), t(medidas, 760, y), t(m2, 830, y)];
    const d = detectarEstancias([
      t("01", 110, 0), t("4,76 m²", 100, 14), t("03", 310, 0), t("12,16 m²", 298, 14), t("07", 210, 100), t("8,00 m²", 200, 114), t("ARM. 1,32 m²", 400, 0),
      ...fila("01 Vestíbulo", "1,70 × 2,80", "4,76 m²", 200), ...fila("03 Cocina", "3,20 × 3,80", "12,16 m²", 220),
      ...fila("07 Baño", "", "9,00 m²", 240), ...fila("09 Armario", "2,20 × 0,60", "1,32 m²", 260),
    ]);
    expect(d.estancias.map((e) => [e.nombre, e.posicion!.y < 50, e.medidas?.ancho])).toEqual([["Cocina", true, 3.2], ["Vestíbulo", true, 1.7], ["Armario", true, 2.2]]);
  });

  it("conserva el nombre del plano y traduce siglas, abreviaturas y catalán", () => {
    const nombre = (s: string) => interpretar(s).nombre;
    expect(["VESTÍBULO", "PASO", "SALON-COMEDOR", "Habitación 2"].map(nombre)).toEqual(["Vestíbulo", "Paso", "Salón-comedor", "Habitación 2"]);
    expect(["DORM. 2", "ARM.", "V", "Rebedor", "SALA-MENJADOR"].map(nombre)).toEqual(["Dormitorio 2", "Armario", "Recibidor", "Recibidor", "Salón-comedor"]);
    expect(interpretar("Vestíbulo").tipo).toBe("Recibidor");
  });

  it("quita los textos repetidos en el mismo sitio", () => {
    expect(sinRepetidos([t("COCINA", 10, 10), t("COCINA", 10.2, 10), t("COCINA", 200, 10), t("BAÑO", 10, 10)])).toHaveLength(3);
  });

  it("no inventa estancias", () => {
    expect(detectarEstancias([t("Hola", 0, 0), t("12.00", 50, 0)])).toEqual({ estancias: [], utilDeclarada: null });
  });
});
