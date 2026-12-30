## Why

La app solo admite una esquina que falta por estancia. En el plano de prueba, «Dormitorio 1» tiene dos: el paso junto al baño y el pilar de arriba. El pilar se respeta al pintar, pero no cuenta en las medidas ni se puede corregir. Lo mismo pasa en el salón y en «Dormitorio 3».

## What Changes

- Una estancia puede tener hasta cuatro esquinas que faltan, una por rincón, en lugar de una.
- Los pilares y bloques macizos que ocupan un rincón se detectan solos con los muros que la app ya reconoce.
- Al ajustar en el plano, cada esquina tiene sus puntos para moverla, y los rincones completos, un «+» para recortarlos.
- En «Medidas», una lista con una fila por esquina: cuál es, su ancho, su largo y quitarla.
- «En L» se indica solo si falta una única esquina grande; un pilar pequeño no cambia la forma.
- Los trabajos guardados se leen igual y se les añaden las esquinas nuevas, salvo en las estancias que el usuario haya corregido.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `medidas-estancia`: varias esquinas por estancia, su detección con los muros y su edición en el plano y en la lista.

## Impact

- `src/common-app/medidas`: el modelo de la forma y todo lo que depende de él (contorno, superficie, medidas, avisos y paredes).
- `src/common-app/planos`: detección de las esquinas macizas y nueva versión del análisis.
- `src/core/trabajo`: lectura de los trabajos guardados con una sola esquina.
- `src/pods/ficha`: puntos de ajuste y lista de esquinas.
- Sin dependencias nuevas ni envío de datos.
