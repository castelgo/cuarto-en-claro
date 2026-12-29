# Proposal

## Why

Al recargar la página se pierden el plano, las medidas y lo indicado en cada estancia. Además, con varias fases ya no basta con un botón para volver: hace falta ver dónde se está y poder moverse.

## What Changes

- Guardar el trabajo en el navegador del usuario y recuperarlo en el mismo punto al recargar o volver otro día.
- Avisar antes de sustituir un plano con cambios y permitir borrar lo guardado.
- Añadir una ruta de navegación: «Inicio», «Estancias» y la estancia abierta.
- Ofrecer en el inicio continuar con el plano guardado o elegir otro.
- La ruta sustituye al botón «Volver al plano» de la parte superior de la ficha; se mantiene el del final.

Fuera de alcance: varios planos a la vez, cuentas, sincronizar entre equipos, exportar el trabajo y deshacer cambios.

## Capabilities

### New Capabilities

- `trabajo-guardado`: conservación, sustitución y borrado del trabajo en el navegador.
- `navegacion`: ruta entre fases, inicio con un plano guardado e historial.

### Modified Capabilities

- `lectura-plano`: el plano y las correcciones se conservan al recargar.
- `encargo-estancia`: lo indicado se conserva al recargar, y se vuelve al plano desde la ruta.
- `medidas-estancia`: las medidas se conservan al recargar.

## Impact

- `src/core/trabajo` (estado y guardado), `src/core/router` (fases), `src/layout` (cabecera y ruta), y las pantallas de `src/pods`.
- Sin dependencias nuevas, sin servidor y sin coste por uso.
- El plano queda guardado en el navegador hasta que el usuario lo sustituya o lo borre.
