import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import Anthropic from "@anthropic-ai/sdk";
import { afterEach, expect, it, vi } from "vitest";
import type { Agente } from "../server/agente";
import { crearApp } from "../server/app";
import { agenteDemo } from "../server/demo";

let servidor: Server | undefined;
afterEach(() => { servidor?.close(); vi.restoreAllMocks(); });

async function arrancar(agente: Agente = agenteDemo) {
  servidor = crearApp(agente, { demo: true }).listen(0, "127.0.0.1");
  await new Promise((r) => servidor!.once("listening", r));
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/api`;
  return async (ruta: string, cuerpo?: unknown) => {
    const r = await fetch(base + ruta, cuerpo === undefined ? {} : {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo),
    });
    return { status: r.status, json: (await r.json()) as any };
  };
}
const plano = { tipo: "image/png", datos: "aaa" };

it("recorre lectura y propuestas, y rechaza ajustes en demo", async () => {
  const api = await arrancar();
  expect((await api("/estado")).json).toEqual({ demo: true });
  const estancia = (await api("/plano", plano)).json.estancias[0];
  const { json } = await api("/propuestas", { estancia, preferencias: "" });
  expect(json.propuestas).toHaveLength(3);
  const ajuste = await api("/ajuste", { estancia, propuesta: json.propuestas[0], peticion: "otro sofá" });
  expect(ajuste.status).toBe(409);
  expect(ajuste.json.error).toContain("modo demo");
});

it("rechaza formatos no admitidos y huecos fuera de la pared", async () => {
  const api = await arrancar();
  expect((await api("/plano", { tipo: "text/plain", datos: "aaa" })).status).toBe(400);
  const estancia = (await api("/plano", plano)).json.estancias[0];
  const r = await api("/propuestas", { estancia: { ...estancia, ancho: 200 }, preferencias: "" });
  expect(r.status).toBe(400);
  expect(r.json.error).toContain("se sale de su pared");
});

it("traduce los fallos de Claude sin exponer detalles de credenciales", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const fallo = Anthropic.APIError.generate(401, { error: { message: "sk-secreto" } }, "sk-secreto", new Headers());
  const api = await arrancar({ ...agenteDemo, leerPlano: () => Promise.reject(fallo) });
  const r = await api("/plano", plano);
  expect(r.status).toBe(502);
  expect(r.json.error).toContain("credenciales");
  expect(JSON.stringify(r.json)).not.toContain("sk-secreto");
});
