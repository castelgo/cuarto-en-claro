import { existsSync } from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { createServer as crearVite } from "vite";
import { crearAgente } from "./agente";
import { crearApp } from "./app";
import { agenteDemo } from "./demo";

function hayCredenciales() {
  const env = process.env;
  if (env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN || env.ANTHROPIC_PROFILE) return true;
  // Sesión iniciada con `ant auth login`.
  const base =
    env.ANTHROPIC_CONFIG_DIR ??
    (process.platform === "win32" && env.APPDATA
      ? path.join(env.APPDATA, "Anthropic")
      : path.join(homedir(), ".config", "anthropic"));
  return existsSync(path.join(base, "credentials"));
}

const demo = process.env.DEMO === "1" || !hayCredenciales();
const puerto = Number(process.env.PORT ?? 5173);
const app = crearApp(demo ? agenteDemo : crearAgente(new Anthropic()), { demo });
const servidor = createServer(app);

const vite = await crearVite({ server: { middlewareMode: true, hmr: { server: servidor } }, appType: "spa" });
app.use(vite.middlewares);

servidor.on("error", (error: NodeJS.ErrnoException) => {
  console.error(error.code === "EADDRINUSE" ? `El puerto ${puerto} está ocupado. Usa otro con PORT en .env.` : error);
  process.exit(1);
});
servidor.listen(puerto, "127.0.0.1", () => {
  console.log(`\nCuarto en Claro: http://127.0.0.1:${puerto}`);
  console.log(demo ? "Modo demo: datos de ejemplo, sin llamadas a Claude.\n" : "Agente activo: las consultas a Claude tienen coste.\n");
});
