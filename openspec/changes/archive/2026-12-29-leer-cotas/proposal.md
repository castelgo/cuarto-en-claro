# Proposal

## Why

Muchos planos ya traen escritas las medidas. Marcar cada estancia a mano es trabajo innecesario y menos preciso que leerlas.

## What Changes

- Leer las cotas de los PDF que las llevan como texto.
- Proponer el ancho y el largo de cada estancia acotada, con el rectángulo ya colocado.
- Obtener de las cotas la escala del plano, para medir con ella las estancias sin acotar.
- Indicar sola la estancia que no es rectangular y avisar si las cotas no la cubren entera.
- Todo sigue siendo editable, y los planos sin cotas funcionan como hasta ahora.

Fuera de alcance: cotas en fotos o PDF escaneados, cotas en diagonal, y detectar puertas, ventanas o el contorno exacto.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `medidas-estancia`: se añade la lectura de cotas, que pasa a ser la primera fuente de medidas y de escala.

## Impact

- `src/leerPlano.ts`, `src/medidas.ts`, la ficha y la lista, con un módulo nuevo para las cotas.
- Sin dependencias nuevas, sin servidor y sin coste por uso.
