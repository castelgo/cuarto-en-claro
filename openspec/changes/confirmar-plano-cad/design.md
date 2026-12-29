# Design

## Context

El PDF acotado dibuja los rótulos con líneas finas entre cotas y muebles, así que se lee con OCR local. Está pendiente de recibir.

## Goals / Non-Goals

**Goals:** comprobar nombres y superficies de todas las estancias con el archivo real.

**Non-Goals:** leer las cotas para obtener ancho y largo.

## Decisions

- **Comparar con los rótulos del plano,** estancia a estancia, porque la suma sola no detecta nombres mal leídos.

## Risks / Trade-offs

- Algún rótulo puede seguir sin leerse → la app avisa si la suma no cuadra y permite corregirlo a mano.
