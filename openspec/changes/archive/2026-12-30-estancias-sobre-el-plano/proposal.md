# Proposal

## Why

En la página de estancias el plano solo lleva números, y hay que buscar cada uno en la lista de al lado para saber qué es y llegar a «Diseñar». El plano ya dice dónde está cada estancia: si muestra su nombre y sus datos, basta con él para entender la vivienda y empezar a diseñar.

## What Changes

- **Nombres en el plano** en lugar de números.
- **Popup al pasar el ratón** con lo que antes mostraba la lista: superficie, rótulo original («En el plano: EMC»), medidas, si es en L y el resumen de lo indicado para su diseño.
- **Clic en el nombre: directo al diseño.** En pantallas táctiles, el primer toque abre el popup, que incluye «Diseñar».
- **La lista desaparece.** El nombre y los m² se corrigen en el popup, y ahí está también «Quitar».
- **Plano más grande:** ocupa el sitio de la lista y se encuadra en la vivienda, sin los márgenes ni los textos de la hoja, para que quepan los nombres. «Ver hoja completa» muestra el original.
- **Estancias sin sitio en el plano** (añadidas a mano o leídas solo del cuadro de superficies): sus nombres salen junto al plano y funcionan igual.
- **Quitar pide confirmación,** porque una estancia detectada no se puede recuperar sin volver a leer el plano.
- **En la ficha,** el plano ampliado muestra el nombre en lugar del número.

Se mantienen el total de estancias, la suma de m², el contraste con la superficie útil y los avisos. No cambian la lectura de nombres y cifras, las medidas ni el guardado.

**Fuera de alcance:** situar en el plano una estancia añadida a mano y colorear el contorno de cada estancia.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `lectura-plano`: nombres, popup y encuadre en lugar de números y lista.
- `encargo-estancia`: el diseño se abre desde el plano.
- `medidas-estancia`: las medidas se ven en el popup.
- `identidad-visual`: estancia activa, y fondo y borde para lo que flota.
- `navegacion` y `trabajo-guardado`: solo la redacción, que mencionaba la lista.

## Impact

- `src/pods/estancias`: se rehacen el plano y la página, y se elimina la fila de la lista.
- `src/pods/ficha`: la marca del plano ampliado.
- `src/common-app/planos`: cálculo del encuadre de la vivienda.
- `src/common-app/components/plano.styles.css`: de círculo a etiqueta.
- Sin dependencias nuevas. Los trabajos guardados siguen valiendo.
