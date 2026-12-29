import Anthropic from "@anthropic-ai/sdk";
import express, { type ErrorRequestHandler, type Response } from "express";
import { ZodError } from "zod";
import { problemasEstancia } from "../shared/geometry";
import { PeticionAjuste, PeticionPlano, PeticionPropuestas, type Estado, type Estancia } from "../shared/schema";
import { ErrorUsuario, type Agente } from "./agente";

/** Si el usuario cancela o cierra la página, se corta la llamada para no seguir gastando. */
function alCerrar(res: Response): AbortSignal {
  const control = new AbortController();
  res.on("close", () => {
    if (!res.writableFinished) control.abort();
  });
  return control.signal;
}

function comprobarEstancia(estancia: Estancia) {
  const problemas = problemasEstancia(estancia);
  if (problemas.length) throw new ErrorUsuario(problemas.join(" "), 400);
}

function traducir(error: unknown): { status: number; mensaje: string } {
  if (error instanceof ErrorUsuario) return { status: error.status, mensaje: error.message };
  if (error instanceof ZodError) return { status: 400, mensaje: "Los datos enviados no son válidos." };
  if ((error as { type?: string } | null)?.type === "entity.too.large") {
    return { status: 413, mensaje: "El archivo es demasiado grande." };
  }
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return { status: 502, mensaje: "Claude ha rechazado las credenciales. Revisa la configuración y reinicia la web." };
  }
  if (error instanceof Anthropic.RateLimitError) {
    return { status: 503, mensaje: "Se ha alcanzado el límite de uso de Claude. Espera un momento y reinténtalo." };
  }
  if (error instanceof Anthropic.BadRequestError) {
    return { status: 502, mensaje: `Claude no ha aceptado la petición: ${error.message}` };
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return { status: 502, mensaje: "No se ha podido conectar con Claude. Comprueba tu conexión." };
  }
  if (error instanceof Anthropic.APIError) {
    return { status: 502, mensaje: "Claude no está disponible en este momento. Vuelve a intentarlo." };
  }
  if (error instanceof Anthropic.AnthropicError) {
    return { status: 502, mensaje: "No se ha podido obtener una respuesta válida de Claude. Revisa la terminal o reinténtalo." };
  }
  return { status: 500, mensaje: "Ha ocurrido un error inesperado. Revisa la terminal." };
}

export function crearApp(agente: Agente, estado: Estado) {
  const app = express();
  app.disable("x-powered-by");
  app.use("/api", express.json({ limit: "30mb" }));

  app.get("/api/estado", (_req, res) => {
    res.json(estado);
  });
  app.post("/api/plano", async (req, res) => {
    const plano = PeticionPlano.parse(req.body);
    res.json({ estancias: await agente.leerPlano(plano, alCerrar(res)) });
  });
  app.post("/api/propuestas", async (req, res) => {
    const { estancia, preferencias } = PeticionPropuestas.parse(req.body);
    comprobarEstancia(estancia);
    res.json({ propuestas: await agente.proponer(estancia, preferencias, alCerrar(res)) });
  });
  app.post("/api/ajuste", async (req, res) => {
    const { estancia, propuesta, peticion } = PeticionAjuste.parse(req.body);
    comprobarEstancia(estancia);
    res.json({ propuesta: await agente.ajustar(estancia, propuesta, peticion, alCerrar(res)) });
  });
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Ruta desconocida." });
  });

  const errores: ErrorRequestHandler = (error, _req, res, _next) => {
    if (res.destroyed || res.headersSent) return;
    const { status, mensaje } = traducir(error);
    if (status >= 500) console.error(error);
    res.status(status).json({ error: mensaje });
  };
  app.use("/api", errores);
  return app;
}
