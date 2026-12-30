## Why

Las esquinas que faltan se pueden corregir en dos sitios: en el plano y en una lista de «Medidas». La lista repite lo que ya se hace mejor viéndolo sobre el dibujo y carga la pestaña. Sin ella, «Medidas» son dos campos y tampoco justifica una pestaña propia.

## What Changes

- «Medidas» deja de mostrar la lista de esquinas y «Recortar otra esquina». Quedan el ancho, el largo, su origen y los avisos.
- La ficha deja de tener pestañas: las medidas van en una franja compacta y debajo el uso, el estilo y las notas.
- Al ajustar en el plano, cada esquina recortada lleva una «×» para quitarla, que hasta ahora solo se podía en la lista.
- El «+» aparece también en rincones más ajustados, porque ya no hay otra forma de recortarlos.
- Se dejan de poder escribir los metros exactos de una esquina; se ajusta con el ratón, el dedo o las flechas del teclado.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `encargo-estancia`: los datos de la ficha, en una sola columna y sin pestañas.
- `medidas-estancia`: las esquinas que faltan se editan solo en el plano.

## Impact

- `src/pods/ficha`: panel de medidas, marcador del plano y retirada de las pestañas.
- `src/common-app/medidas`: se retira la lógica que solo usaba la lista.
- Los trabajos guardados no cambian.
