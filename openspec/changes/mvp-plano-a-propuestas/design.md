# Design

## Context

Repositorio vacío y MVP para un solo usuario en su equipo. Las credenciales no deben llegar al navegador. Ver `proposal.md` para la motivación.

## Goals / Non-Goals

**Goals:** arrancar con un comando; que las medidas las valide código y no solo la IA; poder cambiar piezas sin rehacer el conjunto.

**Non-Goals:** base de datos, despliegue, multiusuario, renders y 3D.

## Decisions

- **Un proceso y un puerto.** Express sirve la API y monta Vite (React) como middleware, escuchando en `127.0.0.1`. Frente a Next.js, menos conceptos para algo local; la API queda separada si más adelante se publica.
- **Flujo dirigido por código.** Los pasos son fijos (leer, proponer, comprobar, corregir), así que son llamadas a la API de Claude encadenadas y no un agente autónomo con herramientas. Menos coste y resultado más predecible.
- **Salidas estructuradas.** Los esquemas Zod de `shared/schema.ts` son el contrato entre IA, servidor e interfaz.
- **Modelo `claude-opus-5-6`,** con visión para el plano y `effort` `medium`. Se activa el modelo de reserva del servidor para rechazos.
- **Coordenadas en centímetros,** origen arriba a la izquierda. `x`/`y` es la esquina del elemento y `ancho`/`fondo` su huella ya girada: evita rotaciones ambiguas.
- **Una corrección como máximo.** `shared/geometry.ts` valida; si hay problemas se devuelven una vez al agente. Se queda la versión con menos problemas y se muestran los restantes. Limita coste y espera.
- **Planta SVG en lugar de imagen generada.** Es exacta y no necesita otro proveedor. Los renders serían un cambio posterior.
- **Sesión en `localStorage`,** sin guardar el plano. Recargar no pierde propuestas ya pagadas.
- **Modo demo** tras la misma interfaz que el agente real; `DEMO=1` lo fuerza.

## Risks / Trade-offs

- Medidas mal leídas → se marca su origen y son editables.
- Estancias en L tratadas como rectángulos → la nota de la estancia lo advierte.
- Precios inventados por la IA → siempre rangos orientativos, sin marcas ni tiendas.
- Generar puede tardar minutos → indicador con tiempo transcurrido.
- Claude Opus 5.6 exige retención de datos de 30 días → documentado en el README.
