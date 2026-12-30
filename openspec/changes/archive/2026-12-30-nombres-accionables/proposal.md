# Nombres de estancia accionables

## Why

Los nombres sobre el plano llevan al diseño al pulsarlos, pero parecen rótulos: nada indica que se puedan pulsar. Además, el popup repite esa acción con el botón «Diseñar» y mezcla los datos con «Quitar».

## What Changes

- **Nombres con aspecto de botón:** esquinas redondeadas y una flecha.
- **Efecto al señalarlos:** el nombre pasa a pistacho con un aro claro y su habitación se ilumina en el plano. Nada se mueve.
- **Popup solo con datos:** nombre, superficie, medidas y lo indicado para el diseño. Se quitan «Diseñar», «Quitar» y el rótulo original («En el plano: H2»).
- **Relieve de tecla:** luz arriba, canto abajo y sombra corta; al pulsarlos se hunden.
- **Fondo algo transparente en reposo,** para ver el dibujo que queda detrás; opaco al señalarlos.
- **Nombres centrados** en su estancia, en lugar de encima del rótulo.
- **BREAKING: las estancias ya no se pueden quitar ni añadir.** Se pueden corregir su nombre y su superficie.
- **Táctil:** el primer toque abre los datos y el segundo, sobre el mismo nombre, va al diseño. El popup lo indica.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `lectura-plano`: popup sin acciones, estancias que no se quitan ni se añaden, zona iluminada y nombres centrados.
- `medidas-estancia`: el caso sin posición ya no habla de estancias añadidas.
- `encargo-estancia`: acceso al diseño desde el nombre también en táctil.
- `identidad-visual`: aspecto y efecto de los nombres.

## Impact

- `src/pods/estancias`: etiqueta, popup, plano y contenedor.
- `src/common-app/components`: estilos de la etiqueta, y casos del `Popup` que solo existían para «Quitar».
- `src/core/trabajo`: `quitarEstancia` y `anadirEstancia` desaparecen.
