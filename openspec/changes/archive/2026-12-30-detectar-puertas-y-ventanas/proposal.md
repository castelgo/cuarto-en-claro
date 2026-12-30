## Why

Para proponer un diseño hay que saber por dónde se entra y por dónde llega la luz. Marcar puertas y ventanas a mano era pesado y se quitó de la ficha, pero el plano ya las muestra, dibujadas casi siempre igual: un hueco en el muro, con líneas a lo largo si es una ventana y sin ellas si es una puerta.

## What Changes

- La app encuentra las puertas y ventanas en el dibujo a partir de los muros que ya reconoce, sin IA.
- De cada puerta abatible lee también hacia dónde abre: en qué extremo tiene las bisagras y a qué lado queda la hoja. Las correderas se reconocen como tales.
- En la ficha, cada estancia muestra las suyas sobre el plano, con un símbolo para cada tipo.
- Al pulsar una se ve su tipo y su ancho, y se puede cambiar el tipo, cambiar cómo abre o quitarla si no es correcta.
- Una puerta entre dos estancias es la misma en las dos: lo que se corrige en una vale para la otra.
- Los planos ya guardados se completan al abrirlos.
- Las puertas y ventanas que se pusieron a mano en versiones anteriores, que ya no se ven, dejan de guardarse.

## Capabilities

### New Capabilities

- `puertas-y-ventanas`: detección en el dibujo, representación en la ficha y corrección.

### Modified Capabilities

Ninguna.

## Impact

- `src/common-app/planos`: detección, dato nuevo en el plano y nueva versión del análisis.
- `src/common-app/medidas`: se retiran los huecos puestos a mano y su lógica.
- `src/core/trabajo`: lectura de los trabajos guardados y conservación de lo corregido.
- `src/pods/ficha`: símbolos sobre el plano y popup, con el componente `Popup` que ya existe.
- Sin dependencias nuevas ni envío de datos.
