## Why

Al ajustar una estancia en el plano es fácil mover un punto de más o recortar la esquina equivocada. Hoy solo se puede corregir a mano o volver a las cotas, lo que descarta todo lo demás.

## What Changes

- Mientras se ajusta el plano, dos iconos nuevos en la pastilla permiten deshacer y rehacer, paso a paso.
- También con el teclado: Ctrl+Z para deshacer, y Ctrl+Y o Ctrl+Mayús+Z para rehacer (Cmd en Mac).
- Cada arrastre completo cuenta como un paso, no cada píxel. Lo mismo una serie seguida de flechas del teclado.
- Se deshace cualquier cambio de forma o medidas hecho durante el ajuste: mover, recortar, quitar un recorte, escribir el ancho o el largo, y volver a las cotas.
- Al terminar el ajuste, el historial se olvida.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `medidas-estancia`: deshacer y rehacer durante el ajuste en el plano.

## Impact

- `src/common-app/medidas`: historial como lógica pura, con pruebas.
- `src/pods/ficha`: iconos en la pastilla, atajos y agrupación de cada arrastre en un paso.
- El historial no se guarda; los trabajos guardados no cambian.
