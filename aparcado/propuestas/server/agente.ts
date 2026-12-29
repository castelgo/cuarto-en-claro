import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { problemasDistribucion } from "../shared/geometry";
import { LecturaPlano, Propuesta, Propuestas, type Estancia, type PeticionPlano } from "../shared/schema";
import { INTERIORISTA, LECTOR } from "./prompts";

export interface Agente {
  leerPlano(plano: PeticionPlano, signal?: AbortSignal): Promise<Estancia[]>;
  proponer(estancia: Estancia, preferencias: string, signal?: AbortSignal): Promise<Propuesta[]>;
  ajustar(estancia: Estancia, propuesta: Propuesta, peticion: string, signal?: AbortSignal): Promise<Propuesta>;
}

/** Fallo con un mensaje que se puede mostrar tal cual al usuario. */
export class ErrorUsuario extends Error {
  constructor(message: string, readonly status = 502) {
    super(message);
  }
}

export function crearAgente(client: Anthropic): Agente {
  async function pedir<S extends z.ZodType>(
    schema: S,
    system: string,
    content: Anthropic.Beta.BetaContentBlockParam[],
    signal?: AbortSignal,
  ): Promise<z.infer<S>> {
    const respuesta = await client.beta.messages
      .stream(
        {
          model: "claude-opus-5-6",
          max_tokens: 64000,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system,
          messages: [{ role: "user", content }],
          output_config: { effort: "medium", format: betaZodOutputFormat(schema) },
        },
        { signal },
      )
      .finalMessage();

    if (respuesta.stop_reason === "refusal") {
      throw new ErrorUsuario("El agente no ha podido atender esta petición. Prueba a formularla de otra manera.", 422);
    }
    if (respuesta.stop_reason !== "end_turn" || respuesta.parsed_output == null) {
      throw new ErrorUsuario("El agente ha dado una respuesta incompleta. Vuelve a intentarlo.");
    }
    return respuesta.parsed_output as z.infer<S>;
  }

  const texto = (text: string): Anthropic.Beta.BetaContentBlockParam[] => [{ type: "text", text }];

  const modificar = (estancia: Estancia, propuesta: Propuesta, encargo: string, signal?: AbortSignal) =>
    pedir(
      Propuesta,
      INTERIORISTA,
      texto(
        `Estancia:\n${JSON.stringify(estancia)}\n\nPropuesta actual:\n${JSON.stringify(propuesta)}\n\n${encargo}\n\n` +
          "Devuelve la propuesta completa. Conserva todo lo que no haga falta cambiar.",
      ),
      signal,
    );

  /** Devuelve los problemas detectados al agente una sola vez y se queda con la mejor versión. */
  async function corregir(estancia: Estancia, original: Propuesta, signal?: AbortSignal): Promise<Propuesta> {
    const problemas = problemasDistribucion(estancia, original.elementos);
    if (problemas.length === 0) return original;
    try {
      const corregida = await modificar(
        estancia,
        original,
        `Al comprobar las medidas se han detectado estos problemas de espacio. Corrígelos:\n- ${problemas.join("\n- ")}`,
        signal,
      );
      return problemasDistribucion(estancia, corregida.elementos).length < problemas.length ? corregida : original;
    } catch (error) {
      if (signal?.aborted) throw error;
      // La propuesta original sigue siendo útil: la interfaz mostrará sus avisos.
      console.warn("No se ha podido corregir una propuesta:", error);
      return original;
    }
  }

  return {
    async leerPlano({ tipo, datos }, signal) {
      const archivo: Anthropic.Beta.BetaContentBlockParam =
        tipo === "application/pdf"
          ? { type: "document", source: { type: "base64", media_type: tipo, data: datos } }
          : { type: "image", source: { type: "base64", media_type: tipo, data: datos } };
      const { estancias } = await pedir(
        LecturaPlano,
        LECTOR,
        [archivo, { type: "text", text: "Lee este plano y devuelve sus estancias." }],
        signal,
      );
      return estancias.map((e, i) => ({ ...e, id: `estancia-${i + 1}` }));
    },

    async proponer(estancia, preferencias, signal) {
      const { propuestas } = await pedir(
        Propuestas,
        INTERIORISTA,
        texto(
          `Diseña exactamente tres propuestas para esta estancia, con estilos y distribuciones claramente distintos.\n\n` +
            `Estancia:\n${JSON.stringify(estancia)}\n\n` +
            `Preferencias del usuario:\n${preferencias.trim() || "Sin preferencias concretas."}`,
        ),
        signal,
      );
      if (propuestas.length < 3) throw new ErrorUsuario("El agente ha dado menos de tres propuestas. Vuelve a intentarlo.");
      return Promise.all(propuestas.slice(0, 3).map((p) => corregir(estancia, p, signal)));
    },

    async ajustar(estancia, propuesta, peticion, signal) {
      const nueva = await modificar(estancia, propuesta, `Cambios que pide el usuario:\n${peticion}`, signal);
      return corregir(estancia, nueva, signal);
    },
  };
}
