# Proposal

## Why

La ficha amplía una zona fija del plano. En un plano sin márgenes, una estancia grande queda cortada y no se puede marcar bien.

## What Changes

- Ajustar la ampliación al tamaño de la estancia, para que se vea entera.
- Limitar la altura de la vista a la de la ventana.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `encargo-estancia`: qué parte del plano muestra la ficha.

## Impact

`src/Marcador.tsx`, `src/medidas.ts` y `src/styles.css`. El cálculo de las medidas no cambia.
