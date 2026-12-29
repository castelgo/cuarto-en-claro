import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import { crearAgente } from "../server/agente";
import { agenteDemo } from "../server/demo";
import { problemasDistribucion } from "../shared/geometry";
import { Estancia, Propuesta } from "../shared/schema";

const [salon, dormitorio] = (await agenteDemo.leerPlano({ tipo: "image/png", datos: "x" })) as [Estancia, Estancia];
const buenas = await agenteDemo.proponer(salon, "");
const mala: Propuesta = { ...buenas[0]!, elementos: buenas[0]!.elementos.map((e, i) => (i ? e : { ...e, x: 9999 })) };

/** Cliente real del SDK con la red simulada: ejercita esquemas, streaming y validación. */
function simular(...respuestas: { json: unknown; stop?: string }[]) {
  const cuerpos: any[] = [];
  const fetch = vi.fn(async (_url: unknown, init?: { body?: unknown }) => {
    cuerpos.push(JSON.parse(String(init?.body)));
    const { json, stop = "end_turn" } = respuestas[cuerpos.length - 1]!;
    const eventos = [
      { type: "message_start", message: { id: "msg", type: "message", role: "assistant", model: "claude-opus-5-6", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } },
      { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
      { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: JSON.stringify(json) } },
      { type: "content_block_stop", index: 0 },
      { type: "message_delta", delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 1 } },
      { type: "message_stop" },
    ];
    return new Response(eventos.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), {
      headers: { "content-type": "text/event-stream" },
    });
  });
  const client = new Anthropic({ apiKey: "prueba", maxRetries: 0, fetch: fetch as unknown as typeof globalThis.fetch });
  return { agente: crearAgente(client), cuerpos };
}

describe("agente", () => {
  it("lee imágenes y PDF y asigna identificadores", async () => {
    const { id: _, ...leida } = salon;
    const s = simular({ json: { estancias: [leida, leida] } }, { json: { estancias: [] } });
    const estancias = await s.agente.leerPlano({ tipo: "image/png", datos: "aaa" });
    expect(estancias.map((e) => e.id)).toEqual(["estancia-1", "estancia-2"]);
    expect(await s.agente.leerPlano({ tipo: "application/pdf", datos: "aaa" })).toEqual([]);
    expect(s.cuerpos.map((c) => c.messages[0].content[0].type)).toEqual(["image", "document"]);
    expect(s.cuerpos[0]).toMatchObject({ model: "claude-opus-5-6", fallbacks: "default", output_config: { format: { type: "json_schema" } } });
  });

  it("incluye las preferencias y no corrige lo que ya cabe", async () => {
    const s = simular({ json: { propuestas: buenas } });
    expect(await s.agente.proponer(salon, "dos gatos y 3000 €")).toEqual(buenas);
    expect(s.cuerpos).toHaveLength(1);
    expect(s.cuerpos[0].messages[0].content[0].text).toContain("dos gatos y 3000 €");
  });

  it("corrige una vez solo la propuesta con problemas", async () => {
    const s = simular({ json: { propuestas: [mala, buenas[1], buenas[2]] } }, { json: buenas[0] });
    expect(await s.agente.proponer(salon, "")).toEqual(buenas);
    expect(s.cuerpos).toHaveLength(2);
    expect(s.cuerpos[1].messages[0].content[0].text).toContain("se sale de la estancia");
  });

  it("conserva la original si la corrección no mejora o falla", async () => {
    const igual = simular({ json: { propuestas: [mala, buenas[1], buenas[2]] } }, { json: mala });
    expect((await igual.agente.proponer(salon, ""))[0]).toEqual(mala);
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const falla = simular({ json: { propuestas: [mala, buenas[1], buenas[2]] } }, { json: mala, stop: "max_tokens" });
    expect((await falla.agente.proponer(salon, ""))[0]).toEqual(mala);
    expect(aviso).toHaveBeenCalledOnce();
    aviso.mockRestore();
  });

  it("ajusta una propuesta con la petición del usuario", async () => {
    const s = simular({ json: buenas[1] });
    expect(await s.agente.ajustar(salon, buenas[0]!, "sofá más pequeño")).toEqual(buenas[1]);
    expect(s.cuerpos[0].messages[0].content[0].text).toContain("sofá más pequeño");
  });

  it.each(["refusal", "max_tokens", "schema_enforcement_failed"])("no usa una respuesta con final %s", async (stop) => {
    const s = simular({ json: { propuestas: buenas }, stop });
    await expect(s.agente.proponer(salon, "")).rejects.toThrow(/agente/);
  });
});

describe("datos de demo", () => {
  it.each([["salón", salon], ["dormitorio", dormitorio]])("%s: tres propuestas válidas que caben", async (_n, estancia) => {
    Estancia.parse(estancia);
    const propuestas = await agenteDemo.proponer(estancia, "");
    expect(propuestas).toHaveLength(3);
    for (const p of propuestas) {
      Propuesta.parse(p);
      expect(problemasDistribucion(estancia, p.elementos)).toEqual([]);
    }
  });
});
