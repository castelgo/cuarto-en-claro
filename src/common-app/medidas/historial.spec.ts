import { describe, expect, it } from "vitest";
import { anotar, deshacer, HISTORIAL_VACIO, MAX_PASOS, rehacer } from "./historial.business";
import { SIN_MEDIDAS, type Medidas } from "./medida.model";

const con = (ancho: number): Medidas => ({ ...SIN_MEDIDAS, rect: { x: 0, y: 0, ancho, alto: 1 } });
const [a, b, c] = [con(1), con(2), con(3)];
const arrastre = { id: "arrastre 1", plazo: Infinity };
const teclas = { id: "teclas arriba", plazo: 1000 };

describe("historial de ajustes", () => {
  it("deshace y rehace en orden", () => {
    const h = anotar(anotar(HISTORIAL_VACIO, a, b, 0), b, c, 10);
    const uno = deshacer(h, c)!;
    const dos = deshacer(uno.historial, uno.medidas)!;
    expect([uno.medidas, dos.medidas]).toEqual([b, a]);
    expect(deshacer(dos.historial, a)).toBeNull();
    const tres = rehacer(dos.historial, a)!;
    const cuatro = rehacer(tres.historial, tres.medidas)!;
    expect([tres.medidas, cuatro.medidas]).toEqual([b, c]);
    expect(rehacer(cuatro.historial, c)).toBeNull();
    expect(cuatro.historial.pasados).toEqual([a, b]);
  });

  it("cuenta un arrastre como un paso, aunque se detenga", () => {
    const h = anotar(anotar(HISTORIAL_VACIO, a, b, 0, arrastre), b, c, 60_000, arrastre);
    expect(deshacer(h, c)!.medidas).toEqual(a);
    expect(anotar(h, c, a, 60_001, { ...arrastre, id: "arrastre 2" }).pasados).toEqual([a, c]);
  });

  it("une las flechas seguidas y separa las espaciadas", () => {
    const h = anotar(HISTORIAL_VACIO, a, b, 0, teclas);
    expect(anotar(h, b, c, 900, teclas).pasados).toEqual([a]);
    expect(anotar(h, b, c, 1100, teclas).pasados).toEqual([a, b]);
  });

  it("no une nada con lo que se acaba de deshacer", () => {
    const { historial } = deshacer(anotar(anotar(HISTORIAL_VACIO, a, b, 0), b, c, 1, teclas), c)!;
    expect(anotar(historial, b, c, 2, teclas).pasados).toEqual([a, b]);
  });

  it("un cambio nuevo borra lo que se podía rehacer, y uno que no cambia nada, no", () => {
    const { historial } = deshacer(anotar(HISTORIAL_VACIO, a, b, 0), b)!;
    expect(anotar(historial, a, c, 1).futuros).toEqual([]);
    expect(anotar(historial, a, con(1), 1)).toBe(historial);
  });

  it("guarda un número limitado de pasos", () => {
    let h = HISTORIAL_VACIO;
    for (let i = 0; i < MAX_PASOS + 5; i++) h = anotar(h, con(i), con(i + 1), i);
    expect(h.pasados).toHaveLength(MAX_PASOS);
    expect(h.pasados[0]).toEqual(con(5));
  });
});
