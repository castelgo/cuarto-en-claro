# Proposal

## Why

Una estancia en L se guarda como el rectángulo que la contiene. En el plano real de prueba, el salón-comedor-cocina invade el dormitorio 3 y sus medidas dan 27,22 m² en lugar de 23,00. Con esa forma no se puede saber qué muebles caben ni dibujar la estancia.

## What Changes

- Elegir la forma de cada estancia: «Rectángulo», «En L» u «Otra forma». Sustituye a la casilla «No es un rectángulo».
- Dibujar la L sobre el plano, sin cubrir la esquina que pertenece a otra estancia, y ajustarla moviendo también los lados del entrante.
- Proponer la L ya colocada cuando las cotas y los m² bastan para deducirla.
- Calcular las medidas y comprobar los m² con la superficie real de la L.
- Reconocer los muros y pilares del dibujo para no cubrirlos ajustar a ellos el entrante propuesto y completar las estancias cuyas cotas no las cubren enteras o que no tienen cotas.
- Colocar puertas y ventanas también en las dos paredes del entrante.

Fuera de alcance: más de un entrante, formas en T o en U, paredes curvas, deducir las estancias en planos sin cotas y descontar los pilares de los m². Para esos casos queda «Otra forma», que funciona como hasta ahora.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `medidas-estancia`: forma en L al marcar, medir, comprobar, proponer desde las cotas y colocar puertas y ventanas.

## Impact

- `src/common-app/planos` (muros, nuevo; cotas y lectura), `src/common-app/medidas`, `src/core/trabajo`, `src/pods/ficha` (marcador y panel de medidas) y `src/pods/estancias`.
- Los trabajos ya guardados siguen abriéndose, con su forma anterior.
- Sin dependencias nuevas, sin IA y sin coste por uso.
