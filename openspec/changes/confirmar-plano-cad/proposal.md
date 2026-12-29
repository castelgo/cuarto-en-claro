# Proposal

## Why

La lectura de planos de CAD con letras dibujadas solo se ha probado con un plano equivalente preparado para ello. Falta confirmarla con el PDF acotado real, «TIPOLOGÍA 3ª».

## What Changes

- Probar la detección con ese PDF y corregir lo que falle dentro de lo que ya describe `lectura-plano`.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

Ninguna. Si la prueba obliga a cambiar el comportamiento, se quita `skip_specs` y se añade aquí `lectura-plano`.

## Impact

Lectura del plano en `src/leerPlano.ts`, `src/reforzar.ts` y `src/estancias.ts`, solo si algo falla.
