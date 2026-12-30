## Why

La detección se ha afinado con un solo plano. Con los PDF de otras tres viviendas, a escala y con texto, no se propone ninguna medida. Además faltan estancias, algunas tienen nombres que no lo son («5,20 × 1,40 m ·», «PRINCIPAL») y en el plano que las numera no se reconoce casi ninguna.

## What Changes

- Se leen las cotas cuyo número va encima o al lado de una línea continua, no solo las que la interrumpen, también las giradas.
- Los textos repetidos en el mismo sitio, que algunos programas usan para dar contorno a las letras, cuentan una vez.
- Un número de cota no se mezcla con el rótulo que tiene al lado.
- Los rótulos en varias líneas se leen enteros: «Dormitorio principal».
- Un rótulo con medidas y superficie, como «5,20 × 1,40 m · 7,28 m²», da ambas cosas. Lo mismo con las que indica el cuadro.
- Las estancias numeradas toman su nombre del cuadro de superficies.
- Los nombres se muestran como están en el plano, en minúsculas y sin abreviar: «Vestíbulo» deja de llamarse «Recibidor».

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `lectura-plano`: rótulos repetidos, en varias líneas, con medidas o numerados.
- `medidas-estancia`: cotas de línea continua, medidas escritas en el plano y estancias en L junto a una puerta.
- `puertas-y-ventanas`: los planos nuevos como caso de prueba.

## Impact

- `src/common-app/estancias`: lectura de rótulos y del cuadro.
- `src/common-app/planos`: lectura de cotas del PDF.
- Un plano ya guardado no se vuelve a leer: para aprovechar la mejora hay que elegirlo otra vez.
