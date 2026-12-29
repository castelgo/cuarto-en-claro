import { describe, expect, it } from "vitest";
import { datoQueFalta, ENCARGO_VACIO, resumir, SIN_ESTILO, usosPara } from "../src/encargo";
import type { Estancia } from "../src/estancias";

const estancia = (nombre: string, superficie: number | null): Estancia =>
  ({ id: 1, nombre, rotulo: "", superficie, exterior: false, posicion: null });

describe("usosPara", () => {
  it("ofrece usos propios del tipo aunque el nombre lleve número o apellido", () => {
    for (const n of ["Dormitorio 1", "Dormitorio principal", "Habitación 2"]) {
      expect(usosPara(n)).toEqual(expect.arrayContaining(["Pareja", "Infantil", "Invitados", "Zona de trabajo"]));
    }
    expect(usosPara("Terraza")).toContain("Comer fuera");
  });

  it("reúne sin repetir los usos de una estancia combinada", () => {
    const usos = usosPara("Salón-comedor-cocina");
    expect(usos).toEqual(expect.arrayContaining(["Ver la tele", "Comer a diario", "Cocinar a diario"]));
    expect(new Set(usos).size).toBe(usos.length);
  });

  it("ofrece usos generales si no reconoce el nombre", () => {
    expect(usosPara("Sin identificar")).toEqual(usosPara("Cuarto de Ana"));
    expect(usosPara("Sin identificar")).toContain("Descansar");
  });
});

describe("datoQueFalta", () => {
  it("exige nombre y una superficie mayor que cero", () => {
    expect(datoQueFalta(estancia("  ", 10))).toBe("nombre");
    expect(datoQueFalta(estancia("Cocina", null))).toBe("superficie");
    expect(datoQueFalta(estancia("Cocina", 0))).toBe("superficie");
    expect(datoQueFalta(estancia("Cocina", 9.1))).toBeNull();
  });
});

describe("resumir", () => {
  it("resume lo indicado y no dice nada si está vacío", () => {
    expect(resumir(ENCARGO_VACIO)).toBe("");
    expect(resumir({ usos: ["Pareja", "Zona de trabajo"], estilo: "Nórdico", notas: "" })).toBe("Pareja, zona de trabajo, estilo nórdico");
    expect(resumir({ usos: ["Leer", "Ver la tele", "Desayunar"], estilo: SIN_ESTILO, notas: "Dos gatos" }))
      .toBe("Leer, 2 usos más, estilo por decidir, con notas");
    expect(resumir({ usos: [], estilo: null, notas: "Dos gatos" })).toBe("Con notas");
  });
});
