# Proposal

## Why

La app ya detecta las estancias, pero no permite hacer nada con ellas. Para poder diseñar una, primero hay que saber cuál y qué quiere el usuario: para qué la usará y qué estilo le gusta.

## What Changes

- Elegir desde la lista la estancia que se quiere diseñar, también tras localizarla en el plano.
- Abrir una ficha de esa estancia con su nombre, su superficie y su zona del plano ampliada.
- Indicar uso, estilo y notas, todo opcional.
- Conservar lo indicado por estancia mientras la página esté abierta y resumirlo en la lista.

Fuera de alcance: presupuesto (la app no tiene de dónde obtener precios fiables), generar el diseño, usar IA, medir ancho y largo, y guardar datos al recargar la página.

## Capabilities

### New Capabilities

- `encargo-estancia`: elección de la estancia que se quiere diseñar y recogida de lo que el usuario quiere para ella.

### Modified Capabilities

- `identidad-visual`: el amarillo señala también las opciones elegidas en la ficha.

## Impact

- Interfaz: `src/App.tsx` y `src/styles.css`, con un componente nuevo para la ficha.
- Sin dependencias nuevas, sin servidor y sin coste por uso.
- El cambio aparcado `mvp-plano-a-propuestas` pide las preferencias en un texto libre. Al retomarlo, deberá partir de este encargo.
